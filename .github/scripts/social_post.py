#!/usr/bin/env python3
"""Post ML ∪ Systems articles, notes, and new papers to social channels.

Channels are plain functions in CHANNELS. A channel is active when its secret is set
(Telegram: TELEGRAM_BOT_TOKEN, Matrix: MATRIX_ACCESS_TOKEN, X: X_ACCESS_TOKEN and keys,
LinkedIn: LINKEDIN_TOKEN and LINKEDIN_AUTHOR). Each item is sent to every active channel;
X and LinkedIn get new items only unless X_BACKLOG / LINKEDIN_BACKLOG is "true".

Modes
  push   Post items that appeared since the last run (new articles, notes, papers).
  daily  Post the next item from the backlog queue (one per run).

State (JSON, kept on the `telegram-state` branch by the workflow):
  seen    ids known to the bot; anything else is new
  queue   backlog ids, posted one per day in order
  posted  {id: {"at": iso-date, "<channel>": message id}}

On the first run every existing article and note is queued (oldest first) and every
existing paper is marked as seen, since each paper already has its own article.
"""
import argparse, datetime as dt, glob, html, json, os, re, subprocess, sys, tempfile, time, urllib.request

import yaml

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SITE = os.environ.get("SITE_URL", "https://asadi.io").rstrip("/")


def front_matter(path):
    text = open(path, encoding="utf-8").read()
    if not text.startswith("---"):
        return {}
    return yaml.safe_load(text.split("---", 2)[1]) or {}


def body_of(path):
    text = open(path, encoding="utf-8").read()
    return text.split("---", 2)[2] if text.startswith("---") else text


def hook(body, limit=220):
    """First prose paragraph as plain text, cut at a sentence end (for posts without a description)."""
    for para in re.split(r"\n\s*\n", body):
        t = para.strip()
        if not t or t.startswith(("#", "{:", "!", "<", "|", "-", "*", "```")) or t.startswith("[") and t.endswith(")"):
            continue
        t = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", t)
        t = re.sub(r"[*_`]", "", re.sub(r"\s+", " ", t)).strip()
        if len(t) <= limit:
            return t
        cut = t[:limit]
        end = max(cut.rfind(". "), cut.rfind("? "), cut.rfind("! "))
        return cut[: end + 1] if end > 80 else cut.rsplit(" ", 1)[0] + "..."
    return ""


def short_venue(fm):
    m = re.search(r"\(([^()]*\d{4})\)\s*$", fm.get("seo_title") or "")
    return m.group(1) if m else (fm.get("place") or "")


def hidden(fm):
    return fm.get("visible") is False or fm.get("published") is False


def as_date(v):
    if isinstance(v, (dt.date, dt.datetime)):
        return v.strftime("%Y-%m-%d")
    m = re.match(r"(\d{4})[/-](\d{1,2})(?:[/-](\d{1,2}))?", str(v or ""))
    return f"{m.group(1)}-{int(m.group(2)):02d}-{int(m.group(3) or 1):02d}" if m else "0000-00-00"


def png_for(src):
    """Local PNG path for an image path from front matter (SVG cartoons have a PNG twin)."""
    if not src:
        return None
    rel = src.lstrip("/")
    if rel.endswith(".svg"):
        name = os.path.basename(rel)[:-4]
        png = os.path.join(ROOT, "statics/photos/posts/png", name + ".png")
        if os.path.exists(png):
            return png
        svg = os.path.join(ROOT, rel)
        if os.path.exists(svg):  # render on the fly for new cartoons without a PNG twin
            out = os.path.join(tempfile.gettempdir(), name + ".png")
            subprocess.run(["rsvg-convert", "-w", "1200", "-h", "630", "-b", "#f2f2f2", svg, "-o", out], check=True)
            return out
        return None
    path = os.path.join(ROOT, rel)
    return path if os.path.exists(path) else None


def collect():
    items = {}
    papers = {}
    for p in glob.glob(os.path.join(ROOT, "_publications", "*.md")):
        fm = front_matter(p)
        if hidden(fm) or not fm.get("slug") or os.path.basename(p).startswith("9999"):
            continue
        papers[fm["slug"]] = fm
        items["paper:" + fm["slug"]] = dict(
            id="paper:" + fm["slug"], kind="paper", date=as_date(fm.get("date")), title=fm.get("title", ""),
            text=fm.get("summary") or "", url=f"{SITE}/publication/{fm['slug']}", venue=short_venue(fm),
            award=fm.get("award") or "", photo=png_for((fm.get("teaser") or {}).get("src")), tags=[], paper=fm["slug"])
    for folder, kind, prefix in (("_ml_systems", "article", "/ml_systems/"), ("_notes", "note", "/notes/")):
        for p in glob.glob(os.path.join(ROOT, folder, "*.md")):
            fm = front_matter(p)
            if hidden(fm):
                continue
            name = os.path.basename(p)[:-3]
            slug = fm.get("slug") or name if kind == "note" else name
            tags = fm.get("tags") or []
            if isinstance(tags, str):
                tags = [t.strip() for t in tags.split(",")]
            items[f"{kind}:{name}"] = dict(
                id=f"{kind}:{name}", kind=kind, date=as_date(fm.get("date")), title=fm.get("title", name),
                text=(fm.get("social_text") or "").strip() or fm.get("description") or hook(body_of(p)), url=SITE + prefix + slug, venue="", award="",
                photo=png_for((fm.get("photo") or {}).get("link")), tags=tags, paper=fm.get("paper_slug"))
    return items, papers


def hashtags(tags, limit=3):
    out = []
    for t in tags:
        t = re.sub(r"\(.*?\)", "", str(t))
        words = re.findall(r"[A-Za-z0-9]+", t)
        if words:
            out.append("#" + "".join(w if w.isupper() else w[:1].upper() + w[1:] for w in words))
        if len(out) == limit:
            break
    return " ".join(out)


def profile_links():
    prof = yaml.safe_load(open(os.path.join(ROOT, "_data", "profile.yml"), encoding="utf-8")) or {}
    same = (prof.get("identity") or {}).get("same_as") or {}
    return [("🌐", "asadi.io", SITE), ("📄", "Publications", SITE + "/publication"), ("✍️", "ML ∪ Systems", SITE + "/ml_systems"),
            ("🎓", "Scholar", same.get("google_scholar")), ("💼", "LinkedIn", same.get("linkedin"))]


CHANNEL = os.environ.get("TELEGRAM_CHANNEL_URL") or "https://t.me/mlsysblog"


def footer():
    links = " | ".join(f'{icon} <a href="{url}">{html.escape(label)}</a>' for icon, label, url in profile_links() if url)
    handle = "@" + CHANNEL.rstrip("/").rsplit("/", 1)[-1]
    return links + f'\n📣 <a href="{CHANNEL}">Join on Telegram: {handle}</a>'


def caption(item, papers, fresh):
    text, button = caption_body(item, papers, fresh)
    return text + "\n\n" + footer(), button


def caption_body(item, papers, fresh):
    e = html.escape
    if item["kind"] == "paper":
        head = f"📄 <b>New paper at {e(item['venue'])}</b>" if item["venue"] else "📄 <b>New paper</b>"
        lines = [head, "", f"<b>{e(item['title'])}</b>"]
        if item["award"]:
            lines.append(f"🏆 {e(item['award'])}")
        if item["text"]:
            lines += ["", e(item["text"])]
        lines += ["", "#paper"]
        return "\n".join(lines), "Read the paper"
    pf = papers.get(item.get("paper") or "")
    if item["kind"] == "note":
        head = "📝 <b>New note</b>"
    elif fresh:
        head = "🆕 <b>New on ML ∪ Systems</b>"
    else:
        head = "📚 <b>From the ML ∪ Systems blog</b>"
    lines = [head, "", f"<b>{e(item['title'])}</b>"]
    if item["text"]:
        lines += ["", e(item["text"])]
    if pf:
        extra = f"📄 {e(short_venue(pf))} paper" if short_venue(pf) else ""
        if pf.get("award"):
            extra += f"  🏆 {e(pf['award'])}"
        if extra.strip():
            lines += ["", extra.strip()]
    tags = ("#note " if item["kind"] == "note" else "#article ") + hashtags(item["tags"])
    lines += ["", tags.strip()]
    return "\n".join(lines), "Read the note" if item["kind"] == "note" else "Read the article"


def too_long(text):
    """Photo captions allow 1024 visible characters (UTF-16 units); longer posts go out as a message."""
    return len(html.unescape(re.sub(r"<[^>]+>", "", text)).encode("utf-16-le")) // 2 > 1024


def big_picture(item):
    """Link preview that shows the item's picture large, above the text of a normal message."""
    photo = item.get("photo") or ""
    inside = photo and os.path.abspath(photo).startswith(os.path.abspath(ROOT) + os.sep)
    url = SITE + "/" + os.path.relpath(photo, ROOT).replace(os.sep, "/") if inside else item["url"]
    return json.dumps({"url": url, "prefer_large_media": True, "show_above_text": True})


def send_telegram(item, text, button):
    import requests
    markup = json.dumps({"inline_keyboard": [[{"text": button + " →", "url": item["url"]}]]})
    token = os.environ["TELEGRAM_BOT_TOKEN"]
    chat = os.environ.get("TELEGRAM_CHAT_ID") or "@mlsysblog"
    api = f"https://api.telegram.org/bot{token}"
    data = {"chat_id": chat, "parse_mode": "HTML", "reply_markup": markup}
    if too_long(text):
        r = requests.post(api + "/sendMessage", data={**data, "text": text, "link_preview_options": big_picture(item)}, timeout=60)
    elif item["photo"]:
        with open(item["photo"], "rb") as fh:
            r = requests.post(api + "/sendPhoto", data={**data, "caption": text}, files={"photo": fh}, timeout=60)
    else:
        r = requests.post(api + "/sendMessage", data={**data, "text": text, "disable_web_page_preview": False}, timeout=60)
    body = r.json()
    if not body.get("ok"):
        raise RuntimeError(f"Telegram error for {item['id']}: {body}")
    return body["result"]["message_id"]


def to_plain(text):
    t = re.sub(r'<a href="([^"]+)">([^<]*)</a>', r"\2 (\1)", text)
    return html.unescape(re.sub(r"<[^>]+>", "", t))


def send_matrix(item, text, button):
    """Post to a Matrix room (e.g. #mlsys:tum.de) as an image followed by the text."""
    import requests, uuid, urllib.parse
    hs = (os.environ.get("MATRIX_HOMESERVER") or "https://matrix.org").rstrip("/")
    head = {"Authorization": "Bearer " + os.environ["MATRIX_ACCESS_TOKEN"]}
    room = os.environ.get("MATRIX_ROOM") or "#mlsys:tum.de"
    if room.startswith("#"):
        r = requests.get(f"{hs}/_matrix/client/v3/directory/room/{urllib.parse.quote(room)}", headers=head, timeout=30)
        room = r.json()["room_id"]
    base = f"{hs}/_matrix/client/v3/rooms/{urllib.parse.quote(room)}/send/m.room.message/"
    if item.get("photo"):
        with open(item["photo"], "rb") as fh:
            up = requests.post(f"{hs}/_matrix/media/v3/upload", headers={**head, "Content-Type": "image/png"},
                               params={"filename": os.path.basename(item["photo"])}, data=fh.read(), timeout=60).json()
        if "content_uri" in up:
            requests.put(base + uuid.uuid4().hex, headers=head, timeout=30, json={
                "msgtype": "m.image", "body": os.path.basename(item["photo"]), "url": up["content_uri"],
                "info": {"mimetype": "image/png", "w": 1200, "h": 630}})
    full = text + f'\n\n👉 <a href="{item["url"]}">{html.escape(button)}</a>' if item.get("url") else text
    r = requests.put(base + uuid.uuid4().hex, headers=head, timeout=30, json={
        "msgtype": "m.text", "body": to_plain(full), "format": "org.matrix.custom.html",
        "formatted_body": full.replace("\n", "<br>")})
    body = r.json()
    if "event_id" not in body:
        raise RuntimeError(f"Matrix error for {item.get('id')}: {body}")
    return body["event_id"]


def short_post(item, limit):
    """Plain text for X and LinkedIn: a header, the title, the summary if it fits, the link, and hashtags."""
    if item["kind"] == "paper":
        head = f"📄 New paper at {item['venue']}" if item["venue"] else "📄 New paper"
        tags = "#paper"
    else:
        head = "📝 New note" if item["kind"] == "note" else "✍️ ML ∪ Systems"
        tags = hashtags(item["tags"])
    url_cost = 23 if limit <= 280 else len(item["url"])  # X counts every link as 23 characters
    fixed = len(head) + len(item["title"]) + url_cost + len(tags) + 8
    text = item["text"] if item["text"] and fixed + len(item["text"]) <= limit else ""
    parts = [head, "", item["title"]] + (["", text] if text else []) + ["", item["url"]] + (["", tags] if tags else [])
    return "\n".join(parts)


def send_x(item, text, button):
    """Post to X with the API v2 (OAuth 1.0a user keys of the account that posts)."""
    from requests_oauthlib import OAuth1Session
    x = OAuth1Session(os.environ["X_API_KEY"], os.environ["X_API_SECRET"],
                      os.environ["X_ACCESS_TOKEN"], os.environ["X_ACCESS_SECRET"])
    body = {"text": short_post(item, 280)}
    if item.get("photo"):
        with open(item["photo"], "rb") as fh:
            up = x.post("https://api.x.com/2/media/upload", files={"media": fh},
                        data={"media_category": "tweet_image"}, timeout=60).json()
        mid = (up.get("data") or {}).get("id") or up.get("media_id_string")
        if mid:
            body["media"] = {"media_ids": [mid]}
    r = x.post("https://api.x.com/2/tweets", json=body, timeout=30).json()
    if "data" not in r:
        raise RuntimeError(f"X error for {item.get('id')}: {r}")
    return r["data"]["id"]


def little(text):
    """LinkedIn's "little text" format: escape reserved characters, keep hashtags clickable."""
    parts = re.split(r"(https?://\S+)", text)  # links stay as they are
    out = "".join(p if p.startswith("http") else re.sub(r"([\\|{}@\[\]()<>#*_~])", r"\\\1", p) for p in parts)
    return re.sub(r"\\#([A-Za-z0-9]+)", r"{hashtag|\\#|\1}", out)


def send_linkedin(item, text, button):
    """Post to LinkedIn as the member who owns LINKEDIN_TOKEN (scope w_member_social; tokens last 60 days)."""
    import requests
    head = {"Authorization": "Bearer " + os.environ["LINKEDIN_TOKEN"], "LinkedIn-Version": os.environ.get("LINKEDIN_VERSION") or "202511",
            "X-Restli-Protocol-Version": "2.0.0"}
    author = os.environ["LINKEDIN_AUTHOR"]  # urn:li:person:<id>
    article = {"source": item["url"], "title": item["title"][:400], "description": (item["text"] or "")[:4000]}
    if item.get("photo"):
        init = requests.post("https://api.linkedin.com/rest/images?action=initializeUpload", headers=head, timeout=30,
                             json={"initializeUploadRequest": {"owner": author}}).json().get("value") or {}
        if init.get("uploadUrl"):
            with open(item["photo"], "rb") as fh:
                requests.put(init["uploadUrl"], headers={"Authorization": head["Authorization"]}, data=fh.read(), timeout=60)
            article["thumbnail"] = init["image"]
    post = {"author": author, "commentary": little(short_post(item, 3000)), "visibility": "PUBLIC",
            "distribution": {"feedDistribution": "MAIN_FEED", "targetEntities": [], "thirdPartyDistributionChannels": []},
            "content": {"article": article}, "lifecycleState": "PUBLISHED", "isReshareDisabledByAuthor": False}
    r = requests.post("https://api.linkedin.com/rest/posts", headers=head, json=post, timeout=30)
    if r.status_code != 201:
        raise RuntimeError(f"LinkedIn error for {item.get('id')}: {r.status_code} {r.text[:300]}")
    return r.headers.get("x-restli-id", "")


# name: (function, environment variable that enables it, posts backlog items too)
CHANNELS = {
    "telegram": (send_telegram, "TELEGRAM_BOT_TOKEN", True),
    "matrix": (send_matrix, "MATRIX_ACCESS_TOKEN", True),
    # X and LinkedIn get new items only, unless X_BACKLOG / LINKEDIN_BACKLOG is "true"
    "x": (send_x, "X_ACCESS_TOKEN", os.environ.get("X_BACKLOG") == "true"),
    "linkedin": (send_linkedin, "LINKEDIN_TOKEN", os.environ.get("LINKEDIN_BACKLOG") == "true"),
}


def active_channels(fresh=True):
    return {name: fn for name, (fn, env, backlog) in CHANNELS.items() if os.environ.get(env) and (fresh or backlog)}


def send(item, text, button, dry, fresh=True):
    if dry:
        print("=" * 60, "\n[photo]", item["photo"], "\n" + text, f"\n[{button}] {item['url']}")
        print("-- X --\n" + short_post(item, 280))
        return {}
    out = {}
    for name, fn in active_channels(fresh).items():
        try:
            out[name] = fn(item, text, button)
        except Exception as e:  # one failing channel does not block the others
            print(f"{name} failed: {e}")
    if not out:
        raise RuntimeError(f"No channel accepted {item['id']}")
    return out


def wait_live(url, minutes=15):
    """New pages appear a minute or two after the push, once GitHub Pages has deployed.
    Cloudflare answers 403 to the default Python user agent, so we set our own."""
    end = time.time() + minutes * 60
    while time.time() < end:
        try:
            with urllib.request.urlopen(urllib.request.Request(url, method="HEAD", headers={"User-Agent": "Mozilla/5.0 (mlsys-post-bot)"}), timeout=20) as r:
                if r.status == 200:
                    return True
        except Exception:
            pass
        time.sleep(30)
    return False


INTRO = """📌 <b>Welcome to ML ∪ Systems</b>

I am Navidreza Asadi, a researcher at the Technical University of Munich (TUM). Here I share short write-ups of our papers and of work I find worth reading on:

🔹 Distributed Machine Learning and Edge AI
🔹 Decentralized Federated Learning
🔹 Application-Aware System Design and Optimization
🔹 Security and Privacy

Posts are tagged:
#article  articles from the ML ∪ Systems blog
#paper  new paper alerts
#note  short notes

Each post links to the full article with figures, the paper, and BibTeX."""


def intro(state, dry):
    """Remove the article posts sent so far, put them back at the front of the queue,
    then send and pin the channel intro (Telegram only)."""
    text = INTRO + "\n\n" + footer()
    photo = os.path.join(ROOT, "statics/brand/mlsys-intro.png")
    if dry:
        print(text, "\n[photo]", photo)
        return
    import requests
    token, chat = os.environ["TELEGRAM_BOT_TOKEN"], os.environ.get("TELEGRAM_CHAT_ID") or "@mlsysblog"
    api = f"https://api.telegram.org/bot{token}"
    posted, queue = state.setdefault("posted", {}), state.setdefault("queue", [])
    for item_id in sorted(posted, key=lambda k: posted[k].get("at", ""), reverse=True):
        mid = posted[item_id].get("telegram")
        if mid:
            print("deleteMessage", item_id, requests.post(api + "/deleteMessage", data={"chat_id": chat, "message_id": mid}, timeout=30).json())
        if item_id.startswith(("article:", "note:")) and item_id not in queue:
            queue.insert(0, item_id)
        del posted[item_id]
    with open(photo, "rb") as fh:
        r = requests.post(api + "/sendPhoto", data={"chat_id": chat, "caption": text, "parse_mode": "HTML"}, files={"photo": fh}, timeout=60).json()
    if not r.get("ok"):
        raise RuntimeError(f"intro failed: {r}")
    mid = r["result"]["message_id"]
    print("pinChatMessage", requests.post(api + "/pinChatMessage", data={"chat_id": chat, "message_id": mid, "disable_notification": False}, timeout=30).json())
    state["intro"] = {"telegram": mid, "at": dt.date.today().isoformat()}


def refresh(state, items, papers, dry):
    """Re-render the pinned intro (photo and text) and the captions of posts already sent (Telegram)."""
    if not dry:
        import requests
    token, chat = os.environ.get("TELEGRAM_BOT_TOKEN", ""), os.environ.get("TELEGRAM_CHAT_ID") or "@mlsysblog"
    api = f"https://api.telegram.org/bot{token}"
    mid = (state.get("intro") or {}).get("telegram")
    if mid:
        text = INTRO + "\n\n" + footer()
        if dry:
            print("[intro]", mid, "\n" + text)
        else:
            media = json.dumps({"type": "photo", "media": "attach://photo", "caption": text, "parse_mode": "HTML"})
            with open(os.path.join(ROOT, "statics/brand/mlsys-intro.png"), "rb") as fh:
                print("intro", requests.post(api + "/editMessageMedia", data={"chat_id": chat, "message_id": mid, "media": media},
                                             files={"photo": fh}, timeout=60).json().get("ok"))
    for item_id, rec in (state.get("posted") or {}).items():
        if item_id not in items or not rec.get("telegram"):
            continue
        text, button = caption(items[item_id], papers, rec.get("fresh", False))
        markup = json.dumps({"inline_keyboard": [[{"text": button + " →", "url": items[item_id]["url"]}]]})
        if dry:
            print("[edit]", item_id, "\n" + text)
            continue
        data = {"chat_id": chat, "message_id": rec["telegram"], "parse_mode": "HTML", "reply_markup": markup}
        if too_long(text):
            r = requests.post(api + "/editMessageText", data={**data, "text": text, "link_preview_options": big_picture(items[item_id])}, timeout=30).json()
        else:
            r = requests.post(api + "/editMessageCaption", data={**data, "caption": text}, timeout=30).json()
        print("edit", item_id, r.get("ok"), r.get("description", ""))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["push", "daily", "set-photo", "intro", "refresh"], required=True)
    ap.add_argument("--state", required=True)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--all", action="store_true", help="dry run: print every queued item")
    args = ap.parse_args()

    if not args.dry_run and not active_channels():
        print("No channel is configured (e.g. TELEGRAM_BOT_TOKEN); nothing to do.")
        return

    if args.mode == "set-photo":  # channel profile photo (the bot needs the "change info" right)
        import requests
        token, chat = os.environ["TELEGRAM_BOT_TOKEN"], os.environ.get("TELEGRAM_CHAT_ID") or "@mlsysblog"
        with open(os.path.join(ROOT, "statics/brand/mlsys-avatar.png"), "rb") as fh:
            r = requests.post(f"https://api.telegram.org/bot{token}/setChatPhoto", data={"chat_id": chat}, files={"photo": fh}, timeout=60)
        print("setChatPhoto:", r.json())
        if not r.json().get("ok"):
            sys.exit(1)
        return

    items, papers = collect()
    state = json.load(open(args.state)) if os.path.exists(args.state) and os.path.getsize(args.state) else {}

    if args.mode == "refresh":
        refresh(state, items, papers, args.dry_run)
        return

    if args.mode == "intro":
        intro(state, args.dry_run)
        if not args.dry_run:
            json.dump(state, open(args.state, "w"), indent=1, sort_keys=True)
        return
    if "seen" not in state:  # first run: queue the archive, mark papers as seen
        backlog = sorted((i for i in items.values() if i["kind"] in ("article", "note")), key=lambda i: (i["date"], i["id"]))
        state = {"seen": sorted(items), "queue": [i["id"] for i in backlog], "posted": {}}
        print(f"Initialized state with {len(state['queue'])} queued items.")

    seen, queue, posted = set(state["seen"]), state["queue"], state["posted"]
    todo = []
    if args.mode == "push":
        new = [items[k] for k in sorted(set(items) - seen)]
        new_article_papers = {i["paper"] for i in new if i["kind"] in ("article", "note") and i["paper"]}
        for i in sorted(new, key=lambda i: (i["date"], i["id"])):
            if i["kind"] == "paper" and i["paper"] in new_article_papers:
                seen.add(i["id"])  # the article already announces this paper
                continue
            todo.append((i, True))
    else:
        while queue and (queue[0] in posted or queue[0] not in items):
            queue.pop(0)
        picks = queue if (args.dry_run and args.all) else queue[:1]
        todo = [(items[k], False) for k in picks]

    for item, fresh in todo:
        if not args.dry_run and fresh and not wait_live(item["url"]):
            print(f"{item['url']} is not live yet; will retry on the next push.")
            continue
        text, button = caption(item, papers, fresh)
        ids = send(item, text, button, args.dry_run, fresh)
        if not args.dry_run:
            posted[item["id"]] = {"at": dt.date.today().isoformat(), "fresh": fresh, **ids}
            print(f"Posted {item['id']} to {', '.join(ids)}.")
        seen.add(item["id"])
        if item["id"] in queue:
            queue.remove(item["id"])
        if not args.dry_run:
            time.sleep(3)

    state["seen"] = sorted(seen)
    if not args.dry_run:
        json.dump(state, open(args.state, "w"), indent=1, sort_keys=True)
    print(f"Queue: {len(queue)} items left.")


if __name__ == "__main__":
    main()
