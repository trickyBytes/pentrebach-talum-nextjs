# Pentrebach Talum — Claude Context

## Project
**Start each session by reading `PLAN.md`** (the persistent plan of action) and update it as work progresses.

Recreating https://pentrebach-cottages.webflow.io/ section by section in Next.js.
Welsh coastal property rental site. Main property: **Y Popty** cottage, Eryri (Snowdonia).

## Tech stack
- Next.js 14.2.5, App Router, TypeScript
- SCSS (7-1 pattern, `styles/` dir), imported via `styles/main.scss`
- pnpm
- **Static export** (`output: 'export'` in `next.config.js`): no API routes, server actions, middleware or image optimisation. Anything dynamic (booking, contact form) goes through a third-party service from the browser. `next build` → `out/`
- Don't run `next build` while `next dev` is running: they share `.next/`
- **Hosting: Firebase Hosting**, project `pentrebach` (the owner's own Google account; gcloud's default project on this machine is unrelated, so always pass `--project pentrebach`). `pnpm release` builds and deploys; live at https://pentrebach.web.app. Pages are `noindex` unless built with `NEXT_PUBLIC_ALLOW_INDEXING=true` (only for the real launch). Firebase CLI runs via `NODE_USE_SYSTEM_CA=1 npx firebase-tools …` (lets Node use the OS certificate store; needed where HTTPS is inspected)
- Experiment routes live in `app/experiments/*/page.dev.tsx`: served by `next dev` only, never built. Reference files (floor plan, isometric example, standalone HTML drawings) are in `reference/`, not `public/`
- Dev server runs on **port 3001** (not 3000 — 3000 is taken by something else): `pnpm dev`
- **Photos are responsive WebP**: originals in `photos/<dir>/` (committed, not served); `scripts/optimize-images.mjs` (run by `pnpm dev`, `pnpm build`, or `pnpm images`) writes `public/img/opt/` (gitignored) in widths 256–2560 plus `app/image-manifest.json` (committed). The custom loader `app/image-loader.ts` makes `<Image src="/img/popty/…jpg" sizes=…>` list those widths, so the browser picks one for its screen. Always give `<Image>` an accurate `sizes`. New photo: drop it in `photos/`, run `pnpm images`. CSS backgrounds must point at `/img/opt/...-<width>.webp` themselves (see `_hero.scss`)

## Architecture
- `body` has className `"container"` — this is the CSS grid root
- Grid columns: `[full-start] minmax(6rem,1fr) [center-start] repeat(8, [col-start] minmax(min-content,14rem) [col-end]) [center-end] minmax(6rem,1fr) [full-end]`
- Each section uses `grid-column: full-start / full-end` to span full width
- `.container > *` has `padding: 40px; font-size: 3rem` as a base — every section must override `padding` and `font-size: inherit`
- Header is `position: fixed`, height `8rem`, z-index 100
- Use CSS Grid for layout where possible (user preference)
- BEM naming throughout SCSS

## Key SCSS variables (`styles/_base.scss`)
```scss
$color-primary:      #c69963;
$color-secondary:    #101d2c;   // dark navy — used for hero gradient, footer bg
$color-grey-light-1: #f9f7f6;
$color-grey-light-2: #aaa;
$color-grey-dark-1:  #54483A;
$color-grey-dark-2:  #6D5D4B;
$color-bg:           #f1f1ed;   // off-white page background (body, header)
$color-bg-2:         #8a968f;   // sage green — header book btn, mobile menu book btn
$color-bg-3:         #d4d6ce;   // light sage — location section bg
$font-primary:  var(--font-karla), sans-serif;      // next/font variable set on <html> in layout.tsx
$font-display:  var(--font-cormorant), serif;
```

## Sections — status

### Done
| Section   | Component / markup location | SCSS file |
|-----------|----------------------------|-----------|
| Header    | `app/components/Header.tsx` + `layout.tsx` | `styles/_header.scss` |
| Hero      | `app/page.tsx` (inline)    | `styles/_hero.scss` |
| Intro     | `app/page.tsx` (inline)    | `styles/_intro.scss` |
| Location  | `app/page.tsx` (inline)    | `styles/_location.scss` |
| Story / Welcome | `app/components/Story.tsx` | `styles/_story.scss` |
| Cottages available | `app/components/CottagesAvailable.tsx` | `styles/_cottages.scss` |
| The grounds | `app/components/Grounds.tsx` | `styles/_grounds.scss` |
| Cottage pages | `app/components/CottagePage.tsx`, data in `app/data/` (`/popty`, `/llaethdy`) | `styles/_property.scss`, `styles/_gallery.scss` |
| FAQ | `app/faq/page.tsx`, content `app/data/faq.ts` | `styles/_faq.scss` |
| Contact | `app/contact/page.tsx`, `app/components/ContactForm.tsx`, `app/data/contact.ts` | `styles/_contact.scss` |
| Booking (Smoobu embed) | `app/book/page.tsx`, `app/components/SmoobuBooking.tsx`, config `app/data/booking.ts` | `styles/_book.scss` |
| Footer    | `app/components/Footer.tsx` + `layout.tsx` | `styles/_footer.scss` |

### Not yet built
See **`PLAN.md`** for the remaining sections, ordered work, and open questions.
(The Y Popty card is part of the Hero, so it's already done.)

## Known issues / parked
- **Hero portrait mobile (Pixel 7, ~412px wide)**: content (title, price, features) goes
  off-screen at the bottom. Multiple attempts with `align-content: end`,
  `grid-template-rows: minmax(0,1fr) auto`, `height: calc(100dvh - 8rem)` — none fully
  solved. Current state uses `grid-template-rows: minmax(0,1fr) auto` at ≤767px with
  `height: calc(100svh - 8rem)` and `grid-row: 2` on `__content`. Parked for now.
  - 2026-12-30: switched `dvh` → `svh` (dvh resized the hero as the phone's address bar hid/showed, so the page jumped on scroll) and fixed the title/price overlap at ≤479px. At 360×740 and 412×860 everything now fits; recheck on a real phone before closing this.
  - Use `svh`, not `dvh`, for any full-screen-height section

## Nav links (single source of truth)
Defined once in `Header.tsx` as `navLinks` array, mapped for both desktop nav and mobile
menu. Footer uses its own `footerLinks` array (adds "Home", omits nothing).

## Assets
Photos: see Tech stack (originals in `photos/`). Icons and template images are in `public/img/`, downloaded from the Webflow CDN. Filenames match CDN
slugs. One rename done: `66a8c4268dad82efb9a0c13e_Logo%20(1).png` →
`66a8c4268dad82efb9a0c13e_Logo.png` (URL-encoded space caused 404).

### Key image files
| File | Used in |
|------|---------|
| `photos/hero/66a8d6ba4ae614fdfb196d56_main3.jpg` | Hero background (served as `/img/opt/hero/…-<width>.webp`) |
| `66a8c7937c866a2d20f76479_nav_logo.png` | Unused (original header logo; header and footer now use the text `Wordmark` component) |
| `66a8c4268dad82efb9a0c13e_Logo.png` | Unused (template "Tulum" logo; footer now uses the text `Wordmark` component, `styles/_wordmark.scss`) |
| `66a8c4268dad82efb9a0c0c5_Shade.png` | Intro section background decoration |
| `66a8c4268dad82efb9a0c0a3_Intro-2.png` etc. | Intro item icons |
| `66a8c4268dad82efb9a0c08e_Hero-1.png` etc. | Hero feature icons |
| `66a8c4268dad82efb9a0c139_Map-2.png` etc. | Location cards (Map-1 through Map-5) |

## Webflow reference
https://pentrebach-cottages.webflow.io/ — use this to match layout, spacing, and copy.
The template origin is a Tulum/Mexico resort template by Pablo Ramos — some placeholder
content (cenote, airport, etc.) has been replaced with Welsh equivalents.
