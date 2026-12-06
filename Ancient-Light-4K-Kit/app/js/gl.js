'use strict';
// ---------- WebGL2 core: programs, textures, FBOs, matrices, post-processing ----------
const W = 1920, H = 1080; // design space; everything is laid out in 1920x1080 units
// render scale: index.html?dpr=2 renders the very same film at 3840x2160 (4K)
const DPR = (() => { try { const v = parseFloat(new URLSearchParams(location.search).get('dpr')); return v > 0 && v <= 4 ? v : 1; } catch (e) { return 1; } })();
const cv = document.getElementById('gl'); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: true, stencil: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');

const GLSL_HEAD = `#version 300 es
precision highp float; precision highp int;
const float DPR_K = ${DPR.toFixed(4)};
`;
const GLSL_LIB = `
#define PI 3.14159265359
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 h22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
float h13(vec3 p3){p3=fract(p3*.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(h12(i),h12(i+vec2(1,0)),u.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),u.x),u.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);vec3 u=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),u.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),u.x),u.y),
            mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),u.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),u.x),u.y),u.z);}
float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<6;i++){s+=a*vn(p);p=m*p;a*=.5;}return s;}
float fbm4(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){s+=a*vn(p);p=m*p;a*=.5;}return s;}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn3(p);p=p*2.02+vec3(1.7,9.2,3.1);a*=.5;}return s;}
float ridge(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){s+=a*(1.-abs(vn(p)*2.-1.));p=m*p;a*=.5;}return s;}
float sst(float a,float b,float x){return smoothstep(a,b,x);}
vec3 bb(float T){ // approx blackbody colour (linear), T in K
 T=clamp(T,1000.,40000.)/100.; vec3 c;
 c.r = T<=66. ? 1. : clamp(1.292936*pow(T-60.,-0.1332047592),0.,1.);
 c.g = T<=66. ? clamp(.3900815787*log(T)-.6318414437,0.,1.) : clamp(1.129890861*pow(T-60.,-0.0755148492),0.,1.);
 c.b = T>=66. ? 1. : (T<=19. ? 0. : clamp(.5432067891*log(T-10.)-1.19625408914,0.,1.));
 return pow(c,vec3(2.2)); }
`;
function _sh(type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    throw new Error('Shader error: ' + log + '\n' + src.split('\n').map((l, i) => (i + 1) + ': ' + l).join('\n'));
  }
  return s;
}
function prog(vs, fs, defaults = {}) {
  const p = gl.createProgram();
  gl.attachShader(p, _sh(gl.VERTEX_SHADER, GLSL_HEAD + GLSL_LIB + vs));
  gl.attachShader(p, _sh(gl.FRAGMENT_SHADER, GLSL_HEAD + GLSL_LIB + fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  p.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const inf = gl.getActiveUniform(p, i); p.u[inf.name.replace(/\[0\]$/, '')] = { loc: gl.getUniformLocation(p, inf.name), type: inf.type, size: inf.size }; }
  p.defaults = defaults;
  return p;
}
function use(p, U = {}) {
  gl.useProgram(p); let unit = 0;
  const all = Object.assign({}, p.defaults, U);
  for (const k in all) {
    const u = p.u[k]; if (!u) continue; const v = all[k];
    switch (u.type) {
      case gl.FLOAT: u.size > 1 ? gl.uniform1fv(u.loc, v) : gl.uniform1f(u.loc, v); break;
      case gl.FLOAT_VEC2: gl.uniform2fv(u.loc, v); break;
      case gl.FLOAT_VEC3: gl.uniform3fv(u.loc, v); break;
      case gl.FLOAT_VEC4: gl.uniform4fv(u.loc, v); break;
      case gl.FLOAT_MAT3: gl.uniformMatrix3fv(u.loc, false, v); break;
      case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.loc, false, v); break;
      case gl.INT: case gl.BOOL: gl.uniform1i(u.loc, v); break;
      case gl.SAMPLER_2D: gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v && v.tex !== undefined ? v.tex : v); gl.uniform1i(u.loc, unit); unit++; break;
    }
  }
}
function texFromImage(img, { mip = true, srgb = true, wrap = gl.CLAMP_TO_EDGE } = {}) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
  if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
  else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return { tex: t, w: img.width, h: img.height };
}
async function loadImg(url) { const img = new Image(); img.src = url; await img.decode(); return img; }
async function loadTex(url, o) { return texFromImage(await loadImg(url), o); }
function makeFBO(w, h, depth = false) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  if (depth) { const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); }
  return { fb: f, tex: t, w, h };
}
let CUR_FB = null;
function bindFB(f) { CUR_FB = f; gl.bindFramebuffer(gl.FRAMEBUFFER, f ? f.fb : null); gl.viewport(0, 0, f ? f.w : cv.width, f ? f.h : cv.height); }
function clearFB(r = 0, g = 0, b = 0, a = 0) { gl.clearColor(r, g, b, a); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
const BL = {
  none() { gl.disable(gl.BLEND); },
  add() { gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE); },
  over() { gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); },
  mul() { gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.DST_COLOR, gl.ZERO); },
};

// ---------- matrices (column-major) ----------
const M4 = {
  id() { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  ortho2d() { // pixel coords (x right, y down) -> clip
    const o = M4.id(); o[0] = 2 / W; o[5] = -2 / H; o[12] = -1; o[13] = 1; return o; },
  look(e, c, up) {
    let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
  },
  tr(x, y, z) { const o = M4.id(); o[12] = x; o[13] = y; o[14] = z; return o; },
  sc(x, y, z) { const o = M4.id(); o[0] = x; o[5] = y; o[10] = z; return o; },
  rx(a) { const c = Math.cos(a), s = Math.sin(a), o = M4.id(); o[5] = c; o[6] = s; o[9] = -s; o[10] = c; return o; },
  ry(a) { const c = Math.cos(a), s = Math.sin(a), o = M4.id(); o[0] = c; o[2] = -s; o[8] = s; o[10] = c; return o; },
  rz(a) { const c = Math.cos(a), s = Math.sin(a), o = M4.id(); o[0] = c; o[1] = s; o[4] = -s; o[5] = c; return o; },
  chain(...ms) { return ms.reduce((a, b) => M4.mul(a, b)); },
  apply(m, p) { const x = p[0], y = p[1], z = p[2]; const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w, w]; },
};
// project world point with MVP to screen px; returns [sx, sy, depthw] or null when behind camera
function proj(mvp, p) { const r = M4.apply(mvp, p); if (r[3] <= 0) return null; return [(r[0] + 1) * W / 2, (1 - r[1]) * H / 2, r[3]]; }

// ---------- geometry ----------
const VAO_EMPTY = gl.createVertexArray();
const quadVAO = (() => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return v; })();
function drawFS() { gl.bindVertexArray(VAO_EMPTY); gl.drawArrays(gl.TRIANGLES, 0, 3); }
function drawQuad() { gl.bindVertexArray(quadVAO); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

const VS_FS = `out vec2 v_uv; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); v_uv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
// fullscreen fragment helper: px = pixel coords y-down in 1920x1080 space regardless of target size
const FS_HEAD = `in vec2 v_uv; out vec4 o; uniform float u_t; uniform vec2 u_res;
vec2 PX(){ return vec2(v_uv.x*1920., (1.-v_uv.y)*1080.); }
`;
function fsProg(body, defaults) { return prog(VS_FS, FS_HEAD + body, defaults); }

// ---------- textured quad (photos, sprites) ----------
const TEX_DUMMY = (() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); return { tex: t, w: 1, h: 1 }; })();
const P_QUAD = prog(`layout(location=0) in vec2 a_p; uniform mat4 u_mvp; uniform vec4 u_rect; uniform vec4 u_uvr; out vec2 v_uv; out vec2 v_q;
void main(){ v_q=a_p; v_uv=u_uvr.xy+a_p*u_uvr.zw; gl_Position=u_mvp*vec4(u_rect.xy+a_p*u_rect.zw,0.,1.); }`,
`in vec2 v_uv; in vec2 v_q; out vec4 o; uniform sampler2D u_tex; uniform float u_exp,u_alpha,u_sat,u_black,u_t;
uniform vec2 u_isz; uniform float u_neg; uniform vec4 u_ring; uniform float u_ringOn; uniform vec4 u_ell; uniform float u_ellOn;
uniform float u_hii; uniform float u_photon; uniform float u_edge; uniform vec3 u_tint; uniform float u_gamma; uniform sampler2D u_mask;
void main(){
 vec2 uv=v_uv; vec3 c=texture(u_tex,uv).rgb; float a=texture(u_tex,uv).a;
 c=max(c-u_black,0.)/(1.-u_black);
 c=pow(c,vec3(u_gamma));
 float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,u_sat);
 vec2 px=uv*u_isz;
 if(u_ringOn>0.){ float r=length(px-u_ring.xy); float inside=1.-smoothstep(u_ring.z-u_ring.w,u_ring.z,r);
   float rim=exp(-pow((r-u_ring.z+u_ring.w*.35)/(u_ring.w*.35),2.));
   c=c*mix(1.,inside*1.0+0.06,u_ringOn)+u_ringOn*rim*vec3(1.,.6,.42)*(0.03+5.*l); }
 if(u_hii>0.){ float m=texture(u_mask,uv).r; float pu=.75+.25*sin(u_t*3.2);
   c=c*(1.-u_hii*.3)+vec3(1.,.32,.55)*m*u_hii*pu*.55; }
 if(u_photon>0.){ // photon-counting reveal: E = u_photon (exposure progress 0..1)
   float lam=l*u_photon*400.; vec2 cell=floor(px/1.0);
   float r=h12(cell+17.31); float n=h12(cell*1.7+3.1)-.5;
   float shown=smoothstep(r*1.4,r*1.4+.25,lam/(lam+6.));
   c=c*shown*(1.+n*2.2/sqrt(1.+lam)); }
 if(u_neg>0.){ float g=dot(c,vec3(.3,.5,.2)); g=pow(clamp(g*1.3,0.,1.),.55); vec3 plate=mix(vec3(.82,.80,.74),vec3(.02,.02,.03),g); c=mix(c,plate,u_neg); }
 float al=u_alpha;
 if(u_ellOn>0.){ vec2 d=px-u_ell.xy; float ca=cos(u_ell.w),sa=sin(u_ell.w); vec2 q=vec2(ca*d.x+sa*d.y,-sa*d.x+ca*d.y); float e=length(q/vec2(u_ell.z,u_ell.z*u_ellOn)); al*=1.-smoothstep(.75,1.,e); }
 if(u_edge>0.){ vec2 qq=min(v_q,1.-v_q); al*=smoothstep(0.,u_edge,qq.x)*smoothstep(0.,u_edge*1.7778,qq.y); }
 c*=u_exp*u_tint;
 o=vec4(c*al*a,al*a);
}`, { u_exp: 1, u_alpha: 1, u_sat: 1, u_black: 0, u_neg: 0, u_ringOn: 0, u_ring: [0, 0, 0, 1], u_ell: [0, 0, 1, 0], u_ellOn: 0, u_hii: 0, u_photon: 0, u_edge: 0, u_tint: [1, 1, 1], u_gamma: 1, u_uvr: [0, 0, 1, 1], u_t: 0, u_mask: TEX_DUMMY });

// draw texture `tx` as a quad. mvp maps quad-local units (rect) to clip.
function quad(tx, mvp, rect, U = {}) {
  use(P_QUAD, Object.assign({ u_tex: tx, u_mvp: mvp, u_rect: rect, u_isz: [tx.w, tx.h] }, U)); drawQuad();
}
// 2D camera for photos: centre (image px) + zoom (screen px per image px) + rotation (rad) + screen offset
function cam2d(cx, cy, z, rot = 0, sx = W / 2, sy = H / 2) {
  // image px -> screen px: S = (sx,sy) + R(rot) * (p - c) * z
  const c = Math.cos(rot), s = Math.sin(rot);
  const m = M4.id(); m[0] = c * z; m[1] = s * z; m[4] = -s * z; m[5] = c * z; m[12] = sx - (c * cx - s * cy) * z; m[13] = sy - (s * cx + c * cy) * z;
  const mvp = M4.mul(M4.ortho2d(), m);
  return { mvp, m, z, rot, cx, cy, sx, sy, f(x, y) { const dx = x - cx, dy = y - cy; return [sx + (c * dx - s * dy) * z, sy + (s * dx + c * dy) * z]; } };
}

// ---------- points ----------
const P_PTS = prog(`layout(location=0) in vec3 a_pos; layout(location=1) in vec4 a_col; layout(location=2) in float a_size;
uniform mat4 u_mvp; uniform float u_ps,u_exp,u_att,u_minpx,u_maxpx,u_fall,u_near; out vec3 v_col;
void main(){ vec4 c=u_mvp*vec4(a_pos,1.); gl_Position=c; float s=a_size*u_ps; if(u_att>0.) s*=u_att/max(c.w,1e-4);
 float e=1.; if(s<u_minpx){ e=(s*s)/(u_minpx*u_minpx); s=u_minpx; } s=min(s,u_maxpx);
 if(u_fall>0.) e*=min(3.,u_fall/max(c.w,1e-4)); if(u_near>0.) e*=smoothstep(u_near*.3,u_near,c.w);
 gl_PointSize=s*DPR_K; v_col=a_col.rgb*a_col.a*e*u_exp; if(c.w<=0.) v_col=vec3(0.); }`,
`in vec3 v_col; out vec4 o; uniform float u_soft; void main(){ vec2 d=gl_PointCoord*2.-1.; float r2=dot(d,d); if(r2>1.) discard; float g=exp(-r2*u_soft)*(1.-r2); o=vec4(v_col*g,0.); }`,
{ u_ps: 1, u_exp: 1, u_att: 0, u_minpx: 1.5, u_maxpx: 256, u_soft: 4.0, u_fall: 0, u_near: 0 });
class PointSet {
  constructor(n) { this.n = n; this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 4); this.size = new Float32Array(n);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    this.bp = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bp); gl.bufferData(gl.ARRAY_BUFFER, this.pos.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    this.bc = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bc); gl.bufferData(gl.ARRAY_BUFFER, this.col.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
    this.bs = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bs); gl.bufferData(gl.ARRAY_BUFFER, this.size.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null); this.count = n; }
  upload(which = 'pcs') { if (which.includes('p')) { gl.bindBuffer(gl.ARRAY_BUFFER, this.bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pos); }
    if (which.includes('c')) { gl.bindBuffer(gl.ARRAY_BUFFER, this.bc); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.col); }
    if (which.includes('s')) { gl.bindBuffer(gl.ARRAY_BUFFER, this.bs); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.size); } }
  draw(mvp, U = {}, count) { use(P_PTS, Object.assign({ u_mvp: mvp }, U)); gl.bindVertexArray(this.vao); gl.drawArrays(gl.POINTS, 0, count === undefined ? this.count : count); }
}

// ---------- lines (GL, additive glow lines as thin quads) ----------
const P_LINE = prog(`layout(location=0) in vec2 a_p; layout(location=1) in vec4 a_c; uniform mat4 u_mvp; out vec4 v_c; void main(){ v_c=a_c; gl_Position=u_mvp*vec4(a_p,0.,1.); }`,
`in vec4 v_c; out vec4 o; void main(){ o=vec4(v_c.rgb*v_c.a,v_c.a); }`);
class LineSet { // triangles built on CPU from polylines in screen px
  constructor(maxv = 200000) { this.max = maxv; this.d = new Float32Array(maxv * 6); this.n = 0; this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    this.b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, this.d.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8); gl.bindVertexArray(null); }
  reset() { this.n = 0; }
  v(x, y, c) { if (this.n >= this.max) return; const i = this.n * 6; this.d[i] = x; this.d[i + 1] = y; this.d[i + 2] = c[0]; this.d[i + 3] = c[1]; this.d[i + 4] = c[2]; this.d[i + 5] = c[3]; this.n++; }
  seg(x0, y0, x1, y1, w, c0, c1 = c0) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2;
    this.v(x0 + nx, y0 + ny, c0); this.v(x0 - nx, y0 - ny, c0); this.v(x1 + nx, y1 + ny, c1); this.v(x0 - nx, y0 - ny, c0); this.v(x1 - nx, y1 - ny, c1); this.v(x1 + nx, y1 + ny, c1); }
  poly(pts, w, cfn) { for (let i = 0; i + 1 < pts.length; i++) { if (!pts[i] || !pts[i + 1]) continue; this.seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, cfn(i / (pts.length - 1)), cfn((i + 1) / (pts.length - 1))); } }
  draw() { if (!this.n) return; gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d, 0, this.n * 6); use(P_LINE, { u_mvp: M4.ortho2d() }); gl.bindVertexArray(this.vao); gl.drawArrays(gl.TRIANGLES, 0, this.n); }
}

// ---------- post-processing ----------
const WD = Math.round(W * DPR), HD = Math.round(H * DPR);
const RT = { main: makeFBO(WD, HD, true), a: makeFBO(WD, HD, true), b: makeFBO(WD, HD, true), c: makeFBO(WD, HD, true), half: makeFBO(WD / 2, HD / 2, true), half2: makeFBO(WD / 2, HD / 2, true), q: makeFBO(WD / 4, HD / 4, true) };
// bloom pyramid keeps its design-space sizes; above 1x an extra pre-pass brings the frame down to 1x first, so the glow looks identical
const BPRE = DPR > 1 ? makeFBO(Math.round(WD / 2), Math.round(HD / 2)) : null;
const BLOOM = []; { let w = W / 2, h = H / 2; for (let i = 0; i < 6; i++) { BLOOM.push(makeFBO(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)))); w /= 2; h /= 2; } }
const P_COPY = fsProg(`uniform sampler2D u_tex; uniform float u_k; void main(){ o=texture(u_tex,v_uv)*u_k; }`, { u_k: 1 });
const P_MIX = fsProg(`uniform sampler2D u_a; uniform float u_k; void main(){ o=vec4(texture(u_a,v_uv).rgb*u_k,1.); }`);
const P_DOWN = fsProg(`uniform sampler2D u_tex; uniform vec2 u_px; uniform float u_th; uniform float u_first;
void main(){ vec2 d=u_px; vec3 c=texture(u_tex,v_uv).rgb*.5+(texture(u_tex,v_uv+d*vec2(-1,-1)).rgb+texture(u_tex,v_uv+d*vec2(1,-1)).rgb+texture(u_tex,v_uv+d*vec2(-1,1)).rgb+texture(u_tex,v_uv+d*vec2(1,1)).rgb)*.125;
 if(u_first>0.){ float l=max(c.r,max(c.g,c.b)); c*=max(l-u_th,0.)/max(l,1e-4); } o=vec4(c,1.); }`);
const P_UP = fsProg(`uniform sampler2D u_tex; uniform vec2 u_px; uniform float u_k; void main(){ vec2 d=u_px; vec3 c=vec3(0.);
 c+=texture(u_tex,v_uv+d*vec2(-1,-1)).rgb+texture(u_tex,v_uv+d*vec2(1,-1)).rgb+texture(u_tex,v_uv+d*vec2(-1,1)).rgb+texture(u_tex,v_uv+d*vec2(1,1)).rgb;
 c+=2.*(texture(u_tex,v_uv+d*vec2(-1,0)).rgb+texture(u_tex,v_uv+d*vec2(1,0)).rgb+texture(u_tex,v_uv+d*vec2(0,-1)).rgb+texture(u_tex,v_uv+d*vec2(0,1)).rgb);
 c+=4.*texture(u_tex,v_uv).rgb; o=vec4(c/16.*u_k,1.); }`, { u_k: 1 });
const P_COMP = fsProg(`uniform sampler2D u_hdr, u_bloom; uniform float u_bk,u_vig,u_grain,u_fade,u_knee,u_exp,u_seed,u_lift;
vec3 tm(vec3 x){ // gentle shoulder: identity below knee, soft-clip above (per luminance to keep hue)
 float l=max(x.r,max(x.g,x.b)); if(l<=u_knee) return x; float k=u_knee; float nl=k+(1.-k)*(1.-exp(-(l-k)/(1.-k))); vec3 y=x*(nl/l);
 float over=max(l-1.,0.); return mix(y,vec3(nl),clamp(over*.08,0.,.6)); }
void main(){ vec3 c=texture(u_hdr,v_uv).rgb*u_exp + texture(u_bloom,v_uv).rgb*u_bk;
 c=tm(c); c+=u_lift;
 vec2 q=v_uv-.5; q.x*=1.7778; float v=1.-u_vig*smoothstep(.35,1.25,length(q)); c*=v;
 c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float g=h12(v_uv*vec2(1920.,1080.)+u_seed*91.7)-.5; c+=g*u_grain;
 c*=u_fade; o=vec4(c,1.); }`, { u_bk: 0.6, u_vig: 0.55, u_grain: 0.018, u_fade: 1, u_knee: 0.7, u_exp: 1, u_seed: 0, u_lift: 0 });
function bloom(src, th = 0.9) {
  BL.none(); let src0 = src, first = 1;
  if (BPRE) { bindFB(BPRE); use(P_DOWN, { u_tex: src, u_px: [1 / src.w, 1 / src.h], u_th: th, u_first: 1 }); drawFS(); src0 = BPRE; first = 0; }
  for (let i = 0; i < BLOOM.length; i++) { const s = i === 0 ? src0 : BLOOM[i - 1]; bindFB(BLOOM[i]);
    use(P_DOWN, { u_tex: s, u_px: [1 / s.w, 1 / s.h], u_th: th, u_first: i === 0 ? first : 0 }); drawFS(); }
  BL.add();
  for (let i = BLOOM.length - 1; i > 0; i--) { bindFB(BLOOM[i - 1]); use(P_UP, { u_tex: BLOOM[i], u_px: [0.5 / BLOOM[i].w, 0.5 / BLOOM[i].h], u_k: 0.9 }); drawFS(); }
  BL.none(); return BLOOM[0];
}
function composite(src, opts = {}) {
  const b = bloom(src, opts.th === undefined ? 0.85 : opts.th);
  bindFB(null); BL.none();
  use(P_COMP, Object.assign({ u_hdr: src, u_bloom: b }, opts)); drawFS();
}
function copyTo(src, dst, k = 1, blend = 'add') { bindFB(dst); BL[blend](); use(P_COPY, { u_tex: src, u_k: k }); drawFS(); }
