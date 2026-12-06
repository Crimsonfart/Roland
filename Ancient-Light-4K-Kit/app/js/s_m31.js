'use strict';
// ---------- CHAPTER II : ANDROMEDA ----------
// galaxy made of particles sampled from a photograph; disk geometry from PA / inclination
class GalaxyP {
  constructor(P, sol, o = {}) { const d = P.d, m = P.meta, N = m.N; this.N = N; this.m = m; this.ps = new PointSet(N);
    const pa = m.pa * D2R, inc = m.inc * D2R; this.inc = inc; this.pa = pa;
    const M = sol.M, s = sol.scale; // px per arcsec matrix
    const em = [(M[0][0] * Math.sin(pa) + M[0][1] * Math.cos(pa)) * s, (M[1][0] * Math.sin(pa) + M[1][1] * Math.cos(pa)) * s];
    const en = [(-M[0][0] * Math.cos(pa) + M[0][1] * Math.sin(pa)) * s, (-M[1][0] * Math.cos(pa) + M[1][1] * Math.sin(pa)) * s];
    this.em = [em[0], -em[1]]; this.en = [en[0], -en[1]]; // world (Y up)
    this.maj = new Float32Array(N); this.Y = new Float32Array(N); this.R = new Float32Array(N); this.wb = new Float32Array(N); this.dz = new Float32Array(N); this.sx = new Float32Array(N); this.sy = new Float32Array(N); this.phi = new Float32Array(N);
    const r = rng(o.seed || 3), Rb = o.Rb || 200, H = o.H || 18;
    for (let i = 0; i < N; i++) { const R = d[i * 8 + 2], ph = d[i * 8 + 3]; this.R[i] = R; this.phi[i] = ph; this.maj[i] = R * Math.cos(ph); this.Y[i] = R * Math.sin(ph);
      const dx = d[i * 8] - m.center[0], dy = d[i * 8 + 1] - m.center[1]; this.sx[i] = dx; this.sy[i] = -dy; const ri = Math.hypot(dx, dy);
      const isB = r() < Math.exp(-Math.pow(ri / Rb, 2)); this.wb[i] = isB ? 1 : 0; this.dz[i] = gauss(r) * (isB ? Rb * 0.6 : H * (1 + 2 * Math.exp(-R / (Rb * 2))));
      const c = [d[i * 8 + 4], d[i * 8 + 5], d[i * 8 + 6]]; const mx = Math.max(c[0], c[1], c[2], 1e-3);
      const fd = o.rfade ? 1 - ss(o.rfade[0], o.rfade[1], R) : 1; this.ps.col.set([c[0] / mx, c[1] / mx, c[2] / mx, fd], i * 4); this.ps.size[i] = 1; }
    this.ps.upload('cs'); this.flux = m.flux; }
  // alpha: current inclination (rad); omega(R): angular speed function; t: time for rotation; returns nothing, fills positions (world units = image px)
  update(alpha, rotT = 0, omega = null, o = {}) { const N = this.N, pos = this.ps.pos, em = this.em, en = this.en, pa = this.pa;
    const ca = Math.cos(alpha), sa = Math.sin(alpha); const enx = en[0] / Math.hypot(en[0], en[1]), eny = en[1] / Math.hypot(en[0], en[1]);
    const emn = Math.hypot(em[0], em[1]); const emx = em[0] / emn, emy = em[1] / emn;
    // 3D minor axis: in-sky part * cos(alpha) + line of sight * sin(alpha)
    const nx = -enx * sa, ny = -eny * sa, nz = ca; // disk normal
    const esc = o.escape; // optional per-particle extra displacement fn
    for (let i = 0; i < N; i++) { let mj = this.maj[i], Y = this.Y[i];
      if (omega && rotT) { const R = this.R[i], a = omega(R) * rotT; const c = Math.cos(a), s = Math.sin(a); const m2 = mj * c - Y * s; Y = mj * s + Y * c; mj = m2; }
      let x = emx * mj + enx * Y * ca, y = emy * mj + eny * Y * ca, z = Y * sa;
      const dz = this.dz[i]; x += nx * dz; y += ny * dz; z += nz * dz;
      if (this.wb[i] > 0.5) { x = this.sx[i]; y = this.sy[i]; z = dz; }
      if (esc) { const e = esc(i, this.R[i]); if (e) { x += e[0]; y += e[1]; z += e[2]; } }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; }
    this.ps.upload('p'); }
  draw(mvp, exp = 1, o = {}) { BL.add(); this.ps.draw(mvp, Object.assign({ u_exp: exp, u_ps: o.ps || 2.6, u_minpx: 1.6, u_maxpx: 8, u_soft: 2.6 }, o)); }
}
// 3D camera looking at a galaxy (world units: image px). z: screen px per unit at target; yaw/pitch orbit
function galCam(target, z, yaw = 0, pitch = 0, fov = 30, roll = 0) { const D = 540 / (z * Math.tan(fov * D2R / 2));
  const eye = [target[0] + D * Math.sin(yaw) * Math.cos(pitch), target[1] + D * Math.sin(pitch), target[2] + D * Math.cos(yaw) * Math.cos(pitch)];
  const up = [Math.sin(roll), Math.cos(roll), 0];
  return M4.mul(M4.persp(fov * D2R, W / H, D * 0.02, D * 50), M4.look(eye, target, up)); }
const P_GLOW2 = fsProg(`uniform vec2 u_p; uniform float u_k,u_s,u_e; uniform vec3 u_col; void main(){ vec2 d=PX()-u_p; d.y*=u_e; float r=length(d); o=vec4(u_col*(exp(-r/u_s)+exp(-r/(u_s*3.))*.3)*u_k,0.); }`, { u_e: 1 });
function glow(p, k, s, col, e = 1) { if (!p || k <= 0) return; BL.add(); use(P_GLOW2, { u_p: [p[0], p[1]], u_k: k, u_s: s, u_col: col, u_e: e }); drawFS(); }
// Milky Way positions (world unit = 100 ly; disk in x-z plane, GC at origin, Sun at +z)
const MWU = 100, SUN = [0, 0, 267];
const galDir = (l, b) => [-Math.cos(b * D2R) * Math.sin(l * D2R), Math.sin(b * D2R), -Math.cos(b * D2R) * Math.cos(l * D2R)];
const galPos = (l, b, ly) => { const d = galDir(l, b); return [SUN[0] + d[0] * ly / MWU, SUN[1] + d[1] * ly / MWU, SUN[2] + d[2] * ly / MWU]; };
// stone tool (Oldowan chopper) drawing
function stoneTool(x, y, s, k) { if (k <= 0) return ''; const r = rng(12); let pts = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * Math.PI; const rr = (1 + 0.12 * Math.sin(a * 3) + 0.08 * (r() - 0.5)) * s * (a > 3.6 && a < 5.4 ? 0.82 : 1); pts.push([x + Math.cos(a) * rr * 1.25, y + Math.sin(a) * rr]); }
  let out = `<path d="${pathOf(pts, true)}" fill="#6d665c" stroke="#a69c8c" stroke-width="2"/>`;
  for (let i = 0; i < 9; i++) { const a = 3.7 + i * 0.2; const cx = x + Math.cos(a) * s * 0.85, cy = y + Math.sin(a) * s * 0.72; out += `<path d="M${f2(cx - 26)},${f2(cy + 8)} Q${f2(cx)},${f2(cy - 22)} ${f2(cx + 26)},${f2(cy + 8)}" fill="#857d71" stroke="#b5ab9b" stroke-width="1.2" opacity=".9"/>`; }
  out += `<path d="${pathOf(pts.slice(14, 23))}" fill="none" stroke="#e8dcc6" stroke-width="2.5"/>`;
  return G(eOut(k), out); }

INIT.push(async () => {
  const c2 = mark('ch2'), b1 = seg('b1'), b2 = seg('b2'), b3 = seg('b3'), b4 = seg('b4'), b5 = seg('b5');
  const sol = A.sol.m31, FT = A.feat.m31;
  const ICp = galPos(189, 3, 5000), M31d = galDir(121.17, -21.57), M31p = galPos(121.17, -21.57, 2.5e6);
  // ---- Milky Way: pull out of our galaxy, swing around, find Andromeda (true scale & position)
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const NCP = galDir(122.932, 27.128); const dn = NCP[0] * M31d[0] + NCP[1] * M31d[1] + NCP[2] * M31d[2];
  const NOR = nrm([NCP[0] - dn * M31d[0], NCP[1] - dn * M31d[1], NCP[2] - dn * M31d[2]]), EAS = cross(NOR, M31d);
  const sPx = 2.2448 / 206265 * 2.5e6 / MWU; // world units per photo pixel at M31
  const M31model = (() => { const m = M4.id(), n = FT.nucleus; // photo px -> world (north=+x, east=-y in the photo)
    for (let i = 0; i < 3; i++) { m[i] = sPx * NOR[i]; m[4 + i] = -sPx * EAS[i]; m[8 + i] = -M31d[i]; m[12 + i] = M31p[i] - sPx * (n[0] * NOR[i] - n[1] * EAS[i]); } return m; })();
  A.M31model = M31model; A.M31p = M31p; A.M31d = M31d; A.MAJ = -0.664;
  A.m31Pos = D => [SUN[0] + M31d[0] * D, SUN[1] + M31d[1] * D, SUN[2] + M31d[2] * D];
  A.m31Model = D => { const m = M4.id(), n = FT.nucleus, sc = sPx * D / 25000, c = A.m31Pos(D);
    for (let i = 0; i < 3; i++) { m[i] = sc * NOR[i]; m[4 + i] = -sc * EAS[i]; m[8 + i] = -M31d[i]; m[12 + i] = c[i] - sc * (n[0] * NOR[i] - n[1] * EAS[i]); } return m; };
  A.m31ModelCam = (D, eye) => { const m = M4.id(), n = FT.nucleus, sc = sPx * D / 25000, c = A.m31Pos(D); const nz = nrm([eye[0] - c[0], eye[1] - c[1], eye[2] - c[2]]);
    const d0 = NOR[0] * nz[0] + NOR[1] * nz[1] + NOR[2] * nz[2]; const nx = nrm([NOR[0] - d0 * nz[0], NOR[1] - d0 * nz[1], NOR[2] - d0 * nz[2]]); const ny = cross(nz, nx);
    for (let i = 0; i < 3; i++) { m[i] = sc * nx[i]; m[4 + i] = -sc * ny[i]; m[8 + i] = nz[i]; m[12 + i] = c[i] - sc * (n[0] * nx[i] - n[1] * ny[i]); } return m; };
  A.drawM31cam = (mvp, D, eye, k = 1, exp = 2.2) => { if (k <= 0) return; BL.add(); const n = FT.nucleus; quad(A.m31, M4.mul(mvp, A.m31ModelCam(D, eye)), [0, 0, sol.W, sol.H], { u_alpha: k, u_exp: exp, u_black: 0.012, u_ellOn: 0.4, u_ell: [n[0], n[1], 2300, A.MAJ] }); };
  A.drawM31 = (mvp, D, k = 1, exp = 2.2) => { if (k <= 0) return; BL.add(); const n = FT.nucleus; quad(A.m31, M4.mul(mvp, A.m31Model(D)), [0, 0, sol.W, sol.H], { u_alpha: k, u_exp: exp, u_black: 0.012, u_ellOn: 0.4, u_ell: [n[0], n[1], 2300, A.MAJ] }); };
  const MAJ = -0.664; // M31 major axis angle in photo px frame
  const tA = c2[0] - 1.2, tC = b1.t1;
  const camMW = t => { const kd = ss(tA, tC + 0.8, t); const dist = Math.exp(lerp(Math.log(240), Math.log(2250), kd));
    const ko = ease(ss(c2[1] - 1.2, tC + 0.6, t)); const kt = ease(ss(tA + 1.5, tC - 0.5, t));
    const pitch = lerp(1.42, 25 * D2R, ko), yaw = lerp(0, 158 * D2R, ko) + 0.04 * ss(tC, tC + 4, t);
    const tgt = lerpA([0, 0, 235], [0, 0, 0], kt);
    const eye = [tgt[0] + dist * Math.cos(pitch) * Math.sin(yaw), tgt[1] + dist * Math.sin(pitch), tgt[2] + dist * Math.cos(pitch) * Math.cos(yaw)];
    const look = lerpA(tgt, [M31p[0] * 0.08, M31p[1] * 0.08, M31p[2] * 0.08], ease(ss(word('b1', 'next') - 1.6, tC + 0.6, t)));
    return { mvp: M4.mul(M4.persp(50 * D2R, W / H, 0.5, 1e6), M4.look(eye, look, [0, 1, 0])), eye }; };
  const rimPts = mvp => { const r = []; for (let i = 0; i < 36; i++) { const a = i / 36 * 2 * Math.PI; const p = proj(mvp, [600 * Math.cos(a), 0, 600 * Math.sin(a)]); if (p) r.push(p); } return r; };
  const halo = new PointSet(6000); { const r = rng(5); for (let i = 0; i < 6000; i++) { const R = 40 + Math.pow(r(), 2) * 900, a = r() * 6.283, b = Math.acos(2 * r() - 1); halo.pos.set([R * Math.sin(b) * Math.cos(a), R * Math.cos(b) * 0.6, R * Math.sin(b) * Math.sin(a)], i * 3); const c = bbRGB(3500 + r() * 6000); halo.col.set([c[0], c[1], c[2], 0.25 + r() * 0.6], i * 4); halo.size[i] = 2 + r() * 2; } halo.upload(); }
  A.drawMW = (mvp, k = 1) => { BL.add(); quad(A.mw, M4.mul(mvp, M4.chain(M4.rx(Math.PI / 2), M4.tr(-650, -650, 0))), [0, 0, 1300, 1300], { u_exp: 1.3 * k, u_black: 0.003, u_ellOn: 1, u_ell: [2048, 2048, 2120, 0] });
    const pc = proj(mvp, [0, 0, 0]); if (pc) { const pe = proj(mvp, [0, 0, 60]); const sz = pe ? Math.max(3, Math.hypot(pe[0] - pc[0], pe[1] - pc[1])) : 40; glow(pc, 0.5 * k, sz * 1.1, [1, 0.8, 0.55], 1); }
    halo.draw(mvp, { u_att: 900, u_minpx: 1.6, u_maxpx: 5, u_exp: 0.8 * k }); };
  // local stars around the Sun (within ~3,000 ly), for depth during the pull-out
  const loc = new PointSet(5000); { const r = rng(9); for (let i = 0; i < 5000; i++) { const R = 30 * Math.pow(r(), 0.6), a = r() * 6.283; loc.pos.set([SUN[0] + R * Math.cos(a), gauss(r) * 2.5, SUN[2] + R * Math.sin(a)], i * 3); const c = bbRGB(3200 + Math.pow(r(), 2) * 9000); loc.col.set([c[0], c[1], c[2], 0.4 + r()], i * 4); loc.size[i] = 1.5 + r() * 2; } loc.upload(); }
  shot({ name: 'mw_out', t0: tA, t1: b2.t0 + 0.4, fi: 1.4, fo: 1.0,
    gl(t) { const { mvp } = camMW(t); A.SF.draw(M4.mul(M4.persp(50 * D2R, W / H, 0.5, 1e7), M4.look([0, 0, 0], [0, 0, -1], [0, 1, 0])), 0.22);
      BL.add(); const mq = M4.mul(mvp, M4.chain(M4.rx(Math.PI / 2), M4.tr(-650, -650, 0))); quad(A.mw, mq, [0, 0, 1300, 1300], { u_exp: 1.3, u_black: 0.012, u_ellOn: 1, u_ell: [2048, 2048, 2120, 0] });
      loc.draw(mvp, { u_att: 160, u_minpx: 1.4, u_maxpx: 4, u_exp: 1.2 * (1 - ss(tA + 3, c2[1] + 2.5, t)) });
      const pc = proj(mvp, [0, 0, 0]); if (pc) { const pe = proj(mvp, [0, 0, 60]); const sz = pe ? Math.max(6, Math.hypot(pe[0] - pc[0], pe[1] - pc[1])) : 40; glow(pc, 0.5, sz * 1.1, [1, 0.8, 0.55], 1); }
      halo.draw(mvp, { u_att: 900, u_minpx: 1.6, u_maxpx: 5, u_exp: 0.8 });
      const km = ss(word('b1', 'next') - 0.5, word('b1', 'galaxy', 1) + 0.3, t); if (km > 0) { BL.add(); const ell = FT.nucleus;
        quad(A.m31, M4.mul(mvp, M31model), [0, 0, sol.W, sol.H], { u_alpha: km, u_exp: 2.2, u_black: 0.012, u_ellOn: 0.4, u_ell: [ell[0], ell[1], 2300, MAJ] });
        const pm = proj(mvp, M31p); if (pm) glow(pm, km * 0.12, 9, [1, 0.88, 0.72], 1); } },
    sv(t) { const { mvp } = camMW(t); const ps = proj(mvp, SUN), pi = proj(mvp, ICp);
      const kS = env(t, tA + 0.6, word('b1', 'destination'), 0.8, 0.8);
      if (ps) put(G(kS, CIR(ps[0], ps[1], 6, { fill: C.cyan, c: C.cyan }) + CIR(ps[0], ps[1], 13, { c: C.cyan, w: 1, op: 0.6 }) + T(ps[0] - 22, ps[1] + 6, 'SUN', { sz: 16, f: 'mono', c: C.cyan, a: 'end', ls: 0.2 })));
      const kI = env(t, tA + 0.8, c2[1] - 1.5, 0.6, 0.8); if (pi && ps) put(G(kI, L(ps[0], ps[1], pi[0], pi[1], { c: C.amber, w: 1.2, dash: '3 5' }) + CIR(pi[0], pi[1], 5, { fill: C.amber, c: C.amber }) + T(pi[0] + 14, pi[1] + 5, 'IC 443  ·  5,000 ly', { sz: 15, f: 'mono', c: C.amber, ls: 0.12 })));
      const kG = env(t, b1.t0 + 0.4, word('b1', 'destination') + 0.6, 0.8, 0.8); const rim = rimPts(mvp);
      if (rim.length > 20) { const yb = Math.max(...rim.map(p => p[1])), xc = rim.reduce((a, p) => a + p[0], 0) / rim.length;
        put(G(kG, T(xc, Math.min(1040, yb + 46), 'THE MILKY WAY  ·  ≈ 100,000 LIGHT-YEARS ACROSS  ·  200–400 BILLION STARS', { sz: 15, f: 'mono', c: C.grey, a: 'middle', ls: 0.2 }))); }
      const km = ss(word('b1', 'destination') - 0.2, word('b1', 'galaxy', 1) + 0.6, t); const pm = proj(mvp, M31p);
      if (pm) { put(target(pm[0], pm[1], 46, { k: km, c: C.amber, op: 0.8 })); put(label(pm[0] + 40, pm[1] - 34, pm[0] + 120, pm[1] - 130, 'Andromeda', '2.5 MILLION LIGHT-YEARS AWAY', { k: km, ring: false, c: C.amber }));
        put(TR(pm[0] + 120, pm[1] - 70, '≈ 25 MILKY WAY DIAMETERS', { sz: 14, f: 'mono', c: C.grey, ls: 0.16 }, ss(word('b1', 'galaxy', 1) + 0.2, word('b1', 'galaxy', 1) + 1.4, t))); }
      put(chapterCard('CHAPTER  II', 'ANDROMEDA', 'M31  ·  THE NEAREST LARGE SPIRAL GALAXY', env(t, c2[0] + 0.3, c2[1] + 0.1, 1.0, 1.0)));
    }
  });
  // ---- Andromeda sky chart and the Moon comparison
  const SFa = new StarField(A.cat.and); const PC = px2sky(sol, sol.W / 2, sol.H / 2);
  const northAng = Math.atan2(sol.M[1][1], sol.M[0][1]); const rotF = Math.PI / 2 - northAng;
  const V0 = [8.5, 36.5, 30, 0], V1 = [PC[0], PC[1], 190, 0], V2 = [PC[0], PC[1], 0.5 * 3600 / sol.scale, rotF];
  const tHop = word('b2', 'beyond') - 0.3, tOval = word('b2', 'oval'), tMoon = word('b2', 'six') - 0.6;
  const viewA = t => { const k1 = ease(ss(tMoon - 1.4, tMoon + 0.4, t)), k2 = ease(ss(b2.t1 - 0.2, b3.t0 + 0.9, t)); return k2 > 0 ? viewLerp(V1, V2, k2) : viewLerp(V0, V1, k1); };
  // six full Moons in a row beside M31 (offset north-west of the major axis), plus the galaxy's major-axis tips
  const sky0 = px2sky(sol, FT.nucleus[0], FT.nucleus[1]); const PA = 38 * D2R, cd = Math.cos(sky0[1] * D2R);
  const skyOff = (along, perp) => { const a = along * Math.sin(PA) + perp * Math.sin(PA - Math.PI / 2), d = along * Math.cos(PA) + perp * Math.cos(PA - Math.PI / 2); return [sky0[0] + a / cd, sky0[1] + d]; };
  const moonRow = v => { const out = []; for (let i = 0; i < 6; i++) { const c = skyOff((i - 2.5) * 0.518, 1.0), e = skyOff((i - 2.5) * 0.518 + 0.259, 1.0); const p = v.p(...c), q = v.p(...e); if (p && q) out.push({ i, p, r: Math.hypot(q[0] - p[0], q[1] - p[1]) }); } return out; };
  shot({ name: 'and_chart', t0: b2.t0 - 0.8, t1: b3.t0 + 1.4, fi: 1.0, fo: 0.5,
    gl(t) { const v = viewA(t); const kz2 = ss(b2.t1 - 0.2, b3.t0 + 0.9, t), kz1 = ss(tMoon - 1.4, tMoon + 0.4, t);
      skyBG(v, { k: 0.8 * (1 - ss(0, 0.5, kz1)) });
      SFa.draw(v, { k: 1 - ss(0.6, 0.97, kz2), size: 1 + 0.4 * kz1 });
      const kp = ss(tOval - 0.8, tOval + 0.6, t); if (kp > 0) { const af = photoAffine(sol, v, sol.W / 2, sol.H / 2); if (af) { const n = FT.nucleus;
        photo(A.m31, af, { u_alpha: kp, u_exp: 1.0 + 0.5 * (1 - kz1), u_ellOn: lerp(0.42, 1, ss(0, 0.6, kz2)), u_ell: [n[0], n[1], 2300 + 7000 * ss(0.05, 0.8, kz2), MAJ], u_black: 0.012 * (1 - kz2), u_edge: 0.1 * (1 - ss(0.7, 1, kz2)) }); } }
      const kmn = env(t, tMoon, b2.t1 + 0.3, 0.8, 0.5); if (kmn > 0) { for (const m of moonRow(v)) { const ki = ss(tMoon + m.i * 0.22, tMoon + m.i * 0.22 + 0.5, t) * kmn; BL.over(); quad(A.moon, M4.ortho2d(), [m.p[0] - m.r, m.p[1] - m.r, m.r * 2, m.r * 2], { u_alpha: ki * 0.9, u_exp: 0.9 }); } } },
    sv(t) { const v = viewA(t); const kz1 = ss(tMoon - 1.4, tMoon + 0.4, t), kz2 = ss(b2.t1 - 0.2, b3.t0 + 0.9, t); const kc = 1 - ss(0.2, 0.7, kz1);
      put(G(kc, skyGrid(v, { op: 0.1 })));
      const kl = ss(b2.t0 - 0.3, b2.t0 + 2.0, t); for (const [cn, op] of [['and', 0.65], ['peg', 0.4], ['cas', 0.4], ['tri', 0.4]]) put(G(kc, conLines(v, cn, { k: kl, op })));
      put(G(kc * ss(b2.t0, b2.t0 + 1.2, t), starLabel(v, 'and', 'Mirach', 'Mirach', { sz: 20, c: C.amber }) + starLabel(v, 'and', 'Alpheratz', 'Alpheratz', { sz: 16 }) + starLabel(v, 'and', 'Almach', 'Almach', { sz: 16 }) + starLabel(v, 'cas', 'Schedar', 'Cassiopeia', { sz: 16, dx: 20 }) + starLabel(v, 'peg', 'Markab', 'Pegasus', { sz: 16 }) + starLabel(v, 'tri', 'beta', 'Triangulum', { sz: 16 })));
      const pa = v.p(12, 30); if (pa) put(TR(pa[0], pa[1] + 40, 'ANDROMEDA', { sz: 30, f: 'dp', w: 200, c: C.white, a: 'middle', ls: 0.45 }, kc * ss(b2.t0, b2.t0 + 1.0, t)));
      // star hop Mirach -> mu -> nu -> M31
      const kh = ss(tHop, tOval - 0.2, t); const st = CON.and.stars; const hop = [st.Mirach, st.mu, st.nu, OBJ.m31].map(s => v.p(s[0], s[1]));
      if (hop.every(p => p)) put(G(kc, PL(hop, { c: C.amber, w: 2, k: kh, op: 0.9, dash: '' })));
      const pm = v.p(...OBJ.m31); if (pm) put(G(kc, TR(pm[0] - 40, pm[1] - 40, 'M31', { sz: 22, f: 'mono', c: C.amber, a: 'end', ls: 0.2 }, ss(tOval - 0.2, tOval + 0.6, t))));
      const kv = env(t, word('b2', 'naked') - 0.3, tMoon - 0.6, 0.6, 0.6); put(TR(110, 1000, 'VISIBLE TO THE NAKED EYE UNDER DARK SKIES', { sz: 18, f: 'mono', c: C.grey, ls: 0.25 }, kv));
      const kdl = env(t, tMoon + 1.0, b2.t1 + 0.2, 0.8, 0.5); if (kdl > 0) { let d = ''; for (const sg of [-1, 1]) { const p0 = v.p(...skyOff(sg * 1.554, -0.25)), p1 = v.p(...skyOff(sg * 1.554, 1.36)); if (p0 && p1) d += L(p0[0], p0[1], p1[0], p1[1], { c: C.amber, w: 1.3, dash: '4 6', op: 0.75, k: eOut(kdl) }); }
        put(d); }
      const km = env(t, tMoon + 0.2, b2.t1 + 0.2, 0.6, 0.5); put(TR(110, 990, 'Six full Moons across', { sz: 46, f: 'dp', w: 250, c: C.white }, km)); put(TR(112, 1030, 'APPARENT SIZE ≈ 3° × 1°  ·  FULL MOON ≈ 0.5°', { sz: 16, f: 'mono', c: C.amber, ls: 0.2 }, km)); }
  });
  // ---- M31 photograph + title
  const NUC = FT.nucleus;
  shot({ name: 'm31_photo', t0: b3.t0 + 0.6, t1: b4.t0 + 0.6, fi: 0.5, fo: 0.8,
    gl(t) { const cam = zoomCam(1920, 1080, 0.5, NUC[0], NUC[1] + 40, 0.55, ease(ss(b3.t0, b4.t0 + 0.6, t))); photo(A.m31, cam, { u_exp: 1.05 }); },
    sv(t) { const k = env(t, b3.t0 + 0.4, b4.t0 + 0.4, 0.6, 0.7);
      put(TR(110, 900, 'THE ANDROMEDA GALAXY', { sz: 64, f: 'dp', w: 200, c: C.white, ls: 0.12, lsAnim: 0.08 }, k));
      put(TR(114, 948, 'MESSIER 31', { sz: 22, f: 'mono', c: C.amber, ls: 0.3 }, ss(word('b3', 'Messier') - 0.3, word('b3', 'Messier') + 0.5, t) * k));
      put(TR(114, 990, '2.5 MILLION LIGHT-YEARS  ·  SPIRAL GALAXY  ·  CONSTELLATION ANDROMEDA', { sz: 16, f: 'mono', c: C.grey, ls: 0.16 }, ss(word('b3', 'Two') - 0.3, word('b3', 'away'), t) * k)); }
  });
  // ---- light departure: stone tools
  shot({ name: 'm31_time', t0: b4.t0 - 0.4, t1: b5.t0 + 0.5, fi: 0.6, fo: 0.8,
    gl(t) { photo(A.m31, cam2d(NUC[0], NUC[1] + 40, 0.55), { u_exp: 0.35, u_sat: 0.6 }); },
    sv(t) { const k = ss(b4.t0 - 0.2, b4.t0 + 0.8, t); put(RECT(0, 0, W, H, { fill: '#000', fo: 0.4 }));
      put(TR(220, 190, 'WHEN THIS LIGHT LEFT ANDROMEDA', { sz: 20, f: 'mono', c: C.grey, ls: 0.3 }, k));
      const yrs = Math.round(lerp(0, 2500000, ease(ss(b4.t0, word('b4', 'Africa'), t)))); put(TR(220, 300, `${fmtN(yrs)} years ago`, { sz: 72, f: 'dp', w: 200, c: C.amber }, k));
      const k2 = ss(word('b4', 'shape') - 0.6, word('b4', 'tools') + 0.4, t); put(stoneTool(1380, 620, 150, k2));
      put(TR(220, 560, 'Early humans in East Africa', { sz: 40, f: 'dp', w: 250, c: C.white }, ss(word('b4', 'early') - 0.3, word('b4', 'Africa') + 0.3, t)));
      put(TR(220, 606, 'begin to shape stone tools', { sz: 40, f: 'dp', w: 250, c: C.white }, k2));
      put(TR(222, 660, 'OLDOWAN TOOLS  ·  ≈ 2.6 MILLION YEARS AGO', { sz: 16, f: 'mono', c: C.amber, ls: 0.2 }, k2)); }
  });
});
