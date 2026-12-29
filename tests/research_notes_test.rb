require 'minitest/autorun'
require 'liquid'
require 'yaml'
require 'bibtex'
require_relative '../_plugins/hide-custom-bibtex'

module ResearchNotesTestFilters
  # Keep these template tests independent of Jekyll's full build pipeline.
  def markdownify(value)
    "<p>#{value}</p>"
  end

  def relative_url(value)
    value
  end
end

Liquid::Template.register_filter(ResearchNotesTestFilters)

class ResearchNotesTest < Minitest::Test
  Site = Struct.new(:config)

  def setup
    @template = File.read(File.expand_path('../_layouts/bib_research.liquid', __dir__)).sub(/\A---\n---\n/, '')
    @config = YAML.load_file(File.expand_path('../_config.yml', __dir__))
    @entry = {
      'key' => 'ExampleNote', 'entry_kind' => 'note', 'title' => 'A mathematical note',
      'year' => '2026', 'abstract' => 'A mathematical abstract.',
      'pdf' => 'example-note.pdf', 'bibtex_show' => true,
      'background' => 'I wrote this note while studying an example.',
      'bibtex' => "@misc{ExampleNote,\n  title = {A mathematical note},\n  background = {A personal account.},\n  entry_kind = {note},\n  year = {2026}\n}\n"
    }
  end

  def render(entry = @entry, linked: false)
    archive = [{ 'bib_key' => entry['key'], 'url' => '/papers/example/', 'link_from_research' => linked }]
    Liquid::Template.parse(@template).render!(
      { 'entry' => entry, 'site' => { 'data' => { 'generated_paper_archive' => archive } } },
      registers: { site: Site.new(@config) }
    )
  end

  def test_coauthor_prefix_by_entry_kind
    %w[publication note manuscript preprint thesis].each do |kind|
      entry = @entry.merge('entry_kind' => kind, 'coauthors' => 'Gary Greaves')
      prefix = %w[publication note manuscript].include?(kind) ? 'with' : 'With'
      assert_includes render(entry), %Q{<p class="bib-entry__coauthors">#{prefix} Gary Greaves</p>}
    end
  end

  def test_ntu_thesis_placeholder_precedes_existing_thesis_bibliography
    page = File.read(File.expand_path('../_pages/research.md', __dir__))
    thesis = page[/<section id="thesis".*?<\/section>/m]
    refute_nil thesis
    assert_includes thesis, 'id="title-NTUPhDThesis">TBD</h3>'
    assert_includes thesis, '<em>Nanyang Technological University</em>, 202X'
    assert_operator thesis.index('id="NTUPhDThesis"'), :<, thesis.index('{% bibliography')
    placeholder = thesis[/<article.*?<\/article>/m]
    refute_match(/<a\b|<button\b/, placeholder)
  end

  def test_note_title_is_plain_even_when_archive_is_opted_in
    title = render(linked: true)[/<h3\b.*?<\/h3>/m]
    assert_includes title, 'A mathematical note'
    refute_includes title, '<a '
  end

  def test_existing_archive_title_link_is_preserved
    title = render(@entry.merge('entry_kind' => 'preprint'), linked: true)[/<h3\b.*?<\/h3>/m]
    assert_includes title, 'href="/papers/example/"'
  end

  def test_background_reuses_inline_panel_controls
    html = render
    assert_includes html, 'data-bib-panel="background-ExampleNote"'
    assert_includes html, 'aria-controls="background-ExampleNote" aria-expanded="false">Background</button>'
    assert_includes html, 'id="background-ExampleNote" role="region" aria-label="Background"'
    assert_includes html, '<p>I wrote this note while studying an example.</p>'
    assert_includes html, 'data-bib-panel="abstract-ExampleNote"'
    assert_includes html, 'href="/assets/pdf/example-note.pdf">PDF</a>'
    assert_includes html, 'data-bib-panel="bibtex-ExampleNote"'
  end

  def test_no_empty_background_button
    refute_includes render(@entry.reject { |key, _| key == 'background' }), '>Background</button>'
    refute_includes render(@entry.merge('background' => '')), '>Background</button>'
    refute_includes render(@entry.merge('entry_kind' => 'preprint')), '>Background</button>'
  end

  def test_local_slides_link_uses_pdf_directory
    html = render(@entry.merge('slides' => 'example-slides.pdf'))
    assert_includes html, 'href="/assets/pdf/example-slides.pdf">Slides</a>'
    assert_operator html.index('>PDF</a>'), :<, html.index('>Slides</a>')
  end

  def test_absolute_slides_link_is_preserved
    html = render(@entry.merge('slides' => 'https://example.org/talk.pdf'))
    assert_includes html, 'href="https://example.org/talk.pdf">Slides</a>'
    refute_includes html, '/assets/pdf/https://'
  end

  def test_slides_link_is_absent_without_slides
    refute_includes render, '>Slides</a>'
  end

  def test_slides_are_not_part_of_bibtex_citation
    entry = @entry.merge(
      'slides' => 'example-slides.pdf',
      'bibtex' => @entry['bibtex'].sub("  year = {2026}", "  slides = {example-slides.pdf},\n  year = {2026}")
    )
    citation = render(entry)[/<pre><code>(.*?)<\/code><\/pre>/m, 1]
    refute_includes citation, 'slides'
    assert_includes citation, 'A mathematical note'
  end

  def test_background_is_not_part_of_bibtex_citation
    citation = render[/<pre><code>(.*?)<\/code><\/pre>/m, 1]
    refute_match(/background|personal account|entry_kind/, citation)
    assert_includes citation, 'A mathematical note'
    assert_includes citation, '2026'
  end

  def test_pdf_label_is_preserved_for_researchgate_link
    url = 'https://www.researchgate.net/publication/415311390_Cutoff_for_random_Cayley_graphs_of_finite_groups'
    entry = @entry.merge('entry_kind' => 'preprint', 'pdf' => url, 'url' => url)
    html = render(entry)
    assert_includes html, "href=\"#{url}\">PDF</a>"
    refute_includes html, '>ResearchGate</a>'
    refute_includes html[/<h3\b.*?<\/h3>/m], '<a '
    assert_includes html, 'data-bib-panel="abstract-ExampleNote"'
    assert_includes html, 'data-bib-panel="bibtex-ExampleNote"'
  end

  def test_researchgate_link_is_separate_from_the_hosted_pdf
    url = 'https://www.researchgate.net/publication/417809742_Random_walks_versus_the_interchange_process'
    html = render(@entry.merge('entry_kind' => 'preprint', 'pdf' => 'example-paper.pdf', 'website' => url))
    assert_includes html, 'href="/assets/pdf/example-paper.pdf">PDF</a>'
    assert_includes html, "href=\"#{url}\">Link</a>"
    refute_includes html, "href=\"#{url}\">PDF</a>"
    assert_operator html.index('>PDF</a>'), :<, html.index('>Link</a>')
  end

  def test_other_website_links_keep_their_existing_label
    html = render(@entry.merge('website' => 'https://example.org/paper'))
    assert_includes html, 'href="https://example.org/paper">Website</a>'
  end

  def test_public_preprints_use_local_pdfs_and_keep_their_researchgate_records
    root = File.expand_path('..', __dir__)
    source = File.read(File.join(root, '_bibliography/papers.bib')).sub(/\A---\s*\r?\n.*?^---\s*\r?\n/m, '')
    bibliography = BibTeX.parse(source)
    {
      'Zhu2026RandomWalksInterchange' => ['zhu-random-walks-versus-interchange-process.pdf', '417809742'],
      'Zhu2026InterchangeIndependentWalks' => ['zhu-interchange-process-versus-independent-random-walks.pdf', '417764481']
    }.each do |key, (filename, record)|
      entry = bibliography[key.to_sym]
      assert_equal filename, entry[:pdf].to_s
      assert_equal entry[:url].to_s, entry[:website].to_s
      assert_includes entry[:website].to_s, "researchgate.net/publication/#{record}_"
      assert_equal '%PDF-', File.binread(File.join(root, 'assets/pdf', filename), 5)
    end
  end

  def test_notes_section_has_its_own_query_and_follows_preprints
    page = File.read(File.expand_path('../_pages/research.md', __dir__))
    assert_operator page.index('id="preprints"'), :<, page.index('id="notes"')
    assert_operator page.index('id="notes"'), :<, page.index('id="thesis"')
    section = page[/<section id="notes".*?<\/section>/m]
    refute_nil section
    notes = section[/<details\b.*?<\/details>/m]
    refute_nil notes
    refute_match(/<details[^>]*\bopen\b/, notes)
    summary = notes[/<summary\b.*?<\/summary>/m]
    assert_includes summary, 'Notes and results <span class="research-notes__status">(not intended for publication)</span>'
    assert_includes notes, '--group_by none --query @*[entry_kind=note]'
  end

  def test_preprints_are_visible_without_expanding_a_control
    page = File.read(File.expand_path('../_pages/research.md', __dir__))
    front_matter = YAML.safe_load(page.split(/^---\s*$/)[1])
    assert_equal true, front_matter['preprints_visible']
    section = page[/<section id="preprints".*?<\/section>/m]
    refute_nil section
    assert_includes section, 'aria-labelledby="preprints-heading"'
    assert_includes section, '<h2 id="preprints-heading"'
    refute_match(/<details\b|<summary\b/, section)
  end

  def test_preprints_query_selects_only_the_three_approved_manuscripts
    page = File.read(File.expand_path('../_pages/research.md', __dir__))
    section = page[/<section id="preprints".*?<\/section>/m]
    query = section[/--query (\S+)/, 1]
    source = File.read(File.expand_path('../_bibliography/papers.bib', __dir__)).sub(/\A---\s*\r?\n.*?^---\s*\r?\n/m, '')
    selected = BibTeX.parse(source).query(query)
    assert_equal %w[Zhu2026RandomWalksInterchange Zhu2026InterchangeIndependentWalks Zhu2026SymmetricExclusion], selected.map(&:key)
    assert selected.all? { |entry| entry[:entry_kind].to_s == 'preprint' }
    assert selected.none? { |entry| entry[:arxiv] }
  end

  def test_manuscripts_section_follows_preprints_and_precedes_notes
    page = File.read(File.expand_path('../_pages/research.md', __dir__))
    section = page[/<section id="manuscripts-in-preparation".*?<\/section>/m]
    refute_nil section
    assert_includes section, 'id="manuscripts-in-preparation-heading">Manuscripts in preparation</h2>'
    assert_includes section, '--group_by none --query @*[entry_kind=manuscript]'
    assert_operator page.index('id="preprints"'), :<, page.index('id="manuscripts-in-preparation"')
    assert_operator page.index('id="manuscripts-in-preparation"'), :<, page.index('id="notes"')
  end

  def test_manuscripts_heading_is_flush_left_with_top_and_bottom_rules
    css = File.read(File.expand_path('../assets/css/research-bibliography.css', __dir__))
    section = css[/\.research-manuscripts\s*\{([^}]+)\}/m, 1]
    assert_includes section, 'border-top: 1px solid var(--global-divider-color);'
    assert_includes section, 'border-bottom: 1px solid var(--global-divider-color);'
    assert_includes section, 'margin: 0 0 2.2rem;'
    heading = css[/\.research-manuscripts > \.research-bibliography__heading\s*\{([^}]+)\}/m, 1]
    assert_includes heading, 'display: block;'
    assert_includes heading, 'padding: 0.9rem 0;'
    assert_includes heading, 'text-align: left;'
    title = css[/\.research-manuscripts > \.research-bibliography__heading h2\s*\{([^}]+)\}/m, 1]
    assert_includes title, 'margin: 0;'
    assert_includes title, 'padding: 0;'
    assert_includes title, 'text-align: left;'
  end

  def test_infinite_cycles_is_a_manuscript_with_its_own_hosted_pdf
    root = File.expand_path('..', __dir__)
    source = File.read(File.join(root, '_bibliography/papers.bib')).sub(/\A---\s*\r?\n.*?^---\s*\r?\n/m, '')
    bibliography = BibTeX.parse(source)
    entry = bibliography.query('@*[entry_kind=manuscript]').find { |item| item.key == 'Zhu2026InfiniteCycles' }
    refute_nil entry
    assert_equal 'unpublished', entry.type.to_s
    assert_equal 'Manuscript in preparation', entry[:note].to_s
    assert_equal 'Revision in progress', entry[:additional_info].to_s
    assert_equal 'zhu-infinite-cycles-interchange-process.pdf', entry[:pdf].to_s
    assert_equal '%PDF-', File.binread(File.join(root, 'assets/pdf', entry[:pdf].to_s), 5)
    refute entry[:selected]
    refute entry[:arxiv]
    refute entry[:doi]
    refute entry[:journal]
  end
end
