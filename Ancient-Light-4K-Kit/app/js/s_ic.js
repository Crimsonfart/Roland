'use strict';
// ---------- CHAPTER I : IC 443, THE JELLYFISH NEBULA ----------
// photo helpers shared by all chapters
function photo(tx, cam, U = {}) { BL.over(); quad(tx, cam.mvp, [0, 0, tx.w, tx.h], U); }
function hudTop(txt, k) { if (k <= 0) return ''; return TR(70, 78, txt, { sz: 15, f: 'mono', c: C.grey, ls: 0.3, w: 400, rise: 0 }, k) + L(70, 92, 70 + 46 * eOut(k), 92, { c: C.amber, w: 1.5, op: k }); }
function zoomCam(cx0, cy0, z0, cx1, cy1, z1, k, rot = 0) { const z = Math.exp(lerp(Math.log(z0), Math.log(z1), k)); return cam2d(lerp(cx0, cx1, k), lerp(cy0, cy1, k), z, rot); }
// cuneiform-like clay tablet (procedural SVG)
function tablet(x, y, w, h, k, seed = 5) { if (k <= 0) return ''; const r = rng(seed); let s = '';
  s += `<g opacity="${f2(eOut(k))}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.12}" fill="#8a6f52"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="${w * 0.11}" fill="#a88a68"/>`;
  const rows = 7, rh = (h - 40) / rows; for (let i = 0; i < rows; i++) { const yy = y + 26 + i * rh; s += `<line x1="${x + 14}" y1="${yy + rh * 0.92}" x2="${x + w - 14}" y2="${yy + rh * 0.92}" stroke="#6e563e" stroke-width="1.2" opacity=".6"/>`;
    let xx = x + 22; while (xx < x + w - 34) { const nw = 1 + Math.floor(r() * 3); for (let j = 0; j < nw; j++) { const o = r(); const hx = xx + j * 9, hy = yy + rh * 0.3 + (o < .5 ? 0 : 6);
        if (o < 0.6) s += `<path d="M${f2(hx)},${f2(hy)}l7,-3l0,7z M${f2(hx + 6)},${f2(hy + 0.5)}l12,0" stroke="#5b4430" stroke-width="2" fill="#5b4430"/>`;
        else s += `<path d="M${f2(hx)},${f2(hy - 4)}l-3,7l6,0z M${f2(hx)},${f2(hy + 2)}l0,${f2(rh * 0.42)}" stroke="#5b4430" stroke-width="2" fill="#5b4430"/>`; }
      xx += nw * 10 + 12 + r() * 10; } }
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.12}" fill="none" stroke="#c9ab86" stroke-width="1.5" opacity=".5"/></g>`; return s; }

INIT.push(async () => {
  const sol = A.sol.ic443, FT = A.feat.ic443; const SFg = new StarField(A.cat.gem);
  const a1 = seg('a1'), a2 = seg('a2'), a3 = seg('a3'), a4 = seg('a4'), a5 = seg('a5'), a6 = seg('a6'), c1 = mark('ch1');
  const PC = px2sky(sol, sol.W / 2, sol.H / 2); // photo centre on sky
  const northAng = Math.atan2(sol.M[1][1], sol.M[0][1]); // direction of north in image px
  const rotF = Math.PI / 2 - northAng;
  const V0 = [104.5, 22.6, 40, 0], V1 = [97.0, 22.4, 120, 0.25], V2 = [PC[0], PC[1], 0.5 * 3600 / sol.scale, rotF];
  const tZ0 = word('a1', 'Propus') - 0.3, tZ1 = a2.t0 + 0.4, tLines = a1.t0 + 0.2;
  const chartView = t => { const k1 = ease(ss(word('a1', 'Near') - 0.4, tZ0 + 0.3, t)); const k2 = ease(ss(tZ0, tZ1, t)); return k2 > 0 ? viewLerp(V1, V2, k2) : viewLerp(V0, V1, k1); };
  // ---- shot: Gemini sky chart -> zoom into the photograph
  shot({ name: 'gem_chart', t0: c1[0] - 0.6, t1: tZ1 + 0.6, fi: 1.0, fo: 0.5,
    gl(t) { const v = chartView(t), kz = ss(tZ0, tZ1, t); const dim = 1 - 0.55 * env(t, c1[0] - 1, a1.t0 - 0.2, 0.5, 1.2);
      skyBG(v, { k: dim * (1 - ss(0, 0.35, kz)) * 0.8 });
      SFg.draw(v, { k: dim * (1 - ss(0.55, 0.95, kz)), size: 1 + 0.6 * kz, bright: 1.0 });
      const kp = ss(word('a1', 'faint') - 0.6, word('a1', 'shell') + 0.4, t);
      if (kp > 0) { const af = photoAffine(sol, v, sol.W / 2, sol.H / 2); if (af) photo(A.ic443, af, { u_alpha: kp, u_exp: 1.05 }); } },
    sv(t) { const v = chartView(t), kz = ss(tZ0, tZ1, t), dim = 1 - env(t, c1[0] - 1, a1.t0 - 0.3, 0.5, 1.0);
      put(G(dim * (1 - ss(0.3, 0.8, kz)), skyGrid(v, { op: 0.12 })));
      const kl = ss(tLines, word('a1', 'Twins') + 0.6, t), fadeAll = 1 - ss(0.35, 0.75, kz);
      put(G(dim * fadeAll, conLines(v, 'gem', { k: kl, op: 0.6 })));
      const kn = ss(word('a1', 'Twins') - 0.3, word('a1', 'Twins') + 0.6, t) * fadeAll * dim;
      put(G(kn, starLabel(v, 'gem', 'Castor', 'Castor', { sz: 20 }) + starLabel(v, 'gem', 'Pollux', 'Pollux', { sz: 20 }) + starLabel(v, 'gem', 'Alhena', 'Alhena', { sz: 16 })));
      const pg = v.p(111.5, 29.0); if (pg) put(TR(pg[0], pg[1], 'GEMINI', { sz: 34, f: 'dp', w: 200, c: C.white, a: 'middle', ls: 0.5 }, kn));
      const kf2 = ss(word('a1', 'feet') - 0.2, word('a1', 'feet') + 0.6, t) * (1 - ss(0.15, 0.5, kz)) * dim;
      for (const nm of ['Propus', 'Tejat']) { const p = v.p(...CON.gem.stars[nm]); if (p) put(target(p[0], p[1], 14, { k: kf2, c: C.amber, tick: 0 })); }
      put(G(kf2, starLabel(v, 'gem', 'Propus', 'Propus  (η Gem)', { sz: 18, c: C.amber, dx: 22, dy: 26 })));
      const kfr = ss(word('a1', 'beside') - 0.2, word('a1', 'Propus') + 0.4, t) * (1 - ss(0.6, 0.95, kz)) * dim;
      put(photoFrame(v, sol, { k: kfr, c: C.amber, w: 1.5 }));
      const pc = v.p(...PC); const kic = ss(word('a1', 'ghostly') - 0.3, word('a1', 'shell') + 0.3, t) * (1 - ss(0.75, 0.98, kz));
      if (pc) put(TR(pc[0], pc[1] - 26 - 260 * kz, 'IC 443', { sz: 22, f: 'mono', c: C.amber, a: 'middle', ls: 0.2 }, kic));
      // chapter card
      const kc = env(t, c1[0] + 0.1, a1.t0 + 0.2, 1.0, 0.9); put(chapterCard('CHAPTER  I', 'THE JELLYFISH', 'IC 443  ·  SUPERNOVA REMNANT IN GEMINI', kc));
    }
  });
  // ---- shot: the photograph, title
  const CEN = [1840, 1010];
  shot({ name: 'ic_photo1', t0: tZ1 - 0.2, t1: a3.t0 + 3.4, fi: 0.4, fo: 0.9,
    gl(t) { const k = ss(tZ1 - 0.2, a3.t0 + 3.4, t); const cam = zoomCam(1920, 1080, 0.5, CEN[0], CEN[1] + 60, 0.56, ease(k)); photo(A.ic443, cam, { u_exp: 1.08 }); },
    sv(t) { const k = env(t, a2.t0 - 0.1, a3.t0 + 0.3, 0.6, 0.7);
      put(TR(110, 900, 'IC 443', { sz: 76, f: 'dp', w: 200, c: C.white, ls: 0.08, lsAnim: 0.1 }, ss(a2.t0 - 0.1, a2.t0 + 1.0, t) * k));
      put(TR(114, 948, 'THE JELLYFISH NEBULA', { sz: 22, f: 'mono', c: C.amber, ls: 0.3 }, ss(word('a2', 'Jellyfish') - 0.3, word('a2', 'Jellyfish') + 0.6, t) * k));
      put(TR(114, 986, 'SUPERNOVA REMNANT  ·  CONSTELLATION GEMINI  ·  RA 06h 17m  DEC +22° 34′', { sz: 15, f: 'mono', c: C.grey, ls: 0.16 }, ss(word('a2', 'Nebula'), word('a2', 'Nebula') + 1.0, t) * k));
      const cam = zoomCam(1920, 1080, 0.5, CEN[0], CEN[1] + 60, 0.56, ease(ss(tZ1 - 0.2, a3.t0 + 3.4, t)));
      const kp = ss(a3.t0 + 0.3, a3.t0 + 1.3, t); const pp = cam.f(FT['eta Gem'][0], FT['eta Gem'][1]);
      put(label(pp[0], pp[1], pp[0] + 210, pp[1] - 80, 'Propus', 'η GEMINORUM · FOREGROUND STAR', { k: kp, r: 30, c: C.amber }));
    }
  });
  // ---- shot: 3D depth parallax (Propus in front of the nebula)
  const PM = A.propusMeta, Zn = 4000;
  const tRG = a3.s[1][0], tJF = a3.s[2][0];
  shot({ name: 'ic_depth', t0: a3.t0 + 2.6, t1: a4.t0 + 0.6, fi: 0.8, fo: 0.8,
    gl(t) { const ko = ease(ss(tRG - 0.6, tJF + 1.0, t)); const z0 = 0.56; const fov = 2 * Math.atan(540 / (z0 * Zn));
      const ang = 0.24 * ko, lift = 0.07 * ko, dist = Zn * (1 + 0.18 * ko);
      const piv = [CEN[0] - 1920, -(CEN[1] + 60 - 1080), -Zn];
      const eye = [piv[0] + Math.sin(ang) * dist, piv[1] + Math.sin(lift) * dist, piv[2] + Math.cos(ang) * Math.cos(lift) * dist];
      const mvp = M4.mul(M4.persp(fov * (1 + 0.15 * ko), W / H, 10, 1e6), M4.look(eye, piv, [0, 1, 0]));
      // nebula plate (starless) at Zn: world = (x-1920, -(y-1080), -Zn)
      const mPlate = M4.mul(mvp, M4.chain(M4.tr(-1920, 1080, -Zn), M4.sc(1, -1, 1)));
      if (ko > 0) A.SF.draw(M4.mul(M4.persp(fov * (1 + 0.15 * ko), W / H, 10, 1e7), M4.look(eye.map(v => v * 3), [piv[0] * 3, piv[1] * 3, -Zn * 6], [0, 1, 0])), 0.6 * ko);
      BL.over(); quad(A.ic443np, mPlate, [0, 0, A.ic443np.w, A.ic443np.h], { u_exp: 1.08, u_edge: 0.012 * ko });
      const fz = lerp(1, 0.55, ko) ; // Propus depth fraction (exaggerated for visibility)
      const E0 = [piv[0], piv[1], 0];
      const mStar = M4.mul(mvp, M4.chain(M4.tr(E0[0], E0[1], 0), M4.sc(fz, fz, fz), M4.tr(-E0[0], -E0[1], 0), M4.tr(-1920, 1080, -Zn), M4.sc(1, -1, 1)));
      this._E0 = E0;
      BL.add(); quad(A.propus, mStar, [PM.x0, PM.y0, A.propus.w, A.propus.h], { u_exp: 1.08 * (1 + 0.6 * ko) });
      this._mvp = mvp; this._fz = fz; },
    sv(t) { const ko = ease(ss(tRG - 0.6, tJF + 1.0, t)); if (!this._mvp) return;
      const E0 = this._E0, fz = this._fz; const pp = proj(this._mvp, [E0[0] + fz * (PM.cx - 1920 - E0[0]), E0[1] + fz * (-(PM.cy - 1080) - E0[1]), -Zn * fz]);
      const kl = ss(tRG - 0.2, tRG + 0.8, t) * (1 - ss(a4.t0 - 0.6, a4.t0, t));
      if (pp) put(label(pp[0], pp[1], pp[0] + 230, pp[1] - 120, 'Propus', 'RED GIANT  ·  380 LIGHT-YEARS', { k: kl, r: 34, c: C.amber }));
      const pn = proj(this._mvp, [CEN[0] - 1920, -(CEN[1] - 160 - 1080), -Zn]);
      const kn = ss(tJF - 0.3, tJF + 0.8, t) * (1 - ss(a4.t0 - 0.6, a4.t0, t));
      if (pn) put(label(pn[0], pn[1], pn[0] - 260, pn[1] - 210, 'IC 443', '5,000 LIGHT-YEARS', { k: kn, r: 10, c: C.cyan, tc: C.white }));
      // distance diagram
      const kd = ss(tJF - 0.2, tJF + 1.6, t) * (1 - ss(a4.t0 - 0.6, a4.t0, t)); if (kd <= 0) return;
      const x0 = 260, x1 = 1660, y = 975, sc = (x1 - x0) / 5000; const xp = x0 + 380 * sc;
      let s = RECT(0, 900, W, 180, { fill: '#000', fo: 0.55 });
      s += L(x0, y, x0 + (x1 - x0) * eOut(kd), y, { c: C.white, w: 1.2, op: 0.7 });
      s += CIR(x0, y, 6, { fill: C.cyan, c: C.cyan }) + T(x0, y + 36, 'EARTH', { sz: 14, f: 'mono', c: C.cyan, a: 'middle', ls: 0.2 });
      s += G(ss(0.1, 0.4, kd), CIR(xp, y, 6, { fill: C.amber, c: C.amber }) + T(xp, y - 20, 'PROPUS · 380 ly', { sz: 14, f: 'mono', c: C.amber, a: 'middle', ls: 0.12 }));
      s += G(ss(0.6, 1, kd), CIR(x1, y, 7, { fill: C.white, c: C.white }) + T(x1, y - 20, 'IC 443 · 5,000 ly', { sz: 14, f: 'mono', c: C.white, a: 'middle', ls: 0.12 }));
      s += G(ss(0.75, 1, kd), T((xp + x1) / 2, y + 40, '≈ 13 × FARTHER', { sz: 16, f: 'mono', c: C.grey, a: 'middle', ls: 0.2 }));
      put(G(1, s));
    }
  });
  // ---- shot: when the light left (≈ 3000 BCE)
  shot({ name: 'ic_time', t0: a4.t0 - 0.6, t1: a5.t0 + 0.4, fi: 0.8, fo: 0.8,
    gl(t) { const cam = cam2d(1600, 1000, 0.62); photo(A.ic443, cam, { u_exp: 0.42, u_sat: 0.7 }); },
    sv(t) { const k = ss(a4.t0 - 0.3, a4.t0 + 0.8, t); const kc = ss(a4.t0, word('a4', 'Mesopotamia') + 0.3, t);
      const x0 = 220, x1 = 1700, y = 760; put(RECT(0, 0, W, H, { fill: '#000', fo: 0.35 }));
      put(L(x0, y, x0 + (x1 - x0) * eOut(k), y, { c: C.white, w: 1.2, op: 0.6 }));
      const yr = Math.round(lerp(2026, -3000, ease(kc))); const lab = yr >= 0 ? `${yr} CE` : `${-yr} BCE`;
      // ticks every 1000 years
      for (let Y = -3000; Y <= 2000; Y += 1000) { const x = x0 + (Y + 3000) / 5026 * (x1 - x0); const kk = ss(0, .3, k);
        put(L(x, y - 8, x, y + 8, { c: C.white, w: 1, op: 0.5 * kk })); put(T(x, y + 38, Y < 0 ? `${-Y} BCE` : Y === 0 ? '1 CE' : `${Y} CE`, { sz: 16, f: 'mono', c: C.grey, a: 'middle', op: kk, ls: 0.1 })); }
      const xc = x0 + (yr + 3000) / 5026 * (x1 - x0);
      put(CIR(xc, y, 9, { fill: C.amber, c: C.amber, op: k, filt: 'gl' }));
      put(TR(xc, y - 34, lab, { sz: 46, f: 'dp', w: 250, c: C.amber, a: 'middle' }, k));
      put(TR(x0, 190, 'WHEN THIS LIGHT LEFT IC 443', { sz: 20, f: 'mono', c: C.grey, ls: 0.3 }, k));
      const k2 = ss(word('a4', 'cities') - 0.3, word('a4', 'Mesopotamia') + 0.5, t);
      put(tablet(x0 - 10, 260, 290, 380, k2, 9));
      put(TR(x0 + 340, 360, 'URUK, MESOPOTAMIA', { sz: 48, f: 'dp', w: 250, c: C.white, ls: 0.04 }, k2));
      put(TR(x0 + 342, 404, 'THE AGE OF THE FIRST CITIES  ·  c. 3000 BCE', { sz: 18, f: 'mono', c: C.amber, ls: 0.16 }, ss(0.3, 1, k2)));
      const k3 = ss(word('a4', 'writing') - 0.3, word('a4', 'invention') + 0.3, t);
      put(TR(x0 + 340, 490, 'Cuneiform — one of the earliest', { sz: 32, f: 'ui', w: 300, c: C.white, ls: 0.01 }, k3));
      put(TR(x0 + 340, 534, 'writing systems, pressed into clay', { sz: 32, f: 'ui', w: 300, c: C.white, ls: 0.01 }, k3));
      const k4 = ss(word('a4', 'brand') - 0.2, a5.t0, t);
      put(TR(x1, 190, 'LIGHT-TRAVEL TIME ≈ 5,000 YEARS', { sz: 20, f: 'mono', c: C.amber, a: 'end', ls: 0.2 }, k4));
    }
  });
  // ---- shot: wreckage close-up
  shot({ name: 'ic_wreck', t0: a5.t0 - 0.5, t1: a6.t0 + 0.6, fi: 0.8, fo: 0.9,
    gl(t) { const k = ss(a5.t0 - 0.5, a6.t0 + 0.6, t); const cam = zoomCam(2260, 820, 0.62, 2380, 760, 1.25, ease(k), -0.03 * k); photo(A.ic443, cam, { u_exp: 1.15 + 0.2 * k }); },
    sv(t) { put(hudTop('IC 443  ·  NORTH-EASTERN RIM', env(t, a5.t0, a6.t0 + 0.4, 0.8, 0.6))); }
  });
});

// ======== part 2: life and death of a massive star ========
const P_STAR = fsProg(`uniform vec2 u_c; uniform float u_R,u_T,u_rot,u_cut,u_a0,u_a1,u_glow,u_br; uniform float u_lv[5];
const vec3 LC0=vec3(1.,.42,.18),LC1=vec3(1.,.78,.3),LC2=vec3(.55,.88,.4),LC3=vec3(.3,.8,.95),LC4=vec3(.6,.5,1.),LC5=vec3(.8,.3,.22);
void main(){ vec2 px=PX(); vec2 d=(px-u_c)/u_R; float r=length(d); vec3 col=vec3(0.);
 float ang=atan(-d.y,d.x); if(ang<u_a0) ang+=2.*PI; float a1=mix(u_a0,u_a1,u_cut); bool inW=u_cut>0.001 && ang>u_a0 && ang<a1;
 if(r<1.){
  if(inW){ vec3 c=LC0; float R1=.72*u_lv[0],R2=.57*u_lv[1],R3=.44*u_lv[2],R4=.32*u_lv[3],R5=.19*u_lv[4];
    if(r<R1) c=LC1; if(r<R2) c=LC2; if(r<R3) c=LC3; if(r<R4) c=LC4; if(r<R5) c=LC5;
    float pw=2.2/u_R; float e=0.;
    e+=exp(-pow((r-R1)/pw,2.))*step(.01,u_lv[0]); e+=exp(-pow((r-R2)/pw,2.))*step(.01,u_lv[1]); e+=exp(-pow((r-R3)/pw,2.))*step(.01,u_lv[2]);
    e+=exp(-pow((r-R4)/pw,2.))*step(.01,u_lv[3]); e+=exp(-pow((r-R5)/pw,2.))*step(.01,u_lv[4]);
    float n=fbm(d*7.+vec2(u_rot*.25,u_rot*.1)); float sw=fbm(d*3.+vec2(r*14.-u_rot*.4));
    c*=(.55+.5*n)*(.8+.4*sw)*(1.25-.35*r);
    float cutEdge=min(abs(ang-u_a0),abs(ang-a1))*r*u_R; float rim=exp(-cutEdge/1.5)*.6;
    col=c*.85+vec3(1.,.92,.75)*e*.9+vec3(1.)*rim*.25;
  } else { float mu=sqrt(max(0.,1.-r*r)); vec3 n3=vec3(d.x,-d.y,mu); float ca=cos(u_rot),sa=sin(u_rot); vec3 q=vec3(ca*n3.x+sa*n3.z,n3.y,-sa*n3.x+ca*n3.z);
    float sc=mix(1.3,5.0,smoothstep(4500.,15000.,u_T)); float g=fbm3(q*sc*2.)*.65+fbm3(q*sc*7.+3.)*.35; g=smoothstep(.25,.75,g);
    float ld=pow(mu,.55); vec3 bc=bb(u_T); float hot=smoothstep(6000.,15000.,u_T); col=bc*ld*mix(.35+1.1*g,.8+.35*g,hot)*u_br*mix(1.,1.+.5*pow(mu,3.),hot); col=mix(col,col*vec3(1.,.8,.7),(1.-mu)*step(u_T,6000.)); }
 }
 float rr=max(r-1.,0.); col+=bb(u_T)*(exp(-rr*7.)*.35+exp(-rr*2.)*.08)*u_glow*step(1.,r);
 o=vec4(col,1.); }`, { u_cut: 0, u_a0: -0.30, u_a1: 1.35, u_glow: 1, u_br: 2.2, u_lv: [0, 0, 0, 0, 0] });
// core collapse + explosion
const P_SN = fsProg(`uniform vec2 u_c; uniform float u_ph,u_ex,u_R0,u_flash,u_zoom;
void main(){ vec2 px=PX(); vec2 d=(px-u_c); float r=length(d); float ang=atan(d.y,d.x); vec3 col=vec3(0.);
 // collapse phase: iron core + infalling shells
 float Rc=u_R0*max(.012,1.-pow(u_ph,2.2));
 if(u_ex<=0.){
  float shellSi=u_R0*1.55*max(.02,1.-pow(max(u_ph-.08,0.),1.8)), shellO=u_R0*2.3*max(.04,1.-pow(max(u_ph-.18,0.),1.6)*.9);
  float n=fbm(vec2(cos(ang),sin(ang))*1.3+vec2(r*.02-u_ph*6.));
  if(r<Rc){ float mu=sqrt(1.-pow(r/Rc,2.)); col=vec3(.9,.36,.22)*(.35+.65*mu)*(.6+.6*fbm(d/Rc*4.+u_ph*3.))*(1.+u_ph*3.); }
  col+=vec3(.6,.5,1.)*exp(-pow((r-shellSi)/6.,2.))*(.5+n)*.9+vec3(.3,.8,.95)*exp(-pow((r-shellO)/8.,2.))*(.4+n)*.6;
  float streak=pow(vn(vec2(ang*90.,0.)),14.)*smoothstep(Rc,Rc+40.,r)*exp(-(r-Rc)/380.)*u_ph*.7;
  col+=vec3(.7,.8,1.)*streak*(.5+.5*sin(r*.03+u_ph*60.));
 } else {
  // explosion: expanding turbulent shell
  vec2 cs=vec2(cos(ang),sin(ang)); float Rs=u_ex*760.; float n=fbm(cs*1.6+u_ex*2.+3.), n2=fbm(cs*4.+vec2(r*.004)+11.);
  float wob=Rs*(1.+.12*(n-.5)+.05*(n2-.5)); float sh=exp(-pow((r-wob)/(8.+34.*u_ex),2.));
  float inner=smoothstep(wob,wob*.2,r)*pow(fbm(d*.006+u_ex),2.)*exp(-u_ex*3.)*.6;
  float fil=pow(ridge(cs*2.+cs.yx*vec2(1.,-1.)*0.+vec2(r*.006-u_ex*.5)+cs*r*.0015),3.)*smoothstep(wob*1.02,wob*.55,r)*smoothstep(0.,wob*.4,r);
  vec3 hot=mix(vec3(.9,.95,1.),vec3(.75,.85,1.),smoothstep(0.,.5,u_ex)); float mixc=fbm(cs*1.2+vec2(r*.003)+7.); vec3 cool=mix(vec3(1.,.28,.22),vec3(.25,.75,.9),smoothstep(.35,.65,mixc));
  col=hot*sh*(1.8-u_ex)*1.1+cool*fil*1.8*(1.-.35*u_ex)+vec3(1.,.6,.4)*inner;
  col+=vec3(.75,.85,1.)*exp(-r/6.)*3.*smoothstep(0.,.05,u_ex);
 }
 col+=vec3(1.,.97,.92)*u_flash*(exp(-r/300.)*4.+.08*exp(-r/900.));
 o=vec4(col,1.); }`, { u_ex: 0, u_flash: 0, u_zoom: 1 });

INIT.push(async () => {
  const a6 = seg('a6'), a7 = seg('a7'), a8 = seg('a8'), a9 = seg('a9');
  const SC = [620, 570];
  const wd = (w, n = 0) => word('a6', w, n);
  const lvT = [wd('helium'), wd('carbon'), wd('neon'), wd('silicon'), wd('iron')];
  const tCol = a7.s[1][0], tColl = word('a7', 'collapsed'), tApart = word('a7', 'apart');
  const rows = [['HYDROGEN → HELIUM', '7 million years', 14.34, 'Millions', [1, .78, .3]], ['HELIUM → CARBON, OXYGEN', '700,000 years', 13.34, 'hundreds', [.55, .88, .4]], ['CARBON → NEON, MAGNESIUM', '600 years', 10.28, 'Centuries', [.3, .8, .95]],
    ['NEON → OXYGEN, MAGNESIUM', '1 year', 7.5, 'Months', [.3, .8, .95]], ['OXYGEN → SILICON, SULFUR', '6 months', 7.2, 'Months', [.6, .5, 1]], ['SILICON → IRON', '1 day', 4.94, 'single', [.8, .3, .22]]];
  const hexc = c => '#' + c.map(v => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('');
  shot({ name: 'star_life', t0: a6.t0 - 0.7, t1: tCol + 0.6, fi: 0.9, fo: 0.6,
    gl(t) { const kT = ss(wd('helium') - 0.2, wd('oxygen') + 0.4, t); const T = lerp(26000, 3500, kT), R = lerp(300, 345, kT);
      const cut = ease(ss(wd('core') - 0.5, wd('hydrogen') + 0.2, t)); const lv = lvT.map(x => eOut(ss(x - 0.2, x + 0.9, t)));
      const zin = ss(tCol - 0.5, tCol + 0.6, t);
      A.SF.draw(M4.mul(persp(55), M4.look([0, 0, -t * 50], [0, 0, -t * 50 - 1000], [0, 1, 0])), 0.5);
      const zz = ease(zin), cc = [lerp(SC[0], 960 + (SC[0] - (SC[0] + 0)) , zz), SC[1]]; const Rz = R * lerp(1, 230 / (0.19 * 345), zz);
      const cpos = [lerp(SC[0], 960, zz), lerp(SC[1], 540, zz)];
      BL.add(); use(P_STAR, { u_c: cpos, u_R: Rz, u_T: T, u_rot: t * 0.05, u_cut: cut, u_lv: lv, u_br: lerp(1.05, 1.35, kT), u_a1: lerp(1.35, -0.30 + 2 * Math.PI, ease(ss(tCol - 1.4, tCol - 0.3, t))) }); drawFS(); },
    sv(t) { const kT = ss(wd('helium') - 0.2, wd('oxygen') + 0.4, t), R = lerp(300, 345, kT); const lv = lvT.map(x => eOut(ss(x - 0.2, x + 0.9, t)));
      const zin = ss(tCol - 0.6, tCol, t); const fade = 1 - zin;
      // intro labels
      const k0 = env(t, a6.t0 + 0.2, wd('core') - 0.2, 0.7, 0.6);
      put(G(k0, CIR(1230, 570, 300 / 7, { fill: '#ffd27a', c: '#ffd27a', fo: 0.95 }) + T(1230, 650, 'THE SUN, TO SCALE', { sz: 15, f: 'mono', c: C.grey, a: 'middle', ls: 0.2 })));
      put(TR(SC[0], 140, 'A MASSIVE STAR  ·  MORE THAN 8 × THE MASS OF THE SUN', { sz: 18, f: 'mono', c: C.amber, a: 'middle', ls: 0.2 }, env(t, a6.t0 + 0.1, wd('core'), 0.6, 0.6)));
      // layer tags inside the wedge
      const tags = [['H', 0.86, 1], ['He', 0.645, lv[0]], ['C·O', 0.505, lv[1]], ['Ne·Mg', 0.38, lv[2]], ['Si', 0.255, lv[3]], ['Fe', 0.085, lv[4]]];
      const cut = ease(ss(wd('core') - 0.5, wd('hydrogen') + 0.2, t)), am = 0.525;
      tags.forEach(([s, rr, k], i) => { if (k <= 0 || cut < 0.5) return; const x = SC[0] + Math.cos(am) * rr * R, y = SC[1] - Math.sin(am) * rr * R;
        put(TR(x, y + 7, s, { sz: i >= 4 ? 19 : 21, f: 'mono', w: 700, c: '#101010', a: 'middle', ls: 0.0, rise: 0, op: fade }, ss(0.4, 1, k))); });
      const kcap = env(t, wd('core') - 0.3, tCol, 0.6, 0.5);
      put(TR(SC[0], 1000, 'CROSS-SECTION  ·  LAYERS NOT TO SCALE', { sz: 14, f: 'mono', c: C.grey, a: 'middle', ls: 0.22 }, kcap));
      // burn-time table
      const kt = env(t, a6.s[2][0] - 0.3, word('a7', 'Iron') - 0.2, 0.7, 0.6) * fade; if (kt > 0) {
        const x0 = 1080, y0 = 250; let s = '';
        s += TR(x0, y0, 'EACH STAGE BURNS FASTER', { sz: 34, f: 'dp', w: 250, c: C.white, ls: 0.06 }, kt);
        s += TR(x0, y0 + 36, 'NUCLEAR BURNING IN THE CORE OF A 25 M☉ STAR', { sz: 16, f: 'mono', c: C.amber, ls: 0.18 }, kt);
        rows.forEach((r, i) => { const tw = word('a6', r[3]); const kr = ss(tw - 0.35, tw + 0.5, t) * kt; const y = y0 + 110 + i * 78;
          s += G(0.35 * kt + 0.65 * kr, CIR(x0 + 8, y - 6, 7, { fill: hexc(r[4]), c: hexc(r[4]) }) + T(x0 + 30, y, r[0], { sz: 17, f: 'mono', c: C.grey, ls: 0.1 }));
          const bw = (r[2] - 3.5) / (14.5 - 3.5) * 330 * eOut(kr); s += RECT(x0 + 30, y + 14, bw, 6, { fill: hexc(r[4]), op: 0.85 * kr });
          s += TR(x0 + 30 + 330 + 20, y + 24, r[1], { sz: 28, f: 'dp', w: 300, c: C.white, rise: 4 }, kr); });
        s += TR(x0, y0 + 110 + 6 * 78 + 10, 'BAR LENGTH: LOGARITHMIC TIME', { sz: 12, f: 'mono', c: C.dim, ls: 0.2 }, kt);
        put(s); }
      // iron + binding energy curve
      const kb = env(t, word('a7', 'Iron') - 0.4, tCol + 0.1, 0.6, 0.5) * fade; if (kb > 0) {
        const X0 = 1100, X1 = 1780, Y0 = 760, Y1 = 300, ax = A => X0 + A / 240 * (X1 - X0), ay = B => Y0 - B / 9 * (Y0 - Y1);
        let s = L(X0, Y0, X1, Y0, { c: C.grey, w: 1, op: 0.6 }) + L(X0, Y0, X0, Y1, { c: C.grey, w: 1, op: 0.6 });
        for (let b = 0; b <= 8; b += 2) s += T(X0 - 12, ay(b) + 5, String(b), { sz: 15, f: 'mono', c: C.grey, a: 'end' });
        for (let a = 0; a <= 240; a += 60) s += T(ax(a), Y0 + 26, String(a), { sz: 15, f: 'mono', c: C.grey, a: 'middle' });
        s += T(X0, Y1 - 46, 'BINDING ENERGY PER NUCLEON (MeV)', { sz: 16, f: 'mono', c: C.amber, ls: 0.14 }) + T(X1, Y0 + 58, 'MASS NUMBER', { sz: 16, f: 'mono', c: C.grey, a: 'end', ls: 0.14 });
        const semf = A => { const Z = A / (2 + 0.0154 * Math.pow(A, 2 / 3)); return (15.75 * A - 17.8 * Math.pow(A, 2 / 3) - 0.711 * Z * Z / Math.pow(A, 1 / 3) - 23.7 * Math.pow(A - 2 * Z, 2) / A) / A; };
        const LN = [[2, 1.11], [3, 2.57], [4, 7.07], [6, 5.33], [7, 5.61], [9, 6.46], [11, 6.93], [12, 7.68], [14, 7.48], [16, 7.98], [20, 8.03], [24, 8.26], [28, 8.45], [32, 8.49], [40, 8.55], [48, 8.67], [56, 8.79]];
        const pts = LN.map(([A, B]) => [ax(A), ay(B)]); const f56 = 8.79 / semf(56); for (let A = 60; A <= 240; A += 4) pts.push([ax(A), ay(semf(A) * f56 * (A < 70 ? 1 : 1))]);
        s += PL(pts, { c: C.amber, w: 2.2, k: ss(word('a7', 'Iron') - 0.3, word('a7', 'fusion'), t) });
        const fe = [ax(56), ay(8.79)]; const kfe = ss(word('a7', 'release') - 0.2, word('a7', 'fusion') + 0.3, t);
        s += target(fe[0], fe[1], 12, { k: kfe, c: C.red, tick: 6 }) + TR(fe[0] + 24, fe[1] - 22, 'IRON-56', { sz: 22, f: 'dp', w: 400, c: C.red }, kfe);
        s += TR(ax(22), ay(3.6), 'FUSION', { sz: 18, f: 'mono', c: C.green, ls: 0.2 }, kfe) + TR(ax(22), ay(3.6) + 24, 'RELEASES ENERGY →', { sz: 15, f: 'mono', c: C.green, ls: 0.14 }, kfe);
        s += TR(ax(110), ay(6.2), 'FISSION', { sz: 18, f: 'mono', c: C.cyan, ls: 0.2 }, kfe) + TR(ax(110), ay(6.2) + 24, '← RELEASES ENERGY', { sz: 15, f: 'mono', c: C.cyan, ls: 0.14 }, kfe);
        s += TR(X0, Y0 + 110, 'Iron sits at the peak: fusing it costs energy.', { sz: 24, f: 'ui', w: 300, c: C.white }, ss(word('a7', 'fusion'), word('a7', 'fusion') + 0.8, t));
        put(G(kb, s)); }
    }
  });
  // ---- core collapse and explosion
  const tCC0 = tCol + 0.2, tCC1 = tApart - 0.15;
  shot({ name: 'collapse', t0: tCol - 0.2, t1: a8.t0 + 1.2, fi: 0.6, fo: 1.4,
    gl(t) { const ph = ss(tCC0 + 0.8, tCC1, t), ex = t > tCC1 ? Math.pow(ss(tCC1, a8.t0 + 1.6, t), 0.55) : 0; const fl = t > tCC1 ? Math.exp(-(t - tCC1) * 2.2) * 1.4 : 0;
      BL.none(); use(P_SN, { u_c: [960, 540], u_ph: ph, u_ex: ex, u_R0: 230, u_flash: fl }); drawFS(); },
    sv(t) { const ph = ss(tCC0 + 0.8, tCC1, t); const kE = env(t, tCol + 0.1, tCC0 + 1.4, 0.5, 0.5);
      put(G(kE, CIR(960, 540, 230 * 1.02, { c: C.cyan, w: 1.2, dash: '4 6', op: 0.8 }) + T(960, 540 - 250, 'EARTH, FOR SCALE', { sz: 15, f: 'mono', c: C.cyan, a: 'middle', ls: 0.2 })));
      const kl = env(t, tCol + 0.2, tCC1, 0.5, 0.2);
      put(TR(110, 150, 'IRON CORE  ·  1.4 SOLAR MASSES  ·  SIZE OF EARTH', { sz: 17, f: 'mono', c: C.amber, ls: 0.18 }, kl));
      const ms = Math.round(250 * ph); const kc = env(t, tCC0 + 0.6, tCC1 + 0.4, 0.3, 0.3);
      put(TR(1810, 150, `t = 0.${String(ms).padStart(3, '0')} s`, { sz: 44, f: 'mono', w: 300, c: C.white, a: 'end' }, kc));
      put(TR(1810, 190, 'INFALL UP TO 70,000 km/s', { sz: 15, f: 'mono', c: C.grey, a: 'end', ls: 0.18 }, kc * ss(0.2, 0.5, ph)));
      const kx = env(t, tCC1 + 0.3, a8.t0 + 0.2, 0.8, 1.0);
      put(TR(110, 960, 'SUPERNOVA', { sz: 60, f: 'dp', w: 200, c: C.white, ls: 0.3, lsAnim: 0.1 }, kx));
      put(TR(114, 1000, 'CORE BOUNCES INTO A NEUTRON STAR  ·  SHOCK WAVE TEARS THE STAR APART', { sz: 15, f: 'mono', c: C.amber, ls: 0.16 }, kx)); },
    grade(t) { return { u_bk: 0.6 + 0.6 * (t > tCC1 ? Math.exp(-(t - tCC1) * 1.0) : 0) }; }
  });
  // ---- the ancient sky: a new star in Gemini
  const LAND = fsProg(`uniform float u_glow; uniform vec2 u_sn; uniform float u_fire;
   float hz(float x){ return 760.+150.*fbm4(vec2(x*.0018,1.3))-80.*smoothstep(300.,1500.,x)+45.*fbm4(vec2(x*.007,4.))+12.*fbm4(vec2(x*.03,9.)); }
   float hz2(float x){ return 900.+70.*fbm4(vec2(x*.0026,7.))+25.*fbm4(vec2(x*.012,2.))+8.*fbm4(vec2(x*.05,3.)); }
   void main(){ vec2 p=PX(); float h1=hz(p.x), h2=hz2(p.x); float a=0.; vec3 c=vec3(0.);
    if(p.y>h1){ a=1.; float rim=exp(-(p.y-h1)/2.5); c=vec3(.0003,.0004,.0007)+vec3(.55,.62,.8)*rim*.01*u_glow+vec3(.0005,.0006,.0009)*fbm4(p*.02); }
    if(p.y>h2){ a=1.; c=vec3(.0001,.00012,.0002)+vec3(.6,.65,.8)*exp(-(p.y-h2)/2.)*.006*u_glow; }
    vec2 f=vec2(1460.,hz(1460.)+6.); float df=length((p-f)*vec2(1.,1.6)); float fl=u_fire*(.85+.15*vn(vec2(u_t*9.,0.)));
    c+=vec3(1.,.45,.12)*exp(-df/26.)*fl*1.4*a+vec3(1.,.5,.2)*exp(-df/70.)*fl*.25;
    o=vec4(c,a); }`, { u_glow: 1, u_fire: 0, u_sn: [0, 0] });
  const P_SPIKE = fsProg(`uniform vec2 u_p; uniform float u_k,u_rot; void main(){ vec2 d=PX()-u_p; float r=length(d); float a=atan(d.y,d.x)+u_rot;
    float rays=pow(abs(cos(a*3.)),260.)*exp(-r/70.)+pow(abs(cos(a*3.+.52)),400.)*exp(-r/40.)*.5;
    vec3 c=vec3(.85,.9,1.)*(exp(-r/4.)*7.+exp(-r/22.)*1.2+exp(-r/120.)*.12+rays*.9)*u_k; o=vec4(c,0.); }`);
  const vA = [101.5, 21.0, 27, 0.0];
  shot({ name: 'ancient', t0: a8.t0 - 1.0, t1: a9.t0 + 0.8, fi: 1.6, fo: 1.0,
    gl(t) { const v = viewLerp(vA, [100.5, 21.2, 29, 0.0], ss(a8.t0 - 1, a9.t0, t));
      skyBG(v, { k: 0.55, tint: [0.8, 0.9, 1.2] }); SFg2.draw(v, { k: 1.0, size: 0.9, twinkle: true, t });
      const ksn = ss(a8.t0 - 0.8, a8.t0 + 1.2, t) * (1 - 0.85 * ss(a8.s[3][0] - 0.2, a8.s[3][1] + 0.6, t));
      const ps = v.p(94.25, 22.53); BL.add(); use(P_SPIKE, { u_p: ps, u_k: ksn * 1.2, u_rot: t * 0.01 }); drawFS();
      BL.over(); use(LAND, { u_glow: 0.3 + ksn * 1.2, u_fire: ss(a8.s[2][0] - 0.5, a8.s[2][0] + 0.8, t), u_t: t }); drawFS(); },
    sv(t) { const v = viewLerp(vA, [100.5, 21.2, 29, 0.0], ss(a8.t0 - 1, a9.t0, t));
      const kc = env(t, a8.t0 + 0.2, a9.t0 + 0.6, 0.8, 0.8); put(G(kc * 0.6, conLines(v, 'gem', { k: 1, op: 0.35, w: 1 })));
      const ps = v.p(94.25, 22.53); const k1 = env(t, a8.t0 + 0.6, a8.s[1][1], 0.6, 0.6);
      put(label(ps[0], ps[1], ps[0] + 160, ps[1] - 120, 'A new star in Gemini', 'SUPERNOVA, SEEN FROM EARTH', { k: k1, r: 26, c: C.amber, sz: 30 }));
      const k2 = env(t, a8.s[1][0] - 0.2, a9.t0 + 0.4, 0.7, 0.8); if (k2 > 0) { const x0 = 1230, x1 = 1790, y = 160, X = ya => x0 + (1 - ya / 32000) * (x1 - x0);
        let s = L(x0, y, x1, y, { c: C.white, w: 1, op: 0.6 }); for (const ya of [30000, 20000, 10000, 0]) s += L(X(ya), y - 6, X(ya), y + 6, { c: C.white, w: 1, op: 0.6 }) + T(X(ya), y + 30, ya ? fmtN(ya) : 'TODAY', { sz: 13, f: 'mono', c: C.grey, a: 'middle' });
        s += RECT(X(30000), y - 9, X(3000) - X(30000), 18, { fill: C.amber, fo: 0.35, op: ss(0.2, 0.8, k2) }); s += T(x0, y - 26, 'LIGHT OF THE EXPLOSION ARRIVES · YEARS AGO', { sz: 14, f: 'mono', c: C.amber, ls: 0.16 });
        s += TR((X(30000) + X(3000)) / 2, y + 62, '3,000 – 30,000 years ago', { sz: 26, f: 'dp', w: 300, c: C.white, a: 'middle' }, ss(0.3, 1, k2)); put(G(k2, s)); }
      put(TR(110, 1000, 'OUR ANCESTORS MAY HAVE SEEN IT', { sz: 18, f: 'mono', c: C.grey, ls: 0.25 }, env(t, a8.s[2][0], a8.s[3][0] + 0.4, 0.6, 0.6)));
      put(TR(110, 1000, 'NO RECORD SURVIVES', { sz: 18, f: 'mono', c: C.grey, ls: 0.25 }, env(t, a8.s[3][0] + 0.1, a9.t0 + 0.6, 0.6, 0.6))); }
  });
  const SFg2 = new StarField(A.cat.gem);
});

// ======== part 3: blast wave, neutron star, cosmic rays, elements ========
const P_NS = fsProg(`uniform vec2 u_c; uniform float u_R,u_rot,u_k,u_tilt;
void main(){ vec2 d=(PX()-u_c)/u_R; float r=length(d); vec3 col=vec3(0.);
 if(r<1.){ float mu=sqrt(1.-r*r); vec3 n=vec3(d.x,-d.y,mu); float ca=cos(u_rot),sa=sin(u_rot); vec3 q=vec3(ca*n.x-sa*n.z,n.y,sa*n.x+ca*n.z);
  float g=fbm3(q*5.)*.6+fbm3(q*16.+2.)*.4; vec3 m0=normalize(vec3(sin(u_tilt),cos(u_tilt),0.)); float hs=pow(abs(dot(q,m0)),30.);
  col=vec3(.5,.66,1.)*(.45+.8*g)*(.3+.7*pow(mu,.35))*1.5+vec3(.85,.92,1.)*hs*3.; col+=vec3(.6,.75,1.)*pow(1.-mu,3.)*.8; }
 float rr=max(r-1.,0.); col+=vec3(.45,.6,1.)*(exp(-rr*9.)*.7+exp(-rr*2.2)*.12)*step(1.,r);
 o=vec4(col*u_k,1.); }`, { u_k: 1, u_tilt: 0.55 });
const P_GLOWSPOT = fsProg(`uniform vec2 u_p; uniform float u_k,u_s; uniform vec3 u_col; void main(){ vec2 d=PX()-u_p; float r=length(d*vec2(1.,1.)); o=vec4(u_col*(exp(-r/u_s)*1.2+exp(-r/(u_s*4.))*.25)*u_k,0.); }`);
function fieldLines(ls, cx, cy, R, rot, tilt, k) { // dipole field lines of a rotating, tilted magnetic dipole (orthographic)
  const ca = Math.cos(rot), sa = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
  for (const L of [1.7, 2.5, 3.6, 5.2]) for (let j = 0; j < 8; j++) { const phi = j / 8 * 2 * Math.PI; const pts = []; const th0 = Math.asin(Math.sqrt(1 / L));
    for (let i = 0; i <= 60; i++) { const th = th0 + (Math.PI - 2 * th0) * i / 60; const r = L * Math.sin(th) ** 2;
      let x = r * Math.sin(th) * Math.cos(phi), y = r * Math.cos(th), z = r * Math.sin(th) * Math.sin(phi); // magnetic frame (y = magnetic axis)
      let x1 = x * ct + y * st, y1 = -x * st + y * ct, z1 = z; // tilt about z
      let x2 = x1 * ca + z1 * sa, z2 = -x1 * sa + z1 * ca; // spin about y
      const hidden = z2 < 0 && (x2 * x2 + y1 * y1) < 1; pts.push([cx + x2 * R, cy - y1 * R, hidden ? 0 : 1, r]); }
    for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; if (!a[2] || !b[2]) continue; const br = k * 0.55 / Math.pow(a[3], 0.8);
      ls.seg(a[0], a[1], b[0], b[1], 1.6, [0.5 * br, 0.7 * br, 1.0 * br, 1], [0.5 * br, 0.7 * br, 1.0 * br, 1]); } }
}
// periodic table layout
const PT = (() => { const rows = ['H,,,,,,,,,,,,,,,,,He', 'Li,Be,,,,,,,,,,,B,C,N,O,F,Ne', 'Na,Mg,,,,,,,,,,,Al,Si,P,S,Cl,Ar', 'K,Ca,Sc,Ti,V,Cr,Mn,Fe,Co,Ni,Cu,Zn,Ga,Ge,As,Se,Br,Kr',
  'Rb,Sr,Y,Zr,Nb,Mo,Tc,Ru,Rh,Pd,Ag,Cd,In,Sn,Sb,Te,I,Xe', 'Cs,Ba,*,Hf,Ta,W,Re,Os,Ir,Pt,Au,Hg,Tl,Pb,Bi,Po,At,Rn', 'Fr,Ra,*,Rf,Db,Sg,Bh,Hs,Mt,Ds,Rg,Cn,Nh,Fl,Mc,Lv,Ts,Og'];
  const out = []; rows.forEach((r, i) => r.split(',').forEach((s, j) => { if (s) out.push([s, i, j]); })); return out; })();
const ENAME = { O: 'OXYGEN', Si: 'SILICON', Ca: 'CALCIUM', Fe: 'IRON' };
const EJ = { get ps() { return this._ps || (this._ps = new PointSet(2000)); } };
const P_CAPS = fsProg(`uniform vec2 u_a,u_b; uniform float u_w,u_k; uniform vec3 u_col; void main(){ vec2 p=PX(); vec2 ba=u_b-u_a; float h=clamp(dot(p-u_a,ba)/dot(ba,ba),0.,1.); float d=length(p-u_a-ba*h); float n=fbm(p*.006); o=vec4(u_col*exp(-d*d/(u_w*u_w))*u_k*(.6+.8*n),0.); }`);
const MASSIVE = new Set(['O', 'Ne', 'Mg', 'Si', 'S', 'Ar', 'Ca', 'Ti', 'Cr', 'Fe', 'Ni']);

INIT.push(async () => {
  const a9 = seg('a9'), a10 = seg('a10'), a11 = seg('a11'), a12 = seg('a12'), c2 = mark('ch2'); const FT = A.feat.ic443;
  const RC = [1820, 1000];
  const NS = FT['neutron star'];
  const tNS = a10.s[1][0], tHere = word('a10', 'here'), tSph = a10.s[2][0];
  const camB = t => { const kz = ease(ss(tNS - 0.2, tHere + 0.2, t)); return zoomCam(1920, 1080, 0.5, NS[0], NS[1], 1.9, kz); };
  const outline = [[1700, 400], [2000, 380], [2250, 440], [2420, 560], [2500, 720], [2490, 900], [2420, 1060], [2290, 1180], [2280, 1310], [2150, 1450], [1950, 1560], [1700, 1590], [1460, 1520], [1300, 1400], [1240, 1250], [1150, 1100], [1160, 950], [1250, 780], [1400, 620], [1550, 480]];
  shot({ name: 'ic_blast', t0: a9.t0 - 0.8, t1: tSph + 0.5, fi: 1.0, fo: 0.7,
    gl(t) { const cam = camB(t); const kr = ss(a9.t0 + 0.2, a9.s[0][1] + 0.2, t); const rad = lerp(30, 900, Math.pow(kr, 0.8));
      photo(A.ic443, cam, { u_exp: 1.1, u_ringOn: kr > 0 && kr < 1 ? 1 - ss(0.85, 1, kr) : 0, u_ring: [RC[0], RC[1], rad, 110] });
      const kc2 = ss(word('a9', 'uneven') - 0.3, word('a9', 'around') + 0.3, t) * (1 - ss(tNS - 0.6, tNS, t)); if (kc2 > 0) { const m0 = cam.f(1420, 760), m1 = cam.f(2330, 1270); BL.add(); use(P_CAPS, { u_a: m0, u_b: m1, u_w: 95 * cam.z, u_k: kc2 * 0.22, u_col: [0.35, 0.75, 1.0] }); drawFS(); }
      const kx = ss(tHere - 0.8, tHere + 0.2, t) * (1 - ss(tSph - 0.4, tSph + 0.4, t)); if (kx > 0) { const p = cam.f(NS[0], NS[1]); BL.add(); use(P_GLOWSPOT, { u_p: p, u_k: kx * (0.8 + 0.2 * Math.sin(t * 6)), u_s: 9, u_col: [0.6, 0.55, 1.2] }); drawFS(); } },
    sv(t) { const cam = camB(t); const k1 = env(t, a9.s[1][0] - 0.3, tNS - 0.2, 0.8, 0.6);
      if (k1 > 0) { const c = cam.f(RC[0], RC[1]); const rr = 643 * cam.z;
        put(CIR(c[0], c[1], rr, { c: C.white, w: 1, dash: '3 7', op: 0.55 * k1, k: ss(a9.s[1][0], a9.s[1][0] + 1.6, t) }));
        const sb0 = cam.f(1177, 300), sb1 = cam.f(2463, 300); put(scaleBar(sb0[0], sb0[1], sb1[0] - sb0[0], '70 LIGHT-YEARS', { k: ss(word('a9', 'seventy') - 0.3, word('a9', 'wide') + 0.3, t) * k1, c: C.amber, sz: 18 }));
        const ko = ss(word('a9', 'bent') - 0.3, word('a9', 'gas', 1) + 0.2, t) * k1; const op = outline.map(p => cam.f(p[0], p[1])); op.push(op[0]);
        put(PL(op, { c: C.amber, w: 2, k: ko, op: 0.9 * k1 }));
        const kc = ss(word('a9', 'uneven') - 0.3, word('a9', 'around') + 0.3, t) * k1; const m0 = cam.f(1420, 760), m1 = cam.f(2330, 1270);
        
        const mm = cam.f(2380, 1330); put(label(mm[0] - 30, mm[1] - 25, mm[0] + 90, mm[1] + 60, 'Dense molecular cloud', 'SHOCK SLOWS DOWN HERE', { k: kc, c: C.cyan, r: 6, sz: 24 })); }
      const k0 = env(t, a9.t0, a9.s[0][1] + 0.6, 0.6, 0.6); put(TR(110, 1000, 'BLAST WAVE SWEEPING UP INTERSTELLAR GAS', { sz: 18, f: 'mono', c: C.amber, ls: 0.22 }, k0));
      const kn = ss(tHere - 0.6, tHere + 0.4, t) * (1 - ss(tSph - 0.4, tSph, t)); if (kn > 0) { const p = cam.f(NS[0], NS[1]);
        put(target(p[0], p[1], 26, { k: kn, c: '#c9b4ff', tick: 14 }));
        put(TR(p[0] + 60, p[1] - 70, 'NEUTRON STAR', { sz: 30, f: 'dp', w: 300, c: C.white, ls: 0.12 }, kn));
        put(TR(p[0] + 62, p[1] - 38, 'CXOU J061705.3+222127  ·  FOUND IN X-RAYS', { sz: 15, f: 'mono', c: '#c9b4ff', ls: 0.12 }, kn)); } }
  });
  // ---- the neutron star itself
  const NSC = [640, 540], NSR = 250;
  shot({ name: 'ic_ns', t0: tSph - 0.5, t1: a11.t0 + 0.6, fi: 0.9, fo: 0.8,
    gl(t) { A.SF.draw(M4.mul(persp(55), M4.look([0, 0, -t * 30], [0, 0, -t * 30 - 1000], [0, 1, 0])), 0.5); const rot = t * 2.2;
      BL.add(); use(P_NS, { u_c: NSC, u_R: NSR, u_rot: rot, u_k: ss(tSph - 0.5, tSph + 0.6, t) }); drawFS();
      LS.reset(); fieldLines(LS, NSC[0], NSC[1], NSR, rot, 0.55, ss(tSph, tSph + 1.2, t)); BL.add(); LS.draw(); },
    sv(t) { const k = ss(tSph - 0.1, tSph + 0.9, t), k2 = ss(word('a10', 'heavier') - 0.3, word('a10', 'Sun') + 0.3, t), k3 = ss(a10.s[3][0] - 0.2, a10.s[3][0] + 0.8, t), k4 = ss(word('a10', 'billion') - 0.3, word('a10', 'tonnes') + 0.3, t);
      put(P(`M${NSC[0] - NSR},${NSC[1] + NSR + 40}h${NSR * 2} M${NSC[0] - NSR},${NSC[1] + NSR + 30}v20 M${NSC[0] + NSR},${NSC[1] + NSR + 30}v20`, { c: C.white, w: 1.4, op: 0.8 * k }));
      put(TR(NSC[0], NSC[1] + NSR + 80, '≈ 20 km', { sz: 34, f: 'dp', w: 300, c: C.white, a: 'middle' }, k));
      const x = 1120; put(TR(x, 300, 'NEUTRON STAR', { sz: 18, f: 'mono', c: '#c9b4ff', ls: 0.3 }, k));
      put(TR(x, 360, 'The size of a city,', { sz: 44, f: 'dp', w: 250, c: C.white }, k)); put(TR(x, 414, 'the mass of a star', { sz: 44, f: 'dp', w: 250, c: C.white }, k2));
      put(infoPanel(x, 480, [['DIAMETER', '≈ 20 km'], ['MASS', '≈ 1.4 × THE SUN'], ['DENSITY', '≈ 2 × 10¹⁷ kg / m³']], { k: k2, c: '#c9b4ff', width: 560, rh: 74, vsz: 30 }));
      if (k3 > 0) { const sx = 1150, sy = 820; put(G(eOut(k3), `<g transform="translate(${sx},${sy}) rotate(-12)"><ellipse cx="0" cy="0" rx="54" ry="34" fill="#cfe0ff" fill-opacity=".9" filter="url(#gl)"/><rect x="48" y="-7" width="190" height="14" rx="7" fill="#9fb0cc"/></g>`));
        put(TR(1430, 812, '1 teaspoon', { sz: 30, f: 'dp', w: 300, c: C.white }, k3)); put(TR(1430, 862, '≈ 1,000,000,000 tonnes', { sz: 40, f: 'dp', w: 300, c: C.amber }, k4)); } }
  });
  // ---- cosmic-ray accelerator
  const s1 = a11.s[1], s2 = a11.s[2], s3 = a11.s[3];
  shot({ name: 'ic_cr0', t0: a11.t0 - 0.6, t1: s1[0] + 0.6, fi: 0.8, fo: 0.7,
    gl(t) { const cam = zoomCam(1920, 1080, 0.5, 2300, 800, 0.75, ease(ss(a11.t0 - 0.6, s1[0] + 0.6, t))); photo(A.ic443, cam, { u_exp: 1.15 }); },
    sv(t) { const k = env(t, a11.t0, s1[0] + 0.5, 0.7, 0.5); put(TR(110, 940, 'A natural particle accelerator', { sz: 52, f: 'dp', w: 250, c: C.white }, k));
      put(TR(114, 990, 'SUPERNOVA SHOCK FRONTS ACCELERATE PROTONS AND NUCLEI', { sz: 17, f: 'mono', c: C.amber, ls: 0.2 }, k)); }
  });
  // DSA: a proton zig-zagging across a moving shock
  const zz = (() => { const r = rng(42); const pts = []; let x = -260, y = 0, side = -1; for (let i = 0; i < 9; i++) { const dx = (110 + 40 * r()) * (1 + i * 0.18); x = side < 0 ? 140 + dx * 0.5 : -dx; y += (r() - 0.5) * 150; pts.push([x, y]); side = -side; } return pts; })();
  shot({ name: 'ic_dsa', t0: s1[0] - 0.4, t1: s3[0] + 0.5, fi: 0.7, fo: 0.8,
    gl(t) { const kk = ss(s1[0], s1[1] + 0.2, t); const xs = 980 - 60 * kk; LS.reset();
      const shockGlow = (y) => xs + 10 * Math.sin(y * 0.02 + t * 2) + 5 * Math.sin(y * 0.07 - t * 3);
      const ph = 1 - ss(s2[0] - 0.5, s2[0], t);
      for (let y = 60; y < 1020; y += 6) { const a = shockGlow(y), b = shockGlow(y + 6); LS.seg(a, y, b, y + 6, 5, [0.6 * ph, 0.8 * ph, 1.2 * ph, 1], [0.6 * ph, 0.8 * ph, 1.2 * ph, 1]); }
      // proton path
      const np = zz.length, kp = ss(s1[0] + 0.3, word('a11', 'escape') + 0.2, t) * np; const path = []; for (let i = 0; i < np; i++) path.push([xs + zz[i][0], 560 + zz[i][1]]);
      const shown = []; for (let i = 0; i < np - 1; i++) { if (kp <= i) break; const f = Math.min(1, kp - i); const a = path[i], b = path[i + 1]; shown.push([a, [lerp(a[0], b[0], f), lerp(a[1], b[1], f)], i]); }
      shown.forEach(([a, b, i]) => { const age = Math.max(0, kp - i - 1); const e = (0.3 + i / np * 1.6) * Math.exp(-age * 0.55); LS.seg(a[0], a[1], b[0], b[1], 2 + i * 0.35, [1 * e * ph, 0.6 * e * ph, 0.3 * e * ph, 1], [1 * e * ph, 0.75 * e * ph, 0.4 * e * ph, 1]); });
      if (shown.length && ph > 0) { const hd = shown[shown.length - 1][1]; this._head = hd; } else this._head = null;
      const kesc = ss(word('a11', 'escape') - 0.1, s1[1] + 0.4, t); if (kesc > 0) { const a = path[np - 1]; LS.seg(a[0], a[1], a[0] - 900 * eOut(kesc), a[1] - 260 * eOut(kesc), 4, [2 * ph, 1.6 * ph, 1 * ph, 1], [3 * ph, 2.6 * ph, 2 * ph, 1]); }
      BL.add(); LS.draw(); if (this._head && kp < np - 1) { use(P_GLOWSPOT, { u_p: this._head, u_k: 1.2 * ph, u_s: 5, u_col: [1.2, 0.9, 0.6] }); drawFS(); } this._xs = xs; this._path = path; this._kp = kp; },
    sv(t) { const ph = 1 - ss(s2[0] - 0.5, s2[0], t); const xs = this._xs || 980; let s = '';
      s += TR(xs - 40, 120, 'UPSTREAM', { sz: 18, f: 'mono', c: C.cyan, a: 'end', ls: 0.3 }, 1) + TR(xs - 40, 146, 'COLD, UNDISTURBED GAS', { sz: 14, f: 'mono', c: C.grey, a: 'end', ls: 0.16 }, 1);
      s += TR(xs + 40, 120, 'DOWNSTREAM', { sz: 18, f: 'mono', c: C.red, ls: 0.3 }, 1) + TR(xs + 40, 146, 'HOT, TURBULENT SHOCKED GAS', { sz: 14, f: 'mono', c: C.grey, ls: 0.16 }, 1);
      s += T(xs, 1040, 'SHOCK FRONT', { sz: 15, f: 'mono', c: C.white, a: 'middle', ls: 0.3 });
      for (let i = 0; i < 7; i++) { const y = 230 + i * 120; let d = `M${xs + 30},${y}`; for (let x = 0; x < 760; x += 20) d += ` L${f2(xs + 30 + x)},${f2(y + 18 * Math.sin(x * 0.035 + i + t * 1.5) + 8 * Math.sin(x * 0.11 - t))}`; s += P(d, { c: C.red, w: 1, op: 0.28 }); }
      for (let i = 0; i < 7; i++) { const y = 230 + i * 120; s += L(160, y, xs - 30, y, { c: C.cyan, w: 1, op: 0.18, dash: '2 10' }); }
      const kp = this._kp || 0, cross = Math.max(0, Math.floor(kp)); const E = Math.pow(10, Math.min(4, cross * 0.5));
      s += TR(150, 900, `PROTON ENERGY  ×${E >= 1000 ? fmtN(E) : E.toFixed(E < 10 ? 1 : 0)}`, { sz: 30, f: 'mono', w: 300, c: C.amber, ls: 0.06 }, ss(s1[0], s1[0] + 0.6, t));
      s += TR(150, 940, 'GAINS ENERGY ON EVERY CROSSING', { sz: 15, f: 'mono', c: C.grey, ls: 0.2 }, ss(s1[0] + 0.3, s1[0] + 1, t));
      const ke = ss(word('a11', 'escape') - 0.1, s1[1] + 0.3, t); s += TR(150, 280, '→ ESCAPES AS A COSMIC RAY, NEAR LIGHT SPEED', { sz: 16, f: 'mono', c: C.white, ls: 0.16 }, ke);
      s += TR(150, 200, 'DIFFUSIVE SHOCK ACCELERATION', { sz: 34, f: 'dp', w: 250, c: C.white }, ss(s1[0] - 0.2, s1[0] + 0.6, t));
      put(G(ph, s));
      // pion production panel
      const kq = env(t, s2[0] - 0.3, s3[0] + 0.5, 0.6, 0.5); if (kq > 0) { const cx = 960, cy = 540; let q = '';
        const kin = ss(s2[0] - 0.2, word('a11', 'hit') + 0.3, t), kcol = ss(word('a11', 'hit'), word('a11', 'create') + 0.2, t), kpi = ss(word('a11', 'pions') - 0.2, word('a11', 'decay'), t), kg = ss(word('a11', 'decay') - 0.1, word('a11', 'rays') + 0.4, t);
        q += TR(cx, 190, 'p + p  →  p + p + π⁰', { sz: 40, f: 'dp', w: 300, c: C.white, a: 'middle', raw: false }, kin);
        q += TR(cx, 236, 'A FAST PROTON HITS A PROTON OF THE SURROUNDING GAS', { sz: 15, f: 'mono', c: C.grey, a: 'middle', ls: 0.18 }, kin);
        const px = lerp(260, cx - 12, eIn(kin)); q += CIR(px, cy, 12, { fill: C.amber, c: C.amber, op: 1 - kcol * 0.7, filt: 'gl' }) + L(px - 200 * kin, cy, px - 14, cy, { c: C.amber, w: 2, op: 0.5 * (1 - kcol) });
        q += CIR(cx + 12, cy, 12, { fill: C.cyan, c: C.cyan, op: 1 - kcol * 0.7 });
        if (kcol > 0) { const e = eOut(kcol); q += CIR(cx, cy, 30 + 120 * e, { c: C.white, w: 2, op: (1 - e) * 0.9 });
          q += CIR(cx + 360 * e, cy - 200 * e, 11, { fill: C.amber, c: C.amber }) + CIR(cx + 380 * e, cy + 190 * e, 11, { fill: C.cyan, c: C.cyan });
          const pp = [cx + 220 * e, cy]; q += CIR(pp[0], pp[1], 16, { fill: '#ff9cc8', c: '#ff9cc8', op: 1 - kg * 0.8, filt: 'gl' }) + TR(pp[0], pp[1] - 30, 'π⁰', { sz: 30, f: 'dp', w: 400, c: '#ff9cc8', a: 'middle' }, kpi * (1 - kg * 0.8)); 
          if (kg > 0) { const g = eOut(kg); const wv = (x0, y0, dx, dy) => { const L2 = Math.hypot(dx, dy), ux = dx / L2, uy = dy / L2; let d = `M${x0},${y0}`; for (let i = 0; i <= 60; i++) { const s0 = i / 60 * L2 * g, w = 9 * Math.sin(i * 0.9); d += ` L${f2(x0 + ux * s0 - uy * w)},${f2(y0 + uy * s0 + ux * w)}`; } return d; };
            q += P(wv(pp[0], pp[1], 520, -260), { c: '#c9b4ff', w: 2.5, filt: 'gl' }) + P(wv(pp[0], pp[1], 480, 300), { c: '#c9b4ff', w: 2.5, filt: 'gl' });
            q += TR(pp[0] + 540, pp[1] - 280, 'γ', { sz: 44, f: 'dp', w: 300, c: '#c9b4ff' }, kg) + TR(pp[0] + 500, pp[1] + 360, 'γ', { sz: 44, f: 'dp', w: 300, c: '#c9b4ff' }, kg);
            q += TR(cx, 900, 'π⁰  →  γ + γ', { sz: 40, f: 'dp', w: 300, c: '#c9b4ff', a: 'middle' }, kg) + TR(cx, 944, 'THE NEUTRAL PION DECAYS INTO TWO GAMMA RAYS IN 10⁻¹⁶ s', { sz: 15, f: 'mono', c: C.grey, a: 'middle', ls: 0.16 }, kg); } }
        put(G(kq, q)); } }
  });
  // Fermi spectrum
  shot({ name: 'ic_fermi', t0: s3[0] - 0.4, t1: a12.t0 + 0.6, fi: 0.7, fo: 0.8,
    gl(t) { const cam = cam2d(1900, 1000, 0.5); photo(A.ic443, cam, { u_exp: 0.28, u_sat: 0.5 }); const kg = ss(word('a11', 'signature') - 0.3, word('a11', 'here') + 0.5, t);
      if (kg > 0) { const p = cam.f(1800, 1150); BL.add(); use(P_GLOWSPOT, { u_p: p, u_k: kg * 0.35, u_s: 70, u_col: [0.7, 0.4, 1.2] }); drawFS(); } },
    sv(t) { const k = ss(s3[0] - 0.3, s3[0] + 0.8, t); const X0 = 760, X1 = 1760, Y0 = 860, Y1 = 300; const lx = e => X0 + (Math.log10(e) - Math.log10(0.05)) / (Math.log10(200) - Math.log10(0.05)) * (X1 - X0);
      const pion = e => { const x = Math.log10(e / 1.5); return 1.0 - 0.55 * x * x * (x < 0 ? 2.2 : 0.55); }, brem = e => { const x = Math.log10(e / 1.5); return 1.0 - 0.18 * x * x - (x < 0 ? -0.1 * x : 0.05 * x); };
      const ly = v => Y0 - (v + 1.6) / 2.8 * (Y0 - Y1);
      let s = RECT(700, 220, 1140, 760, { fill: '#05070b', fo: 0.55 });
      s += L(X0, Y0, X1, Y0, { c: C.grey, w: 1, op: 0.7 }) + L(X0, Y0, X0, Y1, { c: C.grey, w: 1, op: 0.7 });
      for (const [e, lab] of [[0.1, '100 MeV'], [1, '1 GeV'], [10, '10 GeV'], [100, '100 GeV']]) s += L(lx(e), Y0, lx(e), Y0 + 8, { c: C.grey }) + T(lx(e), Y0 + 30, lab, { sz: 15, f: 'mono', c: C.grey, a: 'middle' });
      s += T(X1, Y0 + 62, 'GAMMA-RAY PHOTON ENERGY', { sz: 15, f: 'mono', c: C.grey, a: 'end', ls: 0.16 }) + T(X0, Y1 - 24, 'GAMMA-RAY ENERGY FLUX (RELATIVE)', { sz: 15, f: 'mono', c: C.grey, ls: 0.16 });
      const kc = ss(s3[0] + 0.4, word('a11', 'signature'), t); const cP = [], cB = []; for (let e = 0.05; e <= 200; e *= 1.08) { cP.push([lx(e), ly(pion(e))]); cB.push([lx(e), ly(brem(e))]); }
      s += PL(cB, { c: C.grey, w: 1.6, k: kc, dash: '' , op: 0.55 }) + PL(cP, { c: C.amber, w: 2.6, k: kc });
      const r = rng(5); const kd = ss(word('a11', 'detected') - 0.3, word('a11', 'signature') + 0.5, t);
      for (let e = 0.065, i = 0; e <= 120; e *= 1.55, i++) { const v = pion(e) + (r() - 0.5) * 0.07, err = 0.05 + 0.1 * Math.abs(Math.log10(e / 2)); const x = lx(e), y = ly(v), kk = ss(i / 16, i / 16 + 0.2, kd);
        s += G(kk, L(x, ly(v - err), x, ly(v + err), { c: C.white, w: 1.4 }) + CIR(x, y, 5, { fill: C.white, c: C.white })); }
      const kl = ss(word('a11', 'signature') - 0.1, word('a11', 'here') + 0.4, t);
      s += TR(lx(0.22), ly(pion(0.22)) + 70, '← PION-DECAY "BUMP"', { sz: 16, f: 'mono', c: C.amber, ls: 0.16 }, kl);
      s += TR(lx(0.09), ly(brem(0.09)) - 18, 'ELECTRONS ONLY (DOES NOT FIT)', { sz: 13, f: 'mono', c: C.grey, ls: 0.14 }, kl);
      s += TR(X0, 270, 'FERMI GAMMA-RAY SPACE TELESCOPE · 2013', { sz: 17, f: 'mono', c: C.amber, ls: 0.22 }, k);
      s += TR(X0, 1020, 'Proof: exploding stars accelerate cosmic rays', { sz: 38, f: 'dp', w: 250, c: C.white }, ss(word('a11', 'direct') - 0.3, word('a11', 'evidence') + 0.5, t));
      s += TR(X1, 270, 'ACKERMANN ET AL., SCIENCE 2013 (SCHEMATIC)', { sz: 12, f: 'mono', c: C.dim, a: 'end', ls: 0.14 }, k);
      put(G(k, s)); }
  });
  // ---- elements: periodic table
  const tO = word('a12', 'Oxygen', 0), tSi = word('a12', 'Silicon'), tCa = word('a12', 'Calcium'), tFe = word('a12', 'Iron'), tRaw = a12.s[2][0], tBreath = a12.s[3][0];
  shot({ name: 'ic_elem', t0: a12.t0 - 0.6, t1: c2[0] + 1.4, fi: 0.8, fo: 1.2,
    gl(t) { const cam = zoomCam(1900, 1000, 0.5, 1820, 1000, 0.62, ss(a12.t0 - 0.6, c2[0] + 1.4, t)); const kd = 1 - 0.75 * ss(a12.s[1][0] - 0.8, a12.s[1][0], t) + 0.5 * ss(tBreath + 1.0, a12.t1, t);
      photo(A.ic443, cam, { u_exp: 1.1 * kd, u_ringOn: 0 });
      const kp = env(t, a12.t0 - 0.3, a12.s[1][0] + 0.3, 0.8, 0.8); if (kp > 0) { const ps = EJ.ps, r = rng(77), c0 = cam.f(1820, 1000); let n = 0; const cols = [[0.4, 1, 0.5], [0.7, 0.55, 1], [1, 0.85, 0.4], [1, 0.4, 0.3]];
        for (let i = 0; i < 1600; i++) { const a = r() * 2 * Math.PI, sp = 0.4 + r() * 0.6, ph = (r() + (t - a12.t0) * 0.12 * sp) % 1; const rad = ph * 720 * cam.z; const c = cols[i % 4];
          ps.pos[n * 3] = c0[0] + Math.cos(a) * rad; ps.pos[n * 3 + 1] = c0[1] + Math.sin(a) * rad * 0.95; ps.pos[n * 3 + 2] = 0; ps.size[n] = 3 + r() * 3; ps.col.set([c[0], c[1], c[2], kp * 0.9 * Math.sin(ph * Math.PI)], n * 4); n++; }
        ps.count = n; ps.upload(); BL.add(); ps.draw(M4.ortho2d(), { u_soft: 2.5, u_minpx: 2 }); } },
    sv(t) { const kt = env(t, a12.s[1][0] - 0.6, a12.t1 - 0.2, 0.7, 0.8); const x0 = 204, y0 = 150, sz = 78, g = 6; let s = '';
      const hit = { O: tO, Si: tSi, Ca: tCa, Fe: tFe };
      if (kt > 0) { s += RECT(0, 0, W, H, { fill: '#000', fo: 0.45 * kt });
        PT.forEach(([sym, r, c]) => { const x = x0 + c * (sz + g), y = y0 + r * (sz + g); const isH = hit[sym] !== undefined; const kh = isH ? ss(hit[sym] - 0.15, hit[sym] + 0.35, t) : 0; const km = MASSIVE.has(sym) ? 1 : 0;
          s += RECT(x, y, sz, sz, { fill: km ? '#5a4630' : '#141a22', fo: 0.85, c: km ? '#a07a4c' : '#2a3340', w: 1, rx: 4 });
          if (kh > 0) s += RECT(x - 3 * kh, y - 3 * kh, sz + 6 * kh, sz + 6 * kh, { fill: C.amber, fo: 0.95, c: '#fff3dc', w: 2, rx: 5, op: kh });
          s += T(x + sz / 2, y + sz / 2 + 10, sym === '*' ? '··' : sym, { sz: 28, f: 'dp', w: kh > 0.5 ? 600 : 300, c: kh > 0.5 ? '#1a1206' : (km ? '#e8c89a' : '#7d8794'), a: 'middle' }); });
        s += T(x0, y0 + 7 * (sz + g) + 34, '■ FORGED IN MASSIVE STARS AND THEIR SUPERNOVAE', { sz: 15, f: 'mono', c: '#c9a26f', ls: 0.16 });
        const order = [['O', tO], ['Si', tSi], ['Ca', tCa], ['Fe', tFe]]; order.forEach(([sym, tw], i) => { const kk = env(t, tw - 0.1, (order[i + 1] ? order[i + 1][1] : tRaw) + 0.1, 0.3, 0.3);
          const e = PT.find(p => p[0] === sym); const x = x0 + e[2] * (sz + g) + sz / 2, y = y0 + e[1] * (sz + g); s += TR(x, y - 22, ENAME[sym], { sz: 22, f: 'mono', w: 500, c: C.amber, a: 'middle', ls: 0.2 }, kk); });
        const kr = ss(tRaw - 0.2, tRaw + 0.8, t) * (1 - ss(tBreath - 0.4, tBreath, t)); const xs = 760, yy = 800;
        s += TR(xs, yy + 40, 'new stars', { sz: 30, f: 'dp', w: 300, c: C.white, a: 'middle' }, ss(word('a12', 'stars') - 0.2, word('a12', 'stars') + 0.4, t) * kr);
        s += TR(xs + 260, yy + 40, 'new planets', { sz: 30, f: 'dp', w: 300, c: C.white, a: 'middle' }, ss(word('a12', 'planets') - 0.2, word('a12', 'planets') + 0.4, t) * kr);
        s += TR(xs + 540, yy + 40, 'perhaps new life', { sz: 30, f: 'dp', w: 300, c: C.white, a: 'middle' }, ss(word('a12', 'life') - 0.5, word('a12', 'life') + 0.4, t) * kr);
        const kb = ss(tBreath - 0.2, tBreath + 0.8, t); s += TR(960, 880, '≈ 65 % of the mass of your body is oxygen', { sz: 40, f: 'dp', w: 250, c: C.white, a: 'middle' }, kb);
        s += TR(960, 926, 'FORGED IN STARS, LONG BEFORE THE SUN WAS BORN', { sz: 16, f: 'mono', c: C.amber, a: 'middle', ls: 0.22 }, ss(word('a12', 'forged') - 0.3, word('a12', 'forged') + 0.6, t));
        put(G(kt, s)); } }
  });
});
