/**
 * Llaethdy: plan, furniture and room vignettes, drawn with the same engine as Ty Popty.
 *
 * Geometry is traced from the right-hand plans in reference/floor_plan.png (90 px per
 * metre, checked against the labelled conservatory, Bedroom 1 and Bedroom 2).
 * Plan coordinates as for Ty Popty: x west→east, z north→south, in metres.
 *  - Ground floor origin: north-west corner of the conservatory's bounding box, so
 *    the conservatory is z 0–3.14 and the main block starts at z 3.14.
 *  - First floor origin: its own north-west exterior corner.
 * Furniture is placed from the photos in public/img/llaethdy.
 */
import { box, type Drawable } from './iso';
import { Builder, C, armchair, basin, bed, bunk, chair, drawers, lamp, orient, sofa, table, toilet, towels, type Heading } from './scene';
import type { RoomDef } from './rooms';
import type { Floor, Rect } from './tyPoptyPlan';

const r = (x: number, z: number, w: number, d: number): Rect => ({ x, z, w, d });

// ─── Plans ──────────────────────────────────────────────────────────────────────

export const llGround: Floor = {
  id: 'ground',
  name: 'Ground floor',
  outline: [[1.11, 0], [4.87, 0], [5.16, 3.14], [5.16, 8.24], [2.64, 8.24], [2.64, 9.16], [0, 9.16], [0, 3.14]],
  walls: [
    r(0, 3.14, 2.68, 0.29), r(3.89, 3.14, 1.27, 0.29), // kitchen north, French doors 2.68–3.89
    r(0, 3.43, 0.29, 2.67), r(0, 7.28, 0.29, 1.88), // west, bathroom window 6.10–7.28
    r(4.87, 3.43, 0.29, 0.27), r(4.87, 4.31, 0.29, 2.29), r(4.87, 7.31, 0.29, 0.93), // east
    r(2.33, 7.96, 2.83, 0.28), r(0, 8.84, 2.64, 0.32), // south
    r(0.29, 5.81, 0.47, 0.16), r(1.46, 5.81, 2.53, 0.16), r(4.73, 5.81, 0.14, 0.16), // kitchen / bathroom and bunk room
    r(2.33, 5.97, 0.18, 2.87), // bathroom / bunk room
    r(1.7, 3.43, 0.16, 0.97), r(1.11, 4.23, 0.75, 0.17), // stair-top cupboard
  ],
  openings: [
    { side: 'N', from: 2.68, to: 3.89, kind: 'door', at: 3.43 }, // glazed doors, kitchen → conservatory
    { side: 'E', from: 3.7, to: 4.31, kind: 'window', at: 4.87 }, // kitchen
    { side: 'S', from: 3.99, to: 4.73, kind: 'door', at: 5.81 }, // kitchen → bunk room
    { side: 'E', from: 6.6, to: 7.31, kind: 'window', at: 4.87 }, // bunk room
    { side: 'W', from: 6.1, to: 7.28, kind: 'window', at: 0.29 }, // bathroom
  ],
  rooms: [
    { name: 'Conservatory', label: '3.37 × 2.80m', rect: r(1.44, 0.24, 3.43, 2.9), floor: 'tile' },
    { name: 'Kitchen', rect: r(0.29, 3.43, 4.58, 2.38), floor: 'wood' },
    { name: 'Bathroom', rect: r(0.29, 5.97, 2.04, 2.87), floor: 'wood' },
    { name: 'Bedroom 2', label: '2.36 × 1.97m', rect: r(2.51, 5.97, 2.36, 1.99), floor: 'wood' },
  ],
};

export const llFirst: Floor = {
  id: 'first',
  name: 'First floor',
  outline: [[0, 0], [3.98, 0], [3.98, 5.1], [0, 5.1]],
  holes: [r(0.29, 0.29, 0.9, 1.47)],
  walls: [
    r(0, 0, 0.66, 0.29), r(1.43, 0, 0.69, 0.29), r(3.37, 0, 0.61, 0.29), // north, windows 0.66–1.43 and 2.12–3.37
    r(0, 0.29, 0.29, 4.81), // west
    r(3.69, 0.29, 0.29, 0.53), r(3.69, 2.0, 0.29, 1.09), r(3.69, 4.26, 0.29, 0.84), // east, windows 0.82–2.0 and 3.09–4.26
    r(0, 4.81, 3.98, 0.29), // south
    r(0.29, 1.76, 0.9, 0.07), r(1.1, 0.29, 0.09, 1.54), // stairwell
    r(0.29, 3.1, 0.9, 0.09), r(1.1, 3.19, 0.09, 1.62), // cupboard
  ],
  openings: [
    { side: 'N', from: 0.66, to: 1.43, kind: 'window', at: 0.29 },
    { side: 'N', from: 2.12, to: 3.37, kind: 'window', at: 0.29 },
    { side: 'E', from: 0.82, to: 2.0, kind: 'window', at: 3.69 },
    { side: 'E', from: 3.09, to: 4.26, kind: 'window', at: 3.69 },
  ],
  rooms: [{ name: 'Bedroom 1', label: '4.56 × 3.37m', rect: r(0.29, 0.29, 3.4, 4.52), floor: 'carpet' }],
};

// ─── Furniture pieces seen in the photos ──────────────────────────────────────────

const L = {
  floral: '#e7d6c4', // upholstery: cream with pink and green flowers
  benchSeat: '#c98c8f',
  plum: '#8e3f73',
  wicker: '#8e997a',
  tableTop: '#d9b27c',
  tableLeg: '#7d8fa3',
  greyBunk: '#b5b8bd',
  ovenGlass: '#1f2124',
  appliance: '#f6f6f3',
  worktop: '#b48d6e',
};

/** Give upholstered pieces a floral print on their visible faces. */
const upholster = (items: Drawable[], pattern = 'url(#floral-px)') =>
  items.map((d) => (d.kind === 'box' ? { ...d, south: pattern, east: pattern } : d));

/** Cushioned bench on a stone base, against a wall; `back` is the side the backrest is on. */
function bench(x: number, z: number, w: number, d: number, back: Heading): Drawable[] {
  const out: Drawable[] = [
    box(x, z, w, d, 0, 0.36, '#a9a59b', { south: 'url(#stone-px)', east: 'url(#stone-px)' }),
    box(x, z, w, d, 0.36, 0.1, L.benchSeat, { south: 'url(#floral-pink-px)', east: 'url(#floral-pink-px)' }),
  ];
  const t = 0.12;
  const rest = { N: box(x, z, w, t, 0.46, 0.4, L.benchSeat), S: box(x, z + d - t, w, t, 0.46, 0.4, L.benchSeat), W: box(x, z, t, d, 0.46, 0.4, L.benchSeat), E: box(x + w - t, z, t, d, 0.46, 0.4, L.benchSeat) }[back];
  out.push({ ...rest, south: 'url(#floral-pink-px)', east: 'url(#floral-pink-px)' });
  return out;
}

/** Scatter cushion leaning on a backrest. */
const cushion = (cx: number, cz: number, alongX: boolean) =>
  box(cx - (alongX ? 0.2 : 0.07), cz - (alongX ? 0.07 : 0.2), alongX ? 0.4 : 0.14, alongX ? 0.14 : 0.4, 0.46, 0.36, L.plum);

/** Lloyd Loom style wicker chair. */
function wickerChair(cx: number, cz: number, facing: Heading) {
  return orient(cx, cz, facing, [
    { p: [0, 0.22, 0], s: [0.5, 0.44, 0.5], color: L.wicker },
    { p: [0, 0.47, -0.02], s: [0.44, 0.06, 0.44], color: '#e8dcc6' },
    { p: [0, 0.72, 0.22], s: [0.5, 0.56, 0.08], color: L.wicker },
  ]);
}

function stool(cx: number, cz: number) {
  return [
    ...[[-0.12, -0.12], [0.08, -0.12], [-0.12, 0.08], [0.08, 0.08]].map(([dx, dz]) => box(cx + dx, cz + dz, 0.04, 0.04, 0, 0.42, C.darkWood)),
    box(cx - 0.17, cz - 0.17, 0.38, 0.38, 0.42, 0.08, L.benchSeat, { south: 'url(#floral-pink-px)', east: 'url(#floral-pink-px)' }),
  ];
}

/** Under-counter appliance facing west, against the east wall. */
const appliance = (x: number, z: number, w: number) => [
  box(x, z, 0.55, w, 0, 0.84, L.appliance),
  box(x - 0.006, z + 0.04, 0.006, w - 0.08, 0.7, 0.03, '#d6d6d0'),
];

// ─── Ground floor furniture ─────────────────────────────────────────────────────────

function buildLlGround() {
  const b = new Builder();

  // Conservatory: bench seats round three sides, pine table on grey legs, wicker chairs, stool, bookshelf
  b.piece(bench(1.44, 0.24, 3.43, 0.5, 'N'));
  b.piece(bench(1.44, 0.74, 0.5, 1.86, 'W'));
  b.piece(bench(4.37, 0.74, 0.5, 1.2, 'E'));
  b.add(cushion(2.2, 0.43, true), cushion(4.2, 0.43, true), cushion(1.63, 1.5, false));
  b.piece([...table(2.45, 1.05, 1.4, 0.8, 0.76, L.tableLeg).map((d, i) => (i === 0 ? { ...d, color: L.tableTop } : d))]);
  b.piece(wickerChair(2.85, 2.25, 'N'));
  b.piece(wickerChair(3.45, 2.25, 'N'));
  b.piece(stool(4.05, 1.5));
  b.piece([box(1.5, 2.66, 0.4, 0.4, 0, 0.8, C.pine), box(1.53, 2.7, 0.34, 0.3, 0.4, 0.12, '#d8d2c4')]);

  // Kitchen: pine units with an oven and hob on the south wall, pine wall cupboards above;
  // fridge and freezer under the east window, with a worktop; pine sink unit by the stairs
  const unit = (x: number, w: number) => box(x, 5.22, w, 0.59, 0, 0.86, C.pine);
  b.piece([
    unit(2.33, 0.62), unit(3.55, 0.4),
    box(2.95, 5.22, 0.6, 0.59, 0, 0.86, '#2b2c2e'),
    box(3.0, 5.215, 0.5, 0.005, 0.12, 0.6, L.ovenGlass),
    box(2.3, 5.2, 1.68, 0.62, 0.86, 0.04, L.worktop),
    box(2.98, 5.3, 0.54, 0.46, 0.9, 0.01, '#141516'),
  ], 0);
  b.piece([box(2.33, 5.46, 1.62, 0.35, 1.45, 0.7, C.pine), box(2.33, 5.455, 1.62, 0.005, 1.45, 0.06, C.pineDark)], 0);
  b.piece([...appliance(4.32, 3.48, 0.55), ...appliance(4.32, 4.05, 0.55), box(4.28, 3.44, 0.59, 1.2, 0.86, 0.04, L.worktop),
    box(4.45, 3.6, 0.3, 0.22, 0.9, 0.2, '#c8a46a'), box(4.5, 4.3, 0.18, 0.18, 0.9, 0.22, '#d9dcdf')], 0);
  b.piece([box(1.13, 4.42, 0.6, 0.9, 0, 0.86, C.pine), box(1.11, 4.4, 0.64, 0.94, 0.86, 0.04, L.worktop), box(1.2, 4.6, 0.42, 0.5, 0.9, 0.01, C.steel)], 0);
  b.piece(chair(2.0, 4.8, 'E', C.pine, C.pine));

  // Bathroom: pine-panelled bath along the partition, WC and basin on the west wall
  b.piece([box(1.61, 7.06, 0.72, 1.78, 0, 0.55, C.pine), box(1.66, 7.11, 0.62, 1.68, 0.55, 0.04, C.white), box(1.71, 7.2, 0.52, 1.5, 0.59, 0.004, '#bcd9e0')], 0.02);
  b.piece(toilet(0.55, 8.05, 'E'));
  b.piece(basin(0.52, 6.9, 'E'));

  // Bunk room: grey bunks in the south-west corner, clothes rail, pine chest with a lamp
  b.piece([...bunk(2.51, 7.06, 1.95, 0.9, 'N', L.greyBunk, '#9a9da2'), ...towels(3.5, 7.4, 1.6)]);
  b.piece([box(2.6, 6.1, 0.04, 0.04, 0, 1.6, C.white), box(2.6, 6.66, 0.04, 0.04, 0, 1.6, C.white), box(2.6, 6.1, 0.04, 0.6, 1.58, 0.03, C.white),
    box(2.62, 6.3, 0.02, 0.12, 1.2, 0.38, '#c98a52')]);
  b.piece([box(3.95, 6.45, 0.6, 0.42, 0, 0.5, '#b9572e'), ...lamp(4.25, 6.66, 0.5)]);

  return b;
}

// ─── First floor furniture ─────────────────────────────────────────────────────────

function buildLlFirst() {
  const b = new Builder();

  // Bed end: pine double, head on the south wall, drawers beside it, shelf above, armchair by the east windows
  b.piece([...bed(2.35, 3.81, 1.4, 2.0, 'S', '#d9d6e4', C.pine, '#c3bed6'), ...towels(2.2, 3.1, 0.57)]);
  b.piece(drawers(3.13, 4.33, 0.52, 0.46, 0.72));
  b.add(box(1.85, 4.71, 1.0, 0.1, 1.78, 0.07, C.pine));
  b.piece(upholster(armchair(3.15, 2.45, 'W').filter((d) => d.kind === 'box' && d.color === C.armchair).map((d) => ({ ...d, color: L.floral }))));

  // Built-in pine cupboard in the south-west corner
  b.piece([box(0.29, 3.19, 0.8, 1.62, 0, 2.0, C.pine), box(1.085, 3.25, 0.006, 1.5, 0.2, 1.6, C.pineDark)], 0);

  // Sitting end: floral sofa against the west wall, TV on a low pine table under the north window
  b.piece(upholster(sofa(0.72, 2.45, 1.35, 'E', 0.85, L.floral, L.floral)));
  b.piece([box(1.7, 0.35, 0.9, 0.42, 0, 0.42, C.pine), box(1.82, 0.5, 0.66, 0.04, 0.42, 0.42, '#151517')]);

  // Rustic pine balustrade round the stairwell
  const rail = C.pineDark;
  b.piece([
    box(1.19, 0.29, 0.07, 0.07, 0, 0.95, rail), box(1.19, 1.0, 0.07, 0.07, 0, 0.95, rail), box(1.19, 1.76, 0.07, 0.07, 0, 0.95, rail),
    box(0.6, 1.76, 0.07, 0.07, 0, 0.95, rail),
    box(1.2, 0.29, 0.05, 1.54, 0.9, 0.05, rail), box(0.29, 1.77, 0.97, 0.05, 0.9, 0.05, rail),
  ], 0);

  return b;
}

const scenes = { ground: buildLlGround(), first: buildLlFirst() };
const ground = { floor: llGround, scene: scenes.ground };
const first = { floor: llFirst, scene: scenes.first };

// ─── Room vignettes ──────────────────────────────────────────────────────────────────

export const LLAETHDY_ROOMS: RoomDef[] = [
  {
    id: 'll-conservatory', name: 'Conservatory', note: 'Bench seats on a stone base, views over the fields to the sea',
    floor: 'ground', source: ground, rot: 0, rect: r(1.44, 0.24, 3.43, 2.9),
    flooring: { kind: 'terracotta' }, glazed: true,
    walls: { finish: 'plaster', color: '#f6f3ec' },
  },
  {
    id: 'll-kitchen', name: 'Kitchen', note: 'Pine units, electric oven and hob, glazed doors to the conservatory',
    // left wall = east (window over the fridge), right wall = south (units, door to the bunk room in the corner)
    floor: 'ground', source: ground, rot: 2, rect: r(1.11, 3.43, 3.76, 2.38),
    flooring: { kind: 'oak' },
    walls: { finish: 'whitewash', color: '#f3ecde' },
    curtains: 'floral-green',
    decor: {
      N: [{ t: 'tiles', u0: 0.95, u1: 2.6, v0: 0.9, v1: 1.45, kind: 'granite' }, { t: 'joists' }],
    },
  },
  {
    id: 'll-bath', name: 'Bathroom', note: 'Pine-panelled bath, whitewashed stone',
    floor: 'ground', source: ground, rot: 1, rect: r(0.29, 5.97, 2.04, 2.87),
    flooring: { kind: 'oak' },
    walls: { finish: 'whitewash', color: '#f4ecd8' },
    frosted: true,
    decor: {
      W: [{ t: 'radiator', u0: 1.45, u1: 2.0 }],
      N: [{ t: 'picture', u: 1.0, v: 1.65, w: 0.4, h: 0.32, art: 'sunset' }, { t: 'tiles', u0: 1.75, u1: 2.3, v0: 0.85, v1: 1.5, kind: 'white' }],
    },
  },
  {
    id: 'll-bunk', name: 'Bunk room', note: 'Grey bunk beds, clothes rail, beams',
    floor: 'ground', source: ground, rot: 1, rect: r(2.51, 5.97, 2.36, 1.99),
    flooring: { kind: 'greywood' },
    walls: { finish: 'whitewash', color: '#f2e4c8' },
    decor: { N: [{ t: 'joists' }, { t: 'mirror', u: 1.2, v: 1.3, w: 0.38, h: 0.48 }] },
  },
  {
    id: 'll-bed1', name: 'Bedroom and sitting room', note: 'Double bed, sofa, armchair and TV under the eaves',
    // left wall = east (two windows), right wall = south (bed head)
    floor: 'first', source: first, rot: 2, rect: r(0.29, 0.29, 3.4, 4.52),
    flooring: { kind: 'carpet', color: '#d9c9a8' },
    walls: { finish: 'plaster', color: '#f4ecda' },
    curtainsFor: (o) => (o.from > 2 ? 'floral-green' : 'floral-pink'),
    holes: [r(0.29, 0.29, 0.9, 1.47)],
    decor: {
      W: [{ t: 'radiator', u0: 0.75, u1: 1.5 }],
      N: [{ t: 'mirror', u: 2.15, v: 0.75, w: 0.3, h: 0.95 }, { t: 'picture', u: 2.95, v: 1.6, w: 0.3, h: 0.24, art: 'landscape' }],
    },
  },
];
