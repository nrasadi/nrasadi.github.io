---
title: Resources
layout: full_width
seo_title: "Open-Source Tools for Research and Teaching | Navidreza Asadi"
description: "Open-source software and free browser tools by Navidreza Asadi: container image updates, Kubernetes autoscaling, TinyML, plus a paper deadline tracker and grading sheets."
---

{%- assign icons = "project:fas fa-globe,code:fab fa-github,demo:fas fa-play-circle,paper:fas fa-file-alt,app:fas fa-external-link-alt,example:fas fa-table,pdf:fas fa-file-pdf,data:fas fa-database" | split: "," -%}
{%- assign labels = "project:Project page,code:Code,demo:Demo,paper:Paper,app:Open,example:Example,pdf:PDF,data:Data" | split: "," -%}
<div class="page-prose resource-page">

<nav class="resource-jump" aria-label="On this page">
{% for g in site.data.resources %}{% if g.hidden %}{% continue %}{% endif %}<a href="#{{ g.id }}">{{ g.title }} <span>{{ g.items.size }}</span></a>{% endfor %}
</nav>

{% for g in site.data.resources %}{% if g.hidden %}{% continue %}{% endif %}
<section class="resource-group" id="{{ g.id }}" aria-labelledby="{{ g.id }}-title">
  <h2 id="{{ g.id }}-title">{{ g.title }}</h2>
  {% if g.intro %}<p class="resource-intro">{{ g.intro }}</p>{% endif %}
  <div class="{% if g.compact %}resource-rows{% else %}resource-grid{% endif %}">
  {% for it in g.items %}
    <article class="resource-card" id="{{ it.name | slugify }}">
      <header><h3>{{ it.name }}</h3>{% if it.tag %}<span class="resource-tag">{{ it.tag }}</span>{% endif %}</header>
      <p class="resource-desc">{{ it.desc }}</p>
      {% if it.points %}<ul>{% for pt in it.points %}<li>{{ pt }}</li>{% endfor %}</ul>{% endif %}
      <div class="resource-links">
      {% for l in it.links %}
        {%- assign ic = "fas fa-link" -%}{%- assign lb = l.type -%}
        {%- for pair in icons -%}{%- assign kv = pair | split: ":" -%}{%- if kv[0] == l.type -%}{%- assign ic = kv[1] -%}{%- endif -%}{%- endfor -%}
        {%- for pair in labels -%}{%- assign kv = pair | split: ":" -%}{%- if kv[0] == l.type -%}{%- assign lb = kv[1] -%}{%- endif -%}{%- endfor -%}
        <a href="{{ l.url | relative_url }}"><i class="{{ ic }}" aria-hidden="true"></i> {{ l.label | default: lb }}</a>
      {% endfor %}
      </div>
    </article>
  {% endfor %}
  </div>
</section>
{% endfor %}

</div>

{% include subscribe-box.html %}
