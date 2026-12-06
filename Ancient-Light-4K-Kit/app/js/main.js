'use strict';
// ---------- timeline, assets, shot system, seek(t) ----------
let TL = null; const A = {}; const SHOTS = []; const OVERLAYS = [];
const seg = id => TL.N[id];
const sent = (id, i = 0) => TL.N[id].s[i];
const mark = id => TL.M[id];
const normW = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function word(id, w, nth = 0, end = false) { const ws = TL.N[id].w; const q = normW(w); let c = 0;
  for (const x of ws) { if (normW(x[0]).startsWith(q)) { if (c === nth) return end ? x[2] : x[1]; c++; } }
  console.error('word not found', id, w); return TL.N[id].t0; }
function shot(def) { def.fi = def.fi === undefined ? 0.8 : def.fi; def.fo = def.fo === undefined ? 0.8 : def.fo; SHOTS.push(def); return def; }
function overlay(def) { OVERLAYS.push(def); }
function shotW(s, t) { return Math.min(s.fi > 0 ? ss(s.t0, s.t0 + s.fi, t) : 1, s.fo > 0 ? 1 - ss(s.t1 - s.fo, s.t1, t) : 1); }

async function getJSON(u) { return (await fetch(u)).json(); }
async function getBin(u) { return new Float32Array(await (await fetch(u)).arrayBuffer()); }
const INIT = [];
async function init() {
  TL = await getJSON('data/timeline.json');
  const [sol, feat, gem, and] = await Promise.all(['solutions', 'features', 'sky_gem', 'sky_and'].map(n => getJSON(`data/${n}.json`)));
  A.sol = sol; A.feat = feat; A.cat = { gem, and };
  const texs = { ic443: 'ic443.jpg', ic443np: 'ic443_np.jpg', propus: 'propus.png', m31: 'm31.jpg', m33: 'm33.jpg', mw: 'milkyway.jpg', gal: 'galaxies.png', moon: 'moon.png' };
  await Promise.all(Object.entries(texs).map(async ([k, f]) => { A[k] = await loadTex('data/' + f); }));
  A.m33hii = await loadTex('data/m33_hii.png', { srgb: false });
  A.propusMeta = await getJSON('data/propus.json');
  for (const g of ['m31', 'm33']) { A[g + 'P'] = { meta: await getJSON(`data/${g}_particles.json`), d: await getBin(`data/${g}_particles.bin`) }; }
  for (const f of INIT) await f();
  window.READY = true;
}
let FRAME_T = 0;
function seek(t) {
  FRAME_T = t;
  const act = []; for (const s of SHOTS) { if (t >= s.t0 && t < s.t1) { const w = shotW(s, t); if (w > 0.0005) act.push([s, w]); } }
  const tg = [RT.a, RT.b, RT.c];
  bindFB(RT.main); clearFB(0, 0, 0, 1);
  if (act.length === 1 && act[0][1] > 0.9995) { act[0][0].gl && act[0][0].gl(t, act[0][0]); }
  else act.forEach(([s, w], i) => { const f = tg[i % 3]; bindFB(f); clearFB(0, 0, 0, 1); s.gl && s.gl(t, s); copyTo(f, RT.main, w, 'add'); });
  let grade = { u_seed: Math.floor(t * 30) % 997 };
  for (const [s, w] of act) if (s.grade) { const g = s.grade(t); for (const k in g) grade[k] = grade[k] === undefined ? g[k] : grade[k]; }
  composite(RT.main, grade);
  svBegin();
  for (const [s, w] of act) if (s.sv) { const mark0 = SV.length; s.sv(t, s); const inner = SV.splice(mark0).join(''); put(G(w, inner)); }
  for (const o of OVERLAYS) o(t);
  svEnd();
  return act.map(a => a[0].name + ':' + a[1].toFixed(2)).join(' ');
}
window.seek = seek; window.init = init;
