'use strict';
// ---------- SVG overlay: per-frame string builder + design-language helpers ----------
const OVEL = document.getElementById('ov');
const C = { amber: '#ffcb8e', cyan: '#a9dcff', grey: '#aab3c2', white: '#f6f1ea', red: '#ff8f7a', pink: '#ff9cc8', green: '#a8f0c0', violet: '#c9b4ff', gold: '#ffd877', dim: '#6f7886' };
let SV = [];
const DEFS = `<defs>
<filter id="gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="gl2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="sh" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur in="SourceAlpha" stdDeviation="6"/><feComponentTransfer><feFuncA type="linear" slope="0.85"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="gH" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="panel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0b0f16" stop-opacity=".72"/><stop offset="1" stop-color="#05070b" stop-opacity=".55"/></linearGradient>
<radialGradient id="footG" cx=".5" cy=".55" r=".62"><stop offset="0" stop-color="#6f604c"/><stop offset=".68" stop-color="#9c8b70"/><stop offset="1" stop-color="#cdbb9c"/></radialGradient>
<linearGradient id="fadeL" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset=".55" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<radialGradient id="vigR"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>
</defs>`;
function svBegin() { SV = []; }
function svEnd() { OVEL.innerHTML = DEFS + SV.join(''); }
function put(s) { if (s) SV.push(s); }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f2 = v => (Math.round(v * 100) / 100);
// easing / timing utils
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eOut = t => 1 - Math.pow(1 - clamp(t), 3);
const eIn = t => Math.pow(clamp(t), 3);
const env = (t, a, b, fi = 0.6, fo = 0.6) => Math.min(ss(a, a + fi, t), 1 - ss(b - fo, b, t));
const lerpA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
// keyframes: kf(t, [[t0,v0],[t1,v1],...], easing) ; v may be number or array
function kf(t, keys, e = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) { const [ta, va] = keys[i], [tb, vb] = keys[i + 1];
    if (t <= tb) { const k = e((t - ta) / (tb - ta)); return Array.isArray(va) ? lerpA(va, vb, k) : lerp(va, vb, k); } }
  return keys[keys.length - 1][1];
}
const fmtN = (n, d = 0) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

// ---------- text ----------
const FAM = { ui: "'Inter'", dp: "'Inter Display','Inter'", mono: "'JetBrains Mono'", serif: "'DejaVu Serif','Liberation Serif',serif", ar: "'FreeSerif','DejaVu Sans'", hand: "'DejaVu Serif'" };
function T(x, y, s, o = {}) {
  const sz = o.sz || 22, w = o.w || 300, fam = FAM[o.f || 'ui'], col = o.c || C.white, a = o.a || 'start', ls = o.ls === undefined ? 0 : o.ls, op = o.op === undefined ? 1 : o.op;
  if (op <= 0.003) return '';
  return `<text x="${f2(x)}" y="${f2(y)}" font-family="${fam}" font-size="${sz}" font-weight="${w}" fill="${col}" text-anchor="${a}" letter-spacing="${ls}em"${o.it ? ' font-style="italic"' : ''} opacity="${f2(op)}"${o.filt ? ` filter="url(#${o.filt})"` : ''}${o.extra || ''}>${o.raw ? s : esc(s)}</text>`;
}
// animated reveal of text (fade + rise + tracking settle)
function TR(x, y, s, o, k) { k = clamp(k); if (k <= 0) return ''; const e = eOut(k);
  return T(x, y + (1 - e) * (o.rise === undefined ? 14 : o.rise), s, Object.assign({}, o, { op: (o.op === undefined ? 1 : o.op) * e, ls: (o.ls || 0) + (1 - e) * (o.lsAnim || 0) })); }
const typed = (s, k) => s.slice(0, Math.round(s.length * clamp(k)));
function L(x1, y1, x2, y2, o = {}) {
  const op = o.op === undefined ? 1 : o.op; if (op <= 0.003) return ''; const k = o.k === undefined ? 1 : clamp(o.k);
  const ex = x1 + (x2 - x1) * k, ey = y1 + (y2 - y1) * k;
  return `<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(ex)}" y2="${f2(ey)}" stroke="${o.c || C.white}" stroke-width="${o.w || 1.2}" opacity="${f2(op)}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.cap ? ` stroke-linecap="${o.cap}"` : ''}${o.filt ? ` filter="url(#${o.filt})"` : ''}/>`;
}
function P(d, o = {}) { const op = o.op === undefined ? 1 : o.op; if (op <= 0.003) return '';
  let dash = ''; if (o.k !== undefined && o.len) { const k = clamp(o.k); dash = ` stroke-dasharray="${f2(o.len)} ${f2(o.len)}" stroke-dashoffset="${f2(o.len * (1 - k))}"`; }
  else if (o.dash) dash = ` stroke-dasharray="${o.dash}"`;
  return `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.c || C.white}" stroke-width="${o.w || 1.2}" opacity="${f2(op)}"${dash} stroke-linecap="${o.cap || 'round'}" stroke-linejoin="round"${o.filt ? ` filter="url(#${o.filt})"` : ''}${o.fo !== undefined ? ` fill-opacity="${o.fo}"` : ''}/>`; }
function CIR(x, y, r, o = {}) { const op = o.op === undefined ? 1 : o.op; if (op <= 0.003 || r <= 0) return '';
  let dash = ''; if (o.k !== undefined) { const len = 2 * Math.PI * r, k = clamp(o.k); dash = ` stroke-dasharray="${f2(len)} ${f2(len)}" stroke-dashoffset="${f2(len * (1 - k))}" transform="rotate(${o.rot === undefined ? -90 : o.rot} ${f2(x)} ${f2(y)})"`; }
  else if (o.dash) dash = ` stroke-dasharray="${o.dash}"`;
  return `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="${o.fill || 'none'}" stroke="${o.c || C.white}" stroke-width="${o.w || 1.2}" opacity="${f2(op)}"${dash}${o.fo !== undefined ? ` fill-opacity="${o.fo}"` : ''}${o.filt ? ` filter="url(#${o.filt})"` : ''}/>`; }
function RECT(x, y, w, h, o = {}) { const op = o.op === undefined ? 1 : o.op; if (op <= 0.003) return '';
  return `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${o.rx || 0}" fill="${o.fill || 'none'}" stroke="${o.c || 'none'}" stroke-width="${o.w || 1}" opacity="${f2(op)}"${o.fo !== undefined ? ` fill-opacity="${o.fo}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`; }
function G(op, inner, tr) { if (op <= 0.003 || !inner) return ''; return `<g opacity="${f2(op)}"${tr ? ` transform="${tr}"` : ''}>${inner}</g>`; }

// corner brackets around a rect (documentary framing)
function brackets(x, y, w, h, o = {}) { const len = o.len || 26, k = o.k === undefined ? 1 : eOut(o.k), c = o.c || C.white, sw = o.w || 1.4, op = (o.op === undefined ? 1 : o.op) * k;
  if (op <= 0.003) return ''; const l = len * k; const d = `M${x},${y + l}V${y}H${x + l} M${x + w - l},${y}H${x + w}V${y + l} M${x + w},${y + h - l}V${y + h}H${x + w - l} M${x + l},${y + h}H${x}V${y + h - l}`;
  return P(d, { c, w: sw, op, cap: 'square' }); }
// target marker: ring with ticks
function target(x, y, r, o = {}) { const k = o.k === undefined ? 1 : eOut(o.k), c = o.c || C.amber, op = (o.op === undefined ? 1 : o.op); if (k <= 0 || op <= 0) return '';
  const rr = r * (1.6 - 0.6 * k); let s = CIR(x, y, rr, { c, w: o.w || 1.4, op: op * k });
  const t = o.tick === undefined ? r * 0.55 : o.tick;
  if (t > 0) s += P(`M${x - rr - t},${y}H${x - rr} M${x + rr},${y}H${x + rr + t} M${x},${y - rr - t}V${y - rr} M${x},${y + rr}V${y + rr + t}`, { c, w: o.w || 1.4, op: op * k });
  return s; }
// leader label: point (px,py) -> elbow -> text at (tx,ty)
function label(px, py, tx, ty, title, sub, o = {}) {
  const k = o.k === undefined ? 1 : clamp(o.k), c = o.c || C.amber, op = o.op === undefined ? 1 : o.op; if (k <= 0 || op <= 0.003) return '';
  const right = tx >= px; const ex = tx - (right ? 10 : -10);
  const k1 = ss(0, .35, k), k2 = ss(.25, .7, k), k3 = ss(.45, 1, k);
  let s = '';
  if (o.ring !== false) s += CIR(px, py, (o.r || 7) * (0.5 + 0.5 * k1), { c, w: 1.4, op: op * k1 });
  const sx = px + (ex - px) * 0, d1 = Math.hypot(ex - px, ty - py);
  const len = d1 + 1; const r0 = (o.r || 7) + 3; const ang = Math.atan2(ty - py, ex - px);
  const x0 = px + Math.cos(ang) * r0, y0 = py + Math.sin(ang) * r0;
  s += P(`M${f2(x0)},${f2(y0)}L${f2(ex)},${f2(ty)}L${f2(ex + (right ? 1 : -1) * 0)},${f2(ty)}`, { c, w: 1.1, op: op * 0.85, k: k2, len: len });
  const a = right ? 'start' : 'end';
  s += TR(tx, ty - 6, title, { sz: o.sz || 26, w: o.tw || 400, f: o.tf || 'ui', c: o.tc || C.white, a, ls: 0.02, rise: 6, op }, k3);
  if (sub) s += TR(tx, ty + (o.sz || 26) * 0.95, sub, { sz: o.ssz || 15, w: 400, f: 'mono', c, a, ls: 0.12, rise: 6, op: op * 0.95 }, ss(.6, 1, k));
  return s;
}
// key/value info panel (mono labels, light values)
function infoPanel(x, y, rows, o = {}) { // rows: [[label, value, unit?], ...]
  const k = o.k === undefined ? 1 : o.k, op = o.op === undefined ? 1 : o.op; if (k <= 0 || op <= 0.003) return '';
  const rh = o.rh || 58, wdt = o.width || 420; let s = '';
  if (o.title) s += TR(x, y, o.title, { sz: 15, f: 'mono', c: o.c || C.amber, ls: 0.22, w: 500 }, ss(0, .25, k) * op);
  s += L(x, y + 14, x + wdt, y + 14, { c: o.c || C.amber, w: 1, op: op * 0.6, k: ss(0, .35, k) });
  rows.forEach((r, i) => { const kk = ss(.15 + i * .1, .45 + i * .1, k) * op; const yy = y + 50 + i * rh;
    s += TR(x, yy - 20, r[0], { sz: 13, f: 'mono', c: C.grey, ls: 0.18, w: 400, rise: 6 }, kk);
    s += TR(x, yy + 12, r[1], { sz: o.vsz || 30, f: 'dp', w: 250, c: C.white, ls: 0.01, rise: 6, raw: !!o.raw }, kk); });
  return s;
}
// chapter header (large roman numeral + title)
function chapterCard(num, title, sub, k, o = {}) {
  if (k <= 0) return ''; const cx = W / 2, cy = H / 2 + (o.dy || 0);
  const a = ss(0, .3, k), b = ss(.15, .55, k), c2 = ss(.35, .8, k);
  let s = '';
  s += TR(cx, cy - 70, num, { sz: 26, f: 'mono', c: C.amber, a: 'middle', ls: 0.6, w: 400 }, a);
  s += L(cx - 220 * b, cy - 40, cx + 220 * b, cy - 40, { c: C.amber, w: 1, op: .6 * b });
  s += TR(cx, cy + 34, title, { sz: 84, f: 'dp', w: 200, c: C.white, a: 'middle', ls: 0.32, lsAnim: 0.12, rise: 10 }, b);
  if (sub) s += TR(cx, cy + 92, sub, { sz: 18, f: 'mono', c: C.grey, a: 'middle', ls: 0.35, w: 400 }, c2);
  return s;
}
// small caption at lower third
function caption(s1, s2, k, o = {}) { if (k <= 0) return ''; const x = o.x || 110, y = o.y || 930;
  let s = L(x, y - 44, x + 60 * eOut(k), y - 44, { c: o.c || C.amber, w: 2, op: k });
  s += TR(x, y, s1, { sz: o.sz || 40, f: 'dp', w: 250, c: C.white, ls: 0.04 }, k);
  if (s2) s += TR(x, y + 40, s2, { sz: 17, f: 'mono', c: o.c || C.amber, ls: 0.2 }, ss(.25, 1, k));
  return s; }
// scale bar
function scaleBar(x, y, len, txt, o = {}) { const k = o.k === undefined ? 1 : o.k, c = o.c || C.white, op = o.op === undefined ? 1 : o.op; if (k <= 0) return '';
  const l = len * eOut(k); let s = P(`M${x},${y - 7}V${y + 7} M${x},${y}H${x + l} M${x + l},${y - 7}V${y + 7}`, { c, w: 1.5, op });
  s += TR(x + len / 2, y - 16, txt, { sz: o.sz || 18, f: 'mono', c, a: 'middle', ls: 0.12, op }, ss(.4, 1, k)); return s; }
// polyline path string from points
const pathOf = (pts, close) => pts.length ? 'M' + pts.map(p => f2(p[0]) + ',' + f2(p[1])).join('L') + (close ? 'Z' : '') : '';
const plen = pts => { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l; };
// draw a polyline progressively (k in 0..1), returns svg path
function PL(pts, o = {}) { const len = plen(pts); return P(pathOf(pts), Object.assign({}, o, { len: len + 1, k: o.k === undefined ? 1 : o.k })); }
