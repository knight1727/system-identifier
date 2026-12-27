// Small helpers for the page: element lookup, SVG elements and line charts.
export const $ = (s) => document.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
export const el = (tag, attrs = {}, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text !== undefined) n.textContent = text; return n; };
export const slider = (id, show, change) => { const i = $(id), o = $(`${id}-out`), f = () => { o.textContent = show(+i.value); }; i.addEventListener('input', () => { f(); change(); }); f(); return () => +i.value; };
// o: { x: [min, max], y: [min, max], xs, ys, xl, yl, lines: [{ pts, color, dash, width, dots }], marks: [{ x | y, text }], areas: [{ x0, x1, y0, y1, color }], label, height }
export function chart(box, o) {
  const draw = () => {
    const W = Math.max(260, box.clientWidth), H = o.height ?? 280, L = 52, R = 14, T = 26, B = 44;
    const px = (v) => L + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - L - R), py = (v) => H - B - (v - o.y[0]) / (o.y[1] - o.y[0]) * (H - T - B), s = el('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': o.label ?? `${o.yl} against ${o.xl}` });
    const clip = `clip${Math.random().toString(36).slice(2)}`, cp = el('clipPath', { id: clip }); cp.append(el('rect', { x: L, y: T - 3, width: W - L - R, height: H - T - B + 6 })); s.append(cp);
    for (const a of o.areas ?? []) s.append(el('rect', { x: px(a.x0), y: py(a.y1), width: Math.max(0, px(a.x1) - px(a.x0)), height: Math.max(0, py(a.y0) - py(a.y1)), fill: a.color, opacity: 0.18 }));
    for (const v of o.ys) { const [n, t] = Array.isArray(v) ? v : [v, v]; s.append(el('line', { class: 'grid', x1: L, x2: W - R, y1: py(n), y2: py(n) }), el('text', { class: 'soft', x: L - 8, y: py(n) + 4, 'text-anchor': 'end' }, t)); }
    o.xs.forEach((v, i) => { if (W < 480 && o.xs.length > 5 && i % 2) return; const [n, t] = Array.isArray(v) ? v : [v, v]; s.append(el('text', { class: 'soft', x: px(n), y: H - B + 19, 'text-anchor': W - R - px(n) < 18 ? 'end' : 'middle' }, t)); });
    s.append(el('text', { x: (L + W - R) / 2, y: H - 6, 'text-anchor': 'middle' }, o.xl), el('text', { x: 2, y: 13 }, o.yl));
    for (const l of o.lines) { let d = '', pen = false; for (const [a, b] of l.pts) { if (!Number.isFinite(b)) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${px(a).toFixed(1)} ${py(b).toFixed(1)}`; pen = true; } s.append(el('path', { d, fill: 'none', stroke: l.color, 'stroke-width': l.width ?? 2, 'stroke-dasharray': l.dash ?? '', 'stroke-linejoin': 'round', 'clip-path': `url(#${clip})` })); if (l.dots) for (const [a, b] of l.pts) s.append(el('circle', { cx: px(a), cy: py(b), r: 4, fill: l.color })); }
    for (const m of o.marks ?? []) { if (m.x !== undefined) s.append(el('line', { x1: px(m.x), x2: px(m.x), y1: T, y2: H - B, stroke: 'var(--soft)', 'stroke-dasharray': '4 4' }), el('text', { class: 'soft', x: px(m.x) + 5, y: T + 11 }, m.text)); else s.append(el('line', { x1: L, x2: W - R, y1: py(m.y), y2: py(m.y), stroke: 'var(--soft)', 'stroke-dasharray': '4 4' }), el('text', { class: 'soft', x: W - R, y: py(m.y) - 5, 'text-anchor': 'end' }, m.text)); }
    box.replaceChildren(s);
  };
  box.redraw = draw; if (!box.watch) { let w = 0; box.watch = new ResizeObserver(() => { if (box.clientWidth !== w) { w = box.clientWidth; box.redraw(); } }); box.watch.observe(box); } draw();
}
