'use strict';
// ---------- CHAPTER III : TRIANGULUM ----------
function foot(x, y, s, ang, left, k) { if (k <= 0) return ''; // footprint impression, toes towards local -y
  const tr = `translate(${f2(x)} ${f2(y)}) rotate(${f2(ang * R2D)}) scale(${f2(left ? -s : s)} ${f2(s)})`;
  let g = `<path d="M0,1 C0.36,1 0.44,0.62 0.38,0.24 C0.33,-0.1 0.44,-0.42 0.32,-0.6 C0.2,-0.76 -0.18,-0.8 -0.33,-0.62 C-0.42,-0.5 -0.25,-0.12 -0.2,0.22 C-0.16,0.58 -0.34,1 0,1 Z" fill="url(#footG)"/>`;
  [[-0.25, -0.9, 0.13, 0.16], [-0.02, -0.95, 0.085, 0.1], [0.13, -0.91, 0.075, 0.09], [0.25, -0.83, 0.065, 0.08], [0.34, -0.72, 0.055, 0.07]].forEach(([a, b, rx, ry]) => g += `<ellipse cx="${a}" cy="${b}" rx="${rx}" ry="${ry}" fill="url(#footG)"/>`);
  return `<g transform="${tr}" opacity="${f2(0.85 * eOut(k))}">${g}</g>`; }
const P_HALO = fsProg(`uniform vec2 u_c; uniform float u_R,u_k; uniform float u_tt;
void main(){ vec2 d=(PX()-u_c)/u_R; float r=length(d); float n=fbm(d*2.2+vec2(u_tt*.05,-u_tt*.03))*.6+.4;
 float g=(1./(1.+r*r*6.))*(1.-smoothstep(.75,1.05,r))*(.6+.4*n); vec3 c=mix(vec3(.16,.09,.5),vec3(.32,.22,.85),n)*g*.34; o=vec4(c*u_k,0.); }`, { u_k: 1, u_tt: 0 });

INIT.push(async () => {
  const c3m = mark('ch3'), c1 = seg('c1'), c2 = seg('c2'), c3 = seg('c3'), c4 = seg('c4'), c5 = seg('c5'), c6 = seg('c6'), c7 = seg('c7'), fin = mark('fin');
  const sol = A.sol.m33, FT = A.feat.m33, NUC = FT.nucleus, N604 = FT['NGC 604'];
  const solA = A.sol.m31;
  // ======== chart: from Andromeda to Triangulum, then into the photograph ========
  const SFa = new StarField(A.cat.and); const PC = px2sky(sol, sol.W / 2, sol.H / 2);
  const rotF = Math.PI / 2 - Math.atan2(sol.M[1][1], sol.M[0][1]);
  const V0 = [17.5, 35.6, 46, 0], V1 = [PC[0], PC[1], 230, 0], V2 = [PC[0], PC[1], 0.5 * 3600 / sol.scale, rotF];
  const tTri = word('c1', 'Triangulum'), tLies = word('c1', 'lies');
  const viewT = t => { const k1 = ease(ss(tLies + 0.2, c1.t1 + 1.0, t)), k2 = ease(ss(c1.t1 + 0.6, c2.t0 + 1.4, t)); return k2 > 0 ? viewLerp(V1, V2, k2) : viewLerp(V0, V1, k1); };
  shot({ name: 'tri_chart', t0: c3m[0] - 0.6, t1: c2.t0 + 1.7, fi: 1.2, fo: 0.5,
    gl(t) { const v = viewT(t); const k1 = ss(tLies + 0.2, c1.t1 + 1.0, t), k2 = ss(c1.t1 + 0.6, c2.t0 + 1.4, t);
      skyBG(v, { k: 0.8 * (1 - ss(0, 0.6, k1)) }); SFa.draw(v, { k: 1 - ss(0.6, 0.97, k2), size: 1 + 0.3 * k1 });
      const afA = photoAffine(solA, v, solA.W / 2, solA.H / 2); const nA = A.feat.m31.nucleus; if (afA) photo(A.m31, afA, { u_alpha: 1 - k1, u_exp: 1.5, u_ellOn: 0.42, u_ell: [nA[0], nA[1], 2300, A.MAJ], u_black: 0.012 });
      const af = photoAffine(sol, v, sol.W / 2, sol.H / 2); if (af) photo(A.m33, af, { u_exp: 1.4 - 0.35 * k2, u_ellOn: lerp(0.62, 1, ss(0, 0.6, k2)), u_ell: [NUC[0], NUC[1], 1150 + 7000 * ss(0.05, 0.8, k2), -0.3927], u_black: 0.01 * (1 - k2), u_edge: 0.1 * (1 - ss(0.7, 1, k2)) }); },
    sv(t) { const v = viewT(t); const k1 = ss(tLies + 0.2, c1.t1 + 1.0, t); const kc = 1 - ss(0.1, 0.6, k1);
      put(chapterCard('CHAPTER  III', 'TRIANGULUM', 'M33  ·  THE QUIET NEIGHBOUR', env(t, c3m[0] + 0.4, c3m[1] + 0.2, 1.0, 1.0)));
      const kl = ss(c1.t0 - 0.6, c1.t0 + 1.4, t); put(G(kc, skyGrid(v, { op: 0.08 }) + conLines(v, 'and', { k: kl, op: 0.45 }) + conLines(v, 'tri', { k: ss(tTri - 0.4, tTri + 0.8, t), op: 0.8, c: C.amber, w: 1.8 })));
      put(G(kc * kl, starLabel(v, 'and', 'Mirach', 'Mirach', { sz: 16 }) + starLabel(v, 'and', 'Almach', 'Almach', { sz: 16 })));
      const pt = v.p(30, 32.5); if (pt) put(G(kc, TR(pt[0], pt[1] + 70, 'TRIANGULUM', { sz: 26, f: 'dp', w: 200, c: C.amber, a: 'middle', ls: 0.4 }, ss(tTri - 0.2, tTri + 0.9, t))));
      const pa = v.p(...OBJ.m31); if (pa) put(G(kc, label(pa[0], pa[1], pa[0] + 90, pa[1] - 90, 'Andromeda', 'M31', { k: ss(word('c1', 'Andromeda') - 0.3, word('c1', 'Andromeda') + 0.9, t), c: C.amber, r: 30, sz: 22 })));
      const pm = v.p(...OBJ.m33); if (pm) { put(G(kc, target(pm[0], pm[1], 34, { k: ss(tLies - 0.3, tLies + 0.5, t), c: C.amber }) + TR(pm[0] + 56, pm[1] + 8, 'M33', { sz: 24, f: 'mono', c: C.amber, ls: 0.2 }, ss(tLies, tLies + 0.7, t))));
        if (pa) { const dx = pa[0] - pm[0], dy = pa[1] - pm[1], dl = Math.hypot(dx, dy), ux = dx / dl, uy = dy / dl; const lx = pm[0] + dx * 0.26 + uy * -20, ly = pm[1] + dy * 0.26 + ux * 20; const an = Math.atan2(dy, dx) * R2D;
          put(G(kc * ss(tLies + 0.3, tLies + 1.2, t), L(pa[0], pa[1], pm[0], pm[1], { c: C.grey, w: 1, dash: '3 6', op: 0.6 }) + T(lx, ly, '≈ 15° APART IN THE SKY', { sz: 14, f: 'mono', c: C.grey, ls: 0.16, a: 'middle', extra: ` transform="rotate(${f2(an)} ${f2(lx)} ${f2(ly)})"` }))); } } }
  });
  // ======== title ========
  shot({ name: 'm33_photo', t0: c2.t0 + 1.0, t1: c3.t0 + 0.6, fi: 0.5, fo: 0.8,
    gl(t) { photo(A.m33, zoomCam(1894, 1065, 0.5, NUC[0], NUC[1], 0.56, ease(ss(c2.t0 + 1.0, c3.t0 + 0.6, t))), { u_exp: 1.08 }); },
    sv(t) { const k = env(t, c2.t0 + 0.8, c3.t0 + 0.4, 0.6, 0.7);
      put(TR(110, 900, 'THE TRIANGULUM GALAXY', { sz: 64, f: 'dp', w: 200, c: C.white, ls: 0.12, lsAnim: 0.08 }, k));
      put(TR(114, 948, 'MESSIER 33', { sz: 22, f: 'mono', c: C.amber, ls: 0.3 }, ss(word('c2', 'Messier') - 0.3, word('c2', 'Messier') + 0.5, t) * k));
      put(TR(114, 990, '≈ 2.7 MILLION LIGHT-YEARS  ·  SPIRAL GALAXY  ·  CONSTELLATION TRIANGULUM', { sz: 16, f: 'mono', c: C.grey, ls: 0.16 }, ss(word('c2', 'Nearly') - 0.3, word('c2', 'away'), t) * k)); }
  });
  // ======== light departure: australopithecines ========
  shot({ name: 'm33_time', t0: c3.t0 - 0.4, t1: c4.t0 + 0.4, fi: 0.6, fo: 0.8,
    gl(t) { photo(A.m33, cam2d(NUC[0], NUC[1], 0.56), { u_exp: 0.32, u_sat: 0.6 }); },
    sv(t) { const k = ss(c3.t0 - 0.2, c3.t0 + 0.8, t); put(RECT(0, 0, W, H, { fill: '#000', fo: 0.4 }));
      put(TR(220, 190, 'WHEN THIS LIGHT LEFT TRIANGULUM', { sz: 20, f: 'mono', c: C.grey, ls: 0.3 }, k));
      const yrs = Math.round(lerp(0, 2700000, ease(ss(c3.t0, word('c3', 'australopithecines'), t))) / 1000) * 1000; put(TR(220, 300, `${fmtN(yrs)} years ago`, { sz: 72, f: 'dp', w: 200, c: C.amber }, k));
      put(TR(220, 560, 'Australopithecines', { sz: 46, f: 'dp', w: 250, c: C.white }, ss(word('c3', 'australopithecines') - 0.4, word('c3', 'australopithecines') + 0.6, t)));
      put(TR(222, 606, 'OUR DISTANT ANCESTORS  ·  AFRICA  ·  ≈ 4 TO 2 MILLION YEARS AGO', { sz: 16, f: 'mono', c: C.amber, ls: 0.2 }, ss(word('c3', 'still') - 0.3, word('c3', 'walked') + 0.5, t)));
      const tw = word('c3', 'walked') - 0.8; for (let i = 0; i < 12; i++) { const u = i / 11; const x = 260 + u * 1460, y = 880 - 70 * Math.sin(u * 2.2) + (i % 2 ? 26 : -26); put(foot(x, y, 23, Math.PI / 2 + 0.25 * Math.cos(u * 2.2), i % 2 === 1, ss(tw + i * 0.17, tw + i * 0.17 + 0.4, t))); } }
  });
  // ======== size, stars, pink nebulae ========
  const tPink = word('c4', 'pink'), tHyd = word('c4', 'hydrogen'), tNur = word('c4', 'nurseries');
  const N595 = [2008, 1217];
  const camI = t => zoomCam(NUC[0] - 130, NUC[1], 0.6, NUC[0] - 60, NUC[1] - 40, 0.7, ease(ss(c4.t0, c5.t0, t)));
  const SPEC = '<defs><linearGradient id="specG" x1="0" x2="1"><stop offset="0" stop-color="#6a00a8"/><stop offset=".19" stop-color="#3b3bff"/><stop offset=".34" stop-color="#00c8ff"/><stop offset=".41" stop-color="#00ff6a"/><stop offset=".62" stop-color="#ffff00"/><stop offset=".83" stop-color="#ff2000"/><stop offset="1" stop-color="#800000"/></linearGradient></defs>';
  shot({ name: 'm33_info', t0: c4.t0 - 0.4, t1: c5.t0 + 0.5, fi: 0.7, fo: 0.8,
    gl(t) { const kh = ss(tPink - 0.5, tPink + 0.6, t); photo(A.m33, camI(t), { u_exp: 1.12, u_hii: kh * 1.5, u_t: t, u_mask: A.m33hii }); },
    sv(t) { const kI = env(t, c4.t0 - 0.2, word('c4', 'Its') + 0.2, 0.7, 0.6);
      put(`<rect x="0" y="0" width="900" height="1080" fill="url(#fadeL)" opacity="${f2(kI)}"/>`);
      put(infoPanel(110, 330, [['IN THE LOCAL GROUP', 'third-largest galaxy'], ['DIAMETER', '≈ 60,000 light-years'], ['STARS', '≈ 40 billion']], { k: kI * ss(c4.t0 - 0.2, word('c4', 'stars') + 0.4, t), title: 'THE TRIANGULUM GALAXY', width: 440 }));
      // the two pink clouds that are clearly visible in this photograph
      const cam = camI(t), kM = env(t, tPink - 0.3, c5.t0 + 0.4, 0.8, 0.5);
      if (kM > 0) { const a = cam.f(N604[0], N604[1]), b = cam.f(N595[0], N595[1]);
        put(G(kM, label(a[0], a[1], a[0] - 130, a[1] - 74, 'NGC 604', null, { k: ss(tPink - 0.3, tPink + 0.9, t), c: C.pink, r: 30, sz: 22 }) + label(b[0], b[1], b[0] - 150, b[1] + 96, 'NGC 595', null, { k: ss(tPink + 0.2, tPink + 1.4, t), c: C.pink, r: 20, sz: 22 }))); }
      const kA = env(t, tHyd - 0.6, c5.t0 + 0.4, 0.7, 0.6); if (kA > 0) { const ax = 1520, ay = 330; let s = SPEC + `<rect x="${ax - 250}" y="${ay - 200}" width="500" height="430" rx="6" fill="url(#panel)" opacity=".92"/>`;
        s += T(ax - 220, ay - 160, 'WHY THE CLOUDS GLOW PINK', { sz: 14, f: 'mono', c: C.pink, ls: 0.22 });
        const cx = ax - 60, cy = ay + 6; [[1, 14], [2, 50], [3, 104]].forEach(([n, r]) => s += CIR(cx, cy, r, { c: C.grey, w: 1, op: 0.5, dash: n === 3 ? '3 4' : '' }) + T(cx + r * 0.71 + 6, cy - r * 0.71 - 4, 'n=' + n, { sz: 12, f: 'mono', c: C.grey }));
        s += CIR(cx, cy, 6, { fill: C.red, c: C.red }) + T(ax - 220, ay - 132, 'ELECTRON DROPS FROM LEVEL 3 TO LEVEL 2', { sz: 11, f: 'mono', c: C.grey, ls: 0.16, op: 0.8 });
        const ke = ss(tHyd - 0.2, tHyd + 0.6, t); const ang = -2.2 + t * 1.3; const rr = lerp(104, 50, eOut(ke));
        s += CIR(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 6, { fill: C.cyan, c: C.cyan, filt: 'gl' });
        if (ke > 0.6) { const kp = ss(0.6, 1, ke); const x0 = cx + 60, len = 200 * kp; let d = `M${x0},${cy}`; for (let i = 1; i <= 40; i++) { const x = x0 + len * i / 40; d += `L${f2(x)},${f2(cy + 9 * Math.sin((x - x0) / 9 - t * 12))}`; } s += P(d, { c: '#ff6a7a', w: 2.4, filt: 'gl' }); }
        // hydrogen emission spectrum: Balmer lines on a dark band
        const ks = ss(tHyd + 0.2, tHyd + 1.0, t), sx0 = ax - 220, sx1 = ax + 220, sy = ay + 140, lx = l => lerp(sx0, sx1, (l - 380) / 320);
        s += RECT(sx0, sy, sx1 - sx0, 26, { fill: 'url(#specG)', fo: 0.13, op: ks }) + RECT(sx0, sy, sx1 - sx0, 26, { c: C.grey, w: 0.8, op: 0.3 * ks });
        [[410.2, '#8a2bff', 0.35], [434.0, '#4f5bff', 0.45], [486.1, '#29d4ff', 0.7], [656.3, '#ff3a3a', 1]].forEach(([l, col, br]) => s += RECT(lx(l) - 2, sy, 4, 26, { fill: col, op: ks * br }) + RECT(lx(l) - 5, sy - 3, 10, 32, { fill: col, op: ks * br * 0.25 }));
        s += T(lx(656.3), sy - 10, 'Hα', { sz: 13, f: 'mono', c: '#ff8c96', a: 'middle', op: ks }) + T(lx(486.1), sy - 10, 'Hβ', { sz: 13, f: 'mono', c: '#8fe3ff', a: 'middle', op: ks });
        s += T(sx0, sy + 44, '400 nm', { sz: 11, f: 'mono', c: C.grey, op: 0.7 * ks }) + T(sx1, sy + 44, '700 nm', { sz: 11, f: 'mono', c: C.grey, a: 'end', op: 0.7 * ks });
        s += T(ax - 220, ay + 212, 'Hα  ·  656.3 nm  ·  RED   +   Hβ  ·  BLUE-GREEN   =   PINK', { sz: 12.5, f: 'mono', c: '#ff9fb0', ls: 0.1, op: ss(tHyd + 0.6, tHyd + 1.4, t) });
        put(G(kA, s)); }
      put(caption('Stellar nurseries', 'GLOWING HYDROGEN AROUND NEWBORN STARS', env(t, tNur - 0.3, c5.t0 + 0.3, 0.7, 0.6), { y: 980, c: C.pink })); }
  });
  // ======== NGC 604 ========
  const t604 = word('c5', 'N'), tAcr = word('c5', 'across'), tLit = word('c5', 'lit'), tSix = word('c5', 'sixty'), tOri = word('c5', 'Orion'), tWid = word('c5', 'wider');
  const D604 = 1500 / 2.73e6 * 206265 / 2.2448; // 1,500 ly in photo pixels (~50.5)
  const camN = t => { const k1 = ease(ss(c5.t0 - 0.2, t604 + 1.2, t)), k2 = ease(ss(tSix - 0.7, tSix + 0.8, t));
    if (k2 <= 0) return zoomCam(NUC[0] - 60, NUC[1] - 40, 0.7, N604[0], N604[1], 2.4, k1);
    return cam2d(N604[0], N604[1], Math.exp(lerp(Math.log(2.4), Math.log(9.6), k2)), 0, lerp(960, 690, k2), 540); };
  shot({ name: 'ngc604', t0: c5.t0 - 0.3, t1: c6.t0 + 0.4, fi: 0.6, fo: 0.8,
    gl(t) { const kc = ss(tSix - 0.7, tSix + 0.6, t); photo(A.m33, camN(t), { u_exp: 1.15 * (1 - 0.15 * kc), u_sat: 1.3 + 0.3 * kc, u_ringOn: 0.88 * kc, u_ring: [N604[0], N604[1], D604 / 2, 2.5] }); },
    sv(t) { const cam = camN(t); const p = cam.f(N604[0], N604[1]); const kc = ss(tSix - 0.7, tSix + 0.2, t); const kk = ss(t604 - 0.2, t604 + 0.8, t) * (1 - kc);
      const r = D604 / 2 * cam.z; put(G(kk, CIR(p[0], p[1], r, { c: C.pink, w: 1.6, k: kk }) + T(p[0] + r + 24, p[1] - 30, 'NGC 604', { sz: 44, f: 'dp', w: 250, c: C.white }) + T(p[0] + r + 26, p[1] + 2, 'ONE OF THE LARGEST STAR-FORMING REGIONS NEAR US', { sz: 14, f: 'mono', c: C.pink, ls: 0.14 })));
      const ka = ss(tAcr - 1.6, tAcr + 0.2, t) * (1 - kc); if (ka > 0) put(G(ka, L(p[0] - r, p[1] + r + 26, p[0] + r, p[1] + r + 26, { c: C.white, w: 1.4 }) + L(p[0] - r, p[1] + r + 18, p[0] - r, p[1] + r + 34, { c: C.white, w: 1.4 }) + L(p[0] + r, p[1] + r + 18, p[0] + r, p[1] + r + 34, { c: C.white, w: 1.4 }) + T(p[0], p[1] + r + 58, '≈ 1,500 LIGHT-YEARS', { sz: 15, f: 'mono', c: C.white, a: 'middle', ls: 0.16 })));
      put(TR(p[0] + r + 26, p[1] + 34, 'LIT BY MORE THAN 200 HOT, MASSIVE STARS', { sz: 14, f: 'mono', c: C.amber, ls: 0.14 }, ss(tLit - 0.2, word('c5', 'stars') + 0.4, t) * (1 - kc)));
      const k2 = ss(tSix - 0.2, tSix + 0.5, t); if (k2 > 0) { let s = '';
        s += CIR(p[0], p[1], r, { c: C.pink, w: 2, k: k2 }) + T(p[0], p[1] - r - 26, 'NGC 604  ·  ≈ 1,500 LIGHT-YEARS', { sz: 17, f: 'mono', c: C.pink, a: 'middle', ls: 0.16, op: k2 });
        // 60 Orion Nebulae, to scale, side by side across the diameter
        const ro = r / 60, kp = ss(tWid - 0.4, tOri + 0.3, t); const nP = Math.floor(60 * kp + 1e-6);
        for (let i = 0; i < nP; i++) s += CIR(p[0] - r + ro * (2 * i + 1), p[1], ro * 0.92, { fill: C.cyan, fo: 0.5, c: C.cyan, w: 0.8 });
        if (nP > 0 && nP < 60) s += CIR(p[0] - r + ro * (2 * nP - 1), p[1], ro * 1.8, { fill: C.cyan, fo: 0.4, c: C.cyan, w: 0, filt: 'gl' });
        const kn = ss(tWid - 0.4, tWid + 0.4, t); s += TR(p[0] + r + 22, p[1] - r * 0.05 + 8, String(Math.max(1, nP)), { sz: 30, f: 'mono', c: C.cyan, ls: 0.05 }, kn * (1 - ss(tOri + 0.4, tOri + 1.0, t)));
        const ko = ss(tOri - 0.4, tOri + 0.5, t); if (ko > 0) { const x0 = p[0] - r + ro; s += L(x0, p[1] + ro + 4, x0 - 60, p[1] + 110, { c: C.cyan, w: 1.1, op: ko, k: ko }) + TR(x0 - 66, p[1] + 136, 'ORION NEBULA', { sz: 16, f: 'mono', c: C.cyan, a: 'middle', ls: 0.2 }, ko) + TR(x0 - 66, p[1] + 160, '≈ 24 LIGHT-YEARS', { sz: 14, f: 'mono', c: C.cyan, a: 'middle', ls: 0.16, op: 0.85 }, ko); }
        s += TR(1240, 470, '60 × wider', { sz: 72, f: 'dp', w: 200, c: C.white }, ss(tSix - 0.1, tWid + 0.3, t));
        s += TR(1244, 522, 'SIXTY ORION NEBULAE FIT ACROSS IT', { sz: 15, f: 'mono', c: C.cyan, ls: 0.18 }, ss(tWid, tOri + 0.3, t));
        s += TR(1244, 556, 'DRAWN TO THE SAME SCALE', { sz: 13, f: 'mono', c: C.grey, ls: 0.22 }, ss(tOri, tOri + 0.8, t));
        put(s); } }
  });
  // ======== black holes ========
  const tSearch = word('c6', 'searched'), tNone = word('c6', 'none'), tFew = word('c6', 'few');
  const BX0 = 520, BX1 = 1760; const bx = m => lerp(BX0, BX1, (Math.log10(m) - 2) / 7);
  shot({ name: 'm33_bh', t0: c6.t0 - 0.4, t1: c7.t0 + 0.4, fi: 0.7, fo: 0.8,
    gl(t) { photo(A.m33, zoomCam(NUC[0], NUC[1], 1.4, NUC[0], NUC[1], 2.6, ease(ss(c6.t0 - 0.4, c7.t0, t))), { u_exp: lerp(1.1, 0.25, ss(tSearch, tSearch + 1.2, t)) }); },
    sv(t) { const k0 = ss(c6.t0 - 0.2, c6.t0 + 0.8, t); put(TR(110, 150, 'The heart of Triangulum', { sz: 50, f: 'dp', w: 200, c: C.white }, k0 * (1 - ss(tSearch, tSearch + 0.6, t)))); put(G(k0 * (1 - ss(tSearch, tSearch + 0.6, t)), target(960, 540, 60, { k: k0, c: C.amber })));
      const kc = ss(tSearch - 0.2, tSearch + 0.8, t); if (kc <= 0) return; let s = '';
      s += TR(110, 190, 'CENTRAL BLACK HOLES  ·  MASS IN SUNS (LOG SCALE)', { sz: 16, f: 'mono', c: C.grey, ls: 0.22 }, kc);
      for (let e = 2; e <= 9; e++) { const x = bx(Math.pow(10, e)); s += L(x, 300, x, 840, { c: C.grey, w: 1, op: 0.18 * kc }) + T(x, 880, ['100', '1,000', '10,000', '100,000', '1 million', '10 million', '100 million', '1 billion'][e - 2], { sz: 13, f: 'mono', c: C.grey, a: 'middle', op: kc }); }
      const bars = [['ANDROMEDA  ·  M31*', 1.4e8, C.amber, '≈ 140 MILLION', word('c6', 'searched')], ['MILKY WAY  ·  SGR A*', 4.3e6, C.cyan, '≈ 4.3 MILLION', word('c6', 'supermassive')], ['TRIANGULUM  ·  M33', 3000, C.pink, '?', tNone - 0.4]];
      bars.forEach(([nm, m, col, txt, tb], i) => { const y = 400 + i * 160, kb = ss(tb, tb + 1.0, t); if (kb <= 0) return;
        s += T(BX0 - 24, y + 8, nm, { sz: 15, f: 'mono', c: col, a: 'end', ls: 0.14, op: kb });
        if (i < 2) { const x = lerp(BX0, bx(m), eOut(kb)); s += RECT(BX0, y - 22, x - BX0, 44, { fill: col, fo: 0.35, c: col, w: 1.2, op: 1 }) + T(x + 16, y + 8, txt, { sz: 18, f: 'mono', c: C.white, ls: 0.1, op: ss(0.6, 1, kb) }); }
        else { const kn = ss(tNone - 0.2, tNone + 0.5, t), kf = ss(word('c6', 'If') - 0.2, tFew + 0.6, t); s += T(BX0 + 24, y + 10, 'NONE FOUND', { sz: 28, f: 'dp', w: 250, c: C.white, op: kn * (1 - ss(0, 0.3, kf)) });
          if (kf > 0) { const x = bx(3000), xa = lerp(BX0, x, eOut(kf)); s += RECT(BX0, y - 22, xa - BX0, 44, { fill: col, fo: 0.08, c: col, w: 1.4, dash: '6 5' }) + L(x, y - 34, x, y + 34, { c: col, w: 2.2, op: ss(0.5, 1, kf) }) + P(`M${f2(x)},${y}L${f2(x - 70)},${y}M${f2(x - 58)},${y - 10}L${f2(x - 70)},${y}L${f2(x - 58)},${y + 10}`, { c: col, w: 2, op: ss(0.6, 1, kf) }) + T(x + 20, y + 8, 'IF IT EXISTS: AT MOST ≈ 3,000', { sz: 18, f: 'mono', c: C.white, ls: 0.1, op: ss(0.5, 1, kf) }); } } });
      put(s); }
  });
  // ======== rotation curve & dark matter ========
  const tMeas = word('c7', 'Measure'), tWrong = word('c7', 'wrong'), tFarA = word('c7', 'Far'), tFarB = word('c7', 'Far', 1), tHalo = word('c7', 'invisible'), tDark = word('c7', 'dark');
  const GX = 560, GY = 560, GR = 360; const MAJ33 = -0.3927, INC = 54 * D2R;
  const vObs = r => 118 * (1 - Math.exp(-r / 2.6)) * (1 + 0.004 * r); // km/s, r in kpc (observed, schematic of Corbelli 2014)
  const vVis = r => 60 * Math.sqrt(2 * (r / 5) / (1 + (r / 5) * (r / 5))); // visible matter only (schematic: peaks near 5 kpc, then Keplerian decline)
  const PX0 = 1060, PX1 = 1800, PY0 = 300, PY1 = 820; const rx = r => lerp(PX0, PX1, r / 16), vy = v => lerp(PY1, PY0, v / 140);
  const diskM = t => { const rot = (t - c7.t0) * 0.02; const sc = GR / 1050; const n = NUC; return M4.mul(M4.ortho2d(), M4.chain(M4.tr(GX, GY, 0), M4.rz(rot - 0.5), M4.sc(sc, sc / Math.cos(INC), 1), M4.rz(-MAJ33), M4.tr(-n[0], -n[1], 0))); };
  const tracers = [0.22, 0.42, 0.62, 0.82, 1.0];
  // dark-matter halo particles: isothermal sphere (rho ~ 1/r^2  ->  r uniform), seen from outside
  const HALO = new PointSet(2600); HALO.p0 = new Float32Array(2600 * 3); { const r = rng(91); for (let i = 0; i < HALO.n; i++) { const rr = GR * 1.32 * Math.pow(r(), 0.85), u = 2 * r() - 1, ph = r() * 2 * Math.PI, sq = Math.sqrt(1 - u * u);
      HALO.p0[i * 3] = rr * sq * Math.cos(ph); HALO.p0[i * 3 + 1] = rr * u; HALO.p0[i * 3 + 2] = rr * sq * Math.sin(ph); const b = 0.05 + 0.1 * r(); HALO.col.set([0.55 * b, 0.42 * b, 1.0 * b, 1], i * 4); HALO.size[i] = 1.6 + 1.6 * r(); } HALO.upload('cs'); }
  shot({ name: 'm33_rot', t0: c7.t0 - 0.4, t1: fin[0] + 0.6, fi: 0.8, fo: 1.0,
    gl(t) { const kh = ss(tHalo - 0.6, tDark + 0.8, t); if (kh > 0) { BL.add(); use(P_HALO, { u_c: [GX, GY], u_R: GR * 1.36, u_k: kh, u_tt: t });drawFS();
        const th = (t - tHalo) * 0.12; const ct = Math.cos(th), st = Math.sin(th); for (let i = 0; i < HALO.n; i++) { const x = HALO.p0[i * 3], y = HALO.p0[i * 3 + 1], z = HALO.p0[i * 3 + 2]; HALO.pos[i * 3] = GX + x * ct + z * st; HALO.pos[i * 3 + 1] = GY + y; HALO.pos[i * 3 + 2] = 0; }
        HALO.upload('p'); BL.add(); HALO.draw(M4.ortho2d(), { u_exp: kh * 0.9, u_minpx: 2.2, u_soft: 3 }); }
      BL.add(); quad(A.m33, diskM(t), [0, 0, sol.W, sol.H], { u_exp: 1.25, u_black: 0.01, u_ellOn: Math.cos(INC), u_ell: [NUC[0], NUC[1], 1150, MAJ33] }); },
    sv(t) { const k0 = ss(c7.t0 - 0.2, c7.t0 + 1.0, t); put(TR(110, 120, 'A deeper secret', { sz: 46, f: 'dp', w: 200, c: C.white }, k0 * (1 - ss(tMeas + 1.5, tMeas + 2.2, t))));
      // tracer stars: expected (visible matter) vs observed motion
      const mode = ss(tFarA - 0.3, tFarA + 0.5, t); const kt = ss(tMeas - 0.2, tMeas + 0.8, t); let s = '';
      if (kt > 0) { tracers.forEach((f, i) => { const rk = f * 10, rp = f * GR; const v = lerp(vVis(rk), vObs(rk), mode); const om = u => u / 100 * 0.3 / f; const ts = tFarA; const ph = i * 1.3 + om(vVis(rk)) * (Math.min(t, ts) - tMeas) + om(vObs(rk)) * Math.max(0, t - ts);
          const x = GX + Math.cos(ph) * rp, y = GY + Math.sin(ph) * rp; const al = v * 1.0; const tx = -Math.sin(ph), ty = Math.cos(ph);
          s += CIR(GX, GY, rp, { c: C.white, w: 0.8, op: 0.12 }) + CIR(x, y, 6, { fill: C.gold, c: C.gold, filt: 'gl' }) + P(`M${f2(x)},${f2(y)}L${f2(x + tx * al)},${f2(y + ty * al)}`, { c: C.gold, w: 2 }) + P(`M${f2(x + tx * al - tx * 10 - ty * 6)},${f2(y + ty * al - ty * 10 + tx * 6)}L${f2(x + tx * al)},${f2(y + ty * al)}L${f2(x + tx * al - tx * 10 + ty * 6)},${f2(y + ty * al - ty * 10 - tx * 6)}`, { c: C.gold, w: 2 }); });
        put(G(kt, s)); }
      put(TR(110, 1000, mode < 0.5 ? 'IF ONLY THE VISIBLE MATTER WERE THERE…' : 'WHAT WE ACTUALLY MEASURE', { sz: 15, f: 'mono', c: C.gold, ls: 0.2 }, kt * (1 - ss(tHalo - 0.4, tHalo, t))));
      // plot
      const kp = ss(tWrong - 1.6, tWrong - 0.4, t); if (kp > 0) { let p = ''; const khp = ss(tHalo - 0.6, tDark + 0.8, t); if (khp > 0) p += `<defs><linearGradient id="plotBk" x1="0" x2="1"><stop offset="0" stop-color="#04030a" stop-opacity="0"/><stop offset=".25" stop-color="#04030a" stop-opacity=".72"/><stop offset="1" stop-color="#04030a" stop-opacity=".72"/></linearGradient></defs>` + RECT(PX0 - 260, PY0 - 90, PX1 - PX0 + 340, PY1 - PY0 + 190, { fill: 'url(#plotBk)', op: khp });
        p += L(PX0, PY1, PX1, PY1, { c: C.grey, w: 1.2, op: 0.7 }) + L(PX0, PY1, PX0, PY0, { c: C.grey, w: 1.2, op: 0.7 });
        for (const ly of [0, 10000, 20000, 30000, 40000, 50000]) p += T(rx(ly / 3261.6), PY1 + 28, ly ? fmtN(ly) : '0', { sz: 13, f: 'mono', c: C.grey, a: 'middle' });
        for (const v of [0, 40, 80, 120]) p += T(PX0 - 12, vy(v) + 5, String(v), { sz: 13, f: 'mono', c: C.grey, a: 'end' }) + L(PX0, vy(v), PX1, vy(v), { c: C.grey, w: 0.6, op: 0.15 });
        p += T((PX0 + PX1) / 2, PY1 + 62, 'DISTANCE FROM THE CENTRE (LIGHT-YEARS)', { sz: 13, f: 'mono', c: C.grey, a: 'middle', ls: 0.2 }) + T(PX0 - 70, (PY0 + PY1) / 2, 'ORBITAL SPEED (km/s)', { sz: 13, f: 'mono', c: C.grey, a: 'middle', ls: 0.2, extra: ` transform="rotate(-90 ${PX0 - 70} ${(PY0 + PY1) / 2})"` });
        const pv = []; for (let i = 0; i <= 80; i++) { const r = i / 80 * 16; pv.push([rx(r), vy(vVis(r))]); } p += PL(pv, { c: C.cyan, w: 2.4, k: ss(tWrong - 1.0, tWrong + 0.4, t), dash: '' }) + TR(rx(5.2), vy(60) + 86, 'EXPECTED FROM VISIBLE MATTER ALONE', { sz: 13, f: 'mono', c: C.cyan, ls: 0.14 }, ss(tWrong - 0.4, tWrong + 0.4, t));
        const ko = ss(tFarA - 0.2, word('c7', 'it', 1) + 0.6, t); for (let i = 0; i < 26; i++) { const r = 0.4 + i * 0.6; const kk = ss(i / 30, i / 30 + 0.15, ko); if (kk > 0) p += CIR(rx(r), vy(vObs(r) + Math.sin(i * 2.7) * 3), 4.5 * eOut(kk), { fill: C.gold, c: C.gold, op: kk }); }
        p += TR(rx(7.6), vy(vObs(7.6)) + 46, 'MEASURED', { sz: 13, f: 'mono', c: C.gold, ls: 0.2 }, ss(0.5, 1, ko));
        const kg = ss(tFarB - 0.2, word('c7', 'them') + 0.3, t); if (kg > 0) { const x = rx(13); p += P(`M${f2(x)},${f2(vy(vObs(13)) + 8)}L${f2(x)},${f2(vy(vVis(13)) - 8)}`, { c: C.red, w: 2, k: kg }) + TR(x + 14, (vy(vObs(13)) + vy(vVis(13))) / 2 + 5, 'MISSING MASS', { sz: 14, f: 'mono', c: C.red, ls: 0.2 }, kg); }
        const kd = ss(tDark - 0.4, tDark + 0.8, t); if (kd > 0) { const pd = []; for (let i = 0; i <= 80; i++) { const r = i / 80 * 16; pd.push([rx(r), vy(vObs(r))]); } p += PL(pd, { c: C.violet, w: 2.6, k: kd }) + TR(rx(16), vy(140) + 2, 'VISIBLE MATTER + DARK MATTER HALO', { sz: 13, f: 'mono', c: C.violet, ls: 0.14, a: 'end' }, kd); }
        put(G(kp, p)); }
      const kh = ss(tHalo - 0.3, tDark + 0.6, t); put(G(kh, T(GX, GY - GR * 1.32 - 22, 'DARK MATTER HALO', { sz: 18, f: 'mono', c: C.violet, a: 'middle', ls: 0.3 }) + CIR(GX, GY, GR * 1.32, { c: C.violet, w: 1.2, dash: '4 8', op: 0.45 })));
      put(TR(110, 1000, 'INVISIBLE  ·  DETECTED ONLY THROUGH ITS GRAVITY', { sz: 15, f: 'mono', c: C.violet, ls: 0.2 }, ss(tDark, tDark + 1.0, t))); }
  });
});
