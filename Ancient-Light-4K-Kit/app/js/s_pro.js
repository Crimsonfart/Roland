'use strict';
// ---------- shared scene utilities + PROLOGUE & TITLE ----------
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function gauss(r) { const u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const persp = (fov = 50, n = 1, f = 1e6) => M4.persp(fov * D2R, W / H, n, f);

// 3D starfield in a long box around the -z axis
class Starfield3D {
  constructor(n, seed = 7, R = 4000, Z = 80000) { const r = rng(seed); this.ps = new PointSet(n);
    for (let i = 0; i < n; i++) { const a = r() * 2 * Math.PI, rad = Math.sqrt(r()) * R + 60; this.ps.pos[i * 3] = Math.cos(a) * rad; this.ps.pos[i * 3 + 1] = Math.sin(a) * rad; this.ps.pos[i * 3 + 2] = -r() * Z + 2000;
      const u = r(); const T = u < 0.55 ? 3300 + r() * 1800 : u < 0.85 ? 5200 + r() * 1800 : 7500 + r() * 16000; const c = bbRGB(T);
      const b = Math.exp(gauss(r) * 1.0) * 1.6; this.ps.col.set([c[0], c[1], c[2], b], i * 4); this.ps.size[i] = 2.2 + r() * 2.0; }
    this.ps.upload(); }
  draw(mvp, k = 1, o = {}) { BL.add(); this.ps.draw(mvp, Object.assign({ u_exp: k, u_att: 2500, u_fall: 6000, u_minpx: 2.2, u_maxpx: 9, u_soft: 3.2 }, o)); }
}
// soft galactic band / nebula background (quarter res)
const P_BAND = fsProg(`uniform float u_k,u_ang,u_off,u_w; uniform vec2 u_drift; uniform vec3 u_c1,u_c2;
void main(){ vec2 p=PX()/1080.; vec2 c=vec2(.888,.5); vec2 d=p-c; float ca=cos(u_ang),sa=sin(u_ang); vec2 q=vec2(ca*d.x+sa*d.y,-sa*d.x+ca*d.y);
 q+=u_drift; float n=fbm(q*4.+2.), n2=fbm(q*9.+9.), n3=fbm(q*22.+4.); float y=q.y-u_off+.07*(n-.5);
 float band=exp(-y*y/(u_w*u_w))*(.25+1.1*n*n)*(.7+.6*n3); float dust=smoothstep(.48,.72,fbm(q*7.+20.)+.15*n3)*exp(-y*y/(u_w*u_w*.3));
 band*=1.-.85*dust; float core=exp(-y*y/(u_w*u_w*.12))*n*n*.6; vec3 col=(mix(u_c1,u_c2,n2)*band+u_c2*core*(1.-dust))*u_k; o=vec4(col,1.); }`, { u_k: 1, u_ang: -0.35, u_off: 0, u_w: 0.16, u_drift: [0, 0], u_c1: [0.03, 0.04, 0.075], u_c2: [0.09, 0.07, 0.055] });
function band(o = {}) { const cur = CUR_FB; bindFB(RT.q); BL.none(); use(P_BAND, o); drawFS(); bindFB(cur); BL.add(); use(P_COPY, { u_tex: RT.q, u_k: 1 }); drawFS(); }

// photon streaks: particles travelling toward the camera
function photonStreaks(ls, mvp, t, o = {}) { const r = rng(o.seed || 3), n = o.n || 160, k = o.k === undefined ? 1 : o.k;
  for (let i = 0; i < n; i++) { const a = r() * 2 * Math.PI, rad = 40 + Math.pow(r(), 0.7) * (o.R || 1400), sp = (o.speed || 9000) * (0.7 + 0.6 * r()), ph = r();
    const Z = o.Z || 60000; let z = -((ph * Z + t * sp) % Z) + (o.z0 || 0); const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
    const p1 = proj(mvp, [x, y, z]), p0 = proj(mvp, [x, y, z - (o.len || 2600)]); if (!p1 || !p0) continue;
    const T = r() < 0.5 ? 4200 + r() * 2000 : 7000 + r() * 12000, c = bbRGB(T), b = k * (0.4 + 0.6 * r()) * Math.min(1, 2400 / Math.max(300, -z + (o.camz || 0)));
    ls.seg(p0[0], p0[1], p1[0], p1[1], 1.3, [c[0], c[1], c[2], 0], [c[0] * 2.2, c[1] * 2.2, c[2] * 2.2, b]); }
}
const LS = new LineSet(400000);

// camera sensor: Bayer mosaic + photon accumulation
const P_SENSOR = fsProg(`uniform sampler2D u_img; uniform vec2 u_isz,u_c; uniform float u_z,u_E,u_exp;
void main(){ vec2 px=PX(); vec2 q=u_c+(px-vec2(960.,540.))/u_z; vec2 ip=floor(q), f=fract(q);
 float lod=max(0.,log2(1./u_z)); vec3 col=textureLod(u_img,(ip+.5)/u_isz,lod).rgb; vec3 smoothc=textureLod(u_img,q/u_isz,lod).rgb;
 int bx=int(mod(ip.x,2.)), by=int(mod(ip.y,2.)); int ch=(bx==0&&by==0)?0:((bx==1&&by==1)?2:1);
 float m=ch==0?col.r:(ch==1?col.g:col.b); vec3 tint=ch==0?vec3(1.,.12,.08):(ch==1?vec3(.12,1.,.25):vec3(.12,.3,1.));
 float lam=m*u_E*900.; float n=(h12(ip+floor(u_E*24.)*13.1)-.5)*3.4; float acc=max(0.,lam+n*sqrt(lam))/900.;
 float slot=floor(u_t*9.); float hit=step(h12(ip*1.37+slot*7.7),.05+m*1.2)*exp(-fract(u_t*9.)*5.)*smoothstep(1.,6.,u_z);
 vec2 g=abs(f-.5); float cell=1.-smoothstep(.36,.47,max(g.x,g.y)); float lens=exp(-dot(f-vec2(.38,.36),f-vec2(.38,.36))*28.)*.08;
 vec3 mosaic=(tint*(acc*u_exp*2.2+.006)+vec3(lens)*smoothstep(4.,20.,u_z))*cell + tint*hit*.9*cell;
 float nn=(h12(floor(q)+floor(u_E*30.)*3.3)-.5)*2.;
 float lamc=dot(smoothc,vec3(.3,.5,.2))*u_E*900.; vec3 full=smoothc*min(1.,u_E*1.4)*(1.+nn*1.6/sqrt(lamc+1.))*u_exp;
 float km=smoothstep(1.6,9.,u_z); o=vec4(mix(full,mosaic,km),1.); }`, { u_exp: 1 });

INIT.push(async () => {
  const SF = new Starfield3D(9000, 11); const SENS_C = [1905, 1712];
  A.SF = SF;
  const p2 = seg('p2'), p3 = seg('p3'), ti = mark('title'), c1 = mark('ch1');
  const tSensor = word('p2', 'sensor'), tEarth = word('p2', 'Earth');
  // --- shot 1: drifting starfield + photon streaks
  shot({ name: 'pro_stars', t0: 0, t1: tSensor + 0.2, fi: 2.8, fo: 1.0,
    gl(t) { const z = -t * 260; const mvp = M4.mul(persp(55), M4.look([Math.sin(t * .05) * 60, 20, z], [0, 0, z - 1000], [Math.sin(t * .03) * .1, 1, 0]));
      band({ u_k: 1.0, u_drift: [t * 0.004, 0] }); SF.draw(mvp, 1.0);
      const kp = ss(p2.t0 - 0.6, p2.t0 + 1.2, t); if (kp > 0) { LS.reset(); photonStreaks(LS, mvp, t, { k: kp * 0.8, camz: z, z0: z, speed: 5000 + 9000 * ss(p2.t0, tSensor, t), n: 120, len: 1800 }); BL.add(); LS.draw(); } },
  });
  // --- shot 2: camera sensor macro -> photo forms photon by photon
  shot({ name: 'pro_sensor', t0: tSensor - 0.5, t1: p3.t0 + 0.6, fi: 0.7, fo: 0.6,
    gl(t) { const k = ss(tSensor - 0.3, tEarth + 1.0, t); const z = Math.exp(lerp(Math.log(48), Math.log(0.5), ease(k)));
      const c = lerpA(SENS_C, [1920, 1080], ease(ss(0.15, 1, k)));
      const E = 0.03 + 0.97 * ss(tSensor, p3.t0 + 0.2, t) ** 1.6;
      BL.none(); use(P_SENSOR, { u_img: A.ic443, u_isz: [A.ic443.w, A.ic443.h], u_c: c, u_z: z, u_E: E, u_t: t, u_exp: 1.15 }); drawFS(); },
    sv(t) { const k1 = env(t, tSensor + 0.1, tEarth - 0.2, 0.5, 0.5);
      if (k1 > 0) { put(TR(110, 990, 'CAMERA SENSOR  ·  EVERY PIXEL COUNTS PHOTONS', { sz: 19, f: 'mono', c: C.amber, ls: 0.18 }, k1)); }
      const k2 = env(t, tEarth - 0.3, p3.t0 + 0.6, 0.5, 0.5);
      if (k2 > 0) put(TR(110, 990, 'THE IMAGE BUILDS UP, PHOTON BY PHOTON', { sz: 19, f: 'mono', c: C.amber, ls: 0.18 }, k2)); }
  });
  // --- shot 3: triptych
  const tA = p3.s[0][0], tB = p3.s[1][0];
  const PAN = [{ tx: 'ic443', name: 'IC 443', sub: 'THE JELLYFISH NEBULA', d: '5,000 LIGHT-YEARS' }, { tx: 'm31', name: 'M31', sub: 'THE ANDROMEDA GALAXY', d: '2.5 MILLION LIGHT-YEARS' }, { tx: 'm33', name: 'M33', sub: 'THE TRIANGULUM GALAXY', d: '2.7 MILLION LIGHT-YEARS' }];
  const panRect = (i, t) => { const s = lerp(1, 1.05, ss(tA, ti[1], t)); const w = 560 * s, h = 315 * s, gap = 40 * s; const x = W / 2 + (i - 1) * (w + gap) - w / 2, y = 500 - h / 2; return [x, y, w, h]; };
  shot({ name: 'pro_tri', t0: p3.t0 - 0.2, t1: ti[0] + 2.2, fi: 0.5, fo: 2.0,
    gl(t) { band({ u_k: 0.35, u_drift: [t * 0.004, 0] }); SF.draw(M4.mul(persp(55), M4.look([0, 0, -t * 100], [0, 0, -t * 100 - 1000], [0, 1, 0])), 0.5);
      PAN.forEach((p, i) => { const k = ss(tA - 0.2 + i * 0.35, tA + 0.9 + i * 0.35, t); if (k <= 0) return; const r = panRect(i, t); const tx = A[p.tx];
        const zoom = lerp(1.0, 1.12, ss(tA, ti[1], t)); const uw = 1 / zoom, ux = (1 - uw) / 2;
        BL.over(); quad(tx, M4.ortho2d(), [r[0], r[1] + (1 - eOut(k)) * 30, r[2], r[3]], { u_alpha: k, u_exp: 1.1, u_uvr: [ux, ux, uw, uw] }); }); },
    sv(t) { PAN.forEach((p, i) => { const k = ss(tA - 0.2 + i * 0.35, tA + 0.9 + i * 0.35, t); const r = panRect(i, t);
        put(brackets(r[0] - 10, r[1] - 10 + (1 - eOut(k)) * 30, r[2] + 20, r[3] + 20, { k, len: 18, c: C.white, op: 0.6 }));
        const k2 = ss(tB - 0.3 + i * 0.4, tB + 0.6 + i * 0.4, t);
        put(TR(r[0], r[1] + r[3] + 52, p.name, { sz: 30, f: 'dp', w: 300, c: C.white, ls: 0.06 }, k));
        put(TR(r[0], r[1] + r[3] + 82, p.sub, { sz: 15, f: 'mono', c: C.grey, ls: 0.2 }, k));
        put(TR(r[0] + r[2], r[1] + r[3] + 52, p.d, { sz: 16, f: 'mono', c: C.amber, a: 'end', ls: 0.14 }, k2)); }); }
  });
  // --- title
  const P_TITLE = fsProg(`uniform float u_k,u_s; void main(){ vec2 p=PX(); vec2 q=(p-vec2(960.,540.))/1080.;
    q.y-=.062; float streak=exp(-pow(q.y/0.0035,2.))*exp(-abs(q.x)*2.2)*u_s; float halo=exp(-dot(q*vec2(.5,3.),q*vec2(.5,3.))*9.)*u_s*.16;
    float n=fbm(q*3.+vec2(u_t*.02,0.)); vec3 neb=mix(vec3(.01,.015,.03),vec3(.035,.025,.02),n)*n*u_k*.5;
    o=vec4(neb+vec3(1.,.82,.62)*(streak*1.4+halo),1.); }`);
  shot({ name: 'title', t0: ti[0] - 0.8, t1: c1[0] + 0.9, fi: 1.4, fo: 1.2,
    gl(t) { const k = ss(ti[0] - 0.5, ti[0] + 1.5, t); const s = ss(ti[0], ti[0] + 1.2, t) * (1 - 0.6 * ss(ti[0] + 2, ti[1], t)) * (1 - ss(c1[0] - 0.4, c1[0] + 0.6, t));
      BL.none(); use(P_TITLE, { u_k: k, u_s: s * 1.2, u_t: t }); drawFS();
      const z = -t * 120; SF.draw(M4.mul(persp(55), M4.look([0, 0, z], [0, 0, z - 1000], [0, 1, 0])), 0.6 * k); },
    sv(t) { const ko = 1 - ss(c1[0] - 1.6, c1[0] - 0.5, t); const k = ss(ti[0] + 0.1, ti[0] + 2.4, t) * ko, k2 = ss(ti[0] + 1.4, ti[0] + 3.0, t) * ko;
      put(TR(W / 2, 560, 'ANCIENT LIGHT', { sz: 132, f: 'dp', w: 200, c: '#fbf6ee', a: 'middle', ls: 0.34, lsAnim: 0.18, rise: 0 }, k));
            put(TR(W / 2, 690, 'THREE PHOTOGRAPHS  ·  THREE JOURNEYS THROUGH SPACE AND TIME', { sz: 17, f: 'mono', c: C.grey, a: 'middle', ls: 0.32 }, k2)); }
  });
});
