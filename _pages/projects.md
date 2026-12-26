---
layout: programme
permalink: /projects/
title: Projects
heading: Research programmes
description: A personal account of my work on Hom–Lie algebras and their arithmetic analogues.
nav: true
nav_order: 3
---

<p class="programme-intro">I’m still putting this page together. For each project, I’ll say a little about what drew me to it and what I’ve found so far.</p>

{% assign programmes = site.projects | sort: 'order' %}
<div class="programme-list programme-gallery">
  {% for topic in programmes %}
    <section class="programme-entry programme-preview entry-{{ topic.plate }}" id="{{ topic.slug }}">
      {% include programmes/figure.liquid topic=topic gallery=true %}
      <h2><a href="{{ topic.url | relative_url }}">{{ topic.gallery_title | default: topic.title | escape | replace: 'Hom–Lie', '<span class="paired-name">Hom–Lie</span>' }}</a></h2>
    </section>
  {% endfor %}
</div>
