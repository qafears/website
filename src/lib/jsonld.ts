import { SITE_ORIGIN, reader } from './content';

// Structured-data helpers. JSON-LD is technical SEO, not editor content, so it
// lives in code and stays keyed to the canonical origin (tools/seo_check.py
// requires each block to be valid JSON referencing this origin).
const O = SITE_ORIGIN;

export const PERSON_ID = `${O}/#person`;
export const WEBSITE_ID = `${O}/#website`;

// Employer names may appear in visible copy (a shoot title, say) but never in
// structured data; keep in sync with DISALLOWED_IN_HEAD in tools/seo_check.py.
const EMPLOYER_NAMES = /\bwalmart('s)?\b[\s,:]*/gi;

/** Strip employer names from editor text before it goes into JSON-LD. */
export function headSafe(text: string) {
  return text.replace(EMPLOYER_NAMES, '').trim();
}

const settings = await reader.singletons.settings.readOrThrow();

/** The Person node every page carries: who he is, his job, and his profiles. */
export function personMinimal(extra: Record<string, unknown> = {}) {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Quentin Fears',
    url: `${O}/`,
    jobTitle: ['Fashion Stylist', 'Corporate Fashion Leader'],
    image: `${O}/assets/img/hero-portrait.jpg`,
    sameAs: [settings.linkedin, settings.instagram],
    ...extra,
  };
}

export function breadcrumb(items: { name: string; item: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.item,
    })),
  };
}
