'use strict';
// ---------- sky charts: gnomonic projection, star field, Milky Way glow, constellations, WCS photo placement ----------
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const hms = (h, m) => (h + m / 60) * 15; const dms = (d, m) => (d < 0 || Object.is(d, -0) ? -1 : 1) * (Math.abs(d) + m / 60);
const CON = {
  gem: { stars: { Castor: [hms(7, 34.6), dms(31, 53), 1.58], Pollux: [hms(7, 45.3), dms(28, 1), 1.14], Alhena: [hms(6, 37.7), dms(16, 24), 1.93], Wasat: [hms(7, 20.1), dms(21, 59), 3.53],
      Mebsuta: [hms(6, 43.9), dms(25, 8), 2.98], Mekbuda: [hms(7, 4.1), dms(20, 34), 3.9], Propus: [hms(6, 14.9), dms(22, 30), 3.3], Tejat: [hms(6, 22.96), dms(22, 31), 2.87], Alzirr: [hms(6, 45.3), dms(12, 54), 3.35],
      nu: [hms(6, 29.0), dms(20, 13), 4.15], iota: [hms(7, 25.7), dms(27, 48), 3.79], kappa: [hms(7, 44.4), dms(24, 24), 3.57], lambda: [hms(7, 18.1), dms(16, 32), 3.58], tau: [hms(7, 11.1), dms(30, 15), 4.41],
      theta: [hms(6, 52.8), dms(33, 58), 3.6], upsilon: [hms(7, 35.9), dms(26, 54), 4.06] },
    lines: [['Castor', 'tau', 'Mebsuta', 'Tejat', 'Propus'], ['Mebsuta', 'nu'], ['tau', 'theta'], ['tau', 'iota', 'upsilon'], ['Pollux', 'upsilon', 'Wasat', 'Mekbuda', 'Alhena'], ['Wasat', 'lambda', 'Alzirr'], ['upsilon', 'kappa']] },
  and: { stars: { Alpheratz: [hms(0, 8.4), dms(29, 5), 2.06], delta: [hms(0, 39.3), dms(30, 52), 3.27], Mirach: [hms(1, 9.7), dms(35, 37), 2.05], Almach: [hms(2, 3.9), dms(42, 20), 2.1],
      mu: [hms(0, 56.8), dms(38, 30), 3.87], nu: [hms(0, 49.8), dms(41, 5), 4.53], pi: [hms(0, 36.9), dms(33, 43), 4.36], eps: [hms(0, 38.6), dms(29, 19), 4.37] },
    lines: [['Alpheratz', 'delta', 'Mirach', 'Almach'], ['Mirach', 'mu', 'nu'], ['delta', 'pi'], ['delta', 'eps']] },
  peg: { stars: { Scheat: [hms(23, 3.8), dms(28, 5), 2.4], Markab: [hms(23, 4.8), dms(15, 12), 2.5], Algenib: [hms(0, 13.2), dms(15, 11), 2.8], Alpheratz: [hms(0, 8.4), dms(29, 5), 2.06] },
    lines: [['Alpheratz', 'Scheat', 'Markab', 'Algenib', 'Alpheratz']] },
  cas: { stars: { Caph: [hms(0, 9.2), dms(59, 9), 2.3], Schedar: [hms(0, 40.5), dms(56, 32), 2.2], gamma: [hms(0, 56.7), dms(60, 43), 2.2], Ruchbah: [hms(1, 25.8), dms(60, 14), 2.7], Segin: [hms(1, 54.4), dms(63, 40), 3.4] },
    lines: [['Caph', 'Schedar', 'gamma', 'Ruchbah', 'Segin']] },
  tri: { stars: { alpha: [hms(1, 53.1), dms(29, 35), 3.41], beta: [hms(2, 9.5), dms(34, 59), 3.0], gamma: [hms(2, 17.3), dms(33, 51), 4.0] }, lines: [['alpha', 'beta', 'gamma', 'alpha']] },
  ari: { stars: { Hamal: [hms(2, 7.2), dms(23, 28), 2.0], Sheratan: [hms(1, 54.7), dms(20, 48), 2.6], Mesarthim: [hms(1, 53.5), dms(19, 18), 3.9] }, lines: [['Hamal', 'Sheratan', 'Mesarthim']] },
  ori: { stars: { Betelgeuse: [hms(5, 55.2), dms(7, 24), 0.5] }, lines: [] },
};
const OBJ = { ic443: [94.25, 22.53], m31: [10.6846, 41.2692], m33: [23.462, 30.660], m32: [10.674, 40.865], m110: [10.092, 41.685] };

// view: centre (deg), scale px/deg, rot (rad, CW on screen), screen centre
function skyView(ra0, dec0, sc, rot = 0, cx = W / 2, cy = H / 2) {
  const a0 = ra0 * D2R, d0 = dec0 * D2R, sd0 = Math.sin(d0), cd0 = Math.cos(d0), cr = Math.cos(rot), sr = Math.sin(rot), k = sc * R2D;
  const v = { ra0, dec0, sc, rot, cx, cy,
    p(ra, dec) { const a = ra * D2R, d = dec * D2R, cd = Math.cos(d), sd = Math.sin(d), da = a - a0, cda = Math.cos(da);
      const cosc = sd0 * sd + cd0 * cd * cda; if (cosc < 0.15) return null;
      const xi = cd * Math.sin(da) / cosc, eta = (cd0 * sd - sd0 * cd * cda) / cosc;
      const X = -xi * k, Y = -eta * k; return [cx + cr * X - sr * Y, cy + sr * X + cr * Y]; },
    // tangent-plane coordinates (arcsec) of the photo solution -> screen via sky
  };
  return v;
}
// exponential interpolation of views
function viewLerp(a, b, k) { return skyView(lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), k)), lerp(a[3] || 0, b[3] || 0, k)); }

// WCS helpers from plate solutions
function tanInv(xi, eta, ra0, dec0) { // arcsec -> deg
  const x = xi / 206264.806, y = eta / 206264.806, d0 = dec0 * D2R, a0 = ra0 * D2R; const rho = Math.hypot(x, y); if (rho < 1e-12) return [ra0, dec0];
  const c = Math.atan(rho), sc = Math.sin(c), cc = Math.cos(c);
  const dec = Math.asin(cc * Math.sin(d0) + y * sc * Math.cos(d0) / rho), ra = a0 + Math.atan2(x * sc, rho * Math.cos(d0) * cc - y * Math.sin(d0) * sc);
  return [((ra * R2D) % 360 + 360) % 360, dec * R2D]; }
function tanFwd(ra, dec, ra0, dec0) { const a = ra * D2R, d = dec * D2R, a0 = ra0 * D2R, d0 = dec0 * D2R; const cosc = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(a - a0);
  return [Math.cos(d) * Math.sin(a - a0) / cosc * 206264.806, (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(a - a0)) / cosc * 206264.806]; }
function px2sky(sol, x, y) { const m = sol.Minv; const xi = m[0][0] * x + m[0][1] * y + m[0][2], eta = m[1][0] * x + m[1][1] * y + m[1][2]; return tanInv(xi, eta, sol.ra0, sol.dec0); }
function sky2px(sol, ra, dec) { const [xi, eta] = tanFwd(ra, dec, sol.ra0, sol.dec0), m = sol.M; return [m[0][0] * xi + m[0][1] * eta + m[0][2], m[1][0] * xi + m[1][1] * eta + m[1][2]]; }
// affine image-px -> screen mapping for a photo under a sky view (local linearisation around image point (x0,y0))
function photoAffine(sol, view, x0, y0) {
  const d = 50; const p0 = view.p(...px2sky(sol, x0, y0)), px = view.p(...px2sky(sol, x0 + d, y0)), py = view.p(...px2sky(sol, x0, y0 + d));
  if (!p0 || !px || !py) return null;
  const ax = (px[0] - p0[0]) / d, ay = (px[1] - p0[1]) / d, bx = (py[0] - p0[0]) / d, by = (py[1] - p0[1]) / d;
  const m = M4.id(); m[0] = ax; m[1] = ay; m[4] = bx; m[5] = by; m[12] = p0[0] - ax * x0 - bx * y0; m[13] = p0[1] - ay * x0 - by * y0;
  return { m, mvp: M4.mul(M4.ortho2d(), m), f(x, y) { return [m[0] * x + m[4] * y + m[12], m[1] * x + m[5] * y + m[13]]; }, z: Math.hypot(ax, ay) };
}

// colour of a star from Gaia BP-RP (linear rgb)
function starRGB(bprp) { const bv = clamp(0.8 * bprp - 0.02, -0.35, 2.2); const T = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62)); return bbRGB(T); }
function bbRGB(T) { T = clamp(T, 1000, 40000) / 100; let r, g, b;
  r = T <= 66 ? 1 : clamp(1.292936 * Math.pow(T - 60, -0.1332047592));
  g = T <= 66 ? clamp(0.3900815787 * Math.log(T) - 0.6318414437) : clamp(1.129890861 * Math.pow(T - 60, -0.0755148492));
  b = T >= 66 ? 1 : (T <= 19 ? 0 : clamp(0.5432067891 * Math.log(T - 10) - 1.19625408914));
  return [Math.pow(r, 2.2), Math.pow(g, 2.2), Math.pow(b, 2.2)]; }

class StarField { // catalog [[ra,dec,mag,bprp],...] rendered as glowing points under a sky view
  constructor(cat) { this.cat = cat; this.ps = new PointSet(cat.length); this.rgb = cat.map(s => starRGB(s[3])); }
  draw(view, o = {}) { const ps = this.ps, mlim = o.mlim || 7.2, k = o.k === undefined ? 1 : o.k, sz = o.size || 1, br = o.bright || 1; let n = 0;
    for (let i = 0; i < this.cat.length; i++) { const s = this.cat[i]; if (s[2] > mlim) continue; const p = view.p(s[0], s[1]); if (!p || p[0] < -60 || p[0] > W + 60 || p[1] < -60 || p[1] > H + 60) continue;
      const fl = Math.pow(10, -0.4 * (s[2] - 4.0)); const c = this.rgb[i];
      ps.pos[n * 3] = p[0]; ps.pos[n * 3 + 1] = p[1]; ps.pos[n * 3 + 2] = 0;
      const tw = o.twinkle ? 1 + 0.12 * Math.sin(o.t * (3 + (i % 7)) + i) : 1;
      ps.size[n] = sz * (2.6 + 3.2 * Math.pow(Math.max(0, mlim + 0.5 - s[2]), 0.85));
      const inten = br * k * tw * Math.min(6, 0.22 + 1.1 * Math.pow(fl, 0.7));
      ps.col[n * 4] = c[0]; ps.col[n * 4 + 1] = c[1]; ps.col[n * 4 + 2] = c[2]; ps.col[n * 4 + 3] = inten; n++; }
    ps.count = n; ps.upload(); BL.add(); ps.draw(M4.ortho2d(), { u_soft: 3.2, u_minpx: 2.0 }); }
}

// Milky Way glow behind charts (rendered at low res and upsampled)
const P_SKYBG = fsProg(`uniform vec2 u_c; uniform float u_sc,u_rot,u_k; uniform vec2 u_ctr; uniform vec3 u_tint;
void main(){ vec2 px=PX(); vec2 d=px-u_ctr; float cr=cos(u_rot),sr=sin(u_rot); vec2 q=vec2(cr*d.x+sr*d.y,-sr*d.x+cr*d.y);
 float xi=-q.x/u_sc, eta=-q.y/u_sc; float rho=length(vec2(xi,eta)); float c=atan(rho); float sc=sin(c),cc=cos(c);
 float d0=u_c.y,a0=u_c.x; float dec=asin(cc*sin(d0)+(rho>1e-9?eta*sc*cos(d0)/rho:0.)); float ra=a0+atan(xi*sc, rho*cos(d0)*cc-eta*sin(d0)*sc);
 float aG=radians(192.85948), dG=radians(27.12825), lN=radians(122.93192);
 float sb=sin(dec)*sin(dG)+cos(dec)*cos(dG)*cos(ra-aG); float b=asin(sb);
 float l=lN-atan(cos(dec)*sin(ra-aG), sin(dec)*cos(dG)-cos(dec)*sin(dG)*cos(ra-aG));
 float bd=degrees(b), ld=degrees(l);
 float A=.25+.75*pow(cos(l*.5),2.);
 vec2 nq=vec2(ld*.09,bd*.16);
 float n=fbm(nq+3.)*1.2; float n2=fbm(nq*2.3+11.);
 float sig=7.+3.*n2;
 float band=exp(-pow(bd/sig,2.)*.5)*A*(.35+.9*n);
 float dust=smoothstep(.45,.75,fbm(nq*1.7+40.))*exp(-pow(bd/4.,2.));
 band*=1.-.75*dust;
 vec3 col=mix(vec3(.55,.62,.85),vec3(1.,.86,.7),n2)*band*.075*u_k*u_tint;
 col+=vec3(.0016,.0021,.0036)*u_k; // airglow floor
 o=vec4(col,1.); }`, { u_k: 1, u_tint: [1, 1, 1] });
function skyBG(view, o = {}) { const tgt = RT.q; const cur = CUR_FB;
  bindFB(tgt); BL.none(); use(P_SKYBG, { u_c: [view.ra0 * D2R, view.dec0 * D2R], u_sc: view.sc * R2D, u_rot: view.rot, u_ctr: [view.cx, view.cy], u_k: o.k === undefined ? 1 : o.k, u_tint: o.tint || [1, 1, 1] }); drawFS();
  bindFB(cur); BL.add(); use(P_COPY, { u_tex: RT.q, u_k: 1 }); drawFS(); }

// SVG: RA/Dec grid lines
function skyGrid(view, o = {}) { const op = o.op === undefined ? 0.18 : o.op; if (op <= 0.003) return ''; let s = '';
  const raStep = o.raStep || 15, decStep = o.decStep || 10;
  for (let ra = 0; ra < 360; ra += raStep) { const pts = []; for (let dec = -80; dec <= 85; dec += 1) { const p = view.p(ra, dec); if (p) pts.push(p); else if (pts.length) break; }
    if (pts.length > 1) s += P(pathOf(pts), { c: o.c || C.cyan, w: 0.8, op }); }
  for (let dec = -80; dec <= 80; dec += decStep) { let pts = []; const segs = [];
    for (let ra = 0; ra <= 360; ra += 1) { const p = view.p(ra, dec); if (p) pts.push(p); else { if (pts.length > 1) segs.push(pts); pts = []; } } if (pts.length > 1) segs.push(pts);
    segs.forEach(sg => s += P(pathOf(sg), { c: o.c || C.cyan, w: 0.8, op })); }
  return s; }
// SVG: constellation stick figure, progressive draw by k
function conLines(view, con, o = {}) { const k = o.k === undefined ? 1 : o.k, op = o.op === undefined ? 0.55 : o.op; if (k <= 0 || op <= 0.003) return ''; let s = '';
  const st = CON[con].stars; const segs = []; CON[con].lines.forEach(l => { for (let i = 0; i + 1 < l.length; i++) segs.push([st[l[i]], st[l[i + 1]]]); });
  segs.forEach((sg, i) => { const kk = clamp(k * segs.length - i * 0.6); if (kk <= 0) return; const a = view.p(sg[0][0], sg[0][1]), b = view.p(sg[1][0], sg[1][1]); if (!a || !b) return;
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), g = Math.min(9, l * 0.2), ux = dx / l, uy = dy / l;
    s += L(a[0] + ux * g, a[1] + uy * g, b[0] - ux * g, b[1] - uy * g, { c: o.c || C.cyan, w: o.w || 1.3, op, k: eOut(kk) }); });
  return s; }
function starLabel(view, con, name, txt, o = {}) { const p = view.p(CON[con].stars[name][0], CON[con].stars[name][1]); if (!p) return '';
  return TR(p[0] + (o.dx || 14), p[1] + (o.dy || -12), txt || name, { sz: o.sz || 18, f: 'ui', w: 400, c: o.c || C.grey, ls: 0.06, a: o.a || 'start' }, o.k === undefined ? 1 : o.k); }
function photoFrame(view, sol, o = {}) { const k = o.k === undefined ? 1 : o.k; if (k <= 0) return '';
  const pts = [[0, 0], [sol.W, 0], [sol.W, sol.H], [0, sol.H]].map(([x, y]) => view.p(...px2sky(sol, x, y))); if (pts.some(p => !p)) return '';
  return P(pathOf(pts, true), { c: o.c || C.amber, w: o.w || 1.6, op: (o.op === undefined ? 1 : o.op) * eOut(k), dash: o.dash }); }
