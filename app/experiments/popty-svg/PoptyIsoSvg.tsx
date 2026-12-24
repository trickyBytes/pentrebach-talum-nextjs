'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { S, darken, planMatrix, project, sortDrawables } from './iso';
import { renderDrawable } from './draw';
import { C, buildFirst, buildGround, type FloorScene } from './scene';
import { EXT, SLAB, STOREY, WIDTH, DEPTH, first, ground, type Floor } from './tyPoptyPlan';

type View = 'both' | 'ground' | 'first';

const GAP = 2.0;
const FIRST_OFFSET = STOREY + SLAB + GAP;

// ─── Floor layer (flat things drawn in plan space, under everything else) ─────

function slabPath(floor: Floor) {
  const ring = (p: [number, number][]) => `M${p.map(([x, z]) => `${x} ${z}`).join(' L')} Z`;
  const holes = (floor.holes ?? []).map(({ x, z, w, d }) => ring([[x, z], [x + w, z], [x + w, z + d], [x, z + d]]));
  return [ring(floor.outline), ...holes].join(' ');
}

function SlabSides({ floor }: { floor: Floor }) {
  const o = floor.outline;
  return (
    <g>
      {o.map((p, i) => {
        const q = o[(i + 1) % o.length];
        const nx = q[1] - p[1];
        const nz = -(q[0] - p[0]);
        if (nx <= 1e-6 && nz <= 1e-6) return null;
        const poly = [project(p[0], 0, p[1]), project(q[0], 0, q[1]), project(q[0], -SLAB, q[1]), project(p[0], -SLAB, p[1])];
        const fill = nx > 0 ? darken(C.slabEdge, 0.14) : C.slabEdge;
        return <polygon key={i} points={poly.join(' ')} fill={fill} stroke={fill} strokeWidth={0.6} />;
      })}
    </g>
  );
}

const patchFill = { carpet: C.carpet, tile: 'url(#tile)', slate: C.slate } as const;

function FloorLayer({ floor, scene, sun }: { floor: Floor; scene: FloorScene; sun: boolean }) {
  return (
    <g>
      <SlabSides floor={floor} />
      <g transform={planMatrix(0)}>
        <path d={slabPath(floor)} fill="url(#wood)" fillRule="evenodd" />
        {floor.rooms.flatMap((room) =>
          room.floor === 'wood'
            ? []
            : [room.rect, ...(room.extra ?? [])].map((r, i) => (
              <rect key={`${room.name}${i}`} x={r.x} y={r.z} width={r.w} height={r.d} fill={patchFill[room.floor]} />
            )),
        )}
        {/* Soft occlusion where the floor meets the two tall back walls */}
        <rect x={0} y={EXT} width={WIDTH} height={0.45} fill="url(#aoN)" />
        <rect x={EXT} y={0} width={0.45} height={DEPTH} fill="url(#aoW)" />
        {scene.rugs.map((r, i) => (
          <g key={i}>
            <rect x={r.x} y={r.z} width={r.w} height={r.d} fill={r.color} />
            <rect x={r.x + 0.06} y={r.z + 0.06} width={r.w - 0.12} height={r.d - 0.12} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={0.02} />
          </g>
        ))}
        {sun && scene.sun.map((poly, i) => (
          <polygon key={i} points={poly.map((p) => p.join(',')).join(' ')} fill="#fff4d2" opacity={0.75} filter="url(#soft)" />
        ))}
        {scene.shadows.map((r, i) => (
          <rect key={i} x={r.x + 0.05} y={r.z - 0.03} width={r.w} height={r.d} rx={0.06} fill="#3a2a18" opacity={0.2} filter="url(#blur)" />
        ))}
        {scene.glow && <ellipse cx={scene.glow.x} cy={scene.glow.z} rx={1.1} ry={0.9} fill="url(#glow)" />}
      </g>
    </g>
  );
}

// ─── Drawables ────────────────────────────────────────────────────────────────

function Labels({ floor }: { floor: Floor }) {
  return (
    <g fontFamily="Karla, 'Helvetica Neue', Arial, sans-serif" pointerEvents="none">
      {floor.rooms.map((room) => {
        const [x, y] = project(room.rect.x + room.rect.w / 2, 0.05, room.rect.z + room.rect.d / 2);
        const w = room.name.length * 7.4 + 16;
        const h = room.label ? 30 : 18;
        return (
          <g key={room.name} transform={`translate(${x} ${y})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={2} fill="#f9f7f6" fillOpacity={0.9} />
            <text y={room.label ? -2 : 4} textAnchor="middle" fontSize={10.5} fontWeight={700} letterSpacing={1} fill={C.cut}>
              {room.name.toUpperCase()}
            </text>
            {room.label && <text y={11} textAnchor="middle" fontSize={10} fill="#6d5d4b">{room.label}</text>}
          </g>
        );
      })}
    </g>
  );
}

function Defs() {
  // Plan-space patterns: 1 unit = 1 metre
  return (
    <defs>
      <pattern id="wood" patternUnits="userSpaceOnUse" width={2.4} height={0.4}>
        <rect width={2.4} height={0.4} fill="#cf9258" />
        <rect x={0} y={0} width={0.9} height={0.2} fill="#c98a50" />
        <rect x={1.6} y={0} width={0.8} height={0.2} fill="#d49a62" />
        <rect x={0.4} y={0.2} width={1.1} height={0.2} fill="#c5864d" />
        <rect x={1.5} y={0.2} width={0.9} height={0.2} fill="#d29660" />
        <g stroke="#8a5a30" strokeOpacity={0.35} strokeWidth={0.008}>
          <line x1={0} y1={0} x2={2.4} y2={0} />
          <line x1={0} y1={0.2} x2={2.4} y2={0.2} />
          <line x1={0.9} y1={0} x2={0.9} y2={0.2} />
          <line x1={1.6} y1={0} x2={1.6} y2={0.2} />
          <line x1={0.4} y1={0.2} x2={0.4} y2={0.4} />
          <line x1={1.5} y1={0.2} x2={1.5} y2={0.4} />
        </g>
      </pattern>
      <pattern id="tile" patternUnits="userSpaceOnUse" width={0.3} height={0.3}>
        <rect width={0.3} height={0.3} fill={C.tile} />
        <path d="M0 0 H0.3 M0 0 V0.3" stroke="#c9d1ce" strokeWidth={0.012} />
      </pattern>
      <linearGradient id="aoN" x1={0} y1={0} x2={0} y2={1}>
        <stop offset={0} stopColor="#3a2a18" stopOpacity={0.28} />
        <stop offset={1} stopColor="#3a2a18" stopOpacity={0} />
      </linearGradient>
      <linearGradient id="aoW" x1={0} y1={0} x2={1} y2={0}>
        <stop offset={0} stopColor="#3a2a18" stopOpacity={0.28} />
        <stop offset={1} stopColor="#3a2a18" stopOpacity={0} />
      </linearGradient>
      <radialGradient id="glow">
        <stop offset={0} stopColor="#ffb25e" stopOpacity={0.55} />
        <stop offset={1} stopColor="#ffb25e" stopOpacity={0} />
      </radialGradient>
      <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={0.05} />
      </filter>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation={0.03} />
      </filter>
    </defs>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

type Extent = { x0: number; y0: number; x1: number; y1: number };

function extentOf(scene: FloorScene, yOff: number): Extent {
  const e = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const grow = (x: number, y: number) => { e.x0 = Math.min(e.x0, x); e.x1 = Math.max(e.x1, x); e.y0 = Math.min(e.y0, y); e.y1 = Math.max(e.y1, y); };
  scene.drawables.forEach((d) => {
    grow((d.x0 - d.z1) * 0.866 * S, ((d.x0 + d.z0) / 2 - d.y1 - yOff) * S);
    grow((d.x1 - d.z0) * 0.866 * S, ((d.x1 + d.z1) / 2 + SLAB - yOff) * S);
  });
  return e;
}

export default function PoptyIsoSvg() {
  const [view, setView] = useState<View>('both');
  const [cut, setCut] = useState(0.8);
  const [labels, setLabels] = useState(true);
  const [planTops, setPlanTops] = useState(true);
  const [sun, setSun] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    document.title = 'Ty Popty: isometric illustration';
    // ?view=ground|first|both&labels=0&tops=0&sun=0&cut=1.2
    const q = new URLSearchParams(window.location.search);
    const v = q.get('view');
    if (v === 'ground' || v === 'first' || v === 'both') setView(v);
    if (q.get('labels') === '0') setLabels(false);
    if (q.get('tops') === '0') setPlanTops(false);
    if (q.get('sun') === '0') setSun(false);
    const c = Number(q.get('cut'));
    if (c > 0) setCut(Math.min(c, STOREY));
  }, []);

  const scenes = useMemo(() => {
    const opts = { cut, planTops };
    const g = buildGround(ground, opts);
    const f = buildFirst(first, opts);
    return {
      ground: { scene: g, sorted: sortDrawables(g.drawables) },
      first: { scene: f, sorted: sortDrawables(f.drawables) },
    };
  }, [cut, planTops]);

  const showGround = view !== 'first';
  const showFirst = view !== 'ground';
  const firstOff = view === 'both' ? FIRST_OFFSET : 0;

  const viewBox = useMemo(() => {
    const ex: Extent[] = [];
    if (showGround) ex.push(extentOf(scenes.ground.scene, 0));
    if (showFirst) ex.push(extentOf(scenes.first.scene, firstOff));
    const x0 = Math.min(...ex.map((e) => e.x0));
    const y0 = Math.min(...ex.map((e) => e.y0));
    const x1 = Math.max(...ex.map((e) => e.x1));
    const y1 = Math.max(...ex.map((e) => e.y1));
    const pad = 24;
    return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
  }, [scenes, showGround, showFirst, firstOff]);

  const serialise = (scale: number) => {
    const node = svgRef.current!.cloneNode(true) as SVGSVGElement;
    node.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    node.setAttribute('width', String(Math.round(viewBox.w * scale)));
    node.setAttribute('height', String(Math.round(viewBox.h * scale)));
    return new XMLSerializer().serializeToString(node);
  };

  const save = (href: string, name: string) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = name;
    a.click();
  };

  const downloadSvg = () => {
    const url = URL.createObjectURL(new Blob([serialise(1)], { type: 'image/svg+xml' }));
    save(url, `ty-popty-${view}.svg`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadPng = () => {
    const scale = 3;
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = Math.round(viewBox.w * scale);
      cv.height = Math.round(viewBox.h * scale);
      cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height);
      save(cv.toDataURL('image/png'), `ty-popty-${view}.png`);
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialise(scale))}`;
  };

  return (
    <section className="popty-iso">
      <div className="popty-iso__stage">
        <svg
          ref={svgRef}
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Isometric illustration of Ty Popty, ${view === 'both' ? 'both floors' : `${view} floor`}`}
        >
          <Defs />
          {showGround && (
            <g>
              <FloorLayer floor={ground} scene={scenes.ground.scene} sun={sun} />
              {scenes.ground.sorted.map((d, i) => renderDrawable(d, `g${i}`))}
              {labels && <Labels floor={ground} />}
            </g>
          )}
          {showFirst && (
            <g transform={`translate(0 ${-firstOff * S})`}>
              <FloorLayer floor={first} scene={scenes.first.scene} sun={sun} />
              {scenes.first.sorted.map((d, i) => renderDrawable(d, `f${i}`))}
              {labels && <Labels floor={first} />}
            </g>
          )}
        </svg>
      </div>

      <aside className="popty-iso__panel">
        <p className="popty-iso__eyebrow">Experiment</p>
        <h1 className="popty-iso__title">Ty Popty</h1>
        <p className="popty-iso__sub">Isometric illustration drawn from the floor plan.</p>

        <div className="popty-iso__group" role="group" aria-label="Floor">
          {(['both', 'ground', 'first'] as View[]).map((v) => (
            <button key={v} type="button" className={`popty-iso__btn${view === v ? ' is-active' : ''}`} onClick={() => setView(v)}>
              {v === 'both' ? 'Both' : v === 'ground' ? 'Ground' : 'First'}
            </button>
          ))}
        </div>

        <label className="popty-iso__field">
          Wall cut height: {cut.toFixed(1)}m
          <input type="range" min={0.3} max={STOREY} step={0.1} value={cut} onChange={(e) => setCut(Number(e.target.value))} />
        </label>

        <label className="popty-iso__check">
          <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} />
          Room labels
        </label>
        <label className="popty-iso__check">
          <input type="checkbox" checked={planTops} onChange={(e) => setPlanTops(e.target.checked)} />
          Plan-style wall tops
        </label>
        <label className="popty-iso__check">
          <input type="checkbox" checked={sun} onChange={(e) => setSun(e.target.checked)} />
          Sunlight
        </label>

        <div className="popty-iso__group popty-iso__group--two">
          <button type="button" className="popty-iso__btn popty-iso__btn--primary" onClick={downloadSvg}>SVG</button>
          <button type="button" className="popty-iso__btn popty-iso__btn--primary" onClick={downloadPng}>PNG</button>
        </div>
      </aside>
    </section>
  );
}
