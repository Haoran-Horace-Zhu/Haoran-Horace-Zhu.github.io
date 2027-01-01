---
layout: programme
permalink: /projects/
title: Projects
heading: Research programmes
description: The Aldous property and spectral gaps, the boson–fermion correspondence, vertex operator representations, Lie algebras and their representations, equiangular lines, association schemes and distance-regular graphs, q-Onsager algebras, the Hurwitz composition problem, and arithmetic Hom–Lie algebras.
nav: true
nav_order: 3
illustrations:
  - title: The Aldous property and spectral gaps
    slug: aldous-type-spectral-gaps
    plate: interchange
    height: 268
    alt: Adjacent labels swap places on the Petersen graph. The red label traces a walk.
    order: 1
  - title: The boson–fermion correspondence
    slug: boson-fermion-correspondence
    plate: partition
    alt: Adding a box to a row of the Young diagram moves the corresponding particle one place to the right.
    order: 3
  - title: Vertex operator representations
    slug: vertex-operator-representations
    plate: vertex
    alt: Each column shows the degrees at a given charge m in the basic representation of affine sl₂. The lowest degree is m².
    order: 4
  - title: Lie algebras and their representations
    slug: lie-algebras-and-their-representations
    plate: weights
    alt: The adjoint representation of sl₃ has six non-zero weights forming a regular hexagon. The double circle at the centre marks the zero weight of multiplicity two.
    order: 5
  - title: Equiangular lines and Seidel matrices
    slug: equiangular-lines
    plate: icosahedron
    alt: The six lines through opposite vertices of a regular icosahedron meet at equal acute angles.
    order: 6
  - title: Association schemes and distance-regular graphs
    slug: association-schemes
    plate: shells
    alt: The distance layers of a four-dimensional cube about a vertex have sizes 1, 4, 6, 4 and 1.
    order: 7
---

{% assign programmes = page.illustrations | concat: site.projects | sort: 'order' %}
<div class="programme-list programme-gallery">
  {% for topic in programmes %}
    <section class="programme-entry programme-preview entry-{{ topic.plate }}" id="{{ topic.slug }}">
      {% include programmes/figure.liquid topic=topic gallery=true %}
      {% capture label %}{{ topic.gallery_title | default: topic.title | escape | replace: 'q-Onsager', '<i>q</i>-Onsager' | replace: 'boson–fermion', '<span class="paired-name">boson–fermion</span>' | replace: 'Hom–Lie', '<span class="paired-name">Hom–Lie</span>' }}{% endcapture %}
      <h2>{% if topic.url %}<a href="{{ topic.url | relative_url }}">{{ label }}</a>{% else %}{{ label }}{% endif %}</h2>
    </section>
  {% endfor %}
</div>
