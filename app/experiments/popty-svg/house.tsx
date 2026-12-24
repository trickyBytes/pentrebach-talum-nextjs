/**
 * Ty Popty as one exploded two-floor illustration in the per-room vignette style:
 * each floor is drawn like a room vignette covering the whole floor (full-height
 * back walls with windows, curtains, inglenook and pictures), inner walls cut at
 * waist height, per-room floor finishes, and the first floor lifted above the ground.
 */
import { box, project, type Drawable } from './iso';
import { CUT, RoomLayer, SharedDefs, roomSize, type RoomDef } from './rooms';
import { EXT, first, ground, type Floor, type Rect } from './tyPoptyPlan';

const INNER = 1.0; // inner partitions cut height
const FRONT = 0.35; // front exterior walls (north and east) cut height
const LIFT = 7.2; // first floor raised this far above the ground floor (metres)
const WALL = '#efe6d6';

const r = (x: number, z: number, w: number, d: number): Rect => ({ x, z, w, d });

const STAIR = r(4.45, 2.4, 0.8, 2.27);
const STAIR_CUT = 1.3;

/** Drop parts left floating by the cut walls (cooker hood, cistern, curtain rail); cut the main stair short. */
function adjust(d: Drawable): Drawable | null {
  if (d.y0 > 1.55 && d.y1 - d.y0 < 0.4) return null;
  const inStair = d.x0 >= STAIR.x - 0.01 && d.x1 <= STAIR.x + STAIR.w + 0.01 && d.z0 >= STAIR.z - 0.01 && d.z1 <= STAIR.z + STAIR.d + 0.01;
  if (inStair && d.kind !== 'custom') {
    if (d.y0 >= STAIR_CUT) return null;
    return { ...d, y1: Math.min(d.y1, STAIR_CUT) };
  }
  return d;
}

/**
 * Plan walls drawn as cut boxes. The west and south walls are the back walls of the
 * view (rot 1) and are drawn flat by RoomLayer, so they are skipped here.
 */
function cutWalls(floor: Floor): Drawable[] {
  const out: Drawable[] = [];
  floor.walls.forEach((w) => {
    const north = w.z < 0.01 && w.w > w.d;
    const east = w.x > 5.2;
    const west = w.x < 0.01 && w.d > w.w;
    const south = w.z >= 6.0 || (w.z >= 5.9 && w.w >= 0.2);
    if (!north && (west || south)) return;
    const h = north || east ? FRONT : INNER;
    out.push(box(w.x, w.z, w.w, w.d, 0, h, WALL, { top: CUT }));
  });
  // Front windows: fill the gap up to the front wall height (doors stay open)
  floor.openings.filter((o) => o.kind === 'window' && (o.side === 'N' || o.side === 'E')).forEach((o) => {
    const len = o.to - o.from;
    out.push(o.side === 'N' ? box(o.from, 0, len, EXT, 0, FRONT, WALL, { top: CUT }) : box(5.25, o.from, EXT, len, 0, FRONT, WALL, { top: CUT }));
  });
  return out;
}

const INTERIOR = r(EXT, EXT, 4.95, 5.73);

export const HOUSE_GROUND: RoomDef = {
  id: 'house-ground', name: 'Ground floor', note: '',
  floor: 'ground', rot: 1, rect: INTERIOR, wallT: 0.5,
  flooring: { kind: 'slate' },
  floors: [
    { rects: [r(EXT, EXT, 3.98, 5.73)], kind: 'carpet', color: '#b7b3ad' },
    { rects: [r(2.94, EXT, 2.31, 1.93), r(4.07, 4.84, 1.18, 1.19)], kind: 'slate' },
  ],
  walls: { finish: 'whitewash', color: '#f3ecde' },
  curtains: 'floral-red',
  features: [{ t: 'inglenook', wall: 'W', from: 0.95, to: 2.45, h: 1.5, depth: 0.45, stove: [1.48, 1.93] }],
  decor: {
    N: [
      { t: 'joists' },
      { t: 'radiator', u0: 3.98, u1: 4.6 },
      { t: 'picture', u: 3.3, v: 1.55, w: 0.46, h: 0.36, art: 'landscape' },
      { t: 'picture', u: 5.3, v: 1.75, w: 0.4, h: 0.32, art: 'sunset' },
    ],
    W: [{ t: 'picture', u: 3.3, v: 1.6, w: 0.4, h: 0.32, art: 'botanical' }],
  },
  extras: cutWalls(ground),
  adjust,
};

export const HOUSE_FIRST: RoomDef = {
  id: 'house-first', name: 'First floor', note: '',
  floor: 'first', rot: 1, rect: INTERIOR, wallT: 0.5,
  flooring: { kind: 'oak' },
  floors: [
    { rects: [r(EXT, EXT, 2.54, 1.7), r(EXT, 2.0, 1.38, 0.97)], kind: 'carpet', color: '#e5ddcd' },
    { rects: [r(EXT, 3.14, 2.48, 2.89)], kind: 'carpet', color: '#ccad9d' },
    { rects: [r(2.95, 3.8, 2.3, 1.63), r(2.95, 3.14, 1.33, 0.66), r(3.25, 5.43, 0.89, 0.6), r(4.14, 5.43, 1.11, 0.6)], kind: 'carpet', color: '#cdb89c' },
  ],
  holes: [r(4.45, 2.17, 0.8, 1.46)],
  walls: { finish: 'plaster', color: '#f5ebd5' },
  // west wall: Bedroom 1 (grey) and Bedroom 2 (floral green); south wall: Bedroom 3 (floral pink)
  curtainsFor: (o) => (o.wall === 'W' ? 'floral-pink' : o.from > 3 ? 'grey' : 'floral-green'),
  decor: {
    W: [
      { t: 'picture', u: 0.7, v: 1.6, w: 0.4, h: 0.32, art: 'botanical' },
      { t: 'picture', u: 1.5, v: 1.7, w: 0.26, h: 0.3, art: 'landscape' },
    ],
  },
  // the Bedroom 3 mantel shelf would float above the cut partition
  omit: [r(2.9, 4.2, 0.2, 0.2)],
  extras: cutWalls(first),
  adjust,
};

export function HouseSvg() {
  const { W, D, T, H, SL } = roomSize(HOUSE_GROUND);
  const pTop = project(-T, H + LIFT, -T);
  const pLeft = project(-T, 0, D);
  const pRight = project(W, 0, -T);
  const pBottom = project(W, -SL, D);
  const pad = 24;
  const vb = { x: pLeft[0] - pad - 150, y: pTop[1] - pad, w: pRight[0] - pLeft[0] + pad * 2 + 150, h: pBottom[1] - pTop[1] + pad * 2 };
  const lift = project(0, LIFT, 0)[1] - project(0, 0, 0)[1];
  const labelAt = (y: number) => {
    const [lx, ly] = project(-T, y, D);
    return { x: lx - 18, y: ly + 10 };
  };
  const g = labelAt(0);
  const f = labelAt(LIFT);
  return (
    <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} width={Math.round(vb.w)} height={Math.round(vb.h)} role="img" aria-label="Ty Popty, both floors, isometric illustration">
      <defs><SharedDefs /></defs>
      <RoomLayer def={HOUSE_GROUND} />
      <g transform={`translate(0 ${lift})`}>
        <RoomLayer def={HOUSE_FIRST} />
      </g>
      <g className="popty-house__labels" fontSize={15} letterSpacing="0.14em" fill="#6d5d4b" textAnchor="end">
        <text x={g.x} y={g.y}>GROUND FLOOR</text>
        <text x={f.x} y={f.y}>FIRST FLOOR</text>
      </g>
    </svg>
  );
}
