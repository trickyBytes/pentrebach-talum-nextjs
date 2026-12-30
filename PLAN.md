# Pentrebach Talum — Plan of Action

Living plan for recreating https://pentrebach-cottages.webflow.io/ in Next.js.
Update this file as work progresses: tick boxes, add notes, and keep the
"Next up" pointer current so any session can pick up where the last left off.

**Next up:** decide About / Blog scope; Pricing / Reviews once real content arrives. (Custom domain parked: the site lives at https://pentrebach.web.app for now), then decide About / Blog scope; Pricing / Reviews once real content arrives

---

## Conventions (apply to every section)
- Section markup inline in `app/page.tsx` unless it's reused or large → then `app/components/<Name>.tsx`
- One SCSS partial per section in `styles/`, imported in `styles/main.scss`, BEM naming
- Section spans `grid-column: full-start / full-end`; override base `padding` and set `font-size: inherit`
- Layout with CSS Grid where possible
- Download images from the Webflow CDN into `public/img/`, keeping CDN slug filenames
  (base: `https://cdn.prod.website-files.com/66a8c4268dad82efb9a0bfe7/`). Rename any with `%20` / spaces.
- Replace Tulum/Caribbean template copy with Welsh/Eryri equivalents as we go
- Check at desktop, tablet (~768px) and mobile (~412px) before ticking off
- Each section is its own commit

## Homepage section order (Webflow reference)
1. Header ✅
2. Hero (incl. Y Popty card: title, £300 price, CTA, 3 features) ✅
3. Intro (3 blocks: Sea Views / Our Properties / Activities) ✅
4. Story / Welcome ✅ ("welcome to paradise", map image + vertical bg image)
5. Amenities → built as **The grounds** ✅
6. Pricing
7. Reviews
8. Logos ("As seen on")
9. Location (distance cards) ✅
- Added (not on the Webflow site): **Cottages available** between Intro and Location ✅ → `app/components/CottagesAvailable.tsx`, `styles/_cottages.scss`, after the template's "Units Available for Booking"; Intro "Our Properties" → `#cottages`
10. Footer ✅

---

## Phase 1 — Remaining homepage sections

### [x] Story / Welcome → `app/components/Story.tsx`, `styles/_story.scss`
- Sage band (darkened to #6a786f for text contrast), text + framed red-gate photo + "10 minute walk to the beach" link to `#getting-there` (Location), tall lane photo drifting on scroll
- [ ] Owners to check the copy

#### Original notes
- Eyebrow "welcome to paradise", heading (template: "Enjoy the Most Paradisiac Rental In the Caribbean" → rewrite for Eryri), body copy
- Images: `Maps.png`, `Bg-vertical.jpg`; CTA "Access to the beach" → rewrite
- Likely two-column: image collage + text

### [x] Amenities → built as "The grounds": `app/components/Grounds.tsx`, `styles/_grounds.scss`
- 3 × 3 checkerboard of grounds photos (`photos/house-grnds/`) and text tiles (Views, Gardens, Play, Parking) with inline line icons; photos drift inside their tiles on scroll (`ParallaxGroup.tsx` sets `--parallax` -1…1; works in all browsers, off for reduced motion); `id="amenities"` for the Intro link
- [ ] Owners to check the tile copy (slides, rounders field and parking are read from the photos and Intro text)
- Unused photos for later: exterior19 (blue door), 21 (red gate), 22 (conservatory door), 24 (house and drive), 27 (tree-lined lane)

#### Original notes
- Eyebrow "AMENITIES", heading "Find the Best Amenities"
- 3 image+text blocks (probably alternating): Amenities / Living / Luxury
- Images: `Amenities-bg.jpg`, `Amenities.png`, `Amenities-2.png`, `Amenities-3.png`, `Icon-L.png`, `Icon-R.png`
- Add `id="amenities"` so the Intro "learn more" link works

### [ ] Pricing  → `styles/_homes.scss` (empty partial exists; rename to `_pricing.scss`?)
- Eyebrow "Pricing", heading "Simple, transparent pricing"
- 3-card grid, middle card has a "Popular!" badge, "Includes" list with check/cross icons, "Book now!" CTA
- Images: `Hero-bg.jpg`, `check.png`, `cross (1).png` (rename)
- Drive the cards from a data array (tier, price, features with included: bool)
- **Decision needed:** template uses $199/$299/$599 usd and the hero uses £300 gbp. What are the real tiers/prices?
- Add `id="pricing"` for the Intro "learn more" link

### [ ] Reviews  → `styles/_reviews.scss` (new)
- Heading "What People Say About Us", `Reviews.png` icon
- 6 cards: quote, body, 5 stars (`Star.png`), 2 tag pills with icons, "Book today" CTA, `Reviews-bg.jpg`
- Drive from a data array. Grid vs carousel still to decide (check the live site)
- **Decision needed:** real reviews, or placeholder for now?

### [ ] Logos  → `styles/_logos.scss` (new)
- "As Seen on Exclusive Review Sites" + 3 logos (`Logo.png`, `Logo-2.png`, `Logo-3.png`)
- Watch for filename clash with the existing footer `66a8c4268dad82efb9a0c13e_Logo.png`

## Phase 2 — Fixes and polish
- [x] Footer logo → `app/components/Wordmark.tsx` (text wordmark, sharp at any size, takes its colour from the parent)
- [x] Header logo → `Wordmark` too, same size as the footer (2.6rem, 2.2rem on phones)
- [x] Homepage hero card now reads Popty's name, price and facts from `app/data/popty.ts` (was template copy: "Mountain View", "Concierge 24 hours")
- [x] **Image optimisation**: originals moved to `photos/`; `scripts/optimize-images.mjs` (sharp) makes WebP at 256–2560 px, custom loader `app/image-loader.ts` fills `srcset`, hero background picks a width by media query. Measured homepage download: phone (412px @2.6x) 1.6 MB, laptop 1x 0.7 MB, Retina 2 MB (was ~17 MB of originals)
- [ ] CI must `pnpm install` (sharp is a dev dependency) and run `pnpm build`, which makes the images
- [x] Name is one word, **Pentrebach** (user: Welsh "pentre" village + "bach" small; one word preferred), including the logo. Exception: the contact directions quote the drive sign as 'Pentre Bach Holiday Cottages'. Check what the sign says
- [ ] Social preview image: needs `metadataBase` (the live domain) and an `openGraph.images` photo
- [ ] Hero mobile portrait (~412px): content runs off the bottom (see CLAUDE.md "Known issues"). 2026-12-30: fits at 360×740 and 412×860 in headless Chrome after the fixes below; confirm on a real phone
- [x] Page jumped on phones when scrolling: hero heights used `dvh`, which changes as the address bar hides/shows; now `svh` (homepage and cottage heroes)
- [x] Homepage hero title and price overlapped at ≤479px
- [ ] Remove the empty `_sidebar.scss` (and `_homes.scss` if Pricing gets its own partial) and their imports; `_gallery.scss` is now used
- [x] Intro "Our Properties" learn-more link → `#cottages`
- [x] Header "Book Now!" → `/book` (Smoobu booking tool, see Phase 3)
- [ ] Accessibility pass: alt text, heading order, focus states, colour contrast
- [ ] Swap `<img>` for `next/image` where it helps
- [x] Page titles and descriptions: site default / homepage in `app/layout.tsx` (was "Create Next App"); every page sets its own

## Phase 3 — Other pages (scope TBD)
### [x] Y Popty cottage page → `app/popty/page.tsx`, content in `app/data/popty.ts`, `styles/_property.scss` + `styles/_gallery.scss`
- Page layout is shared: `app/components/CottagePage.tsx` takes a `Cottage` (`app/data/cottage.ts`), an optional whole-house drawing and the room vignettes
- Sections: photo hero with price + facts, overview, photo gallery (lightbox), room-by-room isometric drawings, amenities, booking (Smoobu embed)
- Styled from the Tulum style guide CSS (Karla 1.7rem body in #6e7a73, Cormorant headings, uppercase eyebrows, sage buttons)
- Homepage hero "book today!" → `/popty#book`; Intro "Our Properties" → `/popty`
- [ ] Owners to check the drafted copy, captions and amenities list (written from the photos)
- [x] Booking: the enquiry form is replaced by the Smoobu booking tool (`app/components/SmoobuBooking.tsx`, config in `app/data/booking.ts`)
- [x] Smoobu groups: Llaethdy 1120369, Popty 1120372 (confirmed by user); each cottage page shows only its own cottage
- [ ] Drawings are imported from `app/experiments/popty-svg/`; move to `app/components/` if they stay

### [x] Llaethdy cottage page → `app/llaethdy/page.tsx`, content in `app/data/llaethdy.ts`
- Sleeps 4 (double upstairs + bunk room), same £300 weekend price as Popty (confirmed by user)
- Room vignettes from the right-hand plans in `reference/floor_plan.png`: `app/experiments/popty-svg/llaethdy.tsx` (plan, furniture from the photos, `LLAETHDY_ROOMS`)
- [ ] Owners to check the drafted copy, captions and amenities
- [ ] No whole-house drawing yet: the footprint isn't a rectangle (conservatory bay to the north, bathroom out to the south) and the first floor only covers the west part; `RoomLayer` needs floor outlines first
- Linked from the homepage "Cottages available" section

The Webflow nav links to: `/about-us`, `/faq`, `/blog`, `/contact-us`.
Template-only pages (style guide, licensing, changelog, instructions, 401/404) are not needed.
- [ ] Decide which pages are in scope
- [x] Booking page → `app/book/page.tsx`, `styles/_book.scss`: Smoobu tool for both cottages, the same embed as the old site's `book.html`
- [x] Contact page → `app/contact/page.tsx`, `app/components/ContactForm.tsx`, details in `app/data/contact.ts`, `styles/_contact.scss`: form, contact cards (email, address, book, FAQ), directions by car/train from the old site, Google map
- [ ] Contact form posts to Formspree (static site, so no server route). **To switch it on:** create a Formspree form sending to the owners' inbox, then build with `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT=https://formspree.io/f/<id>`. Until then the form opens the visitor's email app (mailto)
- [ ] No phone number on the contact page (the old site only gives mobiles in the T&Cs, for the fire alarm). Add one?
- [x] FAQ page → `app/faq/page.tsx`, questions in `app/data/faq.ts`, `styles/_faq.scss`: 11 questions from the old `faqs.html` in 3 groups (Booking / Your stay / Getting here), native `<details>` accordions, FAQPage structured data, "Still have a question?" band
- [ ] Owners to check the FAQ figures are still right (£60 deposit, £20 per dog, shop and pub hours)
- [ ] Terms and conditions page: the FAQ deposit answer mentions them; old site has `terms-and-conditions.html`
- Bell tents (old site's `book_bell.html`): not wanted on the new site (user)
- Smoobu takes payment, so booking copy says "book and pay online"

## Deployment (static)
- `next.config.js`: `output: 'export'`, `trailingSlash: true`, `images.unoptimized`. `pnpm build` writes the site to `out/` (checked: every page prerenders and serves as plain files)
- Upload `out/` to the bucket. Index document `index.html`, error document `404.html`
- GCS website bucket, or S3 *website endpoint*, resolves `/contact/` → `contact/index.html` and redirects `/contact` → `/contact/` on its own
- CloudFront in front of a private S3 bucket (REST origin with OAC) does **not** do that: it needs a small CloudFront Function that appends `index.html` to paths ending in `/` (and adds `/` to extensionless paths)
- Build-time env: `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` (Formspree URL; public, safe to commit to CI config)
- [x] Experiments out of the build: their pages are `page.dev.tsx` (only routes in `next dev`, via `pageExtensions` in `next.config.js`); the floor plan, example and standalone HTML drawings moved from `public/` to `reference/` (not served)
- [x] Hosting: **Firebase Hosting** (Google's static hosting; HTTPS + CDN included, free Spark plan), chosen over a bare GCS bucket because a bucket can't do HTTPS on a custom domain without a paid load balancer
  - Google Cloud project `pentrebach`; Firebase added 2026-12-30. Use the owner's own Google account for the Firebase CLI, and check gcloud/firebase aren't pointed at an unrelated project
  - Live at https://pentrebach.web.app. Config: `firebase.json` (serves `out/`, trailing slashes, caching: pages revalidate, `/img` 1 week, `/_next/static` 1 year) and `.firebaserc`
  - Deploy: `pnpm release` (build + `firebase-tools deploy` via npx). The script sets `NODE_USE_SYSTEM_CA=1` so Node trusts the OS certificate store (needed on networks that inspect HTTPS; harmless elsewhere)
- [ ] **Parked (user, 2026-12-30)** Custom domain: add `new.pentrebach.com` in Firebase console → Hosting → Add custom domain, put its DNS records in GoDaddy (registrar and DNS for pentrebach.com, nameservers ns07/ns08.domaincontrol.com); later move `pentrebach.com` and `www` (both currently point at the old site's server)
- [ ] CI deploy (GitHub Action `FirebaseExtended/action-hosting-deploy` with a service account), optional
- [x] Search engines blocked until launch: every page has `noindex, nofollow` (`app/layout.tsx`). **At launch:** build with `NEXT_PUBLIC_ALLOW_INDEXING=true` (e.g. in the release script) to remove it

## Experiments
### [~] Isometric Ty Popty interior
Geometry for both versions: `tyPoptyPlan.ts`, walls auto-traced from `reference/floor_plan.png` (~90 px/m), then tidied by hand.

- **SVG illustration (preferred style)**: branch `experiment/popty-iso-svg`, route `/experiments/popty-svg`
  - No dependencies. Small isometric engine in `iso.ts` (projection, three-tone face shading, topological depth sort)
  - `scene.tsx` turns the plan + furniture into boxes; floor decoration (planks, rugs, sunlight, shadows) drawn in plan space
  - Controls: floor view, wall cut height, labels, plan-style tops, sunlight; export SVG / PNG
  - URL params: `?view=ground|first|both&labels=0&tops=0&sun=0&cut=1.2`
- **Per-room vignettes (closest to isometric.png)**: same branch, route `/experiments/popty-rooms`, static export `reference/ty-popty-rooms.html`
  - `rooms.tsx`: one cut-away per room, rotated so windows/fireplace/headboard sit on the two back walls; back walls drawn flat in their own plane (`wallMatrix`)
  - Finishes from the photos in `photos/popty/`: whitewash/plaster, brick inglenook + stove, stone patch, checker tiles, carpets/slate/oak floors, floral curtains, sash windows, beams, pictures
  - Per room in the `ROOMS` array: rect, rotation, flooring, walls, curtains, decor, recesses (inglenook/alcove), `wallT`
  - Photo mapping: interior35 (bunks) → Bedroom 1 (NW), interior36 → Bedroom 2, interior42 (fireplace) → Bedroom 3 (SE); confirmed by user
  - Artifact: https://claude.ai/artifact/D7X2QWy4aqiVFPQyREdgfQ (private)
- **Both floors in the vignette style**: route `/experiments/popty-house`, `house.tsx`
  - Each floor is a whole-floor `RoomDef` (rot 1: back walls = south with inglenook + west with windows) rendered by `RoomLayer`; inner walls cut at 1.0 m, front walls at 0.35 m, first floor lifted 7.2 m
  - `adjust` drops parts left floating by the cut walls and cuts the main stair at 1.3 m
  - Also at the top of `reference/ty-popty-rooms.html` (builder takes the house DOM dump as a third argument)
- **Three.js version (banked)**: branch `experiment/popty-iso-threejs`, route `/experiments/popty-iso`
- NW ground-floor stair = open pine staircase behind the dining table (photo interior39)
- Llaethdy uses the same engine: `RoomDef.source` points a vignette at another plan + furniture; `Opening.at` gives a wall's inner face for non-rectangular plans; `glazed` draws conservatory glazing over a stone dwarf wall; new floors `greywood`, `terracotta`

## Open questions
- Real pricing tiers and currency
- Real review content
- Which secondary pages to build
- ~~Booking~~: decided, Smoobu embed (their API needs server-side HMAC keys and takes no payments)

---

## Log
- **2026-12-30** — Mobile: hero no longer jumps on scroll (svh), title/price overlap fixed.
- **2026-12-30** — First deploy to Firebase Hosting: https://pentrebach.web.app
- **2026-12-30** — Responsive images: WebP widths made at build time, browser picks by screen width and density.
- **2026-12-30** — Pre-launch tidy: hero card from Popty data, site title/description, experiments out of the build.
- **2026-12-30** — Footer logo: template "Tulum" logo replaced with a text version of the Pentre Bach wordmark (`Wordmark.tsx`).
- **2026-12-30** — FAQ page from the old site's questions.
- **2026-12-24** — Static export set up for GCS / S3 hosting; contact form posts to Formspree (endpoint from env, mailto fallback).
- **2026-12-24** — Contact page with mailto form, contact cards, directions and map.
- **2026-12-24** — Bookings: Smoobu booking tool embedded on `/book` and both cottage pages, replacing the enquiry form.
- **2026-12-24** — Homepage Story / Welcome band.
- **2026-12-24** — Homepage "The grounds" section from the outside photos; committed the cottages section (`6cb17d6`).
- **2026-12-24** — Homepage "Cottages available" section (Popty + Llaethdy rows with room drawings).
- **2026-12-24** — Committed the Llaethdy page (`7d84643`).
- **2026-12-24** — Llaethdy page (`/llaethdy`) with room vignettes traced from the plan; cottage pages now share `CottagePage`.
- **2026-12-24** — Committed the Popty page work (`7a197e0`).
- **2026-12-24** — Site background changed from white to the template's off-white #f1f1ed (`$color-bg`).
- **2026-12-24** — Popty page: price, facts and book button moved into the hero (homepage style); separate facts bar removed.
- **2026-12-24** — Y Popty page built; fonts now wired via next/font CSS variables (were falling back to Times).
- **2026-12-24** — Both-floors exploded view in the vignette style; bedroom layouts corrected (bunks NW, double with fireplace SE).
- **2026-12-24** — Room vignettes restyled from the cottage photos.
- **2026-12-24** — Isometric Ty Popty experiment started (see Experiments).
- **2026-12-24** — Plan created. Header, Hero, Intro, Location, Footer were already done (last commit 2026-04-18).
