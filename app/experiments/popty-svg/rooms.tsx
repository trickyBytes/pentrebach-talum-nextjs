/**
 * Per-room isometric vignettes of Ty Popty, in the style of the template's
 * isometric.png, with finishes and furniture taken from the cottage photos
 * (public/img/popty).
 *
 * One room each, front walls removed, two tall back walls, a thick floor slab.
 * Each room is rotated so its most interesting walls become the back walls.
 * Back walls are drawn flat in their own plane (u along the wall, v up), which
 * keeps finishes, pictures, curtains and recesses simple 2D shapes.
 */
import type { ReactNode } from 'react';
import { S, box, darken, lighten, planMatrix, project, sortDrawables, type Bounds, type Drawable } from './iso';
import { renderDrawable } from './draw';
import { C, buildFirst, buildGround, type FloorScene } from './scene';
import { DEPTH, EXT, WIDTH, first, ground, type Floor, type Rect } from './tyPoptyPlan';

type Rot = 0 | 1 | 2 | 3;
type WallId = 'W' | 'N';
type Finish = 'plaster' | 'whitewash';
type Fabric = 'floral-red' | 'floral-pink' | 'floral-green' | 'grey';
type Art = 'landscape' | 'botanical' | 'spice' | 'sunset';

/** Things painted on or set into a back wall, in wall coordinates (metres). */
type Decor =
  | { t: 'picture'; u: number; v: number; w: number; h: number; art: Art; frame?: string }
  | { t: 'mirror'; u: number; v: number; w: number; h: number }
  | { t: 'radiator'; u0: number; u1: number }
  | { t: 'tiles'; u0: number; u1: number; v0: number; v1: number; kind: 'white' | 'checker' | 'granite' }
  | { t: 'stone'; u0: number; u1: number }
  | { t: 'fireplace'; u: number; w: number }
  | { t: 'joists' };

/** Recesses set into a back wall. */
type Feature =
  | { t: 'inglenook'; wall: WallId; from: number; to: number; h: number; depth: number; stove: [number, number] }
  | { t: 'alcove'; wall: WallId; from: number; to: number; h: number; depth: number };

type FloorKind = 'carpet' | 'slate' | 'oak' | 'greywood' | 'terracotta';

export type RoomDef = {
  id: string;
  name: string;
  note: string;
  floor: 'ground' | 'first';
  rect: Rect; // plan rectangle (interior)
  rot: Rot;
  flooring: { kind: FloorKind; color?: string };
  walls: { finish: Finish; color: string };
  curtains?: Fabric;
  frosted?: boolean;
  decor?: { W?: Decor[]; N?: Decor[] };
  features?: Feature[];
  extras?: Drawable[]; // plan-space additions
  omit?: Rect[]; // plan areas whose furniture is left out
  wallT?: number; // cut wall thickness (default 0.2)
  /** Per-area floor finishes (plan rects), drawn over `flooring`. */
  floors?: { rects: Rect[]; kind: FloorKind; color?: string }[];
  /** Holes in the floor (plan rects), e.g. a stairwell. */
  holes?: Rect[];
  /** Curtain fabric per window, overriding `curtains`. */
  curtainsFor?: (o: LocalOpening) => Fabric | undefined;
  /** Change or drop (return null) individual furniture parts, in plan space. */
  adjust?: (d: Drawable) => Drawable | null;
  /** Another cottage's plan and furniture (defaults to Ty Popty's). */
  source?: { floor: Floor; scene: FloorScene };
  /** Conservatory: back walls are glass above a low stone wall, windows ignored. */
  glazed?: boolean;
};

export const ROOMS: RoomDef[] = [
  {
    id: 'sitting', name: 'Sitting & dining room', note: 'Inglenook with a stove, beams, open pine stair',
    floor: 'ground', rot: 1, rect: { x: EXT, z: EXT, w: 2.64, d: 5.73 },
    flooring: { kind: 'carpet', color: '#b7b3ad' }, wallT: 0.55,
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
    },
  },
  {
    id: 'kitchen', name: 'Kitchen', note: 'Checkerboard tiles, slate floor, electric cooker',
    floor: 'ground', rot: 3, rect: { x: 3.07, z: EXT, w: 2.18, d: 2.63 },
    flooring: { kind: 'slate' },
    walls: { finish: 'plaster', color: '#f2e3c6' },
    extras: [box(4.48, EXT, 0.77, 0.33, 0, 2.4, '#efe0c4', { top: '#f8f3ea' })],
    decor: {
      N: [{ t: 'tiles', u0: 0.33, u1: 1.93, v0: 0.9, v1: 1.35, kind: 'checker' }],
      W: [
        { t: 'tiles', u0: 0.77, u1: 2.18, v0: 0.9, v1: 1.35, kind: 'checker' },
        { t: 'picture', u: 1.15, v: 1.75, w: 0.36, h: 0.46, art: 'spice', frame: '#7a4a2a' },
      ],
    },
  },
  {
    id: 'bed1', name: 'Bedroom 1', note: 'Pine bunk beds',
    floor: 'first', rot: 0, rect: { x: EXT, z: EXT, w: 2.54, d: 2.67 },
    flooring: { kind: 'carpet', color: '#e5ddcd' },
    walls: { finish: 'plaster', color: '#f5edd9' },
    curtains: 'grey',
  },
  {
    id: 'bath', name: 'Bathroom', note: 'Exposed stone, high-level cistern, bath with shower',
    floor: 'first', rot: 3, rect: { x: 3.01, z: EXT, w: 2.24, d: 1.7 },
    flooring: { kind: 'oak' },
    walls: { finish: 'plaster', color: '#f6f3ec' },
    frosted: true,
    decor: {
      N: [{ t: 'tiles', u0: 1.0, u1: 1.7, v0: 0.55, v1: 2.0, kind: 'white' }],
      W: [{ t: 'stone', u0: 0, u1: 0.9 }],
    },
  },
  {
    id: 'bed2', name: 'Bedroom 2', note: 'Double, pine bed, lilac bedding, facing the window',
    // right wall = east (bed head); the window it faces is on the cut-away west wall
    floor: 'first', rot: 3, rect: { x: EXT, z: 3.14, w: 2.48, d: 2.89 },
    flooring: { kind: 'carpet', color: '#ccad9d' },
    walls: { finish: 'plaster', color: '#f6ebd2' },
    curtains: 'floral-green',
    decor: {
      N: [{ t: 'picture', u: 1.81, v: 1.6, w: 0.5, h: 0.36, art: 'botanical' }],
      W: [{ t: 'picture', u: 1.2, v: 1.6, w: 0.34, h: 0.42, art: 'landscape' }],
    },
  },
  {
    id: 'bed3', name: 'Bedroom 3', note: 'Double, window beside the bed head',
    // left wall = east (bed head), right wall = south (window); fireplace is on the cut-away west wall
    floor: 'first', rot: 2, rect: { x: 2.95, z: 3.14, w: 2.3, d: 2.89 },
    flooring: { kind: 'carpet', color: '#cdb89c' },
    walls: { finish: 'plaster', color: '#f5e9cf' },
    curtains: 'floral-pink',
    decor: { W: [{ t: 'picture', u: 1.53, v: 1.6, w: 0.6, h: 0.38, art: 'landscape' }] },
    omit: [{ x: 2.9, z: 4.2, w: 0.2, d: 0.2 }], // mantel shelf on the cut-away wall
  },
];

const H = 2.4; // wall height
const SL = 0.32; // slab thickness
const SILL = 0.9;
const HEAD = 2.1;
const CX = Math.cos(Math.PI / 6);

// ─── Plan → room-local transform ──────────────────────────────────────────────

function frame(def: RoomDef) {
  const { x: rx, z: rz, w: rw, d: rd } = def.rect;
  const swap = def.rot % 2 === 1;
  const W = swap ? rd : rw;
  const D = swap ? rw : rd;
  const pt = (x: number, z: number): [number, number] => {
    const u = x - rx;
    const v = z - rz;
    switch (def.rot) {
      case 0: return [u, v];
      case 1: return [rd - v, u]; // plan west → local north, plan south → local west
      case 2: return [rw - u, rd - v];
      case 3: return [v, rw - u]; // plan east → local north, plan north → local west
    }
  };
  const bounds = <B extends Bounds>(b: B): B => {
    const [ax, az] = pt(b.x0, b.z0);
    const [bx, bz] = pt(b.x1, b.z1);
    return { ...b, x0: Math.min(ax, bx), x1: Math.max(ax, bx), z0: Math.min(az, bz), z1: Math.max(az, bz) };
  };
  const rect = (r: Rect): Rect => {
    const b = bounds({ x0: r.x, z0: r.z, x1: r.x + r.w, z1: r.z + r.d, y0: 0, y1: 0 });
    return { x: b.x0, z: b.z0, w: b.x1 - b.x0, d: b.z1 - b.z0 };
  };
  return { W, D, pt, bounds, rect };
}

const inside = (def: RoomDef, x: number, z: number) =>
  x > def.rect.x - 0.01 && x < def.rect.x + def.rect.w + 0.01 && z > def.rect.z - 0.01 && z < def.rect.z + def.rect.d + 0.01;

export type LocalOpening = { wall: WallId; from: number; to: number; kind: 'window' | 'door' };

/** Windows and doors that sit on this room's walls, mapped to the local back walls. */
function roomOpenings(def: RoomDef, floor: Floor, f: ReturnType<typeof frame>): LocalOpening[] {
  const { x: rx, z: rz, w: rw, d: rd } = def.rect;
  const near = (a: number, b: number) => Math.abs(a - b) < 0.05;
  const out: LocalOpening[] = [];
  floor.openings.forEach((o) => {
    let a: [number, number]; let b: [number, number];
    const face = o.at ?? { W: EXT, E: WIDTH - EXT, N: EXT, S: DEPTH - EXT }[o.side];
    if (o.side === 'W' && near(rx, face)) { a = [rx, o.from]; b = [rx, o.to]; }
    else if (o.side === 'E' && near(rx + rw, face)) { a = [rx + rw, o.from]; b = [rx + rw, o.to]; }
    else if (o.side === 'N' && near(rz, face)) { a = [o.from, rz]; b = [o.to, rz]; }
    else if (o.side === 'S' && near(rz + rd, face)) { a = [o.from, rz + rd]; b = [o.to, rz + rd]; }
    else return;
    const vertical = o.side === 'W' || o.side === 'E';
    const lo = vertical ? rz : rx;
    const hi = lo + (vertical ? rd : rw);
    if (o.to < lo || o.from > hi) return;
    const [pa, pb] = [f.pt(...a), f.pt(...b)];
    if (near(pa[0], 0) && near(pb[0], 0)) out.push({ wall: 'W', from: Math.min(pa[1], pb[1]), to: Math.max(pa[1], pb[1]), kind: o.kind });
    else if (near(pa[1], 0) && near(pb[1], 0)) out.push({ wall: 'N', from: Math.min(pa[0], pb[0]), to: Math.max(pa[0], pb[0]), kind: o.kind });
  });
  return out;
}

// ─── Build ─────────────────────────────────────────────────────────────────────

const houses = {
  ground: buildGround(ground, { cut: 2.4, planTops: false }),
  first: buildFirst(first, { cut: 2.4, planTops: false }),
};

function buildRoom(def: RoomDef) {
  const f = frame(def);
  const house = def.source?.scene ?? houses[def.floor];
  const groups = new Map<number, Drawable[]>();
  house.drawables.forEach((orig) => {
    if (orig.group === undefined || orig.group < 0) return; // walls and wall-hung items
    const d = def.adjust ? def.adjust(orig) : orig;
    if (!d) return;
    groups.set(d.group, [...(groups.get(d.group) ?? []), d]);
  });
  const kept: Drawable[] = [];
  groups.forEach((items) => {
    const cx = (Math.min(...items.map((i) => i.x0)) + Math.max(...items.map((i) => i.x1))) / 2;
    const cz = (Math.min(...items.map((i) => i.z0)) + Math.max(...items.map((i) => i.z1))) / 2;
    const omitted = def.omit?.some((o) => cx > o.x && cx < o.x + o.w && cz > o.z && cz < o.z + o.d);
    if (inside(def, cx, cz) && !omitted) kept.push(...items);
  });
  const drawables = sortDrawables([...kept, ...(def.extras ?? [])].map(f.bounds));
  const keepRect = (r: Rect) => {
    const cx = r.x + r.w / 2; const cz = r.z + r.d / 2;
    return inside(def, cx, cz) && !def.omit?.some((o) => cx > o.x && cx < o.x + o.w && cz > o.z && cz < o.z + o.d);
  };
  const rugs = house.rugs.filter(keepRect).map((r) => ({ ...f.rect(r), color: r.color }));
  const shadows = house.shadows.filter(keepRect).map(f.rect);
  const openings = roomOpenings(def, def.source?.floor ?? (def.floor === 'ground' ? ground : first), f);
  const floors = (def.floors ?? []).map((fl) => ({ ...fl, rects: fl.rects.map(f.rect) }));
  const holes = (def.holes ?? []).map(f.rect);
  return { W: f.W, D: f.D, drawables, rugs, shadows, openings, floors, holes };
}

// ─── Geometry helpers ───────────────────────────────────────────────────────────

type P3 = [number, number, number];
const poly = (p: P3[]) => p.map(([x, y, z]) => project(x, y, z).map((n) => n.toFixed(1)).join(',')).join(' ');

/** SVG matrix for drawing in a back wall's plane at depth dp (negative = into the wall). */
function wallMatrix(wall: WallId, dp = 0) {
  return wall === 'W'
    ? `matrix(${-CX * S} ${0.5 * S} 0 ${-S} ${dp * CX * S} ${dp * 0.5 * S})`
    : `matrix(${CX * S} ${0.5 * S} 0 ${-S} ${-dp * CX * S} ${dp * 0.5 * S})`;
}

/** 3D point on a wall: `a` along it, `y` up, `dp` depth (negative into the wall). */
const onWall = (wall: WallId) => (a: number, y: number, dp = 0): P3 => (wall === 'W' ? [dp, y, a] : [a, y, dp]);

/** A box set into the wall (e.g. a stove), in wall terms, as a world-space drawable. */
function wallBox(wall: WallId, a0: number, a1: number, d0: number, d1: number, y0: number, y1: number, color: string, extra = {}) {
  return wall === 'W'
    ? box(d0, a0, d1 - d0, a1 - a0, y0, y1 - y0, color, extra)
    : box(a0, d0, a1 - a0, d1 - d0, y0, y1 - y0, color, extra);
}

/** Sun from behind-left: through north windows it falls towards the front, through west windows to the right. */
const SUN = { dx: 0.62, dz: 0.78, tan: 0.95 };

function sunPatch(o: LocalOpening): [number, number][] {
  const n = SILL / SUN.tan; const fr = HEAD / SUN.tan;
  if (o.wall === 'W') {
    return [[n * SUN.dx, o.from + n * SUN.dz], [n * SUN.dx, o.to + n * SUN.dz], [fr * SUN.dx, o.to + fr * SUN.dz], [fr * SUN.dx, o.from + fr * SUN.dz]];
  }
  return [[o.from + n * SUN.dx, n * SUN.dz], [o.to + n * SUN.dx, n * SUN.dz], [o.to + fr * SUN.dx, fr * SUN.dz], [o.from + fr * SUN.dx, fr * SUN.dz]];
}

// ─── Wall art (wall coordinates: v is up) ─────────────────────────────────────────

function ArtPiece({ art, x, y, w, h }: { art: Art; x: number; y: number; w: number; h: number }) {
  // (x, y) is the bottom-left corner
  if (art === 'landscape' || art === 'sunset') {
    const sky = art === 'landscape' ? ['#b9d3e6', '#eef3f2'] : ['#f2a65a', '#f7d9a8'];
    const hill1 = art === 'landscape' ? '#d8c25c' : '#7b4f6b';
    const hill2 = art === 'landscape' ? '#7f9a59' : '#3f3352';
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} fill={sky[1]} />
        <rect x={x} y={y + h * 0.55} width={w} height={h * 0.45} fill={sky[0]} />
        <polygon points={`${x},${y} ${x},${y + h * 0.45} ${x + w * 0.3},${y + h * 0.62} ${x + w * 0.62},${y + h * 0.38} ${x + w},${y + h * 0.55} ${x + w},${y}`} fill={hill1} />
        <polygon points={`${x},${y} ${x},${y + h * 0.22} ${x + w * 0.45},${y + h * 0.34} ${x + w},${y + h * 0.18} ${x + w},${y}`} fill={hill2} />
      </g>
    );
  }
  if (art === 'botanical') {
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} fill="#c9d77a" />
        {[[0.3, 0.35, '#e0613a'], [0.62, 0.6, '#4f8a4a'], [0.45, 0.7, '#e8b23a'], [0.7, 0.3, '#7a4fa0'], [0.25, 0.68, '#2f7a6a']].map(([cx, cy, c], i) => (
          <ellipse key={i} cx={x + w * (cx as number)} cy={y + h * (cy as number)} rx={w * 0.16} ry={h * 0.12} fill={c as string} />
        ))}
      </g>
    );
  }
  // spice: grid of little bowls
  const cols = 3; const rows = 4;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#efe3cf" />
      {Array.from({ length: cols * rows }, (_, i) => {
        const cx = x + (w * ((i % cols) + 0.5)) / cols;
        const cy = y + (h * (Math.floor(i / cols) + 0.5)) / rows;
        const c = ['#b5562f', '#d9a03a', '#8a5a2b', '#c7792f', '#6f3f22', '#e0b45a'][i % 6];
        return <circle key={i} cx={cx} cy={cy} r={Math.min(w / cols, h / rows) * 0.36} fill={c} />;
      })}
    </g>
  );
}

function DecorItem({ d, len }: { d: Decor; len: number }) {
  switch (d.t) {
    case 'picture': {
      const fw = 0.035; const mat = 0.04;
      const x = d.u - d.w / 2; const y = d.v - d.h / 2;
      return (
        <g>
          <rect x={x + 0.015} y={y - 0.02} width={d.w} height={d.h} fill="#000" opacity={0.12} />
          <rect x={x} y={y} width={d.w} height={d.h} fill={d.frame ?? '#b98547'} />
          <rect x={x + fw} y={y + fw} width={d.w - fw * 2} height={d.h - fw * 2} fill="#f6f1e6" />
          <ArtPiece art={d.art} x={x + fw + mat} y={y + fw + mat} w={d.w - (fw + mat) * 2} h={d.h - (fw + mat) * 2} />
        </g>
      );
    }
    case 'mirror': {
      const x = d.u; const y = d.v;
      return (
        <g>
          <rect x={x} y={y} width={d.w} height={d.h} fill="#c9a24a" />
          <rect x={x + 0.04} y={y + 0.04} width={d.w - 0.08} height={d.h - 0.08} fill="#dfe6e6" />
          <polygon points={`${x + 0.08},${y + 0.1} ${x + 0.18},${y + d.h - 0.06} ${x + 0.24},${y + d.h - 0.06} ${x + 0.14},${y + 0.1}`} fill="#fff" opacity={0.5} />
        </g>
      );
    }
    case 'radiator': {
      const n = Math.round((d.u1 - d.u0) / 0.06);
      return (
        <g>
          <rect x={d.u0 + 0.02} y={0.12} width={d.u1 - d.u0} height={0.6} fill="#000" opacity={0.08} />
          <rect x={d.u0} y={0.14} width={d.u1 - d.u0} height={0.6} rx={0.02} fill="#fbfbf9" />
          {Array.from({ length: n - 1 }, (_, i) => (
            <line key={i} x1={d.u0 + ((i + 1) * (d.u1 - d.u0)) / n} y1={0.17} x2={d.u0 + ((i + 1) * (d.u1 - d.u0)) / n} y2={0.71} stroke="#d9d9d4" strokeWidth={0.008} />
          ))}
        </g>
      );
    }
    case 'fireplace': {
      const { u, w } = d;
      const r = w * 0.24;
      const cx = u + w / 2;
      return (
        <g>
          <rect x={u} y={0} width={w} height={1.1} fill="#efe6d2" stroke="#d6cab2" strokeWidth={0.01} />
          <rect x={u + 0.06} y={0.9} width={w - 0.12} height={0.12} fill="#e4d9c1" />
          <path d={`M${cx - r} 0 V0.42 A${r} ${r} 0 0 1 ${cx + r} 0.42 V0 Z`} fill="#1e1e20" />
          <path d={`M${cx - r - 0.04} 0 V0.42 A${r + 0.04} ${r + 0.04} 0 0 1 ${cx + r + 0.04} 0.42 V0`} fill="none" stroke="#d6cab2" strokeWidth={0.02} />
          <circle cx={u + 0.12} cy={0.95} r={0.04} fill="#d6cab2" />
          <circle cx={u + w - 0.12} cy={0.95} r={0.04} fill="#d6cab2" />
        </g>
      );
    }
    case 'joists':
      return <rect x={0} y={2.2} width={len} height={0.2} fill={C.pine} />;
    default:
      return null; // region finishes are drawn inside the wall clip
  }
}

function RegionFinish({ d }: { d: Decor }) {
  if (d.t === 'tiles') {
    const fill = { checker: 'url(#checker)', white: 'url(#tiles-white)', granite: 'url(#granite)' }[d.kind];
    return <rect x={d.u0} y={d.v0} width={d.u1 - d.u0} height={d.v1 - d.v0} fill={fill} />;
  }
  if (d.t === 'stone') return <rect x={d.u0} y={0} width={d.u1 - d.u0} height={H} fill="url(#stone)" />;
  return null;
}

// ─── Back wall ───────────────────────────────────────────────────────────────────

const FABRIC: Record<Fabric, string> = {
  'floral-red': 'url(#floral-red)',
  'floral-pink': 'url(#floral-pink)',
  'floral-green': 'url(#floral-green)',
  grey: '#8d8e99',
};

/** Conservatory glazing, in wall coordinates. */
const GLAZE = { sill: 0.74, head: 2.22, transom: 1.9, inset: 0.05, bay: 0.72 };

function Glazing({ len }: { len: number }) {
  const n = Math.max(1, Math.round((len - GLAZE.inset * 2) / GLAZE.bay));
  const step = (len - GLAZE.inset * 2) / n;
  const white = '#fbfaf6';
  return (
    <g>
      <rect x={0} y={0} width={len} height={GLAZE.sill - 0.04} fill="url(#stone)" />
      <rect x={0} y={GLAZE.sill - 0.05} width={len} height={0.06} fill={white} />
      <rect x={0} y={GLAZE.head} width={len} height={H - GLAZE.head} fill={white} />
      <rect x={0} y={GLAZE.transom} width={len} height={0.04} fill={white} />
      {Array.from({ length: n + 1 }, (_, i) => (
        <rect key={i} x={GLAZE.inset + i * step - 0.03} y={GLAZE.sill} width={0.06} height={GLAZE.head - GLAZE.sill} fill={white} />
      ))}
    </g>
  );
}

function BackWall({ wall, len, def, openings, features, id }: {
  wall: WallId; len: number; def: RoomDef; openings: LocalOpening[]; features: Feature[]; id: string;
}) {
  const at = onWall(wall);
  const tone = wall === 'N' ? darken(def.walls.color, 0.05) : def.walls.color;
  const jamb = darken(tone, 0.1);
  const behind: ReactNode[] = [];
  const holes: string[] = [];
  const hole = (a0: number, a1: number, v0: number, v1: number) => holes.push(`M${a0} ${v0} H${a1} V${v1} H${a0} Z`);
  const T = def.wallT ?? 0.2;
  const g = -Math.min(T / 2, 0.12);

  if (def.glazed) {
    // One long pane above a stone dwarf wall; mullions and a transom drawn over it below
    hole(GLAZE.inset, len - GLAZE.inset, GLAZE.sill, GLAZE.head);
    behind.push(<polygon key="glass" points={poly([at(GLAZE.inset, GLAZE.sill, g), at(GLAZE.inset, GLAZE.head, g), at(len - GLAZE.inset, GLAZE.head, g), at(len - GLAZE.inset, GLAZE.sill, g)])} fill="url(#seaview)" />);
    openings = [];
  }

  openings.forEach((o, i) => {
    const s = o.kind === 'door' ? 0 : SILL;
    const h = o.kind === 'door' ? 2.05 : HEAD;
    hole(o.from, o.to, s, h);
    if (o.kind === 'door') {
      behind.push(<polygon key={`d${i}`} points={poly([at(o.from, 0, g), at(o.from, h, g), at(o.to, h, g), at(o.to, 0, g)])} fill={C.pine} />);
    } else {
      const glass = def.frosted ? 'url(#frosted)' : `url(#${id}-view)`;
      behind.push(<polygon key={`g${i}`} points={poly([at(o.from, s, g), at(o.from, h, g), at(o.to, h, g), at(o.to, s, g)])} fill={glass} />);
      const mid = (o.from + o.to) / 2;
      const meet = s + (h - s) * 0.52;
      behind.push(
        <g key={`f${i}`} stroke="#fbfaf6" fill="none" strokeLinejoin="round">
          <polygon points={poly([at(o.from, s, g), at(o.from, h, g), at(o.to, h, g), at(o.to, s, g)])} strokeWidth={4} />
          <polyline points={poly([at(o.from, meet, g), at(o.to, meet, g)])} strokeWidth={3.5} />
          <polyline points={poly([at(mid, s, g), at(mid, h, g)])} strokeWidth={2} />
        </g>,
      );
    }
    behind.push(<polygon key={`j${i}`} points={poly([at(o.from, s, 0), at(o.from, h, 0), at(o.from, h, g), at(o.from, s, g)])} fill={jamb} />);
  });

  features.forEach((f, i) => {
    hole(f.from, f.to, 0, f.h);
    const dp = -f.depth;
    if (f.t === 'inglenook') {
      behind.push(
        <g key={`ib${i}`} transform={wallMatrix(wall, dp)}>
          <rect x={f.from} y={0} width={f.to - f.from} height={f.h} fill="url(#brick)" />
          <rect x={f.from} y={0} width={f.to - f.from} height={f.h} fill="#000" opacity={0.18} />
        </g>,
      );
      behind.push(<polygon key={`ih${i}`} points={poly([at(f.from, 0, dp), at(f.to, 0, dp), at(f.to, 0, 0.12), at(f.from, 0, 0.12)])} fill="#3f4447" />);
      behind.push(<polygon key={`ij${i}`} points={poly([at(f.from, 0, 0), at(f.from, f.h, 0), at(f.from, f.h, dp), at(f.from, 0, dp)])} fill={jamb} />);
      const [s0, s1] = f.stove;
      behind.push(renderDrawable(wallBox(wall, s0, s1, dp + 0.06, dp + 0.48, 0, 0.6, '#232323', { top: '#3a3a3a' }), `is${i}`));
      behind.push(renderDrawable(wallBox(wall, s0 + 0.06, s1 - 0.06, dp + 0.08, dp + 0.46, 0.08, 0.45, '#232323', { south: '#3b2416', east: '#3b2416' }), `iw${i}`));
      behind.push(renderDrawable(wallBox(wall, (s0 + s1) / 2 - 0.06, (s0 + s1) / 2 + 0.06, dp + 0.2, dp + 0.32, 0.6, f.h, '#2b2b2b'), `if${i}`));
      behind.push(<ellipse key={`ig${i}`} transform={planMatrix(0)} cx={wall === 'W' ? 0.4 : (s0 + s1) / 2} cy={wall === 'W' ? (s0 + s1) / 2 : 0.4} rx={0.7} ry={0.55} fill={`url(#${id}-glow)`} />);
    } else {
      behind.push(
        <g key={`ab${i}`} transform={wallMatrix(wall, dp)}>
          <rect x={f.from} y={0} width={f.to - f.from} height={f.h} fill={darken(tone, 0.06)} />
        </g>,
      );
      behind.push(<polygon key={`aj${i}`} points={poly([at(f.from, 0, 0), at(f.from, f.h, 0), at(f.from, f.h, dp), at(f.from, 0, dp)])} fill={jamb} />);
      behind.push(<polyline key={`ar${i}`} points={poly([at(f.from, 1.7, dp / 2), at(f.to, 1.7, dp / 2)])} stroke="#6b6b6b" strokeWidth={2.5} />);
      [0.25, 0.4, 0.5].forEach((k, j) => {
        const a = f.from + (f.to - f.from) * k;
        behind.push(<polyline key={`ah${i}${j}`} points={poly([at(a - 0.07, 1.55, dp / 2), at(a, 1.7, dp / 2), at(a + 0.07, 1.55, dp / 2), at(a - 0.07, 1.55, dp / 2)])} stroke="#2b2b2b" strokeWidth={1.4} fill="none" />);
      });
    }
  });

  const facePath = `M0 0 H${len} V${H} H0 Z ${holes.join(' ')}`;
  const decor = def.decor?.[wall] ?? [];
  const clip = `${id}-${wall}-clip`;

  return (
    <g>
      {behind}
      <g transform={wallMatrix(wall)}>
        <clipPath id={clip}><path d={facePath} clipRule="evenodd" /></clipPath>
        <g clipPath={`url(#${clip})`}>
          <rect x={0} y={0} width={len} height={H} fill={tone} />
          {def.walls.finish === 'whitewash' && <rect x={0} y={0} width={len} height={H} fill="url(#whitewash)" />}
          {decor.map((d, i) => <RegionFinish key={i} d={d} />)}
          {features.filter((f) => f.t === 'inglenook').map((f, i) => (
            <rect key={i} x={f.from - 0.12} y={f.h} width={f.to - f.from + 0.24} height={0.3} fill="url(#brick)" />
          ))}
          {!def.glazed && <rect x={0} y={0} width={len} height={0.12} fill={C.pine} />}
          {!def.glazed && <rect x={0} y={0.11} width={len} height={0.015} fill={C.pineDark} />}
          <rect x={0} y={0} width={len} height={H} fill="url(#wallshade)" />
        </g>
        {def.glazed && <Glazing len={len} />}
        {decor.map((d, i) => <DecorItem key={i} d={d} len={len} />)}
      </g>
      {/* Pine sill boards, then curtains just in front of the wall */}
      {openings.filter((o) => o.kind === 'window').map((o, i) => (
        <g key={`s${i}`}>
          <polygon points={poly([at(o.from - 0.05, SILL, g), at(o.to + 0.05, SILL, g), at(o.to + 0.05, SILL, 0.08), at(o.from - 0.05, SILL, 0.08)])} fill="#d9a465" />
          <polygon points={poly([at(o.from - 0.05, SILL, 0.08), at(o.to + 0.05, SILL, 0.08), at(o.to + 0.05, SILL - 0.04, 0.08), at(o.from - 0.05, SILL - 0.04, 0.08)])} fill={C.pineDark} />
        </g>
      ))}
      {openings.filter((o) => o.kind === 'window').map((o, i) => {
        const fabric = def.curtainsFor ? def.curtainsFor(o) : def.curtains;
        return fabric ? <Curtains key={`c${i}`} o={o} wall={wall} len={len} fabric={fabric} /> : null;
      })}
    </g>
  );
}

function Curtains({ o, wall, len, fabric }: { o: LocalOpening; wall: WallId; len: number; fabric: Fabric }) {
  const top = HEAD + 0.12;
  const bottom = SILL - 0.2;
  const pw = 0.3;
  const l0 = Math.max(0.02, o.from - pw + 0.08); const l1 = o.from + 0.08;
  const r0 = o.to - 0.08; const r1 = Math.min(len - 0.02, o.to + pw - 0.08);
  const panel = (a: number, b: number, k: string) => (
    <g key={k}>
      <path d={`M${a} ${top} H${b} L${b - 0.02} ${bottom} Q${(a + b) / 2} ${bottom - 0.03} ${a + 0.02} ${bottom} Z`} fill={FABRIC[fabric]} />
      <path d={`M${a} ${top} H${b} L${b - 0.02} ${bottom} Q${(a + b) / 2} ${bottom - 0.03} ${a + 0.02} ${bottom} Z`} fill="url(#folds)" />
    </g>
  );
  return (
    <g transform={wallMatrix(wall, 0.06)}>
      {panel(l0, l1, 'l')}
      {panel(r0, r1, 'r')}
      <line x1={Math.max(0.01, l0 - 0.05)} y1={top + 0.03} x2={Math.min(len - 0.01, r1 + 0.05)} y2={top + 0.03} stroke="#8a6a3a" strokeWidth={0.025} strokeLinecap="round" />
    </g>
  );
}

// ─── Shared patterns (identical in every room SVG) ─────────────────────────────────

export function SharedDefs() {
  const flower = (bg: string, petal: string, centre: string, leaf: string, id: string) => (
    <pattern id={id} patternUnits="userSpaceOnUse" width={0.16} height={0.2}>
      <rect width={0.16} height={0.2} fill={bg} />
      <ellipse cx={0.05} cy={0.06} rx={0.03} ry={0.015} fill={leaf} transform="rotate(-30 0.05 0.06)" />
      <circle cx={0.08} cy={0.07} r={0.026} fill={petal} />
      <circle cx={0.08} cy={0.07} r={0.008} fill={centre} />
      <ellipse cx={0.13} cy={0.16} rx={0.025} ry={0.012} fill={leaf} transform="rotate(25 0.13 0.16)" />
      <circle cx={0.02} cy={0.16} r={0.018} fill={petal} opacity={0.8} />
    </pattern>
  );
  return (
    <>
      {flower('#f4ede1', '#c0283a', '#7a1622', '#5f8a4a', 'floral-red')}
      {flower('#f5efe6', '#d98bb4', '#a54d7c', '#7ea36a', 'floral-pink')}
      {flower('#f2efe4', '#e08aa0', '#b65570', '#6f9f63', 'floral-green')}
      <pattern id="folds" patternUnits="userSpaceOnUse" width={0.1} height={1}>
        <rect width={0.035} height={1} fill="#000" opacity={0.1} />
        <rect x={0.06} width={0.02} height={1} fill="#fff" opacity={0.12} />
      </pattern>
      <pattern id="whitewash" patternUnits="userSpaceOnUse" width={1.3} height={0.9}>
        <ellipse cx={0.3} cy={0.25} rx={0.28} ry={0.16} fill="#fff" opacity={0.35} />
        <ellipse cx={0.95} cy={0.6} rx={0.3} ry={0.18} fill="#d8ccb4" opacity={0.25} />
        <ellipse cx={0.75} cy={0.15} rx={0.15} ry={0.1} fill="#d8ccb4" opacity={0.2} />
        <ellipse cx={0.2} cy={0.72} rx={0.18} ry={0.12} fill="#fff" opacity={0.3} />
      </pattern>
      <pattern id="stone" patternUnits="userSpaceOnUse" width={1.0} height={0.72}>
        <rect width={1} height={0.72} fill="#cfc8b8" />
        {[[0.02, 0.02, 0.34, 0.2, '#8d9196'], [0.38, 0.02, 0.26, 0.16, '#a3a7aa'], [0.66, 0.02, 0.32, 0.22, '#7c8186'],
          [0.02, 0.24, 0.22, 0.22, '#b2b3ad'], [0.26, 0.2, 0.36, 0.26, '#7f858a'], [0.64, 0.26, 0.34, 0.18, '#9a9d9e'],
          [0.02, 0.48, 0.3, 0.22, '#8b9095'], [0.34, 0.48, 0.24, 0.22, '#b5b6b0'], [0.6, 0.46, 0.38, 0.24, '#868b90']].map(([x, y, w, h, c], i) => (
          <rect key={i} x={x as number} y={y as number} width={w as number} height={h as number} rx={0.04} fill={c as string} />
        ))}
      </pattern>
      <pattern id="brick" patternUnits="userSpaceOnUse" width={0.46} height={0.15}>
        <rect width={0.46} height={0.15} fill="#d9cbb5" />
        <rect x={0.005} y={0.005} width={0.215} height={0.065} fill="#b5653f" />
        <rect x={0.235} y={0.005} width={0.215} height={0.065} fill="#c47a4e" />
        <rect x={-0.11} y={0.08} width={0.215} height={0.065} fill="#a85a37" />
        <rect x={0.12} y={0.08} width={0.215} height={0.065} fill="#bf7045" />
        <rect x={0.35} y={0.08} width={0.215} height={0.065} fill="#b5653f" />
      </pattern>
      <pattern id="tiles-white" patternUnits="userSpaceOnUse" width={0.25} height={0.25}>
        <rect width={0.25} height={0.25} fill="#f7f7f4" />
        <path d="M0 0H.25M0 0V.25" stroke="#d4d6d2" strokeWidth={0.01} />
      </pattern>
      <pattern id="checker" patternUnits="userSpaceOnUse" width={0.3} height={0.3}>
        <rect width={0.3} height={0.3} fill="#f6f5ef" />
        <rect width={0.15} height={0.15} fill="#2f7a4a" />
        <rect x={0.15} y={0.15} width={0.15} height={0.15} fill="#2f7a4a" />
        <path d="M0 0H.3M0 .15H.3M0 0V.3M.15 0V.3" stroke="#d8d8d0" strokeWidth={0.006} />
      </pattern>
      <pattern id="slate" patternUnits="userSpaceOnUse" width={0.8} height={0.8}>
        <rect width={0.8} height={0.8} fill="#3c4144" />
        <rect x={0.4} width={0.4} height={0.4} fill="#424749" />
        <rect y={0.4} width={0.4} height={0.4} fill="#383d40" />
        <path d="M0 0H.8M0 .4H.8M0 0V.8M.4 0V.8" stroke="#2a2e30" strokeWidth={0.012} />
      </pattern>
      <pattern id="oak" patternUnits="userSpaceOnUse" width={2.4} height={0.36}>
        <rect width={2.4} height={0.36} fill="#d4ad7e" />
        <rect width={0.95} height={0.18} fill="#cda574" />
        <rect x={1.55} width={0.85} height={0.18} fill="#dab688" />
        <rect x={0.45} y={0.18} width={1.15} height={0.18} fill="#c99f6e" />
        <path d="M0 0H2.4M0 .18H2.4M.95 0V.18M1.55 0V.18M.45 .18V.36M1.6 .18V.36" stroke="#9c7445" strokeOpacity={0.35} strokeWidth={0.007} />
      </pattern>
      <pattern id="greywood" patternUnits="userSpaceOnUse" width={2.4} height={0.4}>
        <rect width={2.4} height={0.4} fill="#b9b8b2" />
        <rect width={1.1} height={0.2} fill="#c2c1bb" />
        <rect x={1.7} width={0.7} height={0.2} fill="#b1b0aa" />
        <rect x={0.6} y={0.2} width={1.2} height={0.2} fill="#c6c5bf" />
        <path d="M0 0H2.4M0 .2H2.4M1.1 0V.2M1.7 0V.2M.6 .2V.4M1.8 .2V.4" stroke="#8f8e88" strokeOpacity={0.45} strokeWidth={0.008} />
      </pattern>
      <pattern id="terracotta" patternUnits="userSpaceOnUse" width={0.6} height={0.6}>
        <rect width={0.6} height={0.6} fill="#c8703f" />
        <rect width={0.3} height={0.3} fill="#cf7a48" />
        <rect x={0.3} y={0.3} width={0.3} height={0.3} fill="#c26a3b" />
        <path d="M0 0H.6M0 .3H.6M0 0V.6M.3 0V.6" stroke="#f0dcc4" strokeWidth={0.012} />
      </pattern>
      <pattern id="granite" patternUnits="userSpaceOnUse" width={0.3} height={0.3}>
        <rect width={0.3} height={0.3} fill="#c9a593" />
        <circle cx={0.05} cy={0.07} r={0.012} fill="#8e6a5c" />
        <circle cx={0.19} cy={0.12} r={0.009} fill="#efe0d4" />
        <circle cx={0.24} cy={0.25} r={0.013} fill="#9d7a6a" />
        <circle cx={0.1} cy={0.22} r={0.008} fill="#efe0d4" />
      </pattern>
      <linearGradient id="seaview" x1={0} y1={0} x2={0} y2={1}>
        {/* screen space: sky at the top, a band of sea, then fields */}
        <stop offset={0} stopColor="#f4f6f4" />
        <stop offset={0.48} stopColor="#e6eeef" />
        <stop offset={0.5} stopColor="#c3d7e0" />
        <stop offset={0.58} stopColor="#a4bfcc" />
        <stop offset={0.6} stopColor="#b8d3a0" />
        <stop offset={1} stopColor="#8fb574" />
      </linearGradient>
      <pattern id="stone-px" patternUnits="userSpaceOnUse" width={40} height={26}>
        <rect width={40} height={26} fill="#cfc8b8" />
        <rect x={1} y={1} width={15} height={11} rx={3} fill="#8d9196" />
        <rect x={18} y={1} width={20} height={10} rx={3} fill="#a3a7aa" />
        <rect x={1} y={14} width={22} height={11} rx={3} fill="#7f858a" />
        <rect x={25} y={13} width={14} height={12} rx={3} fill="#b2b3ad" />
      </pattern>
      <pattern id="floral-pink-px" patternUnits="userSpaceOnUse" width={14} height={14}>
        <rect width={14} height={14} fill="#c98c8f" />
        <circle cx={4} cy={4} r={2.4} fill="#e6b9a8" />
        <circle cx={10} cy={10} r={2} fill="#a8545e" />
        <ellipse cx={10} cy={3} rx={2} ry={1} fill="#8aa07a" />
      </pattern>
      <pattern id="speckle" patternUnits="userSpaceOnUse" width={0.2} height={0.2}>
        <circle cx={0.04} cy={0.06} r={0.008} fill="#fff" opacity={0.25} />
        <circle cx={0.14} cy={0.15} r={0.007} fill="#000" opacity={0.08} />
        <circle cx={0.12} cy={0.04} r={0.006} fill="#000" opacity={0.06} />
      </pattern>
      <linearGradient id="frosted" x1={0} y1={0} x2={1} y2={1}>
        <stop offset={0} stopColor="#eef2f1" />
        <stop offset={1} stopColor="#cfd9d8" />
      </linearGradient>
      <linearGradient id="wallshade" x1={0} y1={0} x2={0} y2={1}>
        <stop offset={0} stopColor="#7a5a30" stopOpacity={0.1} />
        <stop offset={0.35} stopColor="#7a5a30" stopOpacity={0} />
        <stop offset={1} stopColor="#fff" stopOpacity={0.18} />
      </linearGradient>
      {/* screen-space patterns for furniture faces */}
      <pattern id="stripes-px" patternUnits="userSpaceOnUse" width={12} height={12}>
        <rect width={12} height={12} fill="#e9c46a" />
        <rect width={3} height={12} fill="#d9534f" />
        <rect x={6} width={2} height={12} fill="#5b9aa0" />
        <rect x={9} width={2} height={12} fill="#f4f1ea" />
      </pattern>
      <pattern id="floral-px" patternUnits="userSpaceOnUse" width={14} height={16}>
        <rect width={14} height={16} fill="#f4efe6" />
        <circle cx={4} cy={5} r={2.6} fill="#e07a5f" />
        <circle cx={10} cy={12} r={2.2} fill="#5b9aa0" />
        <ellipse cx={9} cy={4} rx={2.2} ry={1} fill="#81b29a" />
      </pattern>
    </>
  );
}

// ─── Room SVG ─────────────────────────────────────────────────────────────────

export const CUT = '#f8f3ea';

const finishFill = (kind: FloorKind, color?: string) => (kind === 'carpet' ? color! : `url(#${kind})`);

/** Room-local size and wall thickness, for laying out an SVG around one or more layers. */
export function roomSize(def: RoomDef) {
  const f = frame(def);
  return { W: f.W, D: f.D, T: def.wallT ?? 0.2, H, SL };
}

/** One cut-away room (or whole floor) as an SVG group. Needs <SharedDefs/> somewhere in the same SVG. */
export function RoomLayer({ def }: { def: RoomDef }) {
  const r = buildRoom(def);
  const { W, D } = r;
  const id = def.id;
  const T = def.wallT ?? 0.2;
  const feats = def.features ?? [];

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-view`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#eef4ee" />
          <stop offset={0.45} stopColor="#bcd5a8" />
          <stop offset={1} stopColor="#7fa36c" />
        </linearGradient>
        <linearGradient id={`${id}-aoN`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#3a2410" stopOpacity={0.28} />
          <stop offset={1} stopColor="#3a2410" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}-aoW`} x1={0} y1={0} x2={1} y2={0}>
          <stop offset={0} stopColor="#3a2410" stopOpacity={0.28} />
          <stop offset={1} stopColor="#3a2410" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset={0} stopColor="#ffb25e" stopOpacity={0.55} />
          <stop offset={1} stopColor="#ffb25e" stopOpacity={0} />
        </radialGradient>
        <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={0.05} /></filter>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={0.035} /></filter>
        <clipPath id={`${id}-floor`}><rect x={0} y={0} width={W} height={D} /></clipPath>
        {r.holes.length > 0 && (
          <mask id={`${id}-holes`} maskUnits="userSpaceOnUse" x={-1} y={-1} width={W + 2} height={D + 2}>
            <rect x={-1} y={-1} width={W + 2} height={D + 2} fill="#fff" />
            {r.holes.map((h, i) => <rect key={i} x={h.x} y={h.z} width={h.w} height={h.d} fill="#000" />)}
          </mask>
        )}
      </defs>

      {/* Slab edges */}
      <polygon points={poly([[-T, 0, D], [W, 0, D], [W, -SL, D], [-T, -SL, D]])} fill="#efe6d7" />
      <polygon points={poly([[W, 0, -T], [W, 0, D], [W, -SL, D], [W, -SL, -T]])} fill="#ddd1bf" />

      {/* Floor, in plan space */}
      <g transform={planMatrix(0)} mask={r.holes.length ? `url(#${id}-holes)` : undefined}>
        <rect x={0} y={0} width={W} height={D} fill={finishFill(def.flooring.kind, def.flooring.color)} />
        {def.flooring.kind === 'carpet' && <rect x={0} y={0} width={W} height={D} fill="url(#speckle)" />}
        {r.floors.map((fl, i) => fl.rects.map((q, j) => (
          <g key={`${i}-${j}`}>
            <rect x={q.x} y={q.z} width={q.w} height={q.d} fill={finishFill(fl.kind, fl.color)} />
            {fl.kind === 'carpet' && <rect x={q.x} y={q.z} width={q.w} height={q.d} fill="url(#speckle)" />}
          </g>
        )))}
        <g clipPath={`url(#${id}-floor)`}>
          <rect x={0} y={0} width={W} height={0.55} fill={`url(#${id}-aoN)`} />
          <rect x={0} y={0} width={0.55} height={D} fill={`url(#${id}-aoW)`} />
          {r.rugs.map((g, i) => (
            <g key={i}>
              <rect x={g.x} y={g.z} width={g.w} height={g.d} fill={g.color} />
              <rect x={g.x} y={g.z} width={g.w} height={g.d} fill="url(#speckle)" />
            </g>
          ))}
          {r.openings.filter((o) => o.kind === 'window').map((o, i) => (
            <polygon key={i} points={sunPatch(o).map((p) => p.join(',')).join(' ')} fill="#fff3d4" opacity={0.5} filter={`url(#${id}-soft)`} />
          ))}
          {r.shadows.map((s, i) => (
            <rect key={i} x={s.x + 0.06} y={s.z + 0.05} width={s.w} height={s.d} rx={0.06} fill="#3a2410" opacity={0.22} filter={`url(#${id}-blur)`} />
          ))}
        </g>
      </g>
      {/* Inner faces of floor holes (the two that face the viewer) */}
      {r.holes.map((h, i) => (
        <g key={`h${i}`}>
          <polygon points={poly([[h.x, 0, h.z], [h.x + h.w, 0, h.z], [h.x + h.w, -SL, h.z], [h.x, -SL, h.z]])} fill="#e4d8c4" />
          <polygon points={poly([[h.x, 0, h.z], [h.x, 0, h.z + h.d], [h.x, -SL, h.z + h.d], [h.x, -SL, h.z]])} fill="#d3c6b0" />
        </g>
      ))}

      {/* Back walls: west (left) then north (right), then their cut tops and ends */}
      <BackWall wall="W" len={D} def={def} openings={r.openings.filter((o) => o.wall === 'W')} features={feats.filter((f) => f.wall === 'W')} id={id} />
      <BackWall wall="N" len={W} def={def} openings={r.openings.filter((o) => o.wall === 'N')} features={feats.filter((f) => f.wall === 'N')} id={id} />
      {def.decor?.N?.some((d) => d.t === 'joists') && <Joists len={W} />}
      <polygon points={poly([[-T, H, -T], [0, H, -T], [0, H, D], [-T, H, D]])} fill={CUT} />
      <polygon points={poly([[0, H, -T], [W, H, -T], [W, H, 0], [0, H, 0]])} fill={CUT} />
      <polygon points={poly([[-T, 0, D], [0, 0, D], [0, H, D], [-T, H, D]])} fill="#e9dfcf" />
      <polygon points={poly([[W, 0, -T], [W, 0, 0], [W, H, 0], [W, H, -T]])} fill="#ddd1bf" />

      {/* Furniture and cut inner walls */}
      {r.drawables.map((d, i) => renderDrawable(d, `${id}${i}`))}
    </g>
  );
}

export function RoomSvg({ def }: { def: RoomDef }) {
  const { W, D, T } = roomSize(def);
  const pTop = project(-T, H, -T);
  const pLeft = project(-T, 0, D);
  const pRight = project(W, 0, -T);
  const pBottom = project(W, -SL, D);
  const pad = 16;
  const vb = { x: pLeft[0] - pad, y: pTop[1] - pad, w: pRight[0] - pLeft[0] + pad * 2, h: pBottom[1] - pTop[1] + pad * 2 };
  return (
    <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} width={Math.round(vb.w)} height={Math.round(vb.h)} role="img" aria-label={`${def.name}, isometric illustration`}>
      <defs><SharedDefs /></defs>
      <RoomLayer def={def} />
    </svg>
  );
}

/** Ceiling joists cut short where the ceiling is removed, resting on the north wall's beam. */
function Joists({ len }: { len: number }) {
  const items: ReactNode[] = [];
  for (let a = 0.35; a < len - 0.1; a += 0.6) {
    items.push(renderDrawable(box(a, 0, 0.12, 0.34, 2.24, 0.16, C.pine), `jo${a}`));
  }
  return <g>{items}</g>;
}
