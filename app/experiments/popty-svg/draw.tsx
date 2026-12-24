import { boxFaces, type Drawable } from './iso';

/** Paint one drawable. Seams between boxes are hidden with a same-colour stroke. */
export function renderDrawable(d: Drawable, key: string) {
  if (d.kind === 'custom') return d.render(key, d);
  const f = boxFaces(d);
  if (d.opacity !== undefined) {
    return (
      <g key={key} fillOpacity={d.opacity}>
        <polygon points={f.south} fill={f.fills.south} />
        <polygon points={f.east} fill={f.fills.east} />
        <polygon points={f.top} fill={f.fills.top} fillOpacity={1} />
      </g>
    );
  }
  return (
    <g key={key} strokeWidth={0.6} strokeLinejoin="round">
      <polygon points={f.south} fill={f.fills.south} stroke={f.fills.south} />
      <polygon points={f.east} fill={f.fills.east} stroke={f.fills.east} />
      <polygon points={f.top} fill={f.fills.top} stroke={f.fills.top} />
    </g>
  );
}
