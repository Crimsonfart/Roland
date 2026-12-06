'use strict';
// ---------- CHAPTER II (part 2): a mystery, Hubble's star, the galaxy itself, its future ----------
const P_PARCH = fsProg(`uniform float u_k,u_zoom; uniform vec2 u_off;
void main(){ vec2 sp=PX(); vec2 p=(sp-vec2(960.,540.))/u_zoom+vec2(960.,540.)+u_off; vec2 q=p/1080.;
 float n=fbm(q*5.)*.55+fbm(q*21.+3.)*.3+vn(q*140.)*.15;
 float fib=fbm4(vec2(q.x*2.5,q.y*48.)+7.);
 vec3 c=vec3(.30,.215,.12)*(.70+.42*n+.12*fib);
 float st=sst(.58,.80,fbm4(q*2.6+11.)); c*=1.-.25*st;
 float sp2=sst(.62,.78,fbm4(q*16.+2.)); c*=1.-.16*sp2;
 vec2 e=abs(sp/vec2(1920.,1080.)-.5)*2.; c*=(1.-.65*pow(max(e.x,e.y),4.))*(1.-.2*dot(e,e));
 o=vec4(c*u_k,0.); }`, { u_k: 1, u_zoom: 1, u_off: [0, 0] });
const P_BLUE = fsProg(`uniform float u_k;
void main(){ vec2 p=PX(); vec3 c=mix(vec3(.003,.008,.022),vec3(.008,.02,.045),1.-p.y/1080.);
 vec2 g=abs(fract(p/40.)-.5)*40.; float l=1.-smoothstep(0.,1.1,min(g.x,g.y)); vec2 g2=abs(fract(p/200.)-.5)*200.; float l2=1.-smoothstep(0.,1.4,min(g2.x,g2.y));
 c+=vec3(.010,.028,.06)*(l*.45+l2*.8); float v=1.-.55*pow(length((p-vec2(960.,540.))/vec2(1150.,720.)),2.); o=vec4(c*max(v,0.)*u_k,0.); }`, { u_k: 1 });
// gravitational lensing by a black hole over a dense nuclear star field (illustration)
const P_BH = fsProg(`uniform vec2 u_c; uniform float u_rs,u_k,u_rot;
vec3 field(vec2 p){ vec3 c=vec3(0.);
 for(int i=0;i<4;i++){ float sc=1.+float(i)*.8; float cs=22./sc; vec2 q=p/cs+float(i)*17.3; vec2 id=floor(q); vec2 f=fract(q)-.5; float h=h12(id+float(i)*13.1);
   vec2 o=(h22(id+float(i)*7.)-.5)*.7; float d=length(f-o)*cs; float b=pow(h,4.)*3.2/sc; c+=bb(3000.+h*9000.)*b*exp(-d*d/1.1); }
 float r=length(p); c+=vec3(1.,.78,.52)*(.022*exp(-r/1100.)*(.7+.6*fbm(p*.003))+.5*exp(-r*r/(2.*45.*45.))); return c; }
void main(){ vec2 d=PX()-u_c; float r=length(d); float sh=u_rs*2.6;
 vec2 beta=d-d/max(r,1e-3)*(sh*sh*1.56/max(r,1.));
 float ca=cos(u_rot),sa=sin(u_rot); beta=vec2(ca*beta.x-sa*beta.y,sa*beta.x+ca*beta.y);
 vec3 c=field(beta); float shadow=smoothstep(sh*.96,sh*1.03,r); c*=shadow;
 float ring=exp(-pow((r-sh*1.05)/(sh*.03),2.)); c+=vec3(1.,.8,.55)*ring*.8;
 c+=vec3(1.,.55,.25)*.06*exp(-max(r-sh,0.)/(sh*.5))*shadow;
 o=vec4(c*u_k,(1.-shadow)*u_k); }`, { u_rs: 60, u_k: 1, u_rot: 0 });
// galaxy sprites (deep field): per point col = [atlas idx, rotation, brightness, axis ratio]
const P_GSPR = prog(`layout(location=0) in vec3 a_pos; layout(location=1) in vec4 a_col; layout(location=2) in float a_size;
uniform mat4 u_mvp; uniform float u_att,u_exp,u_minpx,u_maxpx; out vec4 v_c; out float v_e;
void main(){ vec4 c=u_mvp*vec4(a_pos,1.); gl_Position=c; float s=a_size*u_att/max(c.w,1e-4); float e=1.;
 if(s<u_minpx){ e=s*s/(u_minpx*u_minpx); s=u_minpx; } s=min(s,u_maxpx); gl_PointSize=s*DPR_K; v_c=a_col; v_e=e*u_exp; if(c.w<=0.) v_e=0.; }`,
`in vec4 v_c; in float v_e; out vec4 o; uniform sampler2D u_tex;
void main(){ vec2 d=gl_PointCoord*2.-1.; float ca=cos(v_c.y),sa=sin(v_c.y); vec2 q=vec2(ca*d.x+sa*d.y,-sa*d.x+ca*d.y); q.y/=max(v_c.w,.2);
 if(dot(q,q)>1.) discard; vec2 cell=vec2(mod(v_c.x,4.),floor(v_c.x/4.)); vec2 uv=(cell+q*.5+.5)/4.;
 vec3 c=texture(u_tex,uv).rgb; o=vec4(c*v_c.z*v_e*(1.-smoothstep(.7,1.,dot(q,q))),0.); }`, { u_att: 1158, u_exp: 1, u_minpx: 1.5, u_maxpx: 160 });
const INK = '#2b1a0d', RINK = '#8f2e17', NAVY = '#16213a';
// hand-written strokes in a unit box (y down)
const HAND = { N: [[[0, 1], [0.02, 0]], [[0.02, 0], [0.6, 1]], [[0.6, 1], [0.62, 0]]],
  V: [[[0, 0], [0.32, 1], [0.66, -0.02]]],
  A: [[[0, 1], [0.32, 0], [0.64, 1]], [[0.13, 0.62], [0.52, 0.6]]],
  R: [[[0, 1], [0, 0], [0.34, 0.01], [0.5, 0.1], [0.52, 0.3], [0.36, 0.46], [0.02, 0.48]], [[0.22, 0.48], [0.6, 1]]],
  H: [[[0, 0], [0.01, 1]], [[0.55, 0], [0.56, 1]], [[0.01, 0.5], [0.56, 0.48]]],
  3: [[[0.02, 0.06], [0.28, 0], [0.48, 0.12], [0.44, 0.34], [0.2, 0.47]], [[0.2, 0.47], [0.48, 0.6], [0.52, 0.84], [0.28, 1], [0, 0.94]]],
  5: [[[0.5, 0], [0.06, 0.01], [0.02, 0.44], [0.3, 0.38], [0.52, 0.55], [0.52, 0.82], [0.3, 1], [0, 0.95]]],
  '!': [[[0.12, 0], [0.09, 0.7]]] };
function handWrite(str, x, y, s, k, o = {}) { let out = '', cx = x; const strokes = []; let seed = o.seed || 5;
  for (const ch of str) { const g = HAND[ch]; if (!g) { cx += s * 0.4; continue; } const r = rng(seed++);
    for (const st of g) strokes.push(st.map(p => [cx + (p[0] + (r() - 0.5) * 0.05) * s, y + (p[1] + (r() - 0.5) * 0.05) * s]));
    if (ch === '!') strokes.push({ dot: [cx + 0.09 * s, y + 0.95 * s] }); cx += s * (ch === '!' ? 0.35 : ch === '3' || ch === '5' ? 0.7 : 0.85); }
  const n = strokes.length; strokes.forEach((st, i) => { const kk = clamp(k * n - i); if (kk <= 0) return;
    if (st.dot) { out += CIR(st.dot[0], st.dot[1], s * 0.055 * kk, { fill: o.c || INK, c: o.c || INK, w: 0.5, op: o.op }); return; }
    out += PL(st, { c: o.c || INK, w: o.w || s * 0.075, k: kk, op: o.op === undefined ? 1 : o.op }); });
  return out; }
const hw = (str, s) => { let w = 0; for (const ch of str) w += s * (HAND[ch] ? (ch === '!' ? 0.35 : ch === '3' || ch === '5' ? 0.7 : 0.85) : 0.4); return w; };
// float16 -> float32 lookup
const F16 = (() => { const t = new Float32Array(65536); for (let h = 0; h < 65536; h++) { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023;
  t[h] = e === 0 ? s * Math.pow(2, -14) * f / 1024 : e === 31 ? (f ? NaN : s * Infinity) : s * Math.pow(2, e - 15) * (1 + f / 1024); } return t; })();

INIT.push(async () => {
  const b5 = seg('b5'), b6 = seg('b6'), b7 = seg('b7'), b8 = seg('b8'), b9 = seg('b9'), b10 = seg('b10'), b11 = seg('b11'), b12 = seg('b12'), c3m = mark('ch3');
  const sol = A.sol.m31, FT = A.feat.m31, NUC = FT.nucleus, V1 = FT['V1 (Hubble 1923)'];
  const tEven = word('b5', 'Even');
  // ======== al-Sufi's "little cloud" (964) ========
  const VS = skyView(16.5, 38.6, 40, 0, 900, 600);
  const ST = CON.and.stars; const P_ = n => VS.p(ST[n][0], ST[n][1]);
  shot({ name: 'sufi', t0: b5.t0 - 0.8, t1: tEven + 0.6, fi: 1.0, fo: 0.9,
    gl(t) { BL.add(); use(P_PARCH, { u_k: 1, u_zoom: 1 + 0.05 * ss(b5.t0 - 0.8, tEven + 0.6, t) }); drawFS(); },
    sv(t) { const zt = 1 + 0.05 * ss(b5.t0 - 0.8, tEven + 0.6, t); let s = '';
      // constellation in red ink, stars as ink dots
      const kl = ss(b5.t0 - 0.4, b5.t0 + 2.4, t); const segs = []; CON.and.lines.forEach(l => { for (let i = 0; i + 1 < l.length; i++) segs.push([P_(l[i]), P_(l[i + 1])]); });
      segs.forEach((g, i) => { const kk = clamp(kl * segs.length - i * 0.7); if (kk > 0 && g[0] && g[1]) s += L(g[0][0], g[0][1], g[1][0], g[1][1], { c: RINK, w: 1.8, op: 0.8, k: eOut(kk) }); });
      for (const n in ST) { const p = P_(n); if (!p) continue; const r = Math.max(2.2, (5.2 - ST[n][2]) * 2.6); s += CIR(p[0], p[1], r, { fill: INK, c: INK, w: 0.6, op: 0.9 * ss(b5.t0 - 0.6, b5.t0 + 0.6, t) }); }
      // the Big Fish of the Arabic sky, with the little cloud at its mouth
      const M = VS.p(...OBJ.m31), Mi = P_('Mirach'); const kf1 = ss(b5.t0 + 1.4, word('b5', 'Persian') + 0.6, t);
      if (M && Mi) { const ax = [Mi[0] - M[0], Mi[1] - M[1]], Lf = Math.hypot(...ax) * 1.45, ux = ax[0] / Math.hypot(...ax), uy = ax[1] / Math.hypot(...ax), px = -uy, py = ux;
        const at = (u, v) => [M[0] + ux * (u * Lf + 10) + px * v, M[1] + uy * (u * Lf + 10) + py * v];
        const wf = u => Lf * (0.2 * Math.pow(Math.sin(Math.PI * Math.min(Math.pow(u / 0.86, 0.75), 1)), 0.8) + 0.012);
        const up = [], lo = []; for (let i = 0; i <= 30; i++) { const u = i / 30 * 0.86; up.push(at(u, -wf(u))); lo.push(at(u, wf(u))); }
        const body = up.concat(lo.reverse()); s += PL(body, { c: INK, w: 2.0, k: kf1, op: 0.85 });
        const tail = [at(0.85, -wf(0.85)), at(1.04, -Lf * 0.16), at(0.96, 0), at(1.04, Lf * 0.16), at(0.85, wf(0.85))]; s += PL(tail, { c: INK, w: 2.0, k: ss(0.5, 1, kf1), op: 0.85 });
        const fin = [at(0.36, -wf(0.36)), at(0.47, -wf(0.47) - Lf * 0.07), at(0.58, -wf(0.58))]; s += PL(fin, { c: INK, w: 1.6, k: ss(0.4, 1, kf1), op: 0.8 });
        const fin2 = [at(0.44, wf(0.44)), at(0.53, wf(0.53) + Lf * 0.05), at(0.6, wf(0.6))]; s += PL(fin2, { c: INK, w: 1.6, k: ss(0.45, 1, kf1), op: 0.8 });
        const gill = []; for (let i = 0; i <= 8; i++) { const v = (i / 8 - 0.5) * 1.6; gill.push(at(0.2 + 0.03 * Math.cos(v * 1.4), wf(0.2) * v * 0.7)); } s += PL(gill, { c: INK, w: 1.4, k: ss(0.3, 0.9, kf1), op: 0.7 });
        const e = at(0.1, -wf(0.1) * 0.35); s += CIR(e[0], e[1], 3.2, { fill: INK, c: INK, op: 0.85 * ss(0.3, 0.6, kf1) });
        for (let j = 0; j < 7; j++) { const u = 0.3 + j * 0.075; for (const v of [-0.4, 0.05, 0.5]) { const a = at(u, wf(u) * v), b = at(u + 0.03, wf(u) * v + 7); s += P(`M${f2(a[0])},${f2(a[1])}Q${f2(b[0])},${f2(b[1])} ${f2(a[0] + ux * 20)},${f2(a[1] + uy * 20)}`, { c: INK, w: 1, op: 0.4 * ss(0.6, 1, kf1) }); } }
        // the little cloud: ink wash + red circle + quote
        const kc = ss(word('b5', 'small') - 0.5, word('b5', 'cloud') + 0.4, t);
        if (kc > 0) { s += `<ellipse cx="${f2(M[0])}" cy="${f2(M[1])}" rx="${f2(22 * eOut(kc))}" ry="${f2(9 * eOut(kc))}" transform="rotate(52 ${f2(M[0])} ${f2(M[1])})" fill="${INK}" opacity="${f2(0.55 * kc)}" filter="url(#gl2)"/>`;
          s += CIR(M[0], M[1], 40, { c: RINK, w: 1.8, op: 0.85, k: kc, rot: 200 });
          s += L(M[0] + 30, M[1] - 30, M[0] + 86, M[1] - 86, { c: RINK, w: 1.4, op: 0.8 * kc, k: kc });
          s += TR(M[0] + 96, M[1] - 92, '“a little cloud”', { sz: 40, f: 'serif', it: true, c: RINK, w: 400 }, ss(0.3, 1, kc)); } }
      // headings
      const kh = ss(word('b5', 'Persian') - 0.3, word('b5', 'Sufi') + 0.5, t);
      s += TR(1500, 175, 'كتاب صور الكواكب الثابتة', { sz: 60, f: 'ar', c: INK, a: 'middle', w: 400, op: 0.9 }, kh);
      s += TR(1500, 222, 'THE BOOK OF FIXED STARS', { sz: 17, f: 'serif', c: INK, a: 'middle', ls: 0.35, op: 0.8 }, ss(0.2, 1, kh));
      s += L(1350, 245, 1650, 245, { c: RINK, w: 1.2, op: 0.6 * kh });
      s += TR(130, 870, 'ʿAbd al-Raḥmān al-Ṣūfī', { sz: 44, f: 'serif', it: true, c: INK, w: 400 }, kh);
      s += TR(132, 910, 'PERSIAN ASTRONOMER  ·  903–986', { sz: 16, f: 'serif', c: INK, ls: 0.3, op: 0.8 }, ss(0.3, 1, kh));
      const ky = ss(word('b5', 'nine') - 0.4, word('b5', 'four') + 0.4, t); s += TR(126, 790, '964', { sz: 120, f: 'serif', c: INK, w: 400, op: 0.9 }, ky);
      s += TR(350, 790, 'CE', { sz: 22, f: 'serif', c: RINK, ls: 0.3 }, ky);
      put(G(1, s, `translate(960 540) scale(${f2(zt)}) translate(-960 -540)`)); }
  });
  // ======== 1920: inside the Milky Way? ========
  const dA = A.M31d; const Dfake = 420;
  const hz = (() => { const h = [-dA[2], 0, dA[0]]; const l = Math.hypot(h[0], h[2]); return [h[0] / l, 0, h[2] / l]; })(); // horizontal, perpendicular to dA
  const camPair = (D, dist, el = 16 * D2R, side = 1, lookFrac = 0.5) => { const pm = A.m31Pos(D); const mid = [pm[0] * lookFrac, pm[1] * lookFrac, pm[2] * lookFrac];
    const v = [side * hz[0] * Math.cos(el), -Math.sin(el), side * hz[2] * Math.cos(el)]; const eye = [mid[0] - v[0] * dist, mid[1] - v[1] * dist, mid[2] - v[2] * dist];
    return { mvp: M4.mul(M4.persp(50 * D2R, W / H, Math.max(0.5, dist * 0.001), dist * 40 + 1e5), M4.look(eye, mid, [0, 1, 0])), eye, mid }; };
  const skyM = M4.mul(M4.persp(50 * D2R, W / H, 0.5, 1e7), M4.look([0, 0, 0], [0, 0, -1], [0, 1, 0]));
  shot({ name: 'debate', t0: tEven - 0.6, t1: b6.t0 + 0.4, fi: 0.9, fo: 0.6,
    gl(t) { const c = camPair(Dfake, 1150 - 100 * ss(tEven - 0.6, b6.t0, t)); A.SF.draw(skyM, 0.22); A.drawMW(c.mvp, 1); A.drawM31cam(c.mvp, Dfake, c.eye, ss(tEven, tEven + 1.2, t), 2.4); },
    sv(t) { const c = camPair(Dfake, 1150 - 100 * ss(tEven - 0.6, b6.t0, t)); const ps = proj(c.mvp, SUN), pm = proj(c.mvp, A.m31Pos(Dfake)); const k = ss(tEven - 0.2, tEven + 1.0, t);
      put(hudTop('THE 1920s  ·  THE GREAT DEBATE', k));
      if (ps) put(G(k, CIR(ps[0], ps[1], 5, { fill: C.cyan, c: C.cyan }) + T(ps[0] + 14, ps[1] + 22, 'SUN', { sz: 14, f: 'mono', c: C.cyan, ls: 0.2 })));
      if (ps && pm) { const kl = ss(word('b5', 'believed') - 0.3, word('b5', 'lay') + 0.3, t); put(L(ps[0], ps[1], pm[0], pm[1], { c: C.amber, w: 1.2, dash: '3 5', k: kl, op: 0.8 }));
        put(target(pm[0], pm[1], 30, { k: kl, c: C.amber })); put(label(pm[0] - 26, pm[1] + 26, pm[0] - 60, pm[1] + 120, 'The “Andromeda Nebula”', 'A NEARBY CLOUD OF GAS?', { k: ss(word('b5', 'lay') - 0.2, word('b5', 'Milky') + 0.4, t), ring: false, c: C.amber })); }
      put(TR(110, 900, 'Inside our own Milky Way?', { sz: 54, f: 'dp', w: 200, c: C.white }, ss(word('b5', 'inside') - 0.3, word('b5', 'Way') + 0.3, t)));
      put(TR(112, 946, 'SHAPLEY vs CURTIS  ·  WASHINGTON, 26 APRIL 1920', { sz: 16, f: 'mono', c: C.grey, ls: 0.2 }, ss(word('b5', 'inside'), word('b5', 'Way') + 0.8, t))); }
  });
  // ======== Mount Wilson, October 1923 ========
  const tOn = word('b6', 'On', 1);
  const TEL = (() => { const S0 = [905, 765], Nn = [1595, 300]; const u = [Nn[0] - S0[0], Nn[1] - S0[1]]; const Lx = Math.hypot(...u); const ux = [u[0] / Lx, u[1] / Lx], pp = [-ux[1], ux[0]];
    const mid = [(S0[0] + Nn[0]) / 2, (S0[1] + Nn[1]) / 2]; const el = 64 * D2R, dv = [Math.cos(el), -Math.sin(el)], dp = [-dv[1], dv[0]];
    const at = (s, w) => [mid[0] + dv[0] * s + dp[0] * w, mid[1] + dv[1] * s + dp[1] * w]; return { S0, Nn, ux, pp, mid, dv, dp, at }; })();
  function telescope(k, t) { const { S0, Nn, pp, mid, at, dv } = TEL; const c = C.cyan; let s = ''; const kk = i => ss(i * 0.07, i * 0.07 + 0.35, k);
    s += L(640, 900, 1860, 900, { c, w: 1.4, op: 0.7, k: kk(0) });
    s += PL([[850, 900], [880, 790], [930, 790], [960, 900]], { c, w: 1.6, k: kk(1) });
    s += PL([[1530, 900], [1565, 320], [1625, 320], [1665, 900]], { c, w: 1.6, k: kk(1) });
    for (const sg of [-1, 1]) s += L(S0[0] + pp[0] * 62 * sg, S0[1] + pp[1] * 62 * sg, Nn[0] + pp[0] * 62 * sg, Nn[1] + pp[1] * 62 * sg, { c, w: 2.2, k: kk(2) });
    s += L(S0[0] + pp[0] * 62, S0[1] + pp[1] * 62, S0[0] - pp[0] * 62, S0[1] - pp[1] * 62, { c, w: 2.2, k: kk(3) }) + L(Nn[0] + pp[0] * 62, Nn[1] + pp[1] * 62, Nn[0] - pp[0] * 62, Nn[1] - pp[1] * 62, { c, w: 2.2, k: kk(3) });
    s += L(S0[0] - TEL.ux[0] * 40, S0[1] - TEL.ux[1] * 40, Nn[0] + TEL.ux[0] * 60, Nn[1] + TEL.ux[1] * 60, { c: C.amber, w: 1, dash: '8 6', op: 0.7, k: kk(4) });
    // truss tube
    const rings = [-230, -120, 0, 150, 300, 370]; const kt = kk(5);
    for (const sg of [-1, 1]) { const a = at(-230, 66 * sg), b = at(370, 66 * sg); s += L(a[0], a[1], b[0], b[1], { c, w: 1.8, k: kt }); }
    rings.forEach((r, i) => { const a = at(r, -66), b = at(r, 66); s += L(a[0], a[1], b[0], b[1], { c, w: i === 0 || i === 5 ? 2.4 : 1.4, op: ss(0.2 + i * 0.1, 0.5 + i * 0.1, kt) }); });
    for (let i = 0; i + 1 < rings.length; i++) { const a = at(rings[i], -66), b = at(rings[i + 1], 66), a2 = at(rings[i], 66), b2 = at(rings[i + 1], -66); s += L(a[0], a[1], b[0], b[1], { c, w: 0.9, op: 0.6 * ss(0.4, 1, kt) }) + L(a2[0], a2[1], b2[0], b2[1], { c, w: 0.9, op: 0.6 * ss(0.4, 1, kt) }); }
    const m0 = at(-215, -56), m1 = at(-215, 56); s += L(m0[0], m0[1], m1[0], m1[1], { c: C.white, w: 5, op: ss(0.5, 1, kt), cap: 'round' });
    s += CIR(mid[0], mid[1], 9, { c, w: 1.6, op: ss(0.3, 0.8, kt) });
    // dome with slit along the tube direction
    const R = 760, cx = 1265, cy = 900; const ang = Math.atan2(-(mid[1] + dv[1] * 600 - cy), mid[0] + dv[0] * 600 - cx); const kd = kk(6);
    const arc = (a0, a1) => { const pts = []; for (let i = 0; i <= 40; i++) { const a = lerp(a0, a1, i / 40); pts.push([cx + R * Math.cos(a), cy - R * Math.sin(a)]); } return pts; };
    s += PL(arc(Math.PI, ang + 0.07), { c, w: 1.4, op: 0.55, k: kd, dash: '' }) + PL(arc(0, ang - 0.07), { c, w: 1.4, op: 0.55, k: kd });
    // starlight entering the tube
    const kL = ss(0.75, 1, k); if (kL > 0) for (const w of [-40, 0, 40]) { const a = at(1500, w), b = at(-205, w); s += `<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke="${C.gold}" stroke-width="1.3" stroke-dasharray="14 22" stroke-dashoffset="${f2(-t * 140)}" opacity="${f2(0.75 * kL)}"/>`; }
    return s; }
  shot({ name: 'hooker', t0: b6.t0 - 0.5, t1: tOn + 0.5, fi: 0.7, fo: 0.6,
    gl(t) { BL.add(); use(P_BLUE, { u_k: 1 }); drawFS(); },
    sv(t) { const k = ss(b6.t0 - 0.5, b6.t0 + 4.2, t); put(telescope(k, t));
      put(hudTop('MOUNT WILSON OBSERVATORY  ·  CALIFORNIA', ss(b6.t0 - 0.3, b6.t0 + 0.8, t)));
      put(TR(110, 300, 'October 1923', { sz: 76, f: 'dp', w: 200, c: C.white }, ss(word('b6', 'October') - 0.3, word('b6', 'three') + 0.3, t)));
      put(TR(112, 360, 'Edwin Hubble', { sz: 40, f: 'dp', w: 250, c: C.amber }, ss(word('b6', 'Edwin') - 0.3, word('b6', 'Hubble') + 0.4, t)));
      const kt = ss(word('b6', 'giant') - 0.3, word('b6', 'Wilson') + 0.6, t);
      put(infoPanel(112, 470, [['TELESCOPE', '100-inch Hooker'], ['MIRROR', '2.5 metres'], ['LARGEST IN THE WORLD', '1917 – 1948']], { k: kt, title: 'THE INSTRUMENT', width: 360 }));
      const m = TEL.at(-215, 0); put(label(m[0], m[1], m[0] + 170, m[1] + 120, 'Mirror', '2.5 m · 100 INCHES', { k: ss(word('b6', 'telescope') - 0.2, word('b6', 'Wilson') + 0.8, t), c: C.cyan, sz: 22 })); }
  });
  // ======== Plate H335H: N -> VAR! ========
  const tMk = word('b6', 'marked'), tCr = word('b6', 'crossed'), tWr = word('b6', 'wrote');
  const plateCam = t => zoomCam(NUC[0] + 150, NUC[1] + 120, 0.55, V1[0] + 120, V1[1] - 20, 1.7, ease(ss(tOn - 0.6, tMk - 0.2, t)));
  shot({ name: 'plate', t0: tOn - 0.6, t1: b7.t0 + 0.9, fi: 0.8, fo: 0.7,
    gl(t) { const neg = 1 - ss(b6.t1 - 0.4, b6.t1 + 0.9, t); photo(A.m31, plateCam(t), { u_neg: neg, u_exp: lerp(1.15, 1.0, neg) }); },
    sv(t) { const cam = plateCam(t); const v = cam.f(V1[0], V1[1]); const neg = 1 - ss(b6.t1 - 0.4, b6.t1 + 0.9, t); const kp = ss(tOn - 0.6, tOn + 0.4, t);
      // plate edge + handwritten ID
      put(G(neg * kp, RECT(26, 26, W - 52, H - 52, { c: '#3b3a36', w: 3, op: 0.6 }) + handWrite('H335H', 90, 70, 46, ss(tOn - 0.2, tOn + 1.2, t), { c: INK, op: 0.85, seed: 9 })));
      const kN = ss(tMk - 0.1, tMk + 0.9, t); const nx = v[0] + 34, ny = v[1] - 96;
      put(G(neg, handWrite('N', nx, ny, 58, kN, { c: INK, seed: 21 }) + PL([[v[0] + 10, v[1] - 10], [nx + 4, ny + 64]], { c: INK, w: 3, k: ss(tMk - 0.3, tMk + 0.2, t) })));
      put(G(neg, PL([[nx - 16, ny + 66], [nx + 56, ny - 6]], { c: INK, w: 5, k: ss(tCr + 0.05, tCr + 0.5, t) })));
      put(G(neg, handWrite('VAR!', nx + 70, ny - 92, 70, ss(tWr - 0.1, tWr + 1.1, t), { c: INK, seed: 33, w: 6 })));
      put(G(neg, caption('Plate H335H', 'NIGHT OF 5–6 OCTOBER 1923  ·  45-MINUTE EXPOSURE', ss(tOn - 0.2, tOn + 0.8, t) * (1 - ss(tCr - 0.4, tCr + 0.2, t)), { c: '#4a3420' })));
      // back to the colour photograph: the same spot
      const kv = ss(b6.t1 + 0.4, b6.t1 + 1.2, t); if (kv > 0) { put(target(v[0], v[1], 26, { k: kv, c: C.amber }));
        put(label(v[0] + 24, v[1] + 24, v[0] + 90, v[1] + 120, 'V1', 'HUBBLE’S STAR · ITS POSITION IN THIS PHOTOGRAPH', { k: kv, ring: false, c: C.amber, sz: 30 })); } }
  });
  // ======== Cepheid: pulsation, Leavitt law, distance ========
  const tLv = word('b7', 'Henrietta'), tP = word('b7', 'pulsed'), tTr = word('b7', 'true'), tFar = word('b7', 'far');
  const lcB = ph => { ph = ph - Math.floor(ph); const a = ph < 0.78 ? 1 - Math.pow(ph / 0.78, 0.85) : Math.pow((ph - 0.78) / 0.22, 1.6); return a; }; // 1 = max light
  // pulsation phase integrated over time (the period changes smoothly, so the phase must never run backwards)
  const cphase = (() => { const ta = b7.t0, tb = b8.t1 + 2, dt = 0.005; const kSf = t => ss(word('b7', 'slower') - 0.3, word('b7', 'brighter') + 0.6, t) * (1 - ss(tP - 0.8, tP, t));
    const n = Math.ceil((tb - ta) / dt) + 2, tab = new Float64Array(n); let ph = 0.15; for (let i = 0; i < n; i++) { tab[i] = ph; ph += dt / lerp(1.3, 2.3, kSf(ta + (i + 0.5) * dt)); }
    return t => { const x = Math.min(n - 1.001, Math.max(0, (t - ta) / dt)), i = Math.floor(x), f = x - i; return { ph: tab[i] * (1 - f) + tab[i + 1] * f, kS: kSf(t) }; }; })();
  const LV = { x0: 1010, x1: 1790, y0: 250, y1: 760 }; const lx = P => lerp(LV.x0, LV.x1, Math.log10(P) / 2), ly = L => lerp(LV.y1, LV.y0, (Math.log10(L) - 2) / 3);
  const leav = P => Math.pow(10, 3.552 + 0.972 * (Math.log10(P) - 1)); const lvPts = (() => { const r = rng(31), a = []; for (let i = 0; i < 34; i++) { const P = Math.pow(10, 0.15 + r() * 1.75); a.push([P, leav(P) * Math.pow(10, gauss(r) * 0.08)]); } return a; })();
  shot({ name: 'cepheid', t0: b7.t0 + 0.2, t1: b8.t0 + 0.3, fi: 0.7, fo: 0.8,
    gl(t) { const { ph, kS } = cphase(t); const b = lcB(ph); const kOut = 1 - ss(tTr - 0.6, tTr + 0.4, t);
      const R = 175 * (1 + 0.07 * Math.sin(2 * Math.PI * (ph - 0.1))) * (1 + 0.25 * kS) * lerp(1, 0.55, ss(tTr - 0.6, tTr + 0.8, t));
      const cx = lerp(520, 250, ss(tTr - 0.6, tTr + 0.8, t)), cy = lerp(520, 400, ss(tTr - 0.6, tTr + 0.8, t));
      BL.add(); use(P_STAR, { u_c: [cx, cy], u_R: R, u_T: 4700 + 1700 * b, u_rot: t * 0.04, u_br: (1.5 + 1.3 * b) * (1 + 0.5 * kS), u_glow: 1.0 + 1.4 * b }); drawFS();
      void kOut; },
    sv(t) { const { ph, kS } = cphase(t); const b = lcB(ph);
      const kA = env(t, b7.t0 + 0.2, tLv + 0.2, 0.7, 0.6);
      put(TR(1010, 190, 'Cepheid variable', { sz: 58, f: 'dp', w: 200, c: C.white }, kA)); put(TR(1012, 232, 'RADIUS, TEMPERATURE AND BRIGHTNESS RISE AND FALL', { sz: 15, f: 'mono', c: C.amber, ls: 0.16 }, kA));
      if (kA > 0) { // live light curve
        const x0 = 1010, x1 = 1790, y0 = 330, y1 = 640; let s = L(x0, y1 + 10, x1, y1 + 10, { c: C.grey, w: 1, op: 0.5 }) + L(x0, y0 - 10, x0, y1 + 10, { c: C.grey, w: 1, op: 0.5 });
        const span = 3.2, ph0 = ph - span, pts = []; const kd = ss(b7.t0 + 0.3, b7.t0 + 1.6, t);
        for (let i = 0; i <= 160; i++) { const p = ph0 + i / 160 * span; pts.push([lerp(x0, x1, i / 160), lerp(y1, y0, lcB(p))]); }
        const nv = Math.max(2, Math.floor(pts.length * kd)); s += P(pathOf(pts.slice(0, nv)), { c: C.gold, w: 2.4, filt: 'gl' });
        s += CIR(pts[nv - 1][0], pts[nv - 1][1], 6, { fill: C.gold, c: C.gold, filt: 'gl' });
        const m1 = Math.ceil(ph0 - 0.78 + 0.22) , xa = lerp(x0, x1, (m1 + 0.0 - ph0) / span), xb = lerp(x0, x1, (m1 + 1 - ph0) / span);
        if (xa > x0 && xb < x1) s += P(`M${f2(xa)},${y0 - 24}V${y0 - 32}H${f2(xb)}V${y0 - 24}`, { c: C.amber, w: 1.3, op: 0.9 }) + T((xa + xb) / 2, y0 - 42, 'ONE PULSE', { sz: 13, f: 'mono', c: C.amber, a: 'middle', ls: 0.2 });
        s += T(x0 - 14, y0 + 6, 'BRIGHT', { sz: 12, f: 'mono', c: C.grey, a: 'end', ls: 0.15 }) + T(x0 - 14, y1 + 4, 'FAINT', { sz: 12, f: 'mono', c: C.grey, a: 'end', ls: 0.15 }) + T(x1, y1 + 40, 'TIME →', { sz: 12, f: 'mono', c: C.grey, a: 'end', ls: 0.2 });
        put(G(kA, s)); }
      // Leavitt law
      const kB = env(t, tLv - 0.2, tTr + 0.3, 0.8, 0.7);
      if (kB > 0) { let s = ''; const ax = ss(0, 0.3, kB);
        s += L(LV.x0, LV.y1, LV.x1, LV.y1, { c: C.grey, w: 1.2, op: 0.7 * ax }) + L(LV.x0, LV.y1, LV.x0, LV.y0, { c: C.grey, w: 1.2, op: 0.7 * ax });
        for (const P of [1, 3, 10, 30, 100]) s += T(lx(P), LV.y1 + 28, String(P), { sz: 14, f: 'mono', c: C.grey, a: 'middle', op: ax }) + L(lx(P), LV.y1, lx(P), LV.y1 + 7, { c: C.grey, op: ax });
        for (const [L_, tx] of [[100, '100'], [1000, '1,000'], [10000, '10,000'], [100000, '100,000']]) s += T(LV.x0 - 12, ly(L_) + 5, tx, { sz: 14, f: 'mono', c: C.grey, a: 'end', op: ax }) + L(LV.x0 - 7, ly(L_), LV.x0, ly(L_), { c: C.grey, op: ax });
        s += T((LV.x0 + LV.x1) / 2, LV.y1 + 62, 'PULSATION PERIOD (DAYS)', { sz: 14, f: 'mono', c: C.grey, a: 'middle', ls: 0.2, op: ax });
        s += T(LV.x0 - 96, (LV.y0 + LV.y1) / 2, 'TRUE BRIGHTNESS (SUNS)', { sz: 14, f: 'mono', c: C.grey, a: 'middle', ls: 0.2, op: ax, extra: ` transform="rotate(-90 ${LV.x0 - 96} ${(LV.y0 + LV.y1) / 2})"` });
        lvPts.forEach((p, i) => { const kk = ss(0.15 + i * 0.012, 0.3 + i * 0.012, kB); if (kk > 0) s += CIR(lx(p[0]), ly(p[1]), 5 * eOut(kk), { fill: C.cyan, c: C.cyan, op: 0.8 * kk }); });
        const kl = ss(word('b7', 'slower') - 0.2, word('b7', 'truly') + 0.3, t); s += L(lx(1.2), ly(leav(1.2)), lx(90), ly(leav(90)), { c: C.amber, w: 2.2, k: kl, op: 0.9 });
        s += TR(lx(1.4), ly(leav(60)) - 10, 'SLOWER PULSE  →  BRIGHTER STAR', { sz: 15, f: 'mono', c: C.amber, ls: 0.15 }, ss(word('b7', 'brighter') - 0.4, word('b7', 'truly') + 0.4, t));
        s += TR(LV.x0, LV.y0 - 60, 'Henrietta Swan Leavitt', { sz: 44, f: 'dp', w: 250, c: C.white }, ss(tLv - 0.3, tLv + 0.8, t)) + TR(LV.x0 + 2, LV.y0 - 22, 'HARVARD COLLEGE OBSERVATORY  ·  PERIOD–LUMINOSITY RELATION, 1912', { sz: 14, f: 'mono', c: C.grey, ls: 0.14 }, ss(tLv, tLv + 1.2, t));
        const kH = ss(tP - 0.2, word('b7', 'days') + 0.4, t); if (kH > 0) { const xp = lx(31.4), yp = ly(leav(31.4));
          s += L(xp, LV.y1, xp, yp, { c: C.gold, w: 1.8, dash: '6 5', k: ss(0, 0.5, kH) }) + L(xp, yp, LV.x0, yp, { c: C.gold, w: 1.8, dash: '6 5', k: ss(0.45, 1, kH) });
          s += CIR(xp, yp, 10, { fill: C.gold, c: C.gold, op: ss(0.3, 0.6, kH), filt: 'gl' }) + TR(xp + 22, yp + 40, 'V1  ·  31.4 DAYS', { sz: 18, f: 'mono', c: C.gold, ls: 0.12 }, ss(0.2, 0.7, kH)) + TR(xp + 22, yp + 66, '≈ 10,000 × THE SUN', { sz: 18, f: 'mono', c: C.gold, ls: 0.12 }, ss(0.6, 1, kH)); }
        put(G(kB, s)); }
      // star caption
      const kc = env(t, b7.t0 + 0.6, tTr - 0.2, 0.7, 0.6); put(TR(520, 800, 'ONE PULSE = ' + (t > tP - 0.4 ? '31.4 DAYS (V1)' : 'DAYS TO WEEKS'), { sz: 16, f: 'mono', c: C.grey, a: 'middle', ls: 0.2 }, kc * (0.6 + 0.4 * b)));
      // distance
      const kD = ss(tTr - 0.3, tTr + 0.8, t); if (kD > 0) { let s = ''; const x0 = 220, y = 880, sc = 600; // px per Mly
        s += TR(1120, 330, 'TRUE BRIGHTNESS  vs  APPARENT BRIGHTNESS', { sz: 18, f: 'mono', c: C.amber, ls: 0.16 }, kD);
        s += TR(1120, 384, 'Twice as far away:', { sz: 40, f: 'dp', w: 200, c: C.white }, ss(0.2, 1, kD)) + TR(1120, 432, 'four times fainter', { sz: 40, f: 'dp', w: 200, c: C.white }, ss(0.4, 1, kD));
        { const sx = 250, sy = 400, sl = 0.3; const kq = ss(tTr - 0.1, tTr + 1.6, t); s += L(sx, sy, 1060, sy - 810 * sl, { c: C.gold, w: 1, op: 0.45 * kq, k: kq }) + L(sx, sy, 1060, sy + 810 * sl, { c: C.gold, w: 1, op: 0.45 * kq, k: kq });
          [[1, 470, '1'], [2, 690, '1/4'], [3, 910, '1/9']].forEach(([n, x, lb], i) => { const kk = ss(0.25 + i * 0.22, 0.45 + i * 0.22, kq); if (kk <= 0) return; const h = (x - sx) * sl, w = h * 0.42; let g = '';
            const qx = (u, v) => [x + (u - 0.5) * w, sy + (v - 0.5) * 2 * h]; const pg = [qx(0, 0), qx(1, 0.08), qx(1, 1.08), qx(0, 1)];
            g += P(pathOf(pg, true), { c: C.gold, w: 1.6, fill: C.gold, fo: 0.1 / (n * n) });
            for (let j = 1; j < n; j++) { const a = j / n; g += L(...qx(a, 0.08 * a), ...qx(a, 1 + 0.08 * a), { c: C.gold, w: 0.8, op: 0.6 }) + L(...qx(0, a), ...qx(1, a + 0.08), { c: C.gold, w: 0.8, op: 0.6 }); }
            g += T(x + w * 0.04, sy + h + 44, lb, { sz: 22, f: 'mono', c: C.gold, a: 'middle' }); s += G(eOut(kk), g); }); }
        const ka = ss(word('b7', 'revealed') - 0.4, word('b7', 'distance') + 0.4, t);
        s += L(x0, y, x0 + 2.6 * sc, y, { c: C.grey, w: 1.2, op: 0.6 * ka, k: ka });
        s += RECT(x0, y - 9, 0.1 * sc, 18, { fill: C.cyan, fo: 0.55, op: ka }) + TR(x0, y + 46, 'MILKY WAY', { sz: 15, f: 'mono', c: C.cyan, ls: 0.16 }, ka) + TR(x0, y + 68, '≈ 100,000 ly', { sz: 15, f: 'mono', c: C.cyan, ls: 0.16 }, ka);
        const kh = ss(tFar - 0.6, tFar + 0.4, t); const xh = x0 + 0.93 * sc, xm = x0 + 2.5 * sc;
        s += L(xh, y - 26, xh, y + 10, { c: C.amber, w: 2, op: kh }) + TR(xh, y - 40, 'HUBBLE, 1920s: ≈ 900,000 ly', { sz: 15, f: 'mono', c: C.amber, a: 'middle', ls: 0.12 }, kh);
        const km = ss(tFar, tFar + 1.0, t); s += CIR(xm, y, 9, { fill: C.gold, c: C.gold, op: km, filt: 'gl' }) + TR(xm, y - 40, 'TODAY: 2.5 MILLION ly', { sz: 15, f: 'mono', c: C.gold, a: 'middle', ls: 0.12 }, km);
        s += TR(xh, y + 46, '(TWO KINDS OF CEPHEIDS WERE NOT YET KNOWN)', { sz: 12, f: 'mono', c: C.dim, a: 'middle', ls: 0.12 }, km);
        s += TR(1120, 560, 'far beyond the edge', { sz: 44, f: 'dp', w: 200, c: C.white }, ss(tFar - 0.2, tFar + 0.9, t)) + TR(1120, 610, 'of the Milky Way', { sz: 44, f: 'dp', w: 200, c: C.white }, ss(tFar + 0.1, tFar + 1.1, t));
        put(s); } }
  });
  // ======== A galaxy of its own -> the universe grows ========
  const tCl = word('b8', 'cloud'), tGx = word('b8', 'galaxy'), tSg = word('b8', 'single'), tUn = word('b8', 'universe');
  const Dt = t => Math.exp(lerp(Math.log(Dfake), Math.log(25000), ease(ss(tCl - 0.2, tGx + 1.4, t))));
  const camIsl = t => { const D = Dt(t); const base = Math.max(1050, D * 1.12); const far = Math.exp(lerp(0, Math.log(1400), ease(ss(tSg - 0.6, b8.t1 + 1.2, t))));
    return camPair(D, base * far, lerp(16, 45, clamp(Math.log(D / Dfake) / Math.log(25000 / Dfake))) * D2R, 1, 0.5); };
  const GSP = new PointSet(9000); { const r = rng(77); let n = 0; const cl = [];
    for (let i = 0; i < 420; i++) { const R = Math.exp(lerp(Math.log(6e4), Math.log(6e7), r())), a = r() * 6.283, z = 2 * r() - 1; cl.push([R * Math.sqrt(1 - z * z) * Math.cos(a), R * z, R * Math.sqrt(1 - z * z) * Math.sin(a), R]); }
    while (n < 9000) { const c = cl[Math.floor(r() * cl.length)]; const sp = c[3] * 0.06 * (0.3 + r()); const p = [c[0] + gauss(r) * sp, c[1] + gauss(r) * sp, c[2] + gauss(r) * sp];
      const typ = r(); const idx = typ < 0.6 ? Math.floor(r() * 8) : typ < 0.88 ? 8 + Math.floor(r() * 5) : 13 + Math.floor(r() * 3);
      GSP.pos.set(p, n * 3); GSP.col.set([idx, r() * 6.283, 0.5 + r() * 0.9, idx < 8 ? 0.25 + r() * 0.75 : 0.6 + r() * 0.4], n * 4);
      GSP.size[n] = (600 + r() * 1500) * (1 + Math.hypot(...p) / 1.5e5); n++; } GSP.upload(); }
  const drawGal = (mvp, k) => { if (k <= 0) return; BL.add(); use(P_GSPR, { u_mvp: mvp, u_tex: A.gal, u_exp: k }); gl.bindVertexArray(GSP.vao); gl.drawArrays(gl.POINTS, 0, GSP.count); };
  shot({ name: 'island', t0: b8.t0 - 0.8, t1: b9.t0 + 0.3, fi: 0.8, fo: 0.9,
    gl(t) { const c = camIsl(t), D = Dt(t); const kG = ss(tSg - 0.4, tUn + 0.6, t); A.SF.draw(skyM, 0.22 * (1 - kG)); A.drawMW(c.mvp, 1); A.drawM31cam(c.mvp, D, c.eye, 1, 2.4);
      drawGal(c.mvp, kG * 1.5);
      const pg = proj(c.mvp, [0, 0, 0]), pm = proj(c.mvp, A.m31Pos(D)); const kd = ss(tSg, tUn + 1, t); if (pg) glow(pg, 0.12 * kd, 2.5, [0.8, 0.9, 1], 1); if (pm) glow(pm, 0.12 * kd, 2.5, [1, 0.9, 0.8], 1); },
    sv(t) { const c = camIsl(t), D = Dt(t); const pm = proj(c.mvp, A.m31Pos(D)), pg = proj(c.mvp, [0, 0, 0]);
      const kx = env(t, b8.t0 - 0.4, tGx - 0.3, 0.5, 0.6); if (pm) { put(G(kx, target(pm[0], pm[1], 30, { c: C.amber }) + T(pm[0] - 40, pm[1] + 70, 'A NEARBY CLOUD?', { sz: 15, f: 'mono', c: C.amber, a: 'end', ls: 0.2 })));
        const kX = ss(tCl - 0.4, tCl + 0.2, t) * kx; put(G(kX, P(`M${f2(pm[0] - 22)},${f2(pm[1] - 22)}L${f2(pm[0] + 22)},${f2(pm[1] + 22)}M${f2(pm[0] + 22)},${f2(pm[1] - 22)}L${f2(pm[0] - 22)},${f2(pm[1] + 22)}`, { c: C.red, w: 3 }))); }
      const kg = env(t, tGx - 0.2, tSg + 0.6, 0.8, 0.8); if (pm) put(target(pm[0], pm[1], 40, { k: kg, c: C.amber, op: 0.8 }) + label(pm[0] - 30, pm[1] - 30, pm[0] - 90, pm[1] - 140, 'A galaxy of its own', '2.5 MILLION LIGHT-YEARS AWAY', { k: kg, c: C.amber, ring: false }));
      if (pg) put(G(kg, T(pg[0], pg[1] + 110, 'MILKY WAY', { sz: 15, f: 'mono', c: C.cyan, a: 'middle', ls: 0.25 })));
      const ku = ss(tUn - 0.3, tUn + 1.0, t); put(TR(960, 980, 'Hundreds of billions of galaxies', { sz: 48, f: 'dp', w: 200, c: C.white, a: 'middle' }, ku * (1 - ss(b8.t1 + 1.4, b8.t1 + 2.2, t))));
      put(TR(960, 1022, 'IN THE OBSERVABLE UNIVERSE', { sz: 16, f: 'mono', c: C.grey, a: 'middle', ls: 0.3 }, ss(tUn + 0.3, tUn + 1.4, t) * (1 - ss(b8.t1 + 1.4, b8.t1 + 2.2, t))));
      const kh = ss(tUn + 0.5, tUn + 1.5, t) * (1 - ss(b8.t1 + 1.4, b8.t1 + 2.2, t)); if (pg && kh > 0) put(label(pg[0], pg[1], pg[0] + 90, pg[1] - 90, 'You are here', 'MILKY WAY + ANDROMEDA', { k: kh, c: C.cyan, sz: 22, r: 12 })); }
  });
  // ======== M31 in 3D: size, stars, black hole ========
  const tCore = word('b9', 'core'), tBH = word('b9', 'black');
  const PM = (() => { const m = M4.id(); m[5] = -1; m[12] = -NUC[0]; m[13] = NUC[1]; return m; })(); // photo px -> plane (y up), nucleus at origin
  const m31cam = t => { const k = ease(ss(b9.t0 + 0.3, word('b9', 'stars') + 0.8, t)); const kz = ss(tCore - 0.5, tBH + 0.9, t); const kb = ease(kz);
    const z = lerp(0.58, 0.68, k) * Math.exp(lerp(0, Math.log(9), Math.pow(kb, 1.4))); const off = 150 * k * (1 - kb);
    const yaw = lerp(0, -0.13, k) * (1 - kb), pitch = lerp(0, 0.17, k) * (1 - kb), roll = 0;
    const g = M4.mul(M4.tr(off / 960, 0, 0), galCam([0, 0, 0], z, yaw, pitch, 24, roll)); return { mvp: M4.mul(g, PM), g, k, kz, z, off }; };
  shot({ name: 'm31_3d', t0: b9.t0 - 0.8, t1: b10.t0 - 0.1, fi: 0.8, fo: 0.8,
    gl(t) { const c = m31cam(t); const kbh = ss(tBH - 0.2, tBH + 0.9, t); const kc = ss(b9.t0 - 0.2, b9.t0 + 1.2, t);
      A.SF.draw(M4.mul(M4.persp(50 * D2R, W / H, 0.5, 1e7), M4.look([0, 0, 0], [Math.sin(-0.1 * c.k), 0.08 * c.k, -1], [0, 1, 0])), 0.3 * kc * (1 - kbh));
      BL.add(); quad(A.m31, c.mvp, [0, 0, sol.W, sol.H], { u_alpha: 1 - ss(tBH - 0.5, tBH + 0.5, t), u_exp: 1.12, u_edge: 0.04 });
      if (kbh > 0) { BL.over(); use(P_BH, { u_c: [960, 540], u_rs: 72, u_k: kbh * 1.1, u_rot: (t - tBH) * 0.05 }); drawFS(); } },
    sv(t) { const c = m31cam(t); const kbh = ss(tBH - 0.2, tBH + 0.9, t);
      const kI = env(t, word('b9', 'largest') - 0.4, tCore - 0.2, 0.7, 0.6);
      put(`<rect x="0" y="0" width="900" height="1080" fill="url(#fadeL)" opacity="${f2(kI)}"/>`); put(infoPanel(110, 330, [['DIAMETER', '≈ 200,000 light-years'], ['STARS', '≈ 1 trillion'], ['IN THE LOCAL GROUP', 'the largest galaxy']], { k: kI * ss(word('b9', 'largest') - 0.4, word('b9', 'stars') + 0.5, t), title: 'THE ANDROMEDA GALAXY', width: 440 }));
      // 100,000 light-years along the major axis, drawn in the galaxy's plane
      const kb = env(t, word('b9', 'hundred') - 0.3, tCore - 0.3, 0.7, 0.6); if (kb > 0) { const hl = 25000 / 27.2, ca = Math.cos(A.MAJ), sa = Math.sin(A.MAJ), off = 430, al = 120;
        const pt = (u, v) => proj(c.g, [u * ca - v * sa * 0, -(u * sa) + v, 0]); const p0 = proj(c.g, [(al - hl) * ca - off * sa, -(al - hl) * sa - off * ca, 0]), p1 = proj(c.g, [(al + hl) * ca - off * sa, -(al + hl) * sa - off * ca, 0]);
        if (p0 && p1) { const l = eOut(kb); const m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]; const q0 = [lerp(m[0], p0[0], l), lerp(m[1], p0[1], l)], q1 = [lerp(m[0], p1[0], l), lerp(m[1], p1[1], l)];
          const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * R2D; void pt;
          put(L(q0[0], q0[1], q1[0], q1[1], { c: C.white, w: 1.5, op: kb }) + CIR(q0[0], q0[1], 3, { fill: C.white, c: C.white, op: kb }) + CIR(q1[0], q1[1], 3, { fill: C.white, c: C.white, op: kb }));
          put(`<g transform="translate(${f2(m[0])} ${f2(m[1])}) rotate(${f2(ang)})">` + T(0, 26, '50,000 LIGHT-YEARS', { sz: 15, f: 'mono', c: C.white, a: 'middle', ls: 0.2, op: ss(0.4, 1, kb) }) + '</g>'); } }
      const kB = ss(word('b9', 'hundred', 1) - 0.4, word('b9', 'Sun') + 0.4, t);
      put(TR(110, 860, 'Black hole M31*', { sz: 54, f: 'dp', w: 200, c: C.white }, kbh));
      put(TR(112, 906, '≈ 140 MILLION TIMES THE MASS OF THE SUN', { sz: 17, f: 'mono', c: C.amber, ls: 0.16 }, kB));
      put(TR(112, 936, 'ABOUT 30 × HEAVIER THAN THE BLACK HOLE AT THE HEART OF THE MILKY WAY', { sz: 13, f: 'mono', c: C.grey, ls: 0.14 }, ss(word('b9', 'Sun') - 0.2, word('b9', 'Sun') + 1.0, t)));
      put(TR(1810, 1030, 'ILLUSTRATION', { sz: 12, f: 'mono', c: C.dim, a: 'end', ls: 0.3 }, kbh)); }
  });
  // ======== companions: M32, M110, NGC 206 ========
  const cmpCam = t => zoomCam(1940, 1260, 0.56, 1900, 1330, 0.62, ss(b10.t0 - 0.6, b11.t0, t));
  const LOU = [ { f: FT.M32, z: 1.15, R: 150, at: [430, 250], w: 'M32', nm: 'M32', sub: 'COMPACT ELLIPTICAL  ·  ≈ 6,500 LIGHT-YEARS ACROSS', t0: word('b10', 'compact') - 0.4, sat: 1 },
    { f: FT.M110, z: 0.62, R: 170, at: [1630, 330], nm: 'M110', sub: 'DWARF ELLIPTICAL  ·  ≈ 17,000 LIGHT-YEARS ACROSS', t0: word('b10', 'larger') - 0.4, sat: 1 },
    { f: FT['NGC 206'], z: 1.7, R: 150, at: [330, 780], nm: 'NGC 206', sub: 'A HUGE CLOUD OF YOUNG, HOT, BLUE STARS', t0: word('b10', 'outer') - 0.3, sat: 1.9 } ];
  shot({ name: 'companions', t0: b10.t0 - 0.6, t1: b11.t0 - 0.2, fi: 0.8, fo: 0.8,
    gl(t) { const cam = cmpCam(t); photo(A.m31, cam, { u_exp: 1.05 });
      for (const l of LOU) { const k = ss(l.t0, l.t0 + 0.8, t); if (k <= 0) continue; const hs = l.R / l.z; const [fx, fy] = l.f;
        BL.over(); quad(A.m31, M4.ortho2d(), [l.at[0] - l.R, l.at[1] - l.R, l.R * 2, l.R * 2], { u_uvr: [(fx - hs) / sol.W, (fy - hs) / sol.H, 2 * hs / sol.W, 2 * hs / sol.H], u_ellOn: 1, u_ell: [fx, fy, hs, 0], u_alpha: eOut(k), u_exp: 1.25, u_sat: l.sat }); } },
    sv(t) { const cam = cmpCam(t); put(hudTop('ANDROMEDA  ·  COMPANIONS AND STAR CLOUDS', ss(b10.t0 - 0.3, b10.t0 + 0.8, t)));
      for (const l of LOU) { const k = ss(l.t0, l.t0 + 0.8, t); if (k <= 0) continue; const p = cam.f(l.f[0], l.f[1]); const [ax, ay] = l.at;
        const d = Math.hypot(ax - p[0], ay - p[1]), ux = (ax - p[0]) / d, uy = (ay - p[1]) / d;
        let s = CIR(p[0], p[1], 16, { c: C.amber, w: 1.4, op: k }) + L(p[0] + ux * 18, p[1] + uy * 18, ax - ux * (l.R + 4), ay - uy * (l.R + 4), { c: C.amber, w: 1.1, op: 0.8 * k, k: eOut(k) });
        s += CIR(ax, ay, l.R + 2, { c: C.amber, w: 1.6, op: k, k: k });
        const below = ay < 540; const ty = below ? ay + l.R + 46 : ay - l.R - 52;
        s += TR(ax, ty, l.nm, { sz: 34, f: 'dp', w: 250, c: C.white, a: 'middle' }, ss(0.3, 1, k)) + TR(ax, ty + 28, l.sub, { sz: 13, f: 'mono', c: C.amber, a: 'middle', ls: 0.14 }, ss(0.5, 1, k));
        put(s); } }
  });
  // ======== approach: one forecast, then many ========
  const ORB = await getJSON('data/orbits.json');
  const partialPL = (pts, k) => { if (k >= 1) return pts; if (k <= 0 || pts.length < 2) return []; const d = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const x = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(x); tot += x; }
    let L = k * tot; const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (L >= d[i - 1]) { out.push(pts[i]); L -= d[i - 1]; } else { const f = d[i - 1] > 0 ? L / d[i - 1] : 0; out.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); break; } } return out; };
  const runsPL = (pts, c, r0) => { const res = []; let cur = [], inn = null; for (const p of pts) { const isIn = Math.hypot(p[0] - c[0], p[1] - c[1]) < r0; if (inn === null) inn = isIn;
      if (isIn !== inn) { cur.push(p); if (cur.length > 1) res.push([inn, cur]); cur = [p]; inn = isIn; } else cur.push(p); } if (cur.length > 1) res.push([inn, cur]); return res; };
  const MX = 700, MY = 560, KPX = 0.98; const opx = p => [MX + p[0] * KPX, MY - p[1] * KPX];
  const tDec = word('b11', 'decades'), tLat = word('b11', 'latest'), tFF = word('b11', 'fifty');
  shot({ name: 'approach', t0: b11.t0 - 0.6, t1: b12.t0 - 0.1, fi: 0.8, fo: 0.7,
    gl(t) { A.SF.draw(skyM, 0.2); const k = ss(b11.t0 - 0.6, b11.t0 + 0.4, t);
      BL.add(); quad(A.mw, M4.ortho2d(), [MX - 85, MY - 85, 170, 170], { u_alpha: k, u_exp: 1.2, u_black: 0.012, u_ellOn: 1, u_ell: [2048, 2048, 2100, 0] });
      const n = A.feat.m31.nucleus, mp = opx([770, 0]); const m = M4.mul(M4.ortho2d(), M4.chain(M4.tr(mp[0], mp[1], 0), M4.rz(-0.5), M4.sc(0.075, 0.075, 1), M4.tr(-n[0], -n[1], 0)));
      quad(A.m31, m, [0, 0, sol.W, sol.H], { u_alpha: k, u_exp: 1.6, u_black: 0.012, u_ellOn: 0.4, u_ell: [n[0], n[1], 2300, A.MAJ] }); },
    sv(t) { const k = ss(b11.t0 - 0.4, b11.t0 + 0.6, t); const mp = opx([770, 0]); let s = '';
      s += T(MX, MY + 120, 'MILKY WAY', { sz: 14, f: 'mono', c: C.cyan, a: 'middle', ls: 0.25, op: k }) + T(mp[0], mp[1] + 120, 'ANDROMEDA', { sz: 14, f: 'mono', c: C.amber, a: 'middle', ls: 0.25, op: k });
      const ka = env(t, word('b11', 'coming') - 0.4, tDec - 0.2, 0.7, 0.6); const ax = mp[0] - 100, bx = mp[0] - 330;
      s += G(ka, P(`M${ax},${MY}H${bx + 4} M${bx + 22},${MY - 12}L${bx},${MY}L${bx + 22},${MY + 12}`, { c: C.gold, w: 3, filt: 'gl' }) + T((ax + bx) / 2, MY - 30, '≈ 110 km/s', { sz: 30, f: 'dp', w: 250, c: C.white, a: 'middle' }) + T((ax + bx) / 2, MY + 44, '≈ 400,000 km/h', { sz: 16, f: 'mono', c: C.gold, a: 'middle', ls: 0.15 }));
      // 2012 forecast
      const kr = env(t, tDec - 0.3, tLat + 1.0, 0.6, 0.8); if (kr > 0) { const pts = ORB.ref.p.map(opx); const kk = ss(tDec - 0.2, word('b11', 'certain') + 0.2, t);
        s += G(kr, PL(pts, { c: C.amber, w: 2.6, k: kk, filt: 'gl' }) + T(1240, 220, 'THE 2012 FORECAST', { sz: 15, f: 'mono', c: C.amber, ls: 0.25 }) + T(1240, 262, 'a head-on collision', { sz: 34, f: 'dp', w: 250, c: C.white })); }
      // ensemble
      const ke = ss(tLat - 0.4, tLat + 0.4, t); if (ke > 0) { const kk = ss(tLat - 0.2, tFF + 0.2, t); let nm = 0, nn = 0;
        ORB.ens.forEach((o, i) => { const mg = o.m !== null; const pts = (mg ? o.p.slice(0, Math.min(o.p.length, Math.round(o.m / 0.05) + 1)) : o.p).map(opx); if (mg) nm++; else nn++;
          // the tight late loops around the Milky Way are drawn faintly, so the many paths do not pile up into a bright blob
          const pp = partialPL(pts, clamp(kk * 1.15 - (i % 8) * 0.02)), base = (mg ? 0.5 : 0.42) * ke;
          runsPL(pp, [MX, MY], 95).forEach(([inn, sg]) => { s += PL(sg, { c: mg ? C.amber : C.cyan, w: inn ? 0.8 : 1.1, op: base * (inn ? 0.16 : 1) }); }); });
        const yr = Math.round(10 * ss(tLat - 0.2, tFF + 0.2, t) * 10) / 10; s += T(1840, 90, `+ ${yr.toFixed(1)} BILLION YEARS`, { sz: 16, f: 'mono', c: C.grey, a: 'end', ls: 0.2, op: ke });
        const k5 = ss(tFF - 0.3, tFF + 0.6, t); s += TR(1240, 300, '≈ 50 %', { sz: 96, f: 'dp', w: 200, c: C.white }, k5) + TR(1244, 342, 'CHANCE OF A MERGER IN THE NEXT 10 BILLION YEARS', { sz: 15, f: 'mono', c: C.amber, ls: 0.14 }, k5);
        s += TR(1244, 372, 'BASED ON HUBBLE + GAIA DATA  ·  SAWALA ET AL. 2025', { sz: 12, f: 'mono', c: C.grey, ls: 0.16 }, ss(tFF + 0.2, tFF + 1.2, t));
        s += G(ke, L(1244, 980, 1290, 980, { c: C.amber, w: 2 }) + T(1302, 986, 'MERGE', { sz: 14, f: 'mono', c: C.amber, ls: 0.2 }) + L(1420, 980, 1466, 980, { c: C.cyan, w: 2 }) + T(1478, 986, 'PASS BY', { sz: 14, f: 'mono', c: C.cyan, ls: 0.2 }));
        s += TR(110, 1010, 'POSSIBLE PATHS OF ANDROMEDA RELATIVE TO THE MILKY WAY  ·  SCHEMATIC', { sz: 12, f: 'mono', c: C.dim, ls: 0.18 }, ke); }
      s += TR(110, 1010, 'GALAXY SIZES ENLARGED', { sz: 12, f: 'mono', c: C.dim, ls: 0.18 }, k * (1 - ke));
      put(s); }
  });
  // ======== merger simulation ========
  const CJ = await getJSON('data/collide.json'); const CB = new Uint16Array(CJ.F * CJ.N * 3); for (let i = 0; i < CJ.chunks.length; i++) { const u = new Uint16Array(await (await fetch(`data/collide_${i}.bin`)).arrayBuffer()); CB.set(u, CJ.chunks[i][0] * CJ.N * 3); } const CC = new Uint8Array(await (await fetch('data/collide_col.bin')).arrayBuffer());
  const NP = CJ.N, NF = CJ.F; const SIM = new PointSet(NP);
  for (let i = 0; i < NP; i++) { const r = CC[i * 3], g = CC[i * 3 + 1], b = CC[i * 3 + 2], mx = Math.max(r, g, b, 1); SIM.col.set([r / mx, g / mx, b / mx, 1], i * 4); SIM.size[i] = 1; } SIM.upload('cs');
  const COM = []; for (let f = 0; f < NF; f++) { let x = 0, y = 0, z = 0; const o = f * NP * 3; for (let i = 0; i < NP; i++) { x += F16[CB[o + i * 3]]; y += F16[CB[o + i * 3 + 1]]; z += F16[CB[o + i * 3 + 2]]; } COM.push([x / NP, y / NP, z / NP]); }
  const tS0 = b12.t0 - 0.2, tS1 = word('b12', 'galaxy') + 0.4; const gyr = t => 4.8 * ss(tS0, tS1, t) ** 1 * 1;
  const simSet = g => { const fr = clamp(g / CJ.dt_frame_gyr, 0, NF - 1.001), f0 = Math.floor(fr), w = fr - f0, o0 = f0 * NP * 3, o1 = o0 + NP * 3; const c0 = COM[f0], c1 = COM[f0 + 1];
    const cx = lerp(c0[0], c1[0], w), cy = lerp(c0[1], c1[1], w), cz = lerp(c0[2], c1[2], w); const p = SIM.pos;
    for (let i = 0; i < NP * 3; i += 3) { p[i] = lerp(F16[CB[o0 + i]], F16[CB[o1 + i]], w) - cx; p[i + 1] = lerp(F16[CB[o0 + i + 1]], F16[CB[o1 + i + 1]], w) - cy; p[i + 2] = lerp(F16[CB[o0 + i + 2]], F16[CB[o1 + i + 2]], w) - cz; }
    SIM.upload('p'); };
  const simCam = t => { const g = gyr(t); const dist = lerp(620, 260, ss(0.5, 3.6, g)); const yaw = 0.5 + 0.06 * (t - tS0), pitch = 0.55 - 0.15 * ss(tS0, b12.t1, t);
    const eye = [dist * Math.cos(pitch) * Math.sin(yaw), dist * Math.sin(pitch), dist * Math.cos(pitch) * Math.cos(yaw)]; return M4.mul(M4.persp(36 * D2R, W / H, 1, 1e5), M4.look(eye, [0, 0, 0], [0, 1, 0])); };
  const tEv = word('b12', 'Even'), tSp = word('b12', 'space');
  shot({ name: 'merger', t0: b12.t0 - 0.6, t1: c3m[0] + 0.4, fi: 0.8, fo: 1.0,
    gl(t) { A.SF.draw(skyM, 0.2); simSet(gyr(t)); const kd = 1 - 0.78 * ss(tEv - 0.4, tEv + 0.6, t); BL.add(); SIM.draw(simCam(t), { u_exp: 0.15 * kd, u_ps: 2.0, u_minpx: 1.5, u_maxpx: 6, u_soft: 2.6 }); },
    sv(t) { const g = gyr(t); const k = ss(b12.t0 - 0.4, b12.t0 + 0.6, t);
      put(hudTop('SIMULATION  ·  IF THE TWO GALAXIES MERGE', k));
      put(TR(1810, 90, `+ ${g.toFixed(1)} BILLION YEARS`, { sz: 22, f: 'mono', c: C.white, a: 'end', ls: 0.12 }, k));
      put(TR(1810, 1030, 'SIMPLIFIED MODEL  ·  110,000 PARTICLES', { sz: 12, f: 'mono', c: C.dim, a: 'end', ls: 0.25 }, k));
      put(TR(110, 900, 'One giant elliptical galaxy', { sz: 50, f: 'dp', w: 200, c: C.white }, env(t, word('b12', 'merge') - 0.2, tEv - 0.2, 0.9, 0.6)));
      put(TR(112, 944, 'NICKNAMED “MILKOMEDA”', { sz: 16, f: 'mono', c: C.amber, ls: 0.25 }, env(t, word('b12', 'elliptical'), tEv - 0.2, 0.9, 0.6)));
      // the emptiness of space
      const ka = ss(tEv - 0.2, tEv + 0.8, t); if (ka > 0) { let s = ''; const y = 850;
        s += TR(960, 180, 'Stars almost never collide', { sz: 56, f: 'dp', w: 200, c: C.white, a: 'middle' }, ka);
        const kg = ss(word('b12', 'collide') - 0.2, tSp, t); s += CIR(300, y, 5, { fill: C.gold, c: C.gold, op: kg, filt: 'gl' }) + TR(300, y + 50, 'THE SUN AS A GRAIN', { sz: 14, f: 'mono', c: C.gold, a: 'middle', ls: 0.18 }, kg) + TR(300, y + 72, 'OF SAND (1 mm)', { sz: 14, f: 'mono', c: C.gold, a: 'middle', ls: 0.18 }, kg);
        const kl = ss(tSp - 0.2, word('b12', 'vast') + 0.2, t); s += L(312, y, 1610, y, { c: C.white, w: 1.2, dash: '2 7', k: kl, op: 0.8 }) + CIR(1620, y, 4, { fill: C.cyan, c: C.cyan, op: ss(0.8, 1, kl), filt: 'gl' });
        s += TR(1620, y + 50, 'NEAREST STAR', { sz: 14, f: 'mono', c: C.cyan, a: 'middle', ls: 0.18 }, ss(0.8, 1, kl)) + TR(960, y - 30, '29 km', { sz: 44, f: 'dp', w: 250, c: C.white, a: 'middle' }, ss(0.5, 1, kl));
        put(s); } }
  });
});
