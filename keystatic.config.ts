import { config, fields, singleton } from '@keystatic/core';

/**
 * Keystatic content model for quentinfears.com.
 *
 * Every editable string, list, and image path on the site lives here as a form
 * field. The Astro pages read this content at build time via the reader API and
 * render it into the exact same markup the site shipped by hand, so the output
 * (and the SEO / validator invariants) stay intact while the words become
 * no-code-editable at /keystatic.
 *
 * Storage selects automatically:
 *   - `astro dev` (local editing): `local`; edits write the content/ files here.
 *   - any build (the hosted admin): `github`; commits straight to the repo via the
 *     GitHub App, which triggers the GitHub Pages deploy. See docs/hosted-admin.md.
 *
 * This uses `import.meta.env.DEV` (not process.env): Vite inlines it into the
 * browser bundle, so the admin UI picks the right mode client-side. A process.env
 * check would be undefined in the browser and always fall back to local.
 */
const storage = import.meta.env.DEV
  ? ({ kind: 'local' } as const)
  : ({ kind: 'github', repo: 'qafears/website' } as const);

// --- Reusable field groups ---------------------------------------------------

const seo = () =>
  fields.object(
    {
      title: fields.text({ label: 'Browser / search title', validation: { length: { min: 1 } } }),
      description: fields.text({ label: 'Meta description', multiline: true }),
      ogTitle: fields.text({ label: 'Social share title' }),
      ogDescription: fields.text({ label: 'Social share description', multiline: true }),
      ogType: fields.select({
        label: 'Open Graph type',
        options: [
          { label: 'website', value: 'website' },
          { label: 'profile', value: 'profile' },
          { label: 'article', value: 'article' },
        ],
        defaultValue: 'website',
      }),
    },
    { label: 'SEO & social' }
  );

const cta = () =>
  fields.object(
    {
      heading: fields.text({ label: 'Heading' }),
      body: fields.text({ label: 'Body', multiline: true }),
      buttonLabel: fields.text({ label: 'Button label' }),
      buttonHref: fields.text({ label: 'Button link', description: 'e.g. contact' }),
    },
    { label: 'Closing call-to-action' }
  );

/**
 * A drag-and-drop image upload. The admin commits the file into `directory`
 * and stores `publicPath + filename` in the YAML, so the owner adds photos
 * without touching files or git.
 *
 * `publicPath` is deliberately relative, with no leading slash: Keystatic only
 * appends a trailing slash to it, so the stored value matches the relative
 * `assets/img/...` paths the rest of the site uses. A root-absolute path would
 * break the site under the GitHub Pages subpath.
 *
 * Reading is unaffected: the field's reader returns the plain string, so page
 * templates and every path already in the YAML keep working as-is.
 *
 * One caveat, documented in ASSETS.md: for a field inside an array, Keystatic
 * names the uploaded file after the field's position, not the original
 * filename, so gallery uploads arrive with machine names and are worth
 * renaming to something descriptive on the next pass.
 */
const imageUpload = (label: string, subdir = '', description?: string) =>
  fields.image({
    label,
    directory: `public/assets/img${subdir}`,
    publicPath: `assets/img${subdir}`,
    description,
  });

// A photo slot. `src` is a path under the site root (e.g.
// assets/img/hero-portrait.jpg); a missing file falls back to the labeled
// placeholder built from `tag` / `label`.
const photo = (label: string) =>
  fields.object(
    {
      src: imageUpload(
        'Photo',
        '',
        'Drag an image in to upload it, or leave the existing one in place.'
      ),
      alt: fields.text({ label: 'Alt text (accessibility)' }),
      tag: fields.text({ label: 'Placeholder tag (shown until the photo is added)' }),
      label: fields.text({ label: 'Placeholder caption' }),
    },
    { label }
  );

const eyebrowHeadingIntro = () =>
  fields.object(
    {
      eyebrow: fields.text({ label: 'Eyebrow' }),
      heading: fields.text({ label: 'Heading', multiline: true }),
      intro: fields.text({ label: 'Intro', multiline: true }),
    },
    { label: 'Section header' }
  );

const textItem = (label = 'Value') => fields.text({ label });

// An interview Quentin wrote for a magazine (src/components/WrittenInterview.astro).
// The cover photo is optional: show one only when it is Quentin's own work.
const writtenInterview = () => ({
  seo: seo(),
  hero: eyebrowHeadingIntro(),
  source: fields.text({ label: 'Source line', description: 'Where it was published' }),
  cover: fields.object(
    {
      image: photo('Issue cover'),
      caption: fields.text({ label: 'Caption' }),
    },
    { label: 'Issue cover (optional; leave the photo empty to hide it)' }
  ),
  tearsheets: fields.object(
    {
      heading: fields.text({ label: 'Heading', description: 'e.g. From the magazine' }),
      credit: fields.text({ label: 'Credit line', description: 'Who the pages and their photos belong to' }),
      pages: fields.array(
        fields.object({
          src: imageUpload('Page scan', '/gallery', 'A clean scan or photo of the printed page, no watermarks.'),
          alt: fields.text({ label: 'Alt text (accessibility)' }),
          caption: fields.text({ label: 'Caption', description: 'e.g. Page 40' }),
        }),
        { label: 'Pages, in print order', itemLabel: (p) => p.fields.caption.value || 'Page' }
      ),
    },
    { label: 'Tear sheets (the printed pages; leave empty to hide)' }
  ),
  essay: fields.text({ label: 'Opening essay (blank line between paragraphs)', multiline: true }),
  qa: fields.array(
    fields.object({
      question: fields.text({ label: 'Question', multiline: true }),
      answer: fields.text({ label: 'Answer (blank line between paragraphs)', multiline: true }),
    }),
    { label: 'Questions and answers', itemLabel: (p) => p.fields.question.value.slice(0, 60) }
  ),
  cta: cta(),
});

export default config({
  storage,
  ui: {
    brand: { name: 'Quentin Fears site content' },
    navigation: {
      Pages: ['home', 'work', 'archives', 'ideas', 'speak', 'about', 'contact', 'behindTheSeams', 'elgortInterview', 'reynoldsInterview', 'goreskiInterview', 'goodwinInterview', 'duntonInterview'],
      Shared: ['settings', 'galleries'],
    },
  },

  singletons: {
    galleries: singleton({
      label: 'Galleries (lightbox)',
      path: 'content/galleries',
      format: { data: 'yaml' },
      schema: {
        sets: fields.array(
          fields.object({
            key: fields.text({
              label: 'Category key',
              description: 'Referenced by Work-page buttons via data-gallery, e.g. editorial',
            }),
            title: fields.text({
              label: 'Category title',
              description: 'Shown in the lightbox, e.g. Celebrity women',
            }),
            shoots: fields.array(
              fields.object({
                slug: fields.text({
                  label: 'Shoot slug',
                  description: 'Referenced by Work-page tiles via data-shoot, e.g. norman-reedus',
                }),
                title: fields.text({ label: 'Shoot title' }),
                images: fields.array(
                  fields.object({
                    src: imageUpload('Photo', '/gallery', 'Drag an image in to upload it.'),
                    cap: fields.text({ label: 'Caption' }),
                  }),
                  { label: 'Images (first one is the shoot thumbnail)', itemLabel: (p) => p.fields.src.value || 'Image' }
                ),
              }),
              { label: 'Photo shoots', itemLabel: (p) => p.fields.title.value || p.fields.slug.value }
            ),
          }),
          { label: 'Portfolio categories', itemLabel: (p) => p.fields.title.value || p.fields.key.value }
        ),
      },
    }),

    settings: singleton({
      label: 'Site settings',
      path: 'content/settings',
      format: { data: 'yaml' },
      schema: {
        email: fields.text({ label: 'Contact email' }),
        instagram: fields.url({ label: 'Instagram URL' }),
        instagramHandle: fields.text({ label: 'Instagram handle', description: 'e.g. @mrqfears' }),
        linkedin: fields.url({ label: 'LinkedIn URL' }),
        footerBlurb: fields.text({ label: 'Footer blurb', multiline: true }),
        tagline: fields.text({ label: 'Footer tagline' }),
        copyrightName: fields.text({ label: 'Copyright name' }),
        copyrightYear: fields.text({ label: 'Copyright year (fallback)' }),
      },
    }),

    home: singleton({
      label: 'Home page',
      path: 'content/home',
      format: { data: 'yaml' },
      schema: {
        seo: seo(),
        hero: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            role: fields.text({ label: 'Role line' }),
            philosophy: fields.text({ label: 'Intro (leave a blank line between paragraphs)', multiline: true }),
            buttons: fields.array(
              fields.object({
                label: fields.text({ label: 'Label' }),
                href: fields.text({ label: 'Link' }),
                external: fields.checkbox({ label: 'Opens in new tab', defaultValue: false }),
                solid: fields.checkbox({ label: 'Solid (primary) style', defaultValue: false }),
              }),
              { label: 'Buttons', itemLabel: (p) => p.fields.label.value }
            ),
            image: photo('Hero portrait'),
          },
          { label: 'Hero' }
        ),
        proof: fields.array(
          fields.object({
            num: fields.text({ label: 'Number' }),
            title: fields.text({ label: 'Title' }),
            body: fields.text({ label: 'Body', multiline: true }),
          }),
          { label: 'Proof points', itemLabel: (p) => p.fields.title.value }
        ),
        scale: fields.object(
          {
            heading: fields.text({ label: 'Heading' }),
            items: fields.array(
              fields.object({
                figure: fields.text({ label: 'Large text' }),
                detail: fields.text({ label: 'Small text' }),
              }),
              { label: 'Items', itemLabel: (p) => p.fields.figure.value }
            ),
          },
          { label: 'At scale' }
        ),
        belief: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            quote: fields.text({ label: 'Quote (HTML allowed)', multiline: true }),
            cite: fields.text({ label: 'Attribution' }),
          },
          { label: 'The idea' }
        ),
        selectedWork: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            intro: fields.text({ label: 'Intro', multiline: true }),
            cards: fields.array(
              fields.object({
                tag: fields.text({ label: 'Tag' }),
                title: fields.text({ label: 'Title' }),
                body: fields.text({ label: 'Body', multiline: true }),
                href: fields.text({ label: 'Link' }),
                thumbSrc: imageUpload('Photo (optional)', '', 'Shown on top of the card. Blank = a text-only card.'),
                thumbAlt: fields.text({ label: 'Photo alt text' }),
              }),
              { label: 'Cards', itemLabel: (p) => p.fields.title.value }
            ),
            moreLabel: fields.text({ label: 'More link label' }),
            moreHref: fields.text({ label: 'More link target' }),
          },
          { label: 'Selected work' }
        ),
        speakTeaser: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            lead: fields.text({ label: 'Lead', multiline: true }),
            linkLabel: fields.text({ label: 'Link label' }),
            linkHref: fields.text({ label: 'Link target' }),
            image: photo('Reel still'),
          },
          { label: 'Speak teaser' }
        ),
        testimonials: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            items: fields.array(
              fields.object({
                quote: fields.text({ label: 'Quote', multiline: true }),
                name: fields.text({ label: 'Name' }),
                role: fields.text({ label: 'Role' }),
              }),
              { label: 'Quotes', itemLabel: (p) => p.fields.name.value }
            ),
          },
          { label: 'Testimonials' }
        ),
        press: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            logos: fields.array(textItem('Name'), { label: 'Press names', itemLabel: (p) => p.value }),
          },
          { label: 'Press strip' }
        ),
        cta: cta(),
      },
    }),

    work: singleton({
      label: 'Work page',
      path: 'content/work',
      format: { data: 'yaml' },
      schema: {
        seo: seo(),
        hero: eyebrowHeadingIntro(),
        cases: fields.array(
          fields.object({
            tag: fields.text({ label: 'Kicker tag' }),
            title: fields.text({ label: 'Title' }),
            detail: fields.text({ label: 'Detail line (optional)', description: 'e.g. project, place, and dates. Blank = no line.' }),
            image: photo('Case photo'),
            gallery: fields.text({ label: 'Gallery category to open', description: 'A galleries category key, or blank for no button' }),
            meta: fields.array(
              fields.object({
                dt: fields.text({ label: 'Label' }),
                dd: fields.text({ label: 'Value (HTML allowed)', multiline: true }),
              }),
              { label: 'Detail rows', itemLabel: (p) => p.fields.dt.value }
            ),
            footerKind: fields.select({
              label: 'Trailing element',
              options: [
                { label: 'None', value: 'none' },
                { label: 'Attribution note', value: 'note' },
                { label: 'Read-more link', value: 'link' },
              ],
              defaultValue: 'none',
            }),
            footerText: fields.text({ label: 'Note / link text', multiline: true }),
            footerHref: fields.text({ label: 'Link target (for read-more)' }),
          }),
          { label: 'Case studies', itemLabel: (p) => p.fields.title.value }
        ),
        video: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            intro: fields.text({ label: 'Intro', multiline: true }),
            linkLabel: fields.text({ label: 'Button label (optional)', description: 'e.g. Read the interview. Blank = no button.' }),
            linkHref: fields.text({ label: 'Button link', description: 'e.g. behind-the-seams' }),
            items: fields.array(
              fields.object({
                poster: photo('Poster still (vertical, ~1080x1920)'),
                caption: fields.text({ label: 'Caption', multiline: true }),
                permalink: fields.text({
                  label: 'Video permalink',
                  description: 'YouTube or Instagram URL, used as the link when no self-hosted video is set',
                }),
                videoSrc: fields.text({
                  label: 'Self-hosted video path (optional)',
                  description:
                    'e.g. assets/video/clip-x.mp4 (produced by tools/prepare_reel.py). Blank = the poster links out to the permalink instead.',
                }),
              }),
              { label: 'Videos', itemLabel: (p) => (p.fields.caption.value || 'Video').slice(0, 48) }
            ),
          },
          { label: 'Video' }
        ),
        cta: cta(),
      },
    }),

    archives: singleton({
      label: 'Archives page',
      path: 'content/archives',
      format: { data: 'yaml' },
      schema: {
        seo: seo(),
        hero: eyebrowHeadingIntro(),
        sections: fields.array(
          fields.object({
            key: fields.text({
              label: 'Section key',
              description: 'Used by the lightbox, e.g. celebrity. Lowercase, no spaces.',
            }),
            title: fields.text({ label: 'Section title', description: 'e.g. Celebrity' }),
            intro: fields.text({ label: 'Section intro', multiline: true }),
            shoots: fields.array(
              fields.object({
                slug: fields.text({
                  label: 'Shoot slug',
                  description: 'Lowercase, no spaces, e.g. garcelle-beauvais',
                }),
                title: fields.text({
                  label: 'Shoot title',
                  description: 'Shown on the tile, e.g. Garcelle Beauvais',
                }),
                images: fields.array(
                  fields.object({
                    src: imageUpload('Photo', '/gallery', 'Drag an image in to upload it.'),
                    alt: fields.text({ label: 'Alt text (accessibility and image search)' }),
                    cap: fields.text({ label: 'Caption (shown under the photo)' }),
                  }),
                  {
                    label: 'Photos (the first one is the tile)',
                    itemLabel: (p) => p.fields.cap.value || p.fields.src.value || 'Photo',
                  }
                ),
              }),
              {
                label: 'Shoots (each gets one tile on the page)',
                description:
                  'A shoot is one tile: its first photo is the thumbnail, and clicking it opens the rest.',
                itemLabel: (p) => p.fields.title.value || p.fields.slug.value || 'Shoot',
              }
            ),
          }),
          {
            label: 'Sections',
            description: 'A section with no shoots is skipped on the page until you add some.',
            itemLabel: (p) => p.fields.title.value || p.fields.key.value,
          }
        ),
        clients: fields.object(
          {
            label: fields.text({ label: 'Label', description: 'e.g. Selected clients' }),
            names: fields.text({
              label: 'Names, comma separated',
              multiline: true,
              description:
                'Named clients read as plain text on the page, which is what lets a search for one of these names find this site.',
            }),
          },
          { label: 'Selected clients' }
        ),
        footnote: fields.text({ label: 'Closing note', multiline: true }),
        cta: cta(),
      },
    }),

    ideas: singleton({
      label: 'Ideas page',
      path: 'content/ideas',
      format: { data: 'yaml' },
      schema: {
        seo: seo(),
        hero: eyebrowHeadingIntro(),
        timeFeature: fields.object(
          {
            image: photo('TIME feature photo'),
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            pullquote: fields.text({ label: 'Pull quote', multiline: true }),
            attribution: fields.text({ label: 'Attribution' }),
            articleUrl: fields.url({ label: 'Article link', description: 'The TIME article on time.com' }),
            articleHeadline: fields.text({ label: 'Article headline', description: 'As TIME titles it; used in search structured data' }),
            articleAuthor: fields.text({ label: 'Article author' }),
            articlePublished: fields.date({ label: 'Article publish date' }),
            linkLabel: fields.text({ label: 'Link label' }),
            lead: fields.text({ label: 'Lead paragraph', multiline: true }),
          },
          { label: 'TIME feature' }
        ),
        pressFeature: fields.object(
          {
            image: photo('Press feature image'),
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            pullquote: fields.text({ label: 'Pull quote', multiline: true }),
            attribution: fields.text({ label: 'Attribution' }),
            linkLabel: fields.text({ label: 'Button label', description: 'Blank hides the whole feature' }),
            linkHref: fields.text({ label: 'Button link', description: 'e.g. behind-the-seams' }),
            lead: fields.text({ label: 'Lead paragraph', multiline: true }),
          },
          { label: 'Second press feature (under TIME)' }
        ),
        writing: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            items: fields.array(
              fields.object({
                publication: fields.text({ label: 'Publication', description: 'e.g. Visionarios Magazine' }),
                title: fields.text({ label: 'Headline' }),
                dek: fields.text({ label: 'One-line summary', multiline: true }),
                href: fields.text({ label: 'Link', description: 'A page on this site, e.g. arthur-and-sophie-elgort, or a full URL' }),
              }),
              { label: 'Pieces (empty hides the section)', itemLabel: (p) => p.fields.title.value || 'Piece' }
            ),
          },
          { label: 'Writing (pieces by Quentin)' }
        ),
        thesis: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            quote: fields.text({ label: 'Quote (HTML allowed)', multiline: true }),
            cite: fields.text({ label: 'Attribution' }),
          },
          { label: 'Recurring thesis' }
        ),
        notes: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            items: fields.array(
              fields.object({
                title: fields.text({ label: 'Title' }),
                body: fields.text({ label: 'Body', multiline: true }),
              }),
              { label: 'Notes', itemLabel: (p) => p.fields.title.value }
            ),
          },
          { label: 'Notes on style' }
        ),
        reels: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            intro: fields.text({ label: 'Intro', multiline: true }),
            items: fields.array(
              fields.object({
                poster: photo('Poster still (vertical, ~1080x1920)'),
                caption: fields.text({ label: 'Caption / idea', multiline: true }),
                permalink: fields.text({
                  label: 'Instagram permalink',
                  description: 'https://www.instagram.com/p/<code>/, used as the link when no self-hosted video is set',
                }),
                videoSrc: fields.text({
                  label: 'Self-hosted video path (optional)',
                  description:
                    'e.g. assets/video/reel-x.mp4 (produced by tools/prepare_reel.py). Blank = the poster links out to Instagram instead.',
                }),
              }),
              { label: 'Reels', itemLabel: (p) => (p.fields.caption.value || 'Reel').slice(0, 48) }
            ),
          },
          { label: 'Reels' }
        ),
        formats: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            intro: fields.text({ label: 'Intro', multiline: true }),
            items: fields.array(
              fields.object({
                tag: fields.text({ label: 'Tag' }),
                title: fields.text({ label: 'Title' }),
                body: fields.text({ label: 'Body', multiline: true }),
              }),
              { label: 'Formats', itemLabel: (p) => p.fields.title.value }
            ),
          },
          { label: 'Signature formats' }
        ),
        cta: cta(),
      },
    }),

    speak: singleton({
      label: 'Speak page',
      path: 'content/speak',
      format: { data: 'yaml' },
      schema: {
        seo: seo(),
        hero: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            intro: fields.text({ label: 'Intro', multiline: true }),
            buttonLabel: fields.text({ label: 'Button label' }),
          },
          { label: 'Hero' }
        ),
        stage: fields.object(
          {
            youtubeId: fields.text({
              label: 'YouTube video id',
              description: 'Optional — when set, the photo becomes a click-to-play video poster',
            }),
            ariaLabel: fields.text({ label: 'Accessible label' }),
            image: photo('On-stage photo'),
            caption: fields.text({ label: 'Caption', multiline: true }),
          },
          { label: 'On stage' }
        ),
        reel: fields.object(
          {
            youtubeId: fields.text({ label: 'YouTube video id' }),
            ariaLabel: fields.text({ label: 'Accessible label' }),
            image: photo('Reel poster'),
            caption: fields.text({ label: 'Caption', multiline: true }),
          },
          { label: 'Reel' }
        ),
        tv: fields.object(
          {
            youtubeId: fields.text({ label: 'YouTube video id' }),
            ariaLabel: fields.text({ label: 'Accessible label' }),
            image: photo('Segment poster'),
            caption: fields.text({ label: 'Caption', multiline: true }),
          },
          { label: 'National TV segment' }
        ),
        topics: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            intro: fields.text({ label: 'Intro', multiline: true }),
            items: fields.array(
              fields.object({
                title: fields.text({ label: 'Title' }),
                body: fields.text({ label: 'Body', multiline: true }),
              }),
              { label: 'Talk topics', itemLabel: (p) => p.fields.title.value }
            ),
          },
          { label: 'Talk topics' }
        ),
        formats: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            chips: fields.array(textItem('Format'), { label: 'Format chips', itemLabel: (p) => p.value }),
          },
          { label: 'Formats' }
        ),
        media: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            intro: fields.text({ label: 'Intro', multiline: true }),
            episodes: fields.array(
              fields.object({
                href: fields.text({ label: 'Link' }),
                thumbSrc: fields.text({ label: 'Thumbnail path' }),
                thumbAlt: fields.text({ label: 'Thumbnail alt' }),
                tag: fields.text({ label: 'Tag' }),
                title: fields.text({ label: 'Title' }),
                body: fields.text({ label: 'Body', multiline: true }),
              }),
              { label: 'Episodes', itemLabel: (p) => p.fields.title.value }
            ),
            footnote: fields.text({ label: 'Footnote', multiline: true }),
          },
          { label: 'Media credits' }
        ),
        cta: cta(),
      },
    }),

    about: singleton({
      label: 'About page',
      path: 'content/about',
      format: { data: 'yaml' },
      schema: {
        seo: seo(),
        hero: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading (HTML allowed)', multiline: true }),
            intro: fields.text({ label: 'Intro', multiline: true }),
          },
          { label: 'Hero' }
        ),
        portrait: photo('Portrait'),
        prose: fields.text({
          label: 'Biography (HTML allowed)',
          description: 'The story paragraphs. Simple HTML like <strong>, <em>, <span class="drop"> is supported.',
          multiline: true,
        }),
        arc: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow' }),
            heading: fields.text({ label: 'Heading' }),
            items: fields.array(
              fields.object({
                year: fields.text({ label: 'Marker' }),
                title: fields.text({ label: 'Title' }),
                body: fields.text({ label: 'Body (HTML allowed)', multiline: true }),
              }),
              { label: 'Timeline', itemLabel: (p) => p.fields.title.value }
            ),
          },
          { label: 'The arc (timeline)' }
        ),
        lead: fields.object(
          {
            heading: fields.text({ label: 'Heading' }),
            items: fields.array(
              fields.object({
                title: fields.text({ label: 'Title' }),
                body: fields.text({ label: 'Body', multiline: true }),
              }),
              { label: 'Principles', itemLabel: (p) => p.fields.title.value }
            ),
          },
          { label: 'How I lead' }
        ),
        cta: cta(),
      },
    }),

    contact: singleton({
      label: 'Contact page',
      path: 'content/contact',
      format: { data: 'yaml' },
      schema: {
        seo: seo(),
        hero: eyebrowHeadingIntro(),
        inquiries: fields.array(
          fields.object({
            asideTitle: fields.text({ label: 'Aside title' }),
            asideBody: fields.text({ label: 'Aside body', description: 'Blank = a form choice only, not listed beside the form', multiline: true }),
            radioValue: fields.text({ label: 'Form value' }),
            radioLabel: fields.text({ label: 'Form label' }),
          }),
          { label: 'Inquiry types', itemLabel: (p) => p.fields.asideTitle.value }
        ),
        directLine: fields.text({
          label: 'Direct line (HTML allowed)',
          description: 'e.g. Prefer to reach me directly? Email <a href="...">...</a>.',
          multiline: true,
        }),
      },
    }),

    behindTheSeams: singleton({
      label: 'Behind the Seams (interview)',
      path: 'content/behind-the-seams',
      format: { data: 'yaml' },
      schema: {
        seo: seo(),
        hero: eyebrowHeadingIntro(),
        clipping: fields.object(
          {
            image: photo('Clipping'),
            source: fields.text({ label: 'Source line' }),
          },
          { label: 'The feature' }
        ),
        qa: fields.array(
          fields.object({
            question: fields.text({ label: 'Question', multiline: true }),
            answer: fields.text({ label: 'Answer (blank line between paragraphs)', multiline: true }),
            quote: fields.text({
              label: 'Pull quote after this answer (optional, HTML allowed)',
              multiline: true,
            }),
            photos: fields.array(
              fields.object({
                image: photo('Photo'),
                caption: fields.text({ label: 'Caption' }),
              }),
              { label: 'Photos after this answer (pairs work best)', itemLabel: (p) => p.fields.caption.value || 'Photo' }
            ),
          }),
          { label: 'Questions and answers', itemLabel: (p) => p.fields.question.value.slice(0, 60) }
        ),
        watch: fields.object(
          {
            label: fields.text({ label: 'Button label' }),
            href: fields.text({ label: 'Button link', description: 'e.g. work#on-the-floor' }),
          },
          { label: 'Closing link' }
        ),
        cta: cta(),
      },
    }),

    elgortInterview: singleton({
      label: 'Writing: The Painter and the Light (Elgort)',
      path: 'content/elgort-interview',
      format: { data: 'yaml' },
      schema: writtenInterview(),
    }),

    reynoldsInterview: singleton({
      label: 'Writing: Supreme Force (Marcellas Reynolds)',
      path: 'content/reynolds-interview',
      format: { data: 'yaml' },
      schema: writtenInterview(),
    }),

    goreskiInterview: singleton({
      label: "Writing: It's a Brad Brad World (Brad Goreski)",
      path: 'content/goreski-interview',
      format: { data: 'yaml' },
      schema: writtenInterview(),
    }),

    goodwinInterview: singleton({
      label: "Writing: The Power of Gold (Alicia Goodwin)",
      path: 'content/goodwin-interview',
      format: { data: 'yaml' },
      schema: writtenInterview(),
    }),

    duntonInterview: singleton({
      label: "Writing: The Avenues of Design (I'sha Dunton)",
      path: 'content/dunton-interview',
      format: { data: 'yaml' },
      schema: writtenInterview(),
    }),
  },
});
