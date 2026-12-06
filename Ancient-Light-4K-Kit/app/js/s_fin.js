'use strict';
// ---------- EPILOGUE : the Local Group, light-travel times, the night sky ----------
const eq2gal = (ra, dec) => { const a = ra * D2R, d = dec * D2R, aG = 192.85948 * D2R, dG = 27.12825 * D2R, lN = 122.93192 * D2R;
  const b = Math.asin(Math.sin(d) * Math.sin(dG) + Math.cos(d) * Math.cos(dG) * Math.cos(a - aG));
  const l = lN - Math.atan2(Math.cos(d) * Math.sin(a - aG), Math.sin(d) * Math.cos(dG) - Math.cos(d) * Math.sin(dG) * Math.cos(a - aG));
  return [((l * R2D) % 360 + 360) % 360, b * R2D]; };
// silhouettes for the final night scene (local coords, ground at y=0)
function pine(x, y, h) { const w = h * 0.34; let d = `M${f2(x - 3)},${f2(y)}L${f2(x - 3)},${f2(y - h * 0.12)}`; const n = 6;
  for (let i = 0; i < n; i++) { const yy = y - h * 0.12 - i * h * 0.15, ww = w * (1 - i / n) + 4; d += `L${f2(x - ww)},${f2(yy)}L${f2(x - ww * 0.45)},${f2(yy - h * 0.16)}`; }
  d += `L${f2(x)},${f2(y - h)}`; for (let i = n - 1; i >= 0; i--) { const yy = y - h * 0.12 - i * h * 0.15, ww = w * (1 - i / n) + 4; d += `L${f2(x + ww * 0.45)},${f2(yy - h * 0.16)}L${f2(x + ww)},${f2(yy)}`; }
  return d + `L${f2(x + 3)},${f2(y - h * 0.12)}L${f2(x + 3)},${f2(y)}Z`; }

INIT.push(async () => {
  const fin = mark('fin'), d1 = seg('d1'), d2 = seg('d2'), d2b = seg('d2b'), d2c = seg('d2c'), d3 = seg('d3'), endM = mark('end');
  const d3old = d2.t1 + 1.6; // camera timing of the Local Group shot stays exactly as in the first cut
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const comb = (...ts) => { const r = [0, 0, 0]; for (let i = 0; i < ts.length; i += 2) for (let j = 0; j < 3; j++) r[j] += ts[i][j] * ts[i + 1]; return r; };
  // ======== the Local Group in 3D (true positions; 1 unit = 100 ly) ========
  const MWp = [0, 0, 0], M31p = A.M31p, M33d = galDir(133.61, -31.33), M33p = galPos(133.61, -31.33, 2.73e6);
  const sep = Math.hypot(M31p[0] - M33p[0], M31p[1] - M33p[1], M31p[2] - M33p[2]) * MWU; // ~710,000 ly
  const LGC = lerpA(MWp, M31p, 0.45);
  const NCP = galDir(122.932, 27.128);
  const north = d => { const dn = dot(NCP, d); return nrm([NCP[0] - dn * d[0], NCP[1] - dn * d[1], NCP[2] - dn * d[2]]); };
  const N31 = north(A.M31d), N33 = north(M33d);
  const sP31 = 2.2448 / 206265 * 2.5e6 / MWU, sP33 = 2.2448 / 206265 * 2.73e6 / MWU, ENL = 2;
  const nuc31 = A.feat.m31.nucleus, nuc33 = A.feat.m33.nucleus;
  const billboard = (pos, nuc, sPx, nth, eye) => { const m = M4.id(), sc = sPx * ENL; const nz = nrm([eye[0] - pos[0], eye[1] - pos[1], eye[2] - pos[2]]);
    const d0 = dot(nth, nz); const nx = nrm([nth[0] - d0 * nz[0], nth[1] - d0 * nz[1], nth[2] - d0 * nz[2]]); const ny = cross(nz, nx);
    for (let i = 0; i < 3; i++) { m[i] = sc * nx[i]; m[4 + i] = -sc * ny[i]; m[8 + i] = nz[i]; m[12 + i] = pos[i] - sc * (nuc[0] * nx[i] - nuc[1] * ny[i]); } return m; };
  // dwarf galaxies [name, RA, Dec, distance kpc, labelled]
  const DW = [['LMC', 80.89, -69.76, 50, 1], ['SMC', 13.19, -72.83, 62, 1], ['Sagittarius', 283.83, -30.55, 26, 0], ['Draco', 260.06, 57.92, 76, 0], ['Ursa Minor', 227.29, 67.22, 76, 0],
    ['Sculptor', 15.04, -33.71, 86, 0], ['Carina', 100.40, -50.97, 105, 0], ['Fornax', 39.99, -34.45, 147, 0], ['Leo I', 152.12, 12.31, 254, 1], ['Leo II', 168.37, 22.15, 233, 0],
    ['M32', 10.67, 40.87, 770, 0], ['M110', 10.09, 41.69, 800, 0], ['NGC 147', 8.30, 48.51, 676, 0], ['NGC 185', 9.74, 48.34, 616, 0], ['IC 10', 5.07, 59.30, 794, 1],
    ['NGC 6822', 296.24, -14.80, 459, 1], ['IC 1613', 16.20, 2.12, 730, 1], ['WLM', 0.49, -15.46, 933, 1], ['Pegasus', 352.15, 14.74, 920, 0], ['Leo A', 149.86, 30.75, 800, 1],
    ['Tucana', 340.46, -64.42, 880, 0], ['Phoenix', 27.78, -44.44, 415, 1], ['Aquarius', 311.72, -12.85, 1070, 0], ['Sag DIG', 292.50, -17.68, 1100, 1],
    ['And I', 11.42, 38.04, 745, 0], ['And II', 19.12, 33.42, 652, 0], ['And III', 8.89, 36.50, 749, 0], ['And VII', 351.63, 50.68, 762, 0], ['Cetus', 6.55, -11.04, 755, 0], ['Leo T', 143.72, 17.05, 409, 0]];
  const DWp = DW.map(([, ra, dec, kpc]) => { const [l, b] = eq2gal(ra, dec); return galPos(l, b, kpc * 3261.6); });
  const DWS = new PointSet(DW.length); DWp.forEach((p, i) => { DWS.pos.set(p, i * 3); DWS.size[i] = 5; }); DWS.upload('ps');
  // sky sphere for the backdrop (rotates with the camera, never translates)
  const SKY = new PointSet(3500); { const r = rng(77); for (let i = 0; i < SKY.n; i++) { const u = 2 * r() - 1, ph = r() * 2 * Math.PI, sq = Math.sqrt(1 - u * u); SKY.pos.set([sq * Math.cos(ph) * 1000, u * 1000, sq * Math.sin(ph) * 1000], i * 3);
    const c = bbRGB(3500 + Math.pow(r(), 1.5) * 12000); SKY.col.set([c[0], c[1], c[2], 0.12 + 0.5 * Math.pow(r(), 3)], i * 4); SKY.size[i] = 1.6 + 1.4 * r(); } SKY.upload(); }
  // camera: MW close-up -> the three spirals -> the whole group
  const e1 = nrm(M31p); let nP = nrm(cross(M31p, M33p)); if (nP[1] < 0) nP = nP.map(v => -v); const e2 = cross(nP, e1);
  const tTri3 = word('d1', 'three'), tFam = word('d1', 'family'), tGrav = word('d1', 'gravity'), tDoz = word('d1', 'dozens');
  const TRIO = comb(e1, 11000, e2, 2500);
  const camLG = t => { const kA = ease(ss(fin[0] + 0.5, d1.t0 + 0.7, t)), kA2 = ease(ss(fin[0] + 1.1, d1.t0 + 1.0, t)), kB = ease(ss(tFam - 1.0, tDoz + 0.6, t));
    const dist = Math.exp(lerp(Math.log(2600), Math.log(25000), kA) + (Math.log(150000) - Math.log(25000)) * kB);
    const tgt = lerpA(lerpA(MWp, TRIO, kA2), LGC, kB);
    const yaw = lerp(-0.42, 0.10, ss(fin[0] - 0.6, d3old, t)), tilt = lerp(0.62, 0.34, kA);
    const dir = nrm(comb(nP, Math.cos(tilt) * Math.cos(yaw), e1, Math.sin(yaw) * 0.9, e2, -Math.sin(tilt), [0, 1, 0], 0.55 * (1 - kA)));
    const eye = comb(tgt, 1, dir, dist); const view = M4.look(eye, tgt, e2);
    return { mvp: M4.mul(M4.persp(50 * D2R, W / H, dist * 0.01, dist * 30), view), eye, dist, sky: M4.mul(M4.persp(50 * D2R, W / H, 1, 5000), M4.look([0, 0, 0], comb(dir, -1), e2)) }; };
  const shotLG = { t0: fin[0] - 0.6, t1: d2.t0 - 0.2 };
  shot({ name: 'fin_lg', t0: shotLG.t0, t1: shotLG.t1, fi: 1.0, fo: 1.0,
    gl(t) { const c = camLG(t); BL.add(); SKY.draw(c.sky, { u_exp: 0.8, u_minpx: 1.6, u_soft: 3.4 });
      const kg = 0.4 + 0.6 * ss(fin[1] - 0.6, d1.t0 + 0.6, t);
      A.drawMW(M4.mul(c.mvp, M4.sc(ENL, ENL, ENL)), kg);
      BL.add(); quad(A.m31, M4.mul(c.mvp, billboard(M31p, nuc31, sP31, N31, c.eye)), [0, 0, A.m31.w, A.m31.h], { u_alpha: kg, u_exp: 2.4, u_black: 0.012, u_ellOn: 0.4, u_ell: [nuc31[0], nuc31[1], 2300, A.MAJ] });
      quad(A.m33, M4.mul(c.mvp, billboard(M33p, nuc33, sP33, N33, c.eye)), [0, 0, A.m33.w, A.m33.h], { u_alpha: kg, u_exp: 2.6, u_black: 0.01, u_ellOn: 0.62, u_ell: [nuc33[0], nuc33[1], 1150, -0.3927] });
      const kd = ss(tDoz - 0.8, tDoz + 1.6, t); if (kd > 0) { for (let i = 0; i < DW.length; i++) { const ki = ss(i / DW.length * 0.7, i / DW.length * 0.7 + 0.3, kd); DWS.col.set([1, 0.9, 0.78, 0.9 * ki], i * 4); } DWS.upload('c'); BL.add(); DWS.draw(c.mvp, { u_minpx: 4.5, u_soft: 2.6, u_exp: 1.4 }); } },
    sv(t) { const c = camLG(t); const pr = p => proj(c.mvp, p);
      put(chapterCard('EPILOGUE', 'THE LOCAL GROUP', 'OUR GALACTIC NEIGHBOURHOOD', env(t, fin[0] - 0.2, fin[1] + 0.1, 1.0, 0.8)));
      const a = pr(M31p), b = pr(M33p), m = pr(MWp); const kl = 1 - ss(d1.t1 + 0.4, shotLG.t1, t);
      const kLines = ss(tTri3 - 0.6, tTri3 + 0.8, t) * kl;
      if (a && m && kLines > 0) { const mx = (a[0] + m[0]) / 2, my = (a[1] + m[1]) / 2, an = Math.atan2(a[1] - m[1], a[0] - m[0]) * R2D;
        put(G(kLines, L(m[0], m[1], a[0], a[1], { c: C.amber, w: 1, dash: '4 7', op: 0.55 }) + T(mx, my - 12, '2.5 MILLION LIGHT-YEARS', { sz: 14, f: 'mono', c: C.amber, a: 'middle', ls: 0.18, extra: ` transform="rotate(${f2(an)} ${f2(mx)} ${f2(my)})"` }))); }
      if (a && b && kLines > 0) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        put(G(kLines, L(a[0], a[1], b[0], b[1], { c: C.pink, w: 1, dash: '4 7', op: 0.55 }) + T(mx + 16, my + 5, `≈ ${fmtN(Math.round(sep / 50000) * 50000)} LY`, { sz: 13, f: 'mono', c: C.pink, ls: 0.16 }))); }
      if (a) put(G(kl, label(a[0], a[1], a[0] + 110, a[1] + 90, 'Andromeda', 'M31', { k: ss(d1.t0 + 0.3, d1.t0 + 1.3, t), c: C.amber, r: 26, sz: 24 })));
      if (b) put(G(kl, label(b[0], b[1], b[0] + 110, b[1] - 70, 'Triangulum', 'M33', { k: ss(word('d1', 'Triangulum') - 0.3, word('d1', 'Triangulum') + 0.8, t), c: C.pink, r: 22, sz: 24 })));
      if (m) put(G(kl, label(m[0], m[1], m[0] + 100, m[1] + 110, 'Milky Way', 'YOU ARE HERE', { k: ss(word('d1', 'Milky') - 0.3, word('d1', 'Milky') + 0.8, t), c: C.cyan, r: 26, sz: 24 })));
      put(TR(110, 130, 'The Local Group', { sz: 50, f: 'dp', w: 200, c: C.white }, ss(tTri3 - 0.3, tTri3 + 0.9, t) * kl));
      put(TR(112, 172, 'THREE GREAT SPIRALS  ·  BOUND TOGETHER BY GRAVITY', { sz: 15, f: 'mono', c: C.grey, ls: 0.2 }, ss(tFam, tGrav + 0.4, t) * kl));
      put(TR(112, 200, 'AND DOZENS OF SMALLER COMPANIONS', { sz: 15, f: 'mono', c: C.amber, ls: 0.2 }, ss(tDoz - 0.2, tDoz + 0.8, t) * kl));
      // gravitational boundary of the group (~1 Mpc around the barycentre)
      const kb = ss(tGrav - 0.8, tGrav + 1.2, t) * kl, g = pr(LGC); if (g && kb > 0) { const right = nrm(cross(nrm(comb(LGC, 1, c.eye, -1)), e2)); const q = pr(comb(LGC, 1, right, 49000)); if (q) { const R = Math.hypot(q[0] - g[0], q[1] - g[1]);
        put(G(kb, CIR(g[0], g[1], R, { c: C.violet, w: 1.2, dash: '3 7', op: 0.6, k: kb }) + T(g[0], g[1] - R - 16, 'THE LOCAL GROUP  ·  ≈ 10 MILLION LIGHT-YEARS ACROSS', { sz: 14, f: 'mono', c: C.violet, a: 'middle', ls: 0.2, op: ss(0.4, 1, kb) }))); } }
      const kd = ss(tDoz - 0.8, tDoz + 1.6, t) * kl; if (kd > 0) { let s = ''; DW.forEach((d, i) => { if (!d[4]) return; const p = pr(DWp[i]); if (!p) return; const ki = ss(i / DW.length * 0.7 + 0.15, i / DW.length * 0.7 + 0.45, kd);
          s += T(p[0] + 10, p[1] - 8, d[0], { sz: 12, f: 'mono', c: '#e9dcc8', ls: 0.12, op: 0.85 * ki }); }); put(s); }
      put(TR(W - 110, 1010, 'POSITIONS TO SCALE  ·  GALAXIES SHOWN 2× ENLARGED', { sz: 12, f: 'mono', c: C.grey, a: 'end', ls: 0.2, op: 0.7 }, ss(d1.t0 + 1.0, d1.t0 + 2.0, t) * kl)); }
  });
  // ======== light-travel times of the three photographs ========
  const tJ = word('d2', 'Jellyfish'), tAn = word('d2', 'Andromeda'), tTr = word('d2', 'Triangulum');
  const PAN = [{ tx: 'ic443', name: 'IC 443', sub: 'THE JELLYFISH NEBULA', yrs: 5000, step: 50, t0: tJ - 0.5, t1: word('d2', 'years'), col: C.amber, pre: '' },
    { tx: 'm31', name: 'M31', sub: 'THE ANDROMEDA GALAXY', yrs: 2.5e6, step: 10000, t0: tAn - 0.5, t1: word('d2', 'million'), col: C.amber, pre: '' },
    { tx: 'm33', name: 'M33', sub: 'THE TRIANGULUM GALAXY', yrs: 2.7e6, step: 10000, t0: tTr - 0.5, t1: word('d2', 'million', 1), col: C.pink, pre: '≈ ' }];
  const PW = 500, PH = 281, PG = 60, PX0 = (W - 3 * PW - 2 * PG) / 2, PY = 150; const EARTH = [960, 952];
  const shotT = { t0: d2.t0 - 0.9, t1: d2c.t0 + 0.4 };
  const tEnded = word('d2b', 'ended'), tSame = word('d2b', 'same'), tFourth = word('d2b', 'fourth'), tTw = word('d2b', 'twenty');
  shot({ name: 'fin_tri', t0: shotT.t0, t1: shotT.t1, fi: 0.9, fo: 1.6,
    gl(t) { band({ u_k: 0.3, u_drift: [t * 0.003, 0] }); A.SF.draw(M4.mul(persp(55), M4.look([0, 0, -t * 60], [0, 0, -t * 60 - 1000], [0, 1, 0])), 0.4);
      PAN.forEach((p, i) => { const k = ss(p.t0, p.t0 + 1.0, t); if (k <= 0) return; const x = PX0 + i * (PW + PG); const tx = A[p.tx]; const zoom = lerp(1.06, 1.14, ss(p.t0, shotT.t1, t)); const uw = 1 / zoom, ux = (1 - uw) / 2;
        BL.over(); quad(tx, M4.ortho2d(), [x, PY + (1 - eOut(k)) * 24, PW, PH], { u_alpha: k, u_exp: 1.12, u_uvr: [ux, ux, uw, uw] }); }); },
    sv(t) { let s = ''; const ke = ss(tJ - 0.2, tJ + 1.0, t);
      const kFade = ss(tSame - 0.3, tFourth - 0.1, t); // all three journeys end: the beams sink into the Earth
      PAN.forEach((p, i) => { const k = ss(p.t0, p.t0 + 1.0, t); if (k <= 0) return; const x = PX0 + i * (PW + PG), cx = x + PW / 2, yb = PY + PH + (1 - eOut(k)) * 24;
        s += brackets(x - 10, PY - 10 + (1 - eOut(k)) * 24, PW + 20, PH + 20, { k, len: 18, c: C.white, op: 0.6 });
        s += TR(x, yb + 46, p.name, { sz: 28, f: 'dp', w: 300, c: C.white, ls: 0.06 }, k) + TR(x, yb + 74, p.sub, { sz: 13, f: 'mono', c: C.grey, ls: 0.2 }, k);
        const kc = ss(p.t0 + 0.3, p.t1 + 0.2, t); const v = Math.round(lerp(0, p.yrs, eOut(kc)) / p.step) * p.step;
        s += TR(x, yb + 124, 'LIGHT TRAVEL TIME', { sz: 13, f: 'mono', c: p.col, ls: 0.24 }, ss(p.t0 + 0.3, p.t0 + 1.0, t));
        s += TR(x, yb + 170, `${p.pre}${fmtN(v)} years`, { sz: 40, f: 'dp', w: 200, c: C.white }, ss(p.t0 + 0.3, p.t0 + 1.0, t));
        // light beam from the object to Earth
        const kb = ss(p.t0 + 0.6, p.t0 + 1.6, t); if (kb > 0) { const y0 = yb + 196, fo = 1 - kFade; s += L(cx, y0, EARTH[0], EARTH[1], { c: p.col, w: 1.1, op: 0.35 * fo, k: kb });
          for (let j = 0; j < 3; j++) { const u = ((t * 0.32 + j / 3 + i * 0.21) % 1); if (u > kb) continue; const px = lerp(cx, EARTH[0], u), py = lerp(y0, EARTH[1], u); s += CIR(px, py, 3.2, { fill: '#fff3df', c: 'none', w: 0, op: 0.9 * Math.sin(Math.PI * u) * fo, filt: 'gl' }); }
          // one last bright photon per journey races home
          const ua = ss(tEnded - 0.35 + i * 0.1, tEnded + 0.75 + i * 0.1, t); if (ua > 0 && ua < 1) { const px = lerp(cx, EARTH[0], ua), py = lerp(y0, EARTH[1], ua); s += CIR(px, py, 4.4, { fill: '#fff8ea', c: 'none', w: 0, op: Math.sin(Math.PI * ua), filt: 'gl2' }); } } });
      const kr = clamp((t - tEnded - 0.75) / 1.9); if (kr > 0 && kr < 1) s += CIR(EARTH[0], EARTH[1], 12 + 84 * eOut(kr), { c: '#bfe0ff', w: 1.4, op: 0.75 * (1 - kr) }) + CIR(EARTH[0], EARTH[1], 12 + 44 * eOut(kr), { c: '#bfe0ff', w: 1, op: 0.45 * (1 - kr) });
      s += CIR(EARTH[0], EARTH[1], 10, { fill: '#6fb2ff', c: '#bfe0ff', w: 1, op: ke, filt: 'gl' }) + TR(EARTH[0], EARTH[1] + 46, 'EARTH  ·  TONIGHT', { sz: 13, f: 'mono', c: C.cyan, a: 'middle', ls: 0.26 }, ke);
      // the night it all arrived
      s += TR(960, 806, '4 – 5 December 2026', { sz: 62, f: 'dp', w: 200, c: C.white, a: 'middle', ls: 0.03 }, ss(tFourth - 0.4, tFourth + 0.7, t));
      s += TR(960, 852, 'ONE NIGHT  ·  THREE PHOTOGRAPHS', { sz: 14, f: 'mono', c: C.amber, a: 'middle', ls: 0.32 }, ss(tTw - 0.2, tTw + 0.9, t));
      put(s); }
  });
  // ======== the night sky over the Passwang: the light keeps arriving ========
  const SFa = new StarField(A.cat.and); const solA = A.sol.m31, solT = A.sol.m33;
  const tAnc = d3.t0, tCol = word('d3', 'Collected'), tEarth = word('d3', 'Earth'), tEvery = word('d3', 'every'), tLook = word('d3', 'look'), tEnd = endM[0];
  const tJura = word('d2c', 'Jura'), tPass = word('d2c', 'Passwang'), tSwiss = word('d2c', 'Switzerland'), tSmall = word('d2c', 'small'), tScope = word('d2c', 'telescope'), tWait = word('d2c', 'waiting'), tFive = word('d2c', 'five');
  const shotS = { t0: d2c.t0 - 1.4, t1: endM[1] };
  const INTRO = t => 110 * (1 - ease(ss(shotS.t0, d2c.t0 + 5.2, t))); // camera settles from the sky down onto the summit
  const viewN = t => { const k = ease(ss(tEvery - 1.0, tEnd + 2.4, t)); return skyView(lerp(17.5, 16.8, k), lerp(37.5, 39.0, k), lerp(24, 26, k), -0.92, 960, lerp(520, 690, k) + INTRO(t)); };
  const DROP = t => 500 * ease(ss(tEvery - 0.6, tEnd + 1.8, t)) + INTRO(t); // camera tilts up: landscape slides away
  const hillY = x => 905 + 26 * Math.sin(x / 310 + 0.6) + 14 * Math.sin(x / 113 + 2.0) - 30 * Math.exp(-Math.pow((x - 1460) / 260, 2));
  const ridgeF = x => 834 + 15 * Math.sin(x / 410 + 1.3) + 8 * Math.sin(x / 163 + 0.4) + 5 * Math.sin(x / 71 + 2.1); // distant Jura chains
  const ridgeM = x => 874 + 17 * Math.sin(x / 290 + 2.2) + 9 * Math.sin(x / 117 + 1.1) + 4 * Math.sin(x / 53 + 0.3);
  const ridgePath = (fy, dy) => { let p = `M0,${f2(1080 + dy)}`; for (let x = 0; x <= W; x += 16) p += `L${x},${f2(fy(x) + dy)}`; return p + `L${W},${f2(1080 + dy)}V${f2(1200 + dy)}H0Z`; };
  // village lights in the valleys between the chains [x, depth 0..1, radius, opacity, phase]
  const VL = []; { const r = rng(1204); [[230, 9], [540, 15], [880, 8], [1130, 12], [1690, 7]].forEach(([cx, n]) => { for (let i = 0; i < n; i++) VL.push([cx + (r() - 0.5) * 110, r(), 1.0 + r() * 1.1, 0.5 + 0.45 * r(), r() * 6.283]); }); }
  const TELE = [1488, hillY(1488) + 2];
  shot({ name: 'fin_sky', t0: shotS.t0, t1: shotS.t1, fi: 1.6, fo: 0.9,
    gl(t) { const v = viewN(t); skyBG(v, { k: 1.25 }); SFa.draw(v, { k: 1, mlim: 6.6, twinkle: true, t, size: 1.05 });
      const a31 = photoAffine(solA, v, solA.W / 2, solA.H / 2); const n31 = A.feat.m31.nucleus; if (a31) photo(A.m31, a31, { u_exp: 2.0, u_ellOn: 0.4, u_ell: [n31[0], n31[1], 2300, A.MAJ], u_black: 0.012 });
      const a33 = photoAffine(solT, v, solT.W / 2, solT.H / 2); const n33 = A.feat.m33.nucleus; if (a33) photo(A.m33, a33, { u_exp: 2.4, u_ellOn: 0.62, u_ell: [n33[0], n33[1], 1150, -0.3927], u_black: 0.01 });
      // photons streaming from Andromeda into the telescope
      const p31 = v.p(...OBJ.m31); const dy = DROP(t); const ap = apert(v, dy, t);
      const kp = ss(tAnc - 0.6, tAnc + 0.8, t) * (1 - ss(tLook, tEnd + 1.2, t)); if (kp > 0 && p31 && ap) { LS.reset(); const r = rng(5);
        [[p31, 54, [1.0, 0.86, 0.66]]].forEach(([src, n, col]) => { if (!src) return; for (let i = 0; i < n; i++) { const ph = r(), sp = 0.45 + 0.3 * r(), off = (r() - 0.5) * 16; const u = (ph + t * sp) % 1;
            const dx = ap[0] - src[0], dyy = ap[1] - src[1], l = Math.hypot(dx, dyy), ux = dx / l, uy = dyy / l; const x = src[0] + dx * u - uy * off * 0.6 * (1 - u), y = src[1] + dyy * u + ux * off * 0.6 * (1 - u);
            const b = kp * Math.sin(Math.PI * u) * 0.9; LS.seg(x - ux * 26, y - uy * 26, x, y, 1.4, [col[0], col[1], col[2], 0], [col[0] * 2.4, col[1] * 2.4, col[2] * 2.4, b]); } });
        BL.add(); LS.draw(); }
      // the photograph forms in the camera, photon by photon
      const ki = env(t, tCol - 0.5, tEvery + 0.2, 0.6, 0.8); if (ki > 0) { const E = 0.004 + ss(tCol - 0.2, tEarth + 0.4, t) ** 1.7; BL.over(); quad(A.m31, M4.ortho2d(), [INS[0], INS[1], INS[2], INS[3]], { u_alpha: ki, u_exp: 1.25, u_photon: E, u_uvr: [0.06, 0.06, 0.88, 0.88] }); } },
    sv(t) { const v = viewN(t); const dy = DROP(t); let s = '';
      // horizon glow, the light dome of the lowlands, distant Jura chains with village lights, then the summit itself
      s += `<defs><linearGradient id="hzG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3954" stop-opacity="0"/><stop offset="1" stop-color="#2a3954" stop-opacity=".42"/></linearGradient>`
        + `<radialGradient id="ldG"><stop offset="0" stop-color="#7a664e" stop-opacity=".36"/><stop offset=".55" stop-color="#4f4b52" stop-opacity=".12"/><stop offset="1" stop-color="#2a3954" stop-opacity="0"/></radialGradient></defs>`;
      s += `<rect x="0" y="${f2(640 + dy)}" width="${W}" height="${f2(300)}" fill="url(#hzG)"/>`;
      s += `<ellipse cx="420" cy="${f2(846 + dy)}" rx="640" ry="160" fill="url(#ldG)"/>`;
      s += `<path d="${ridgePath(ridgeF, dy)}" fill="#0d1627" stroke="#2b3a57" stroke-width="1" stroke-opacity=".55"/>`;
      let vl = ''; VL.forEach(([x, u, r, o, ph]) => { const yF = ridgeF(x) + 5, yM = ridgeM(x) - 3; if (yM <= yF + 2) return; vl += CIR(x, lerp(yF, Math.min(yM, yF + 30), u) + dy, r, { fill: '#ffcf91', c: 'none', w: 0, op: o * (0.8 + 0.2 * Math.sin(t * 2.1 + ph)) }); });
      if (vl) s += `<g filter="url(#gl)">${vl}</g>`;
      s += `<path d="${ridgePath(ridgeM, dy)}" fill="#070c17" stroke="#223050" stroke-width="1" stroke-opacity=".5"/>`;
      let hill = `M0,${f2(1080 + dy)}`; for (let x = 0; x <= W; x += 24) hill += `L${x},${f2(hillY(x) + dy)}`; hill += `L${W},${f2(1080 + dy)}V${f2(1200 + dy)}H0Z`;
      let trees = ''; [[96, 200], [150, 150], [205, 232], [262, 168], [318, 120], [1802, 150], [1858, 196]].forEach(([x, h]) => { trees += pine(x, hillY(x) + 6 + dy, h); });
      s += `<path d="${hill}" fill="#020306" stroke="#26324a" stroke-width="1.2" stroke-opacity=".55"/><path d="${trees}" fill="#020306"/>`;
      s += smartScope(v, dy, t);
      s += observer(1352, hillY(1352) + 3 + dy, 1.3);
      // inset: the camera image building up
      const ki = env(t, tCol - 0.5, tEvery + 0.2, 0.6, 0.8); if (ki > 0) { s += G(ki, brackets(INS[0] - 10, INS[1] - 10, INS[2] + 20, INS[3] + 20, { len: 18, c: C.white, op: 0.7 }) + T(INS[0], INS[1] - 26, 'IN THE CAMERA  ·  ANDROMEDA', { sz: 14, f: 'mono', c: C.amber, ls: 0.22 })
          + T(INS[0], INS[1] + INS[3] + 40, 'EACH SPECK IS A PHOTON THAT LEFT ANDROMEDA', { sz: 13, f: 'mono', c: C.grey, ls: 0.16 }) + T(INS[0], INS[1] + INS[3] + 62, '2.5 MILLION YEARS AGO', { sz: 13, f: 'mono', c: C.grey, ls: 0.16 })
); }
      put(s);
      // the observing site and the instrument
      const kOut = 1 - ss(tAnc - 0.6, tAnc + 0.4, t), kH = ss(tJura - 0.4, tJura + 0.6, t) * kOut;
      if (kH > 0) { let c = '';
        c += TR(112, 150, 'OBSERVING SITE', { sz: 14, f: 'mono', c: C.amber, ls: 0.32 }, kH);
        c += TR(106, 224, 'Passwang', { sz: 74, f: 'dp', w: 200, c: C.white, ls: 0.03 }, ss(tPass - 0.3, tPass + 0.8, t) * kOut);
        c += TR(112, 266, 'SUMMIT  ·  1204 m ABOVE SEA LEVEL', { sz: 15, f: 'mono', c: C.grey, ls: 0.2 }, ss(tPass + 0.1, tPass + 1.1, t) * kOut);
        c += TR(112, 302, 'JURA MOUNTAINS  ·  SWITZERLAND', { sz: 15, f: 'mono', c: C.grey, ls: 0.2 }, ss(tSwiss - 0.2, tSwiss + 0.8, t) * kOut);
        c += TR(112, 328, '47°22′ N   ·   7°41′ E', { sz: 15, f: 'mono', c: C.dim, ls: 0.2 }, ss(tSwiss + 0.1, tSwiss + 1.1, t) * kOut);
        c += TR(112, 376, 'NIGHT OF 4 – 5 DECEMBER 2026', { sz: 15, f: 'mono', c: C.cyan, ls: 0.2 }, ss(tSwiss + 0.5, tSwiss + 1.5, t) * kOut);
        put(c); }
      const kLo = 1 - ss(tAnc + 0.2, tAnc + 1.2, t), kL = ss(tScope - 0.3, tScope + 1.0, t) * kLo;
      if (kL > 0) { const [px, py] = pivot(dy); put(label(px, py, px + 100, py - 150, 'Seestar S50 Pro', 'SMART TELESCOPE', { k: kL, c: C.amber, r: 38, sz: 26 }));
        put(TR(px + 100, py - 99, '50 mm  ·  f/5.2  ·  4K', { sz: 14, f: 'mono', c: C.grey, ls: 0.14 }, Math.min(ss(tFive - 0.3, tFive + 0.7, t), ss(0.45, 1, kL)))); }
      const kT = ss(tLook + 0.2, tEnd + 1.6, t); put(TR(W / 2, 330, 'ANCIENT LIGHT', { sz: 120, f: 'dp', w: 200, c: '#fbf6ee', a: 'middle', ls: 0.34, lsAnim: 0.16, rise: 0 }, kT));
      put(TR(W / 2, 400, 'IC 443   ·   M31   ·   M33', { sz: 17, f: 'mono', c: C.grey, a: 'middle', ls: 0.4 }, ss(tEnd + 0.8, tEnd + 2.6, t)));
      const kf = ss(endM[1] - 1.1, endM[1] - 0.1, t); if (kf > 0) put(RECT(0, 0, W, H, { fill: '#000', fo: kf })); }
  });
  // smart telescope: the optical body pivots on top of a single arm; it slews up from its parked position onto Andromeda
  const INS = [110, 150, 560, 315];
  function pivot(dy) { return [TELE[0], TELE[1] + dy - 100]; }
  function aimAng(v, dy, t) { const p = v.p(...OBJ.m31), q = pivot(dy); const aT = p ? Math.atan2(p[1] - q[1], p[0] - q[0]) : Math.atan2(-0.8, -0.6);
    const aP = Math.PI; let da = aT - aP; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    return aP + da * ease(ss(tSmall - 0.4, tWait + 1.0, t)); }
  function apert(v, dy, t) { const a = aimAng(v, dy, t), d = [Math.cos(a), Math.sin(a)], q = pivot(dy); return [q[0] + d[0] * 40, q[1] + d[1] * 40, q[0] - d[0] * 26, q[1] - d[1] * 26]; }
  function smartScope(v, dy, t) { const a = aimAng(v, dy, t); const [px, py] = pivot(dy); const gy = TELE[1] + dy;
    const st = 'fill="#04060a" stroke="#34425c" stroke-width="1.1"'; const ax = px, ay = py + 50; // tripod apex
    let s = `<path d="M${f2(ax)},${f2(ay)}L${f2(ax - 40)},${f2(gy + 4)}M${f2(ax)},${f2(ay)}L${f2(ax + 36)},${f2(gy + 6)}M${f2(ax)},${f2(ay)}L${f2(ax + 5)},${f2(gy + 12)}" stroke="#04060a" stroke-width="4" stroke-linecap="round"/>`;
    s += `<path d="M${f2(ax)},${f2(ay)}L${f2(ax - 40)},${f2(gy + 4)}M${f2(ax)},${f2(ay)}L${f2(ax + 36)},${f2(gy + 6)}" stroke="#34425c" stroke-width="0.9" stroke-opacity=".7"/>`;
    s += `<g transform="translate(${f2(px)} ${f2(py)}) rotate(${f2(a * R2D)})"><rect x="-24" y="-12" width="58" height="24" rx="6" ${st}/><rect x="33" y="-10" width="5" height="20" rx="1.5" ${st}/>`
      + `<path d="M-15,-12V12M23,-12V12" stroke="#34425c" stroke-width=".8" stroke-opacity=".5"/></g>`; // optical body, lens hood, panel seams
    s += `<rect x="${f2(ax - 17)}" y="${f2(ay - 11)}" width="34" height="11" rx="4" ${st}/>`; // azimuth base
    s += `<rect x="${f2(px - 7)}" y="${f2(py - 5)}" width="14" height="${f2(ay - 9 - (py - 5))}" rx="4" ${st}/>`; // arm
    s += `<circle cx="${f2(px)}" cy="${f2(py)}" r="5" ${st}/>`; // altitude axis
    s += CIR(px, py + 18, 1.5, { fill: '#7fe8b5', c: 'none', w: 0, op: 0.55 + 0.25 * Math.sin(t * 1.7), filt: 'gl' }); // status LED
    return s; }
  function observer(x, y, sc = 1) { // standing figure seen from the side, head tilted back, looking up and to the left
    const P = (a, b) => `${f2(x + a * sc)},${f2(y + b * sc)}`; const st = 'fill="#020306" stroke="#2a3650" stroke-width="1" stroke-opacity=".75"';
    const body = `M${P(-12, 0)}L${P(-5, 0)}L${P(-3, -40)}L${P(0, -55)}L${P(3, -40)}L${P(5, 0)}L${P(12, 0)}L${P(9, -32)}L${P(9, -62)}L${P(12, -65)}L${P(14, -70)}L${P(13, -86)}L${P(10, -98)}C${P(7, -103)} ${P(2, -104)} ${P(-1, -104)}L${P(-2, -107)}L${P(-7, -107)}L${P(-8, -104)}C${P(-12, -104)} ${P(-15, -101)} ${P(-16, -96)}L${P(-18, -82)}L${P(-17, -69)}L${P(-14, -65)}L${P(-12, -62)}L${P(-12, -32)}Z`;
    const hx = -5, hy = -116; const head = `M${P(hx + 8, hy + 4)}C${P(hx + 10, hy - 4)} ${P(hx + 4, hy - 11)} ${P(hx - 3, hy - 10)}L${P(hx - 8, hy - 14)}L${P(hx - 7, hy - 8)}C${P(hx - 11, hy - 4)} ${P(hx - 9, hy + 5)} ${P(hx - 3, hy + 8)}C${P(hx + 2, hy + 10)} ${P(hx + 7, hy + 8)} ${P(hx + 8, hy + 4)}Z`;
    return `<path d="${body}" ${st}/><path d="${head}" ${st}/>`; }
});
