/**
 * Ty Popty geometry, traced from reference/floor_plan.png (left-hand column).
 *
 * Units are metres. Plan coordinates: x runs west→east, z runs north→south,
 * origin at the north-west exterior corner. Scale was derived from the
 * labelled sitting/dining room (5.71 × 4.92 m ≈ 90 px/m on the plan).
 *
 * Wall rectangles were extracted automatically from the plan's black wall
 * fill, then tidied by hand. Gaps in the exterior walls are windows/doors and
 * are listed separately so the scene can fill them with sills and lintels.
 */

export type Rect = { x: number; z: number; w: number; d: number };
export type Side = 'N' | 'S' | 'E' | 'W';

/** A gap in an exterior wall. `from`/`to` run along the wall (x for N/S, z for E/W). */
export type Opening = {
  side: Side; from: number; to: number; kind: 'window' | 'door';
  /** Inner face of the wall (x for W/E, z for N/S). Defaults to Ty Popty's outer walls. */
  at?: number;
};

/** `rect` positions the label; `extra` adds more floor patches for L-shaped rooms. */
export type Room = {
  name: string;
  label?: string;
  rect: Rect;
  extra?: Rect[];
  floor: 'wood' | 'tile' | 'carpet' | 'slate';
};

export type Floor = {
  id: 'ground' | 'first';
  name: string;
  walls: Rect[];
  openings: Opening[];
  rooms: Room[];
  /** Outline of the floor slab, as [x, z] points, clockwise from NW. */
  outline: [number, number][];
  /** Holes in the slab (stairwell). */
  holes?: Rect[];
};

export const WIDTH = 5.55;
export const DEPTH = 6.33;
export const EXT = 0.3; // exterior wall thickness
export const STOREY = 2.4; // floor to ceiling
export const SLAB = 0.2;

const r = (x: number, z: number, w: number, d: number): Rect => ({ x, z, w, d });

export const ground: Floor = {
  id: 'ground',
  name: 'Ground floor',
  outline: [
    [0, 0], [WIDTH, 0], [WIDTH, DEPTH], [3.94, DEPTH], [3.94, 7.06], [0.74, 7.06], [0.74, DEPTH], [0, DEPTH],
  ],
  walls: [
    // North (back door gap 2.03–2.81)
    r(0, 0, 2.03, EXT),
    r(2.81, 0, 2.74, EXT),
    // West (windows 1.37–2.10, 3.37–4.10)
    r(0, EXT, EXT, 1.07),
    r(0, 2.1, EXT, 1.27),
    r(0, 4.1, EXT, 2.23),
    // East (kitchen window 0.73–1.43)
    r(5.25, EXT, EXT, 0.43),
    r(5.25, 1.43, EXT, 4.9),
    // NE boiler / chimney block
    r(4.48, EXT, 0.77, 0.33),
    // South, with inglenook projection and chimney breast
    r(EXT, 6.03, 0.71, EXT),
    r(0.74, 6.33, 0.27, 0.73),
    r(1.01, 6.73, 0.67, 0.33),
    r(1.68, 5.93, 0.8, 1.13), // chimney breast
    r(2.48, 6.73, 0.63, 0.33),
    r(3.11, 6.03, 0.83, 1.03),
    r(4.07, 6.03, 0.21, EXT),
    r(5.04, 6.03, 0.21, EXT), // front door gap 4.28–5.04
    // Stair enclosure
    r(4.28, 2.23, 0.97, 0.17),
    r(4.28, 2.4, 0.17, 2.43),
    r(3.98, 4.67, 0.3, 0.17),
    // Hall partition (door 4.84–5.67)
    r(3.94, 5.67, 0.13, 0.66),
  ],
  openings: [
    { side: 'N', from: 2.03, to: 2.81, kind: 'door' },
    { side: 'W', from: 1.37, to: 2.1, kind: 'window' },
    { side: 'W', from: 3.37, to: 4.1, kind: 'window' },
    { side: 'E', from: 0.73, to: 1.43, kind: 'window' },
    { side: 'S', from: 4.28, to: 5.04, kind: 'door' },
  ],
  rooms: [
    { name: 'Sitting / Dining', label: '5.71 × 4.92m', rect: r(EXT, EXT, 3.98, 5.73), floor: 'wood' },
    { name: 'Kitchen', rect: r(2.94, EXT, 2.31, 1.93), floor: 'slate' },
    { name: 'Hall', rect: r(4.07, 4.84, 1.18, 1.19), floor: 'slate' },
  ],
};

export const first: Floor = {
  id: 'first',
  name: 'First floor',
  outline: [[0, 0], [WIDTH, 0], [WIDTH, DEPTH], [0, DEPTH]],
  holes: [r(4.45, 2.17, 0.8, 1.46)],
  walls: [
    // North
    r(0, 0, WIDTH, EXT),
    // West (windows 1.27–2.03, 4.53–5.37)
    r(0, EXT, EXT, 0.97),
    r(0, 2.03, EXT, 2.5),
    r(0, 5.37, EXT, 0.96),
    // East (bathroom window 0.80–1.43)
    r(5.25, EXT, EXT, 0.5),
    r(5.25, 1.43, EXT, 4.9),
    // South (bedroom 3 window 4.57–5.11)
    r(EXT, 6.03, 4.27, EXT),
    r(5.11, 6.03, 0.14, EXT),
    // Bedroom 1 / bathroom
    r(2.84, EXT, 0.17, 1.87),
    r(1.71, 2.0, 0.27, 0.17), // bed 1 door gap 1.98–2.84
    r(3.78, 2.0, 1.47, 0.17), // bath door gap 3.01–3.78
    // Bedroom 1 nook / bedroom 2
    r(1.68, 2.0, 0.16, 1.14),
    r(EXT, 2.97, 1.38, 0.17),
    // Landing / bedrooms 2 & 3 (bed 2 door 1.84–2.71, bed 3 door 3.11–3.84)
    r(2.71, 2.97, 0.4, 0.17),
    r(3.84, 2.97, 0.44, 0.17),
    r(2.78, 3.14, 0.17, 2.89),
    // Stair enclosure
    r(4.28, 2.97, 0.17, 0.79),
    r(4.45, 3.63, 0.8, 0.17),
    // Bedroom 3 cupboard
    r(2.95, 5.43, 0.3, 0.1),
    r(3.84, 5.43, 0.3, 0.1),
    r(4.14, 5.43, 0.3, 0.6),
  ],
  openings: [
    { side: 'W', from: 1.27, to: 2.03, kind: 'window' },
    { side: 'W', from: 4.53, to: 5.37, kind: 'window' },
    { side: 'E', from: 0.8, to: 1.43, kind: 'window' },
    { side: 'S', from: 4.57, to: 5.11, kind: 'window' },
  ],
  rooms: [
    { name: 'Bedroom 1', rect: r(EXT, EXT, 2.54, 1.7), extra: [r(EXT, 2.0, 1.38, 0.97)], floor: 'carpet' },
    { name: 'Bathroom', rect: r(3.01, EXT, 2.24, 1.7), floor: 'tile' },
    { name: 'Landing', rect: r(1.84, 2.17, 2.44, 0.8), floor: 'wood' },
    { name: 'Bedroom 2', rect: r(EXT, 3.14, 2.48, 2.89), floor: 'carpet' },
    { name: 'Bedroom 3', rect: r(2.95, 3.8, 2.3, 1.63), extra: [r(2.95, 3.14, 1.33, 0.66), r(3.25, 5.43, 0.89, 0.6)], floor: 'carpet' },
  ],
};

export const floors = [ground, first];
