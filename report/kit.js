// Black and white IEEE-style report builder shared by the portfolio projects.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { withPage } from './chrome.js';

export function plot({ w = 340, h = 190, x, y, lines, xl, yl, xs, ys, marks = [], legend = true }) {
  const L = 38, B = 34, T = 10, Rr = 8;
  const px = (v) => L + ((v - x[0]) / (x[1] - x[0])) * (w - L - Rr), py = (v) => h - B - ((v - y[0]) / (y[1] - y[0])) * (h - B - T);
  const dash = lines.map((l, i) => l.dash ?? ['', '6 3', '2 2.5', '8 3 2 3'][i]);
  return `<svg viewBox="0 0 ${w} ${h}">
  ${ys.map((v) => `<line x1="${L}" x2="${w - Rr}" y1="${py(v)}" y2="${py(v)}" stroke="#ccc" stroke-width=".5"/><text x="${L - 4}" y="${py(v) + 3}" text-anchor="end">${v}</text>`).join('')}
  ${xs.map((v) => `<line x1="${px(v)}" x2="${px(v)}" y1="${h - B}" y2="${h - B + 3}" stroke="#000" stroke-width=".7"/><text x="${px(v)}" y="${h - B + 13}" text-anchor="middle">${v}</text>`).join('')}
  <path d="M${L} ${T}V${h - B}H${w - Rr}" fill="none" stroke="#000" stroke-width=".8"/>
  ${lines.map((l, i) => `<path d="${l.pts.map((p, k) => `${k ? 'L' : 'M'}${px(p[0]).toFixed(1)} ${py(p[1]).toFixed(1)}`).join('')}" fill="none" stroke="#000" stroke-width="${l.width ?? 1.1}" stroke-dasharray="${dash[i]}"/>${l.dots ? l.pts.map((p) => `<circle cx="${px(p[0])}" cy="${py(p[1])}" r="2.4"/>`).join('') : ''}`).join('')}
  ${marks.map((m) => m.x !== undefined ? `<line x1="${px(m.x)}" x2="${px(m.x)}" y1="${T}" y2="${h - B}" stroke="#000" stroke-width=".7" stroke-dasharray="1.5 2"/><text x="${px(m.x) + (m.left ? -3 : 3)}" y="${m.ty ?? T + 8}" text-anchor="${m.left ? 'end' : 'start'}">${m.t}</text>` : `<line x1="${L}" x2="${w - Rr}" y1="${py(m.y)}" y2="${py(m.y)}" stroke="#000" stroke-width=".7" stroke-dasharray="1.5 2"/><text x="${m.right ? w - Rr : L + 4}" y="${py(m.y) - 3}" text-anchor="${m.right ? 'end' : 'start'}">${m.t}</text>`).join('')}
  ${legend ? lines.map((l, i) => `<g transform="translate(${legend.x ?? w - 110} ${(legend.y ?? 14) + i * 12})"><line x2="22" stroke="#000" stroke-width="1.1" stroke-dasharray="${dash[i]}"/><text x="27" y="3">${l.name}</text></g>`).join('') : ''}
  <text x="${(L + w) / 2}" y="${h - 4}" text-anchor="middle">${xl}</text><text transform="translate(9 ${(h - B + T) / 2}) rotate(-90)" text-anchor="middle">${yl}</text></svg>`;
}

const box = (x, y, w, h, ...t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#000"/>${t.map((s, i) => `<text x="${x + w / 2}" y="${y + h / 2 + 3 + (i - (t.length - 1) / 2) * 11}" text-anchor="middle" ${i ? '' : 'font-weight="bold"'}>${s}</text>`).join('')}`;
const arrow = (d) => `<path d="${d}" fill="none" stroke="#000" marker-end="url(#a)"/>`;
const defs = '<defs><marker id="a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z"/></marker></defs>';

const dia = (x, y, w, h, a, b) => `<path d="M${x} ${y - h / 2}L${x + w / 2} ${y}L${x} ${y + h / 2}L${x - w / 2} ${y}Z" fill="#fff" stroke="#000"/><text x="${x}" y="${y - (b ? 2 : -3)}" text-anchor="middle">${a}</text>${b ? `<text x="${x}" y="${y + 9}" text-anchor="middle">${b}</text>` : ''}`;
let figN = 0, tabN = 0;
const fig = (body, caption, wide) => `<figure class="${wide ? 'wide' : ''}">${body}<figcaption>Fig. ${++figN}. ${caption}</figcaption></figure>`;
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const table = (caption, head, rows) => `<div class="tab"><p class="cap">TABLE ${roman[tabN++]}<br>${caption}</p><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
let eqN = 0;
const eq = (m) => `<div class="eq"><math display="block">${m}</math><span>(${++eqN})</span></div>`;
const i = (s) => `<mi>${s}</mi>`, sub = (a, b) => `<msub><mi>${a}</mi><mtext>${b}</mtext></msub>`, o = (s) => `<mo>${s}</mo>`, n = (s) => `<mn>${s}</mn>`;
const frac = (a, b) => `<mfrac><mrow>${a}</mrow><mrow>${b}</mrow></mfrac>`, sup = (a, b) => `<msup><mrow>${a}</mrow><mrow>${b}</mrow></msup>`;
export { box, arrow, defs, dia, fig, table, eq, i, sub, o, n, frac, sup };

const css = `@page { size: A4; margin: 19mm 16mm 20mm; }
* { box-sizing: border-box; }
body { margin: 0; font: 10pt/1.19 "Times New Roman", Times, serif; color: #000; }
.cover { height: 256mm; display: flex; flex-direction: column; align-items: center; text-align: center; break-after: page; }
.cover img { width: 46mm; margin: 14mm 0 6mm; filter: grayscale(1) contrast(1.2); }
.cover .u { font-size: 17pt; font-weight: bold; } .cover .d { font-size: 12.5pt; margin-top: 2mm; }
.cover h1 { font-size: 23pt; line-height: 1.2; margin: 24mm 6mm 8mm; } .cover .s { font-size: 13pt; max-width: 135mm; line-height: 1.35; }
.cover table { margin-top: 20mm; width: auto; font-size: 12pt; border: 0; } .cover td { text-align: left; padding: 1.5mm 5mm; border: 0; }
.cover .n { margin-top: auto; font-size: 10.5pt; max-width: 140mm; line-height: 1.35; }
.title, .cover h1, .cover .s { text-wrap: balance; } .cover p { text-indent: 0; } .title { font-size: 21pt; line-height: 1.15; text-align: center; font-weight: normal; margin: 0 0 4mm; } .auth { text-align: center; font-size: 11pt; margin: 0 0 6mm; line-height: 1.3; }
.cols { column-count: 2; column-gap: 6mm; text-align: justify; hyphens: auto; }
p { margin: 0; text-indent: 1em; orphans: 2; widows: 2; } .abs { font-weight: bold; font-size: 9pt; margin-bottom: 2mm; }
h2 { font-size: 10pt; font-weight: normal; text-align: center; margin: 3.5mm 0 1.5mm; font-variant: small-caps; break-after: avoid; } h3 { font-size: 10pt; font-style: italic; font-weight: normal; margin: 2mm 0 .8mm; break-after: avoid; }
figure { margin: 3mm 0; break-inside: avoid; } figure img, figure svg { display: block; width: 100%; } figure img { border: .5pt solid #000; } 
.wide { column-span: all; margin: 3mm 0; } svg text { font: 9.5px "Times New Roman", serif; } .wide svg text { font-size: 10.5px; }
.wide img { width: auto; max-width: 100%; max-height: 104mm; margin: auto; }
figcaption { font-size: 8pt; margin-top: 1.2mm; text-align: left; }
.tab { break-inside: avoid; margin: 3mm 0; } .cap { text-align: center; text-indent: 0; font-size: 8pt; margin-bottom: 1mm; font-variant: small-caps; }
table { width: 100%; border-collapse: collapse; font-size: 8pt; border-top: 1pt solid #000; border-bottom: 1pt solid #000; } th { border-bottom: .5pt solid #000; font-weight: bold; } th, td { padding: .6mm 1mm; text-align: center; hyphens: none; } td:first-child, th:first-child { text-align: left; }
.eq { display: flex; align-items: center; margin: 1.5mm 0; font-size: 9.5pt; break-inside: avoid; } .eq math { flex: 1; }
ul { margin: 1mm 0 1mm 4.5mm; padding: 0; } ul li { margin-bottom: .5mm; }
ol.refs { font-size: 8pt; padding: 0; margin: 0; list-style: none; counter-reset: r; } .refs li { padding-left: 6mm; position: relative; margin-bottom: .8mm; } .refs li::before { counter-increment: r; content: "[" counter(r) "]"; position: absolute; left: 0; }
`;
export async function build({ title, subtitle, abstract, terms, body, refs, date = 'December 2026' }) {
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${title}</title><style>${css}</style><body>
<section class="cover"><img src="assets/namal-logo.png" alt=""><p class="u">Namal University, Mianwali</p><p class="d">Department of Electrical Engineering</p>
<h1>${title}</h1><p class="s">${subtitle}</p>
<table><tr><td>Student</td><td>Kamran Fareed</td></tr><tr><td>Roll number</td><td>NIM-BSEE-2021-17</td></tr><tr><td>Program</td><td>BS Electrical Engineering</td></tr><tr><td>Date</td><td>${date}</td></tr></table>
<p class="n">Independent portfolio project. It was not submitted for university credit and has not been reviewed or approved by Namal University.</p></section>
<h1 class="title">${title}</h1><p class="auth">Kamran Fareed<br><i>BS Electrical Engineering, Namal University, Mianwali, Pakistan</i></p>
<div class="cols"><p class="abs"><i>Abstract</i>—${abstract}</p><p class="abs"><i>Index Terms</i>—${terms}</p>
${body}
<h2>Acknowledgment</h2><p>The software, simulations and this report were developed with the assistance of an AI tool (Claude, Anthropic).</p>
<h2>References</h2><ol class="refs">${refs.map((r) => `<li>${r}</li>`).join('')}</ol></div></body></html>`;
  writeFileSync('report/report.html', html);
  await withPage(async ({ send, go, evaluate }) => {
    await go(pathToFileURL('report/report.html').href);
    await evaluate('Promise.all([...document.images].map(i=>i.decode()))');
    const { data } = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;text-align:center;font:8pt Times New Roman"><span class="pageNumber"></span></div>' });
    writeFileSync('report/report.pdf', Buffer.from(data, 'base64'));
  });
}
// Wide row of boxes: [[title, text], ...]
export const chain = (l) => { const n = l.length, w = (690 - (n - 1) * 26) / n; return `<svg viewBox="0 0 700 48">${defs}${l.map((t, k) => box(5 + k * (w + 26), 3, w, 42, ...t) + (k ? arrow(`M${5 + k * (w + 26) - 26} 24H${3 + k * (w + 26)}`) : '')).join('')}</svg>`; };
// Column of steps; back: [from, to, label] draws one loop on the right side.
export const flow = (l, back) => { const y = (k) => 4 + k * 52; return `<svg viewBox="0 0 340 ${l.length * 52 - 8}">${defs}${l.map((t, k) => box(60, y(k), 200, 34, ...t) + (k ? arrow(`M160 ${y(k) - 18}V${y(k) - 2}`) : '')).join('')}${back ? `${arrow(`M260 ${y(back[0]) + 17}H292V${y(back[1]) + 17}H262`)}<text x="296" y="${(y(back[0]) + y(back[1])) / 2 + 20}">${back[2]}</text>` : ''}</svg>`; };
