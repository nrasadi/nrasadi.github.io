---
title: Notes
layout: full_width
seo_title: "Short Notes on ML Systems and Edge AI | Navid Asadi"
description: "Short technical notes by Navid Asadi on machine learning systems, decentralized learning, containers, and autoscaling, each with a permanent link."
---
{% assign notes = site.notes | sort: "date" | reverse %}
<div class="page-prose">
<p>Short notes (100 to 300 words) on machine learning and systems: a result worth remembering, a paper worth reading, or a trick that saved a day. Longer pieces go to <a href="/ml_systems">ML &amp; Sys</a>. A feed is at <a href="/notes/feed.xml">/notes/feed.xml</a>.</p>
{% if notes.size == 0 %}
<p>The first notes are on their way. Until then, the <a href="/ml_systems">ML &amp; Sys articles</a> and the <a href="/publication">publications</a> are the best place to start.</p>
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
