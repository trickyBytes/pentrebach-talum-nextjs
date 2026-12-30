/**
 * Custom next/image loader for the static export (see next.config.js).
 * next/image asks for a width per srcset entry; this returns the smallest
 * pre-made WebP at least that wide (scripts/optimize-images.mjs), or the
 * largest one if the photo isn't that big. Images not in the manifest
 * (icons, SVGs) are served as they are.
 */
import manifest from './image-manifest.json';

type Entry = { base: string; widths: number[] };
const photos = manifest as Record<string, Entry>;

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
    const entry = photos[src];
    if (!entry) return src;
    const w = entry.widths.find((x) => x >= width) ?? entry.widths[entry.widths.length - 1];
    return `${entry.base}-${w}.webp`;
}

/** URL of a pre-made width, for places next/image can't reach (CSS backgrounds). */
export function photoUrl(src: string, width: number) {
    return imageLoader({ src, width });
}
