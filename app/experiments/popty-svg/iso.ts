/**
 * Tiny isometric engine for SVG.
 *
 * World axes match the floor plan: x west→east, z north→south, y up (metres).
 * The viewer looks from the south-east and above, so the visible faces of any
 * axis-aligned box are its top, its east face (+x) and its south face (+z).
 */
import type { ReactNode } from 'react';

export const S = 64; // px per metre
const CX = Math.cos(Math.PI / 6);

export function project(x: number, y: number, z: number): [number, number] {
  return [(x - z) * CX * S, ((x + z) * 0.5 - y) * S];
}

/** SVG matrix that maps plan coordinates (x, z) on the plane at height y to screen. */
export function planMatrix(y = 0) {
  return `matrix(${CX * S} ${0.5 * S} ${-CX * S} ${0.5 * S} 0 ${-y * S})`;
}

export type Bounds = { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number };

/** Furniture pieces share a group id; walls use -1. */
type Grouped = { group?: number };

export type Box = Bounds & Grouped & {
  kind: 'box';
  color: string;
  top?: string;
  east?: string;
  south?: string;
  opacity?: number;
};

/** A custom drawable renders from its own bounds, so it can be moved or rotated. */
export type Custom = Bounds & Grouped & { kind: 'custom'; render: (key: string, self: Bounds) => ReactNode };

export type Drawable = Box | Custom;

/** Box from plan corner (x, z), footprint (w, d), base y and height h. */
export function box(x: number, z: number, w: number, d: number, y: number, h: number, color: string, extra: Partial<Box> = {}): Box {
  return { kind: 'box', x0: x, z0: z, x1: x + w, z1: z + d, y0: y, y1: y + h, color, ...extra };
}

// ─── Colour helpers ──────────────────────────────────────────────────────────

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex([r, g, b]: number[]) {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
}
export function darken(hex: string, f: number) {
  return rgbToHex(hexToRgb(hex).map((v) => v * (1 - f)));
}
export function lighten(hex: string, f: number) {
  return rgbToHex(hexToRgb(hex).map((v) => v + (255 - v) * f));
}

// ─── Faces ───────────────────────────────────────────────────────────────────

const pts = (p: [number, number][]) => p.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ');

export function boxFaces(b: Box) {
  const { x0, y0, z0, x1, y1, z1 } = b;
  return {
    top: pts([project(x0, y1, z0), project(x1, y1, z0), project(x1, y1, z1), project(x0, y1, z1)]),
    east: pts([project(x1, y0, z0), project(x1, y1, z0), project(x1, y1, z1), project(x1, y0, z1)]),
    south: pts([project(x0, y0, z1), project(x1, y0, z1), project(x1, y1, z1), project(x0, y1, z1)]),
    fills: {
      top: b.top ?? lighten(b.color, 0.12),
      south: b.south ?? b.color,
      east: b.east ?? darken(b.color, 0.16),
    },
  };
}

// ─── Depth sorting ─────────────────────────────────────────────────────────────

const EPS = 1e-4;

function screenOverlap(a: Bounds, b: Bounds) {
  // screen x ∝ x − z; screen y ∝ (x + z)/2 − y
  const ax0 = a.x0 - a.z1, ax1 = a.x1 - a.z0;
  const bx0 = b.x0 - b.z1, bx1 = b.x1 - b.z0;
  if (ax1 <= bx0 + EPS || bx1 <= ax0 + EPS) return false;
  const ay0 = (a.x0 + a.z0) / 2 - a.y1, ay1 = (a.x1 + a.z1) / 2 - a.y0;
  const by0 = (b.x0 + b.z0) / 2 - b.y1, by1 = (b.x1 + b.z1) / 2 - b.y0;
  return !(ay1 <= by0 + EPS || by1 <= ay0 + EPS);
}

const depth = (b: Bounds) => (b.x0 + b.x1 + b.y0 + b.y1 + b.z0 + b.z1) / 2;

/**
 * Paint order constraint between two boxes: 1 if `a` goes first, -1 if `b`
 * does, 0 if it doesn't matter. The viewer looks along −(1,1,1), so a box
 * further along +x, +y or +z is in front. If boxes are separated on two axes
 * that disagree (one is east, the other south), neither can hide the other,
 * so no constraint is added; adding one anyway creates cycles.
 */
function order(a: Bounds, b: Bounds): number {
  let vote = 0;
  let separated = false;
  const axis = (a0: number, a1: number, b0: number, b1: number) => {
    let v = 0;
    if (a1 <= b0 + EPS) v = 1;
    else if (b1 <= a0 + EPS) v = -1;
    if (v === 0) return true;
    separated = true;
    if (vote === 0) vote = v;
    else if (vote !== v) vote = 2; // conflict
    return true;
  };
  axis(a.x0, a.x1, b.x0, b.x1);
  axis(a.z0, a.z1, b.z0, b.z1);
  axis(a.y0, a.y1, b.y0, b.y1);
  if (!separated) return depth(a) < depth(b) ? 1 : -1;
  return vote === 2 ? 0 : vote;
}

/** Topological painter's sort of boxes; breaks cycles at the node with fewest blockers. */
function topoSort<T extends Bounds>(items: T[]): T[] {
  const n = items.length;
  const after: number[][] = items.map(() => []);
  const indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (!screenOverlap(items[i], items[j])) continue;
      const o = order(items[i], items[j]);
      if (o === 1) { after[i].push(j); indeg[j]++; }
      else if (o === -1) { after[j].push(i); indeg[i]++; }
    }
  }
  const keys = items.map(depth);
  const done = new Array(n).fill(false);
  const out: T[] = [];
  while (out.length < n) {
    let pick = -1;
    for (let i = 0; i < n; i++) {
      if (done[i]) continue;
      if (pick < 0 || indeg[i] < indeg[pick] || (indeg[i] === indeg[pick] && keys[i] < keys[pick])) pick = i;
    }
    done[pick] = true;
    out.push(items[pick]);
    after[pick].forEach((j) => { indeg[j]--; });
  }
  return out;
}

/**
 * Two-level painter's sort. Parts of one piece of furniture often overlap
 * (a sofa's arms cross its seat), which confuses a box-by-box sort, so whole
 * pieces are ordered by their bounding boxes first, then parts within each.
 * Items without a group, or with a negative group (walls), stand alone.
 */
export function sortDrawables<T extends Bounds & { group?: number }>(items: T[]): T[] {
  const groups = new Map<string, T[]>();
  items.forEach((it, i) => {
    const key = it.group === undefined || it.group < 0 ? `solo${i}` : `g${it.group}`;
    groups.set(key, [...(groups.get(key) ?? []), it]);
  });
  const units = Array.from(groups.values()).map((members) => ({
    members,
    x0: Math.min(...members.map((m) => m.x0)), x1: Math.max(...members.map((m) => m.x1)),
    y0: Math.min(...members.map((m) => m.y0)), y1: Math.max(...members.map((m) => m.y1)),
    z0: Math.min(...members.map((m) => m.z0)), z1: Math.max(...members.map((m) => m.z1)),
  }));
  return topoSort(units).flatMap((u) => (u.members.length > 1 ? topoSort(u.members) : u.members));
}
