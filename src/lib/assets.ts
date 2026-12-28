import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import variants from '../data/img-variants.json';

const cache = new Map<string, string>();

/** Append a content hash (?v=) to a public/ path, so a changed file is a new URL. */
export function versioned(path: string): string {
  if (!cache.has(path)) {
    const file = join(process.cwd(), 'public', path);
    const hash = existsSync(file)
      ? createHash('md5').update(readFileSync(file)).digest('hex').slice(0, 8)
      : '';
    cache.set(path, hash ? `${path}?v=${hash}` : path);
  }
  return cache.get(path)!;
}

/** The WebP variant for lightbox index thumbnails (never the full JPEG). */
export function thumbSrc(src: string): string {
  const info = (variants as Record<string, { widths: number[] }>)[src];
  if (!info) return src;
  const width = info.widths.find((w) => w >= 800) ?? info.widths[info.widths.length - 1];
  return versioned(src.replace(/\.jpg$/i, `-${width}.webp`));
}
