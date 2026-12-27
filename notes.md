---
title: Notes
layout: full_width
sitemap: false # remove this line with the first note
seo_title: "Short Notes on ML Systems and Edge AI | Navidreza Asadi"
description: "Short technical notes by Navidreza Asadi on machine learning systems, decentralized learning, containers, and autoscaling, each with a permanent link."
---
{% assign notes = site.notes | sort: "date" | reverse %}
<div class="page-prose">
<p>Short notes on machine learning and systems. <a href="/notes/feed.xml">Feed</a>.</p>
{% if notes.size == 0 %}
<p>No notes yet.</p>
{% else %}
<ol class="entry-list" reversed>
{% for n in notes %}
  <li id="{{ n.slug }}">
    <h2><a href="{{ n.url | relative_url }}">{{ n.title }}</a></h2>
    <div class="entry-date"><time datetime="{{ n.date | date_to_xmlschema }}">{{ n.date | date: "%B %-d, %Y" }}</time>{% for t in n.tags %} <span class="chip">{{ t }}</span>{% endfor %}</div>
    {{ n.content }}
  </li>
{% endfor %}
</ol>
{% endif %}
{% include subscribe-box.html %}
</div>
