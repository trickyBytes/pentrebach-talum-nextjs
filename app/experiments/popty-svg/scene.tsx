/**
 * Turns the traced Ty Popty plan into isometric drawables: walls, window
 * fills, furniture, plus flat floor-layer decoration (rugs, shadows, sunlight).
 */
import { box, project, darken, lighten, type Bounds, type Drawable } from './iso';
import { DEPTH, EXT, SLAB, STOREY, WIDTH, type Floor, type Opening, type Rect } from './tyPoptyPlan';

export const C = {
  wall: '#f3ece1',
  accent: '#8a968f', // $color-bg-2 sage
  cut: '#101d2c', // $color-secondary navy
  slabEdge: '#e2d7c5',
  glass: '#cfe6ee',
  frame: '#6d5d4b',
  cabinet: '#ebe4d7',
  worktop: '#54483a',
  white: '#f7f5f2',
  teal: '#2f5d5c',
  linen: '#ece6dc',
  sofa: '#a39b90',
  gold: '#c69963',
  leaf: '#5b8a43',
  leafDark: '#3f6a32',
  pot: '#b8643c',
  rug: '#6a6e70',
  dark: '#2a2622',
  stair: '#c98a52',
  slate: '#6a7173',
  tile: '#e4e9e7',
  carpet: '#ddd4c4',
  pine: '#d69a52',
  pineDark: '#a96f35',
  leather: '#2a2a2e',
  red: '#b3262f',
  armchair: '#a52a45',
  darkWood: '#5b3b24',
  runner: '#d9ccb8',
  steel: '#c5cacd',
  lilac: '#c9c2d6',
  quilt: '#f3f1ec',
  greyBed: '#b8bcc5',
};

export type Heading = 'N' | 'S' | 'E' | 'W';
const FIREPLACE = 9999;
export type FlatRect = Rect & { color: string; opacity?: number };

export type SceneOpts = { cut: number; planTops: boolean };

export type FloorScene = {
  drawables: Drawable[];
  shadows: Rect[];
  rugs: FlatRect[];
  sun: [number, number][][];
  glow?: { x: number; z: number };
};

// ─── Builder ─────────────────────────────────────────────────────────────────

export class Builder {
  private seq = 0;
  drawables: Drawable[] = [];
  shadows: Rect[] = [];
  rugs: FlatRect[] = [];
  sun: [number, number][][] = [];
  glow?: { x: number; z: number };

  /** Add loose drawables; each becomes its own group unless one is given. */
  add(...d: Drawable[]) { this.drawables.push(...d.map((x) => ({ ...x, group: x.group ?? this.seq++ }))); }

  /** Add a piece of furniture as one group and give it a soft contact shadow. */
  piece(items: Drawable[], pad = 0.04) {
    const g = this.seq++;
    this.add(...items.map((x) => ({ ...x, group: g })));
    const b = bbox(items);
    this.shadows.push({ x: b.x0 - pad, z: b.z0 - pad, w: b.x1 - b.x0 + pad * 2, d: b.z1 - b.z0 + pad * 2 });
  }
}

function bbox(items: Bounds[]): Bounds {
  return items.reduce(
    (a, b) => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), z0: Math.min(a.z0, b.z0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1), z1: Math.max(a.z1, b.z1) }),
    { x0: Infinity, y0: Infinity, z0: Infinity, x1: -Infinity, y1: -Infinity, z1: -Infinity },
  );
}

// ─── Oriented furniture ───────────────────────────────────────────────────────
// Furniture is described in a local frame centred on its footprint, front facing
// local −z, then rotated to a heading. Only 90° turns, so boxes stay axis-aligned.

export type LBox = { p: [number, number, number]; s: [number, number, number]; color: string; top?: string };

export function orient(cx: number, cz: number, facing: Heading, parts: LBox[]): Drawable[] {
  return parts.map(({ p: [lx, ly, lz], s: [sw, sh, sd], color, top }) => {
    let x = lx, z = lz, w = sw, d = sd;
    if (facing === 'S') { x = -lx; z = -lz; }
    else if (facing === 'E') { x = -lz; z = lx; w = sd; d = sw; }
    else if (facing === 'W') { x = lz; z = -lx; w = sd; d = sw; }
    return box(cx + x - w / 2, cz + z - d / 2, w, d, ly - sh / 2, sh, color, top ? { top } : {});
  });
}

export function bed(cx: number, cz: number, w: number, l: number, head: Heading, duvet = C.teal, wood = C.frame, pillow = C.linen) {
  const hz = -l / 2;
  const parts: LBox[] = [
    { p: [0, 0.15, 0], s: [w, 0.3, l], color: wood },
    { p: [0, 0.4, 0], s: [w - 0.06, 0.2, l - 0.06], color: C.white },
    { p: [0, 0.53, 0.18], s: [w - 0.02, 0.08, l * 0.68], color: duvet },
    { p: [0, 0.72, hz + 0.04], s: [w + 0.06, 1.0, 0.08], color: wood },
  ];
  if (w > 1.1) {
    parts.push({ p: [-w / 4, 0.57, hz + 0.32], s: [w / 2 - 0.12, 0.12, 0.36], color: pillow });
    parts.push({ p: [w / 4, 0.57, hz + 0.32], s: [w / 2 - 0.12, 0.12, 0.36], color: pillow });
  } else {
    parts.push({ p: [0, 0.57, hz + 0.32], s: [w - 0.2, 0.12, 0.36], color: pillow });
  }
  return orient(cx, cz, head, parts);
}

export function sofa(cx: number, cz: number, l: number, facing: Heading, depth = 0.9, color = C.sofa, cushion = C.gold) {
  const parts: LBox[] = [
    { p: [0, 0.22, 0.05], s: [l - 0.36, 0.44, depth - 0.1], color },
    { p: [0, 0.6, depth / 2 - 0.11], s: [l, 0.42, 0.22], color },
    { p: [-l / 2 + 0.09, 0.32, 0], s: [0.18, 0.64, depth], color },
    { p: [l / 2 - 0.09, 0.32, 0], s: [0.18, 0.64, depth], color },
    { p: [0, 0.06, -depth / 2 + 0.05], s: [l - 0.36, 0.12, 0.1], color },
  ];
  if (l > 1.2) {
    parts.push({ p: [-l / 2 + 0.42, 0.62, depth / 2 - 0.3], s: [0.4, 0.36, 0.14], color: cushion });
    parts.push({ p: [l / 2 - 0.42, 0.62, depth / 2 - 0.3], s: [0.4, 0.36, 0.14], color: cushion });
  }
  return orient(cx, cz, facing, parts);
}

export function table(x: number, z: number, w: number, d: number, h = 0.75, color = C.frame): Drawable[] {
  const t = 0.05;
  return [
    box(x, z, w, d, h - t, t, color),
    ...[[x + 0.05, z + 0.05], [x + w - 0.1, z + 0.05], [x + 0.05, z + d - 0.1], [x + w - 0.1, z + d - 0.1]]
      .map(([lx, lz]) => box(lx, lz, 0.05, 0.05, 0, h - t, color)),
  ];
}

export function chair(cx: number, cz: number, facing: Heading, seat = C.gold, legs = C.frame) {
  return orient(cx, cz, facing, [
    { p: [-0.15, 0.22, -0.15], s: [0.04, 0.44, 0.04], color: legs },
    { p: [0.15, 0.22, -0.15], s: [0.04, 0.44, 0.04], color: legs },
    { p: [-0.15, 0.22, 0.15], s: [0.04, 0.44, 0.04], color: legs },
    { p: [0.15, 0.22, 0.15], s: [0.04, 0.44, 0.04], color: legs },
    { p: [0, 0.465, 0], s: [0.42, 0.05, 0.42], color: seat },
    { p: [0, 0.74, 0.19], s: [0.42, 0.5, 0.04], color: seat },
  ]);
}

/** Moulded armchair on a bentwood frame (the red one in the sitting room). */
export function armchair(cx: number, cz: number, facing: Heading) {
  return orient(cx, cz, facing, [
    { p: [-0.33, 0.04, 0], s: [0.05, 0.08, 0.72], color: C.pine },
    { p: [0.33, 0.04, 0], s: [0.05, 0.08, 0.72], color: C.pine },
    { p: [-0.33, 0.45, 0], s: [0.05, 0.05, 0.6], color: C.pine },
    { p: [0.33, 0.45, 0], s: [0.05, 0.05, 0.6], color: C.pine },
    { p: [0, 0.36, -0.02], s: [0.58, 0.12, 0.6], color: C.armchair },
    { p: [0, 0.7, 0.26], s: [0.58, 0.6, 0.12], color: C.armchair },
  ]);
}

/** Pine bunk beds: plan corner + size. Long axis is whichever of w/d is longer; pillows at the low end, guard rail on `open` side. */
export function bunk(x: number, z: number, w: number, d: number, open: 'N' | 'S' | 'W' = 'W', wood = C.pine, slat = C.pineDark): Drawable[] {
  const post = 0.07;
  const alongX = w > d;
  // b(long0, short0, longLen, shortLen, y, h): a box in (long, short) terms
  const b = (a: number, c: number, la: number, lc: number, y: number, h: number, color: string) =>
    alongX ? box(x + a, z + c, la, lc, y, h, color) : box(x + c, z + a, lc, la, y, h, color);
  const L = alongX ? w : d; const Sh = alongX ? d : w;
  const out: Drawable[] = [];
  [[0, 0], [L - post, 0], [0, Sh - post], [L - post, Sh - post]].forEach(([a, c]) => out.push(b(a, c, post, post, 0, 1.72, wood)));
  [0.22, 1.22].forEach((y) => {
    out.push(b(post, post, L - post * 2, Sh - post * 2, y, 0.1, slat));
    out.push(b(post + 0.02, post + 0.02, L - post * 2 - 0.04, Sh - post * 2 - 0.04, y + 0.1, 0.14, C.white));
    out.push(b(post + 0.45, post + 0.02, L - post * 2 - 0.47, Sh - post * 2 - 0.04, y + 0.24, 0.06, C.greyBed));
    out.push(b(post + 0.06, post + 0.08, 0.32, Sh - post * 2 - 0.16, y + 0.24, 0.1, C.linen));
  });
  // guard rail along the open side of the top bunk
  out.push(open === 'W' && !alongX ? box(x, z + post, 0.05, d * 0.62, 1.5, 0.12, wood) : b(post, open === 'S' ? Sh - 0.05 : 0, L * 0.62, 0.05, 1.5, 0.12, wood));
  return out;
}

export function wardrobe(x: number, z: number, w: number, d: number, h: number): Drawable[] {
  return [
    box(x, z, w, d, 0, h, C.pine),
    box(x + w / 2 - 0.005, z - 0.006, 0.01, 0.006, 0.45, h - 0.55, C.pineDark),
    box(x + 0.04, z - 0.006, w - 0.08, 0.006, 0.42, 0.01, C.pineDark),
  ];
}

export function drawers(x: number, z: number, w: number, d: number, h: number): Drawable[] {
  const out: Drawable[] = [box(x, z, w, d, 0, h, C.pine)];
  for (let k = 1; k < 3; k++) out.push(box(x + 0.03, z - 0.006, w - 0.06, 0.006, (h * k) / 3, 0.01, C.pineDark));
  return out;
}

/** Folded striped towels for the end of a bed. */
export function towels(x: number, z: number, y: number): Drawable[] {
  return [
    box(x, z, 0.36, 0.26, y, 0.05, '#e0a3c3', { south: 'url(#stripes-px)', east: 'url(#stripes-px)' }),
    box(x + 0.02, z + 0.02, 0.32, 0.22, y + 0.05, 0.05, '#e9c46a', { south: 'url(#stripes-px)', east: 'url(#stripes-px)' }),
  ];
}


function counter({ x, z, w, d }: Rect): Drawable[] {
  return [
    box(x, z, w, d, 0, 0.86, C.cabinet),
    box(x - 0.01, z - 0.01, w + 0.02, d + 0.02, 0.86, 0.04, C.worktop),
  ];
}

export function bath({ x, z, w, d }: Rect): Drawable[] {
  return [
    box(x, z, w, d, 0, 0.55, C.white),
    box(x + 0.08, z + 0.08, w - 0.16, d - 0.16, 0.55, 0.004, '#bcd9e0'),
  ];
}

export function toilet(cx: number, cz: number, facing: Heading) {
  return orient(cx, cz, facing, [
    { p: [0, 0.2, -0.05], s: [0.36, 0.4, 0.5], color: C.white },
    { p: [0, 0.5, 0.22], s: [0.4, 0.4, 0.16], color: C.white },
  ]);
}

export function basin(cx: number, cz: number, facing: Heading) {
  return orient(cx, cz, facing, [
    { p: [0, 0.4, 0.05], s: [0.16, 0.8, 0.16], color: C.white },
    { p: [0, 0.85, 0], s: [0.55, 0.12, 0.42], color: C.white },
  ]);
}

export function lamp(cx: number, cz: number, y = 0.5): Drawable[] {
  return [
    box(cx - 0.04, cz - 0.04, 0.08, 0.08, y, 0.22, C.frame),
    box(cx - 0.11, cz - 0.11, 0.22, 0.22, y + 0.22, 0.18, '#fff1d6', { top: '#fff8ea', east: '#f3dcb0' }),
  ];
}

function plant(cx: number, cz: number, s = 1): Drawable {
  return {
    kind: 'custom',
    x0: cx - 0.3 * s, x1: cx + 0.3 * s, z0: cz - 0.3 * s, z1: cz + 0.3 * s, y0: 0, y1: 1.0 * s,
    render: (key, self) => plantArt(key, self),
  };
}

function plantArt(key: string, self: Bounds) {
  const s = (self.x1 - self.x0) / 0.6;
  const cx = (self.x0 + self.x1) / 2;
  const cz = (self.z0 + self.z1) / 2;
  const r = 0.15 * s;
  const potH = 0.34 * s;
  const leaves: [number, number, number, number][] = [
    [0, 0.62, 0, 0.27], [0.12, 0.5, 0.08, 0.2], [-0.11, 0.54, -0.07, 0.21], [0.03, 0.82, -0.05, 0.17], [-0.06, 0.72, 0.1, 0.16],
  ];
  return (
      <g key={key}>
        {(() => {
          const p = box(cx - r, cz - r, r * 2, r * 2, 0, potH, C.pot);
          const [a, b, c] = [project(p.x0, p.y1, p.z1), project(p.x1, p.y1, p.z1), project(p.x1, p.y1, p.z0)];
          const [d, e, f] = [project(p.x0 + 0.02, 0, p.z1), project(p.x1, 0, p.z1), project(p.x1, 0, p.z0 + 0.02)];
          return (
            <>
              <polygon points={`${a} ${b} ${e} ${d}`} fill={C.pot} />
              <polygon points={`${b} ${c} ${f} ${e}`} fill={darken(C.pot, 0.18)} />
            </>
          );
        })()}
        {leaves.map(([lx, ly, lz, lr], i) => {
          const [px, py] = project(cx + lx * s, ly * s, cz + lz * s);
          const rr = lr * s * 64 * 0.9;
          return (
            <g key={i}>
              <circle cx={px + rr * 0.15} cy={py + rr * 0.12} r={rr} fill={C.leafDark} />
              <circle cx={px - rr * 0.08} cy={py - rr * 0.08} r={rr * 0.86} fill={C.leaf} />
              <circle cx={px - rr * 0.35} cy={py - rr * 0.35} r={rr * 0.3} fill={lighten(C.leaf, 0.25)} />
            </g>
          );
        })}
      </g>
  );
}

/** Picture frame on a wall face. `face` is the direction the picture faces. */
function frame(x: number, z: number, y: number, w: number, h: number, face: 'E' | 'S', art = C.gold): Drawable[] {
  if (face === 'E') {
    return [
      box(x, z - w / 2, 0.03, w, y - h / 2, h, C.dark),
      box(x + 0.03, z - w / 2 + 0.05, 0.004, w - 0.1, y - h / 2 + 0.05, h - 0.1, art, { east: art }),
    ];
  }
  return [
    box(x - w / 2, z, w, 0.03, y - h / 2, h, C.dark),
    box(x - w / 2 + 0.05, z + 0.03, w - 0.1, 0.004, y - h / 2 + 0.05, h - 0.1, art, { south: art }),
  ];
}

/** Solid stacked stairs rising towards `up`. */
export function stairs({ x, z, w, d }: Rect, up: Heading, steps: number, rise: number, colors: [string, string] = [C.stair, darken(C.stair, 0.04)]): Drawable[] {
  const out: Drawable[] = [];
  for (let i = 0; i < steps; i++) {
    const h = ((i + 1) * rise) / steps;
    const col = colors[i % 2];
    if (up === 'N') { const g = d / steps; out.push(box(x, z + d - (i + 1) * g, w, g, 0, h, col)); }
    else if (up === 'S') { const g = d / steps; out.push(box(x, z + i * g, w, g, 0, h, col)); }
    else if (up === 'W') { const g = w / steps; out.push(box(x + w - (i + 1) * g, z, g, d, 0, h, col)); }
    else { const g = w / steps; out.push(box(x + i * g, z, g, d, 0, h, col)); }
  }
  return out;
}

// ─── Shell ────────────────────────────────────────────────────────────────────

const isBack = (r: Rect) => r.x < 0.01 || r.z < 0.01;

function wallBox(r: Rect, h: number, opts: SceneOpts, y0 = 0) {
  const northFace = r.z < 0.01 && r.w > r.d;
  return box(r.x, r.z, r.w, r.d, y0, h - y0, C.wall, {
    top: opts.planTops ? C.cut : lighten(C.wall, 0.4),
    south: northFace ? C.accent : C.wall,
    east: darken(C.wall, 0.1),
  });
}

function openingRect(o: Opening): Rect {
  const len = o.to - o.from;
  switch (o.side) {
    case 'N': return { x: o.from, z: 0, w: len, d: EXT };
    case 'S': return { x: o.from, z: DEPTH - EXT, w: len, d: EXT };
    case 'W': return { x: 0, z: o.from, w: EXT, d: len };
    case 'E': return { x: WIDTH - EXT, z: o.from, w: EXT, d: len };
  }
}

function openingFill(o: Opening, h: number, opts: SceneOpts): Drawable[] {
  const g = openingRect(o);
  const along = o.side === 'N' || o.side === 'S';
  const SILL = 0.9;
  const HEAD = 2.1;
  const out: Drawable[] = [];
  if (o.kind === 'window') {
    out.push(wallBox(g, Math.min(SILL, h), opts));
    if (h > SILL) {
      const top = Math.min(HEAD, h);
      const mid = along ? { ...g, z: g.z + EXT / 2 - 0.015, d: 0.03 } : { ...g, x: g.x + EXT / 2 - 0.015, w: 0.03 };
      out.push(box(mid.x, mid.z, mid.w, mid.d, SILL, top - SILL, C.glass, { opacity: 0.45, top: C.frame }));
      const jamb = 0.05;
      const len = along ? g.w : g.d;
      [0, len / 2 - jamb / 2, len - jamb].forEach((off) => {
        out.push(along
          ? box(g.x + off, mid.z - 0.025, jamb, 0.08, SILL, top - SILL, C.frame)
          : box(mid.x - 0.025, g.z + off, 0.08, jamb, SILL, top - SILL, C.frame));
      });
      out.push(along
        ? box(g.x, g.z - 0.04, g.w, g.d + 0.08, SILL, 0.04, C.frame)
        : box(g.x - 0.04, g.z, g.w + 0.08, g.d, SILL, 0.04, C.frame));
    }
    if (h > HEAD) out.push(wallBox(g, h, opts, HEAD));
  } else {
    // Door leaf, closed, set in the middle of the wall thickness
    const leaf = along ? { ...g, z: g.z + EXT / 2 - 0.03, d: 0.06 } : { ...g, x: g.x + EXT / 2 - 0.03, w: 0.06 };
    out.push(box(leaf.x, leaf.z, leaf.w, leaf.d, 0, Math.min(2.02, h), C.teal, { top: darken(C.teal, 0.2) }));
    if (h > 2.05) out.push(wallBox(g, h, opts, 2.05));
  }
  return out;
}

/** Sunlight through full-height west windows lands on the floor to the north-east. */
function sunPatches(floor: Floor): [number, number][][] {
  const SILL = 0.9;
  const HEAD = 2.1;
  const dx = 0.92; const dz = -0.38; const tanEl = 0.95;
  return floor.openings
    .filter((o) => o.side === 'W' && o.kind === 'window')
    .map((o) => {
      const near = SILL / tanEl;
      const far = HEAD / tanEl;
      return [
        [EXT + near * dx, o.from + near * dz],
        [EXT + near * dx, o.to + near * dz],
        [EXT + far * dx, o.to + far * dz],
        [EXT + far * dx, o.from + far * dz],
      ] as [number, number][];
    });
}

function shell(b: Builder, floor: Floor, opts: SceneOpts) {
  const wall = (d: Drawable) => ({ ...d, group: -1 });
  floor.walls.forEach((w) => b.add(wall(wallBox(w, isBack(w) ? STOREY : opts.cut, opts))));
  floor.openings.forEach((o) => b.add(...openingFill(o, o.side === 'N' || o.side === 'W' ? STOREY : opts.cut, opts).map(wall)));
  b.sun = sunPatches(floor);
}

// ─── Floors ────────────────────────────────────────────────────────────────────

export function buildGround(floor: Floor, opts: SceneOpts): FloorScene {
  const b = new Builder();
  shell(b, floor, opts);
  const onWall = (d: Drawable[]) => d.forEach((x) => b.add({ ...x, group: -1 }));

  // Main stair from the hall, carpet runner, rising north
  b.piece(stairs({ x: 4.45, z: 2.4, w: 0.8, d: 2.27 }, 'N', 12, STOREY + SLAB, [C.runner, darken(C.runner, 0.06)]), 0);

  // Open pine staircase behind the dining table, rising west, with spindles and a handrail
  {
    const r = { x: EXT, z: EXT, w: 1.55, d: 0.8 };
    const steps = 7; const rise = 1.4; const g = r.w / steps;
    const parts = stairs(r, 'W', steps, rise, [C.pine, darken(C.pine, 0.06)]);
    for (let i = 0; i < steps; i++) {
      const top = ((i + 1) * rise) / steps;
      const sx = r.x + r.w - (i + 1) * g;
      parts.push(box(sx + g / 2 - 0.015, r.z + r.d - 0.05, 0.03, 0.03, top, 0.86, C.white));
      parts.push(box(sx, r.z + r.d - 0.06, g, 0.05, top + 0.86, 0.06, C.pine)); // stepped handrail
    }
    parts.push(box(r.x + r.w - 0.08, r.z + r.d - 0.08, 0.08, 0.08, 0, 1.15, C.pine));
    b.piece(parts, 0);
  }

  // Kitchen: white units, black worktops, white electric cooker under a hood
  const worktop = '#2c2d2f';
  const unit = (x: number, z: number, w: number, d: number) => [box(x, z, w, d, 0, 0.86, C.white), box(x - 0.01, z - 0.01, w + 0.02, d + 0.02, 0.86, 0.04, worktop)];
  const cooker = [box(3.07, EXT, 0.6, 0.6, 0, 0.9, C.white), ...[[3.12, 0.36], [3.4, 0.36], [3.12, 0.62], [3.4, 0.62]].map(([x, z]) => box(x, z, 0.2, 0.2, 0.9, 0.012, '#3a3a3a'))];
  b.piece([...cooker, box(3.07, EXT, 0.6, 0.5, 1.65, 0.28, C.steel)], 0);
  b.piece(unit(3.67, EXT, 0.81, 0.6), 0);
  b.piece([...unit(4.65, 0.63, 0.6, 1.6), box(4.72, 0.82, 0.45, 0.55, 0.9, 0.006, '#9ea5a9')], 0);
  b.piece(unit(3.07, 2.33, 1.21, 0.6));
  b.piece([box(4.1, 1.7, 0.52, 0.52, 0, 0.85, C.white)]);

  // Dining: pine table with a red runner, red chairs
  b.piece([...table(0.75, 1.3, 0.9, 1.1, 0.75, C.pine), box(1.05, 1.3, 0.3, 1.1, 0.75, 0.005, C.red)]);
  b.piece(chair(1.92, 1.6, 'W', C.red, C.pine));
  b.piece(chair(1.92, 2.15, 'W', C.red, C.pine));
  b.piece(chair(1.2, 2.66, 'N', C.red, C.pine));

  // Sitting: black leather sofa with red cushions under the window, dark coffee table, TV beside the inglenook
  b.rugs.push({ x: 1.3, z: 3.0, w: 1.15, d: 1.5, color: '#8f8a83' });
  b.piece(sofa(0.75, 3.75, 2.0, 'E', 0.9, C.leather, C.red));
  b.piece(table(1.5, 3.45, 0.8, 0.5, 0.42, C.darkWood));
  b.piece([box(0.35, 5.55, 0.75, 0.4, 0, 0.5, C.darkWood), box(0.4, 5.75, 0.68, 0.05, 0.5, 0.42, '#151517')]);
  // Second sofa in the east part of the room (whole-house view only)
  b.piece(sofa(3.5, 4.4, 1.8, 'W', 0.85, C.leather));
  // Stove in the inglenook (whole-house view; the room view draws its own)
  b.add({ ...box(1.78, 6.3, 0.45, 0.35, 0, 0.62, C.dark), group: FIREPLACE });
  b.glow = { x: 2.0, z: 6.1 };
  onWall(frame(EXT, 2.75, 1.55, 0.5, 0.4, 'E', '#9bb7c9'));

  // Hall
  b.rugs.push({ x: 4.35, z: 5.45, w: 0.7, d: 0.45, color: '#6e6a66' });

  return b;
}

export function buildFirst(floor: Floor, opts: SceneOpts): FloorScene {
  const b = new Builder();
  shell(b, floor, opts);

  // Bedroom 1: pine bunk beds in the north-west corner, window to their left, drawers under the window, chair
  b.piece(bunk(EXT, EXT, 1.78, 0.9, 'S'));
  b.piece(drawers(EXT, 1.41, 0.41, 0.48, 0.72));
  b.piece(chair(2.1, 1.75, 'W', C.pine, C.pine));

  // Bathroom: bath with a shower curtain, WC with high cistern, pine bench
  b.piece([...bath({ x: 3.9, z: 1.33, w: 1.34, d: 0.67 }), box(3.9, 1.3, 1.34, 0.02, 2.0, 0.02, C.steel)], 0.02);
  b.add(box(4.8, 1.3, 0.45, 0.05, 0.5, 1.48, '#f4efe6', { south: 'url(#floral-px)', east: 'url(#floral-px)', top: '#f4efe6' }));
  b.piece(toilet(4.95, 0.6, 'W'));
  b.add(box(5.12, 0.42, 0.12, 0.32, 1.88, 0.26, C.white), box(5.16, 0.56, 0.03, 0.03, 0.45, 1.43, C.white));
  b.piece([box(3.1, EXT, 1.2, 0.42, 0, 0.42, C.pine), box(3.1, EXT, 1.2, 0.42, 0.42, 0.08, '#e8d9c0', { south: 'url(#stripes-px)', east: 'url(#stripes-px)', top: 'url(#stripes-px)' })]);

  // Bedroom 2: pine double bed, head on the east wall looking at the west window; pine chest and bedside table either side
  b.piece([...bed(1.78, 4.95, 1.4, 2.0, 'E', C.lilac, C.pine, '#b9b1c8'), ...towels(0.95, 4.8, 0.57)]);
  b.piece([box(2.28, 3.72, 0.5, 0.48, 0, 0.62, C.pine), ...lamp(2.53, 3.96, 0.62)]);
  b.piece([box(2.36, 5.68, 0.42, 0.35, 0, 0.55, C.pine), ...lamp(2.57, 5.85, 0.55)]);

  // Bedroom 3: double bed with its head on the east wall, south window to the left when sitting up; fireplace and alcove on the west wall
  b.piece([...bed(4.3, 4.5, 1.4, 1.9, 'E', C.quilt, C.pine, C.quilt), ...towels(3.5, 4.35, 0.57)]);
  b.piece(drawers(2.95, 4.9, 0.42, 0.5, 0.9));
  b.add(box(2.95, 3.9, 0.12, 0.8, 1.1, 0.05, '#efe6d2'));
  b.rugs.push({ x: 2.95, z: 3.95, w: 0.25, d: 0.7, color: '#3e4246' });

  return b;
}
