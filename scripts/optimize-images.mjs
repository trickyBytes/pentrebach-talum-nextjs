/**
 * Makes responsive WebP copies of the photos for the static site.
 *
 *   photos/<dir>/<name>.jpg  →  public/img/opt/<dir>/<slug>-<width>.webp
 *
 * Originals live in photos/ (committed, not served). The copies and
 * app/image-manifest.json are generated: `pnpm images`, also run before dev and build.
 * The custom image loader (app/image-loader.ts) maps `<Image src="/img/<dir>/<name>.jpg">`
 * to these files, so the browser downloads only the width it needs.
 *
 * Widths match images.deviceSizes + images.imageSizes in next.config.js. A photo is
 * never enlarged: widths above its own are skipped and the loader falls back to the
 * largest one made.
 */
import { readdir, mkdir, stat, writeFile } from 'node:fs/promises';
import { join, relative, dirname, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'photos');
const OUT = join(root, 'public/img/opt');
const MANIFEST = join(root, 'app/image-manifest.json');

export const WIDTHS = [256, 384, 640, 828, 1080, 1280, 1600, 2048, 2560];
const QUALITY = 74;

/** "8702441-Stills-interior40(1).jpg" → "8702441-Stills-interior40" */
const slug = (file) => basename(file, extname(file)).replace(/\(\d+\)$/, '').replace(/[^A-Za-z0-9_-]+/g, '-');

async function* walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const p = join(dir, entry.name);
        if (entry.isDirectory()) yield* walk(p);
        else if (/\.(jpe?g|png)$/i.test(entry.name)) yield p;
    }
}

const mtime = (p) => stat(p).then((s) => s.mtimeMs, () => 0);

const manifest = {};
let made = 0;
let skipped = 0;

for await (const file of walk(SRC)) {
    const rel = relative(SRC, file); // popty/8702441-Stills-interior40(1).jpg
    const dir = dirname(rel);
    const { width: origW, height: origH } = await sharp(file).metadata();
    const widths = WIDTHS.filter((w) => w <= origW);
    if (!widths.length || widths[widths.length - 1] < origW) widths.push(origW); // always include full size, capped at the largest WIDTH
    const cap = widths.filter((w) => w <= WIDTHS[WIDTHS.length - 1]);
    const srcTime = await mtime(file);

    const base = `/img/opt/${dir === '.' ? '' : dir + '/'}${slug(rel)}`;
    await mkdir(join(OUT, dir), { recursive: true });

    for (const w of cap) {
        const out = join(OUT, dir, `${slug(rel)}-${w}.webp`);
        if ((await mtime(out)) > srcTime) { skipped++; continue; }
        await sharp(file).resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY, effort: 5 }).toFile(out);
        made++;
    }

    // Keyed by the path components use: /img/<dir>/<original name>
    manifest[`/img/${rel.split('\\').join('/')}`] = { base, widths: cap, width: origW, height: origH };
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`images: ${made} made, ${skipped} up to date, ${Object.keys(manifest).length} photos → public/img/opt`);
