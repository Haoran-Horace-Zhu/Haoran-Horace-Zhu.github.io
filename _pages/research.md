---
layout: page
permalink: /research/
title: Research
description: Publications and preprints in combinatorics, probability, algebra, and mathematical physics.
hide_description: true
nav: true
nav_order: 2
preprints_visible: true # Set to false to hide the list.
infinite_cycles_visible: false # Set to true to restore both infinite-cycle manuscripts.
notes_visible: false # Set to true to restore the collapsible Notes and results section.
---

<section class="research-overview" aria-label="Research interests">
  <p class="research-overview__intro">My research connects combinatorics with probability theory and mathematical physics.</p>
  <div class="homepage-reflection reflection-note research-statement">
    <p>Some areas of mathematics no longer excite me as much as they once did. AI is changing the way we work so quickly, and I find it sad to see us becoming more guarded and less trusting of one another.</p>
    <p>But I’m still happy to talk about the topics below, so please <a href="mailto:haoran.horace.zhu@gmail.com">get in touch</a> if anything catches your interest. I’d also love to explore new directions together, perhaps in a field where theory and experiment go hand in hand.</p>
  </div>
  {% comment %}Temporarily hidden for the October conference; restore alongside the programme pages in _config.yml.{% endcomment %}
  {% if site.research_programmes_visible %}
    <p class="research-overview__programme"><a href="{{ '/research/current/' | relative_url }}">Explore my research programmes</a></p>
  {% endif %}

<div class="research-themes">
  <details class="research-theme">
    <summary>
      <span>Combinatorics</span>
    </summary>
    <p>Cayley graphs, symmetric functions, quadratic forms, and association schemes.</p>
  </details>

  <details class="research-theme">
    <summary>
      <span>Probability Theory</span>
    </summary>
    <p>Markov chains, random walks, the interchange process, the exclusion process, cutoff phenomena, and random partitions.</p>
  </details>

  <details class="research-theme">
    <summary>
      <span>Mathematical Physics</span>
    </summary>
    <p>Vertex-operator calculus, integrable systems, and the boson–fermion correspondence.</p>
  </details>
</div>

<details class="research-other-interests">
  <summary><span>Other interests</span></summary>
  <p>Lie algebras, arithmetic schemes, the Hurwitz composition problem, hypermatrices, quantum determinants, random matrices, and quantum information.</p>
</details>
</section>

<div class="research-bibliography">
<section id="publications" aria-labelledby="publications-heading">
  <header class="research-bibliography__heading">
    <h2 id="publications-heading">Publications</h2>
  </header>
  <div class="research-bibliography__list">
    {% bibliography --template bib_research --query @*[entry_kind=publication] %}
  </div>
</section>

{% if page.preprints_visible %}
  <section id="preprints" class="research-preprints" aria-labelledby="preprints-heading">
    <header class="research-preprints__header">
      <h2 id="preprints-heading" class="research-preprints__label">Preprints</h2>
    </header>
    <div class="research-bibliography__list">
      {% comment %}Only these three manuscripts are currently shown. Other preprints remain in papers.bib.{% endcomment %}
      {% bibliography --template bib_research --group_by none --query @*[key=Zhu2026RandomWalksInterchange||key=Zhu2026InterchangeIndependentWalks||key=Zhu2026SymmetricExclusion] %}
    </div>
  </section>
{% else %}
  <div id="preprints" class="research-preprints">
    <div class="research-preprints__header">
      <h2 class="research-preprints__label">Preprints</h2>
    </div>
  </div>
{% endif %}

<section id="manuscripts-in-preparation" class="research-manuscripts" aria-labelledby="manuscripts-in-preparation-heading">
  <header class="research-bibliography__heading">
    <h2 id="manuscripts-in-preparation-heading">Manuscripts in preparation</h2>
  </header>
  <div class="research-bibliography__list">
    {% if page.infinite_cycles_visible %}
      {% bibliography --template bib_research --group_by none --query @*[entry_kind=manuscript] %}
    {% else %}
      {% bibliography --template bib_research --group_by none --query @*[entry_kind=manuscript&&key!=Zhu2026InfiniteCycles&&key!=ZhuAbsenceInfiniteCyclesZ2] %}
    {% endif %}
  </div>
</section>

{% if page.notes_visible %}
<section id="notes" aria-labelledby="notes-heading">
  <details class="research-notes">
    <summary class="research-bibliography__heading">
      <h2 id="notes-heading">Notes and results <span class="research-notes__status">(not intended for publication)</span></h2>
    </summary>
    <div class="research-bibliography__list">
      {% bibliography --template bib_research --group_by none --query @*[entry_kind=note] %}
    </div>
  </details>
</section>
{% endif %}

<section id="thesis" class="research-thesis" aria-labelledby="thesis-heading">
  <h2 id="thesis-heading">Thesis</h2>
  <div class="research-bibliography__list">
    <ol class="bibliography">
      <li>
        <article class="bib-entry" id="NTUPhDThesis" aria-labelledby="title-NTUPhDThesis">
          <h3 class="bib-entry__title" id="title-NTUPhDThesis">TBD</h3>
          <p class="bib-entry__venue"><em>Nanyang Technological University</em>, 202X</p>
        </article>
      </li>
    </ol>
    {% bibliography --template bib_research --group_by none --query @*[entry_kind=thesis] %}
  </div>
</section>

<p class="research-bibliography__profiles"><a href="https://arxiv.org/a/zhu_h_7.html">arXiv</a><span aria-hidden="true"> · </span><a href="https://scholar.google.com/citations?user=BB5H9Z0AAAAJ">Google Scholar</a></p>
</div>

<link rel="stylesheet" href="{{ '/assets/css/research-bibliography.css' | relative_url | bust_file_cache }}">
<script defer src="{{ '/assets/js/research-bibliography.js' | relative_url }}"></script>
