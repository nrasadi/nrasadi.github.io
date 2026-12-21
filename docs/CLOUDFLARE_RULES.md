# Cloudflare settings for asadi.io

GitHub Pages serves the static build. Cloudflare sits in front for DNS, TLS, and redirects. These settings live in the Cloudflare dashboard, not in this repository.

## SSL/TLS

- SSL/TLS encryption mode: **Full (strict)**.
- GitHub repository, Settings, Pages: custom domain `asadi.io`, **Enforce HTTPS** on.
- Edge Certificates: Always Use HTTPS on, Automatic HTTPS Rewrites on.

## Redirect rules (Rules, Redirect Rules, 301 Permanent, preserve query string)

| # | When incoming request matches | Then redirect to | Status |
|---|---|---|---|
| 1 | Hostname equals `www.asadi.io` | Dynamic: `concat("https://asadi.io", http.request.uri.path)` | 301 |
| 2 | URI path starts with `/publications` | Dynamic: `regex_replace(http.request.uri.path, "^/publications", "/publication")` | 301 |
| 3 | URI path equals `/blog` or starts with `/random/` | Static: `https://asadi.io/ml_systems` | 301 |
| 4 | URI path ends with `.html` and is not `/404.html` | Dynamic: `regex_replace(http.request.uri.path, "\\.html$", "")` | 301 |

Status on 2026-12-20: rule 1 and rule 2 already work (`www` and `/publications` return 301 to the apex and `/publication`). Rules 3 and 4 are new:

- Rule 3 sends the old lorem-ipsum sample posts (`/blog`, `/random/second-post`, `/random/future_post`, `/first-post`, `/third-post`), which are no longer built, to the ML ∪ Systems blog. Add `/first-post` and `/third-post` as equals conditions in the same rule.
- Rule 4 folds `/page.html` duplicates into the extensionless canonical URL. GitHub Pages serves both forms with status 200, so without it every page has a duplicate. Test it on `/publication.html` and `/resources/paper_deadline_tracker.html` after enabling. Rule 4 needs Dynamic redirects with regex, which the Free plan may not include; skip it if it does not save. The canonical tags already point search engines to the extensionless URL.

## AI crawler and bot policy

- Security, Settings (or Security, Bots): check **AI Crawler and Agent access policies**. Set Search, Agent, and Training to **Allow**.
- Turn **off** "Block AI bots" and the **managed robots.txt** feature. Otherwise Cloudflare prepends its own `Disallow` blocks to `/robots.txt` or answers AI crawlers with 403.
- Bot Fight Mode: keep it off, or make sure it does not challenge Googlebot, bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot.
- Verify after each change:
  - `curl -s https://asadi.io/robots.txt` matches `robots.txt` in this repository.
  - `curl -s -o /dev/null -w "%{http_code}\n" -A "ClaudeBot" https://asadi.io/publication` returns 200.

## Caching

- Caching, Configuration: browser cache TTL "Respect existing headers".
- After a deploy that changes CSS or JS, purge the cache, or bump the `?v=` query in `_includes/head.html`.

## Search consoles (once)

- Google Search Console: add the domain property `asadi.io` (DNS TXT record in Cloudflare) and submit `https://asadi.io/sitemap.xml`.
- Bing Webmaster Tools: import from Google Search Console. Bing also feeds ChatGPT search and Copilot.
