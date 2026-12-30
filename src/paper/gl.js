import { mmul, model } from "./math";

const VERT = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aAo; layout(location=3) in vec2 aUv;
uniform mat4 uView, uModel;
out vec3 vNormal, vWorld; out vec2 vAo, vUv;
void main(){ vNormal=mat3(uModel)*aNormal; vAo=aAo; vUv=aUv; vec4 w=uModel*vec4(aPos,1.); vWorld=w.xyz; gl_Position=uView*w; }`;

// Lit so that a flat sheet facing the reader comes out exactly the page colour.
// That is what lets the 3D sheet and the HTML sheet trade places unseen.
const FRAG = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vNormal, vWorld; in vec2 vAo, vUv; out vec4 o;
uniform sampler2D uTex, uGrain, uCreaseA, uCreaseB, uBack, uInkA, uInkB;
uniform float uInk;
uniform vec3 uPaper; uniform vec2 uGrainScale; uniform float uCrease, uFlip, uTextured, uShade, uEdge, uReach, uCast;
uniform mat4 uLight; uniform sampler2DShadow uDepth;
const vec3 L = normalize(vec3(-.52,.6,.72));
float lit(vec3 n){
  // Step off the surface before looking back at the light, more so at a glancing angle.
  float g = clamp(1.-dot(n,L),0.,1.);
  vec3 q = (uLight*vec4(vWorld + n*uReach*(.0035+.006*g),1.)).xyz*.5+.5;
  if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return 1.;
  float a=0.; const float t=1.35/1536.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) a += texture(uDepth, vec3(q.xy+vec2(x,y)*t, q.z-.0006));
  return a/9.;
}
vec3 over(vec3 b, vec4 t){ return mix(b, t.rgb, t.a); }
void main(){
  bool front = gl_FrontFacing;
  vec3 n = normalize(vNormal); if(!front) n=-n;
  float ao = front ? vAo.x : vAo.y;
  float d = dot(n,L)-L.z;
  float s = 1. + (d>0. ? d*.55 : d*.76);
  s = max(s,.12) * mix(.42,1.,ao);
  if(uCast>.01 && dot(n,L)>0.) s = min(s, mix(1., .60*max(1.,s), (1.-lit(n))*uCast));
  s = mix(1., s, uShade);
  vec3 c;
  if(uTextured>.5) c = texture(uTex, vec2(mix(vUv.x,1.-vUv.x,uEdge),vUv.y)).rgb;
  else {
    c = over(front ? uPaper : texture(uBack, vUv).rgb, texture(uGrain, vUv*uGrainScale));
    vec2 uv = vec2(vUv.x, mix(vUv.y, 1.-vUv.y, uFlip));
    vec4 a = texture(uCreaseA, vUv), b = texture(uCreaseB, uv);
    a.a *= uCrease; b.a *= 1.-uCrease;
    c = over(over(c,a),b);
    // What is written on it, already multiplied by its own coverage.
    if(front){
      vec4 t = texture(uInkA, vUv)*(1.-uInk) + texture(uInkB, vUv)*uInk;
      c = c*(1.-t.a) + t.rgb;
    }
  }
  vec3 dark = c*vec3(.30,.44,.47);
  c = s<1. ? mix(dark,c,s) : mix(c,vec3(1.,1.,.985),(s-1.)*1.25);
  o = vec4(c,1.);
}`;

const FLAT = `#version 300 es
precision mediump float; out vec4 o; void main(){ o=vec4(1.); }`;
const QUAD = `#version 300 es
out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); uv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const BLUR = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uStep;
void main(){ float a=0.,w=0.; for(int i=-9;i<=9;i++){ float k=exp(-float(i*i)/32.); a+=texture(uTex,uv+uStep*float(i)).r*k; w+=k; } o=vec4(a/w); }`;
const SHADOW = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uOffset; uniform float uAlpha;
void main(){ float a=texture(uTex,uv-uOffset).r*uAlpha; o=vec4(vec3(.03,.13,.15)*a,a); }`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(p, i);
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

const image = (src) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error(src));
    i.src = src;
  });

/** Envelope parts, in units of envelope width. Origin at the middle of the envelope. */
const EH = 0.5; // height
const pocketTop = (x) => {
  // The side folds meet in a V; the tip of the bottom fold pokes just above it.
  const d = Math.abs(x);
  return Math.min(EH / 2, Math.max(-0.018 + d * 0.556, 0.0245 - Math.sqrt(d * d * 0.297 + 0.00005)));
};
const flapDrop = (x) => Math.max(0, 0.292 - Math.sqrt(x * x * 0.34 + 0.0009));
function strip(lower, upper, uvOf, n = 64) {
  const v = [];
  const idx = [];
  for (let i = 0; i <= n; i++) {
    const x = -0.5 + i / n;
    for (const y of [lower(x), upper(x)]) v.push(x, y, 0, 0, 0, 1, 1, 1, ...uvOf(x, y));
    if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  return { v: new Float32Array(v), idx: new Uint16Array(idx) };
}

export async function createRenderer(canvas, base, paperRgb) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) throw new Error("WebGL2 unavailable");
  const main = program(gl, VERT, FRAG);
  const flat = program(gl, VERT, FLAT);
  const blur = program(gl, QUAD, BLUR);
  const cast = program(gl, QUAD, SHADOW);
  const empty = gl.createVertexArray();

  const depthTex = gl.createTexture();
  const depthFbo = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, depthTex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1536, 1536);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, depthFbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  // Orthographic view along the light, fitted around the object.
  const lightView = (c, r) => {
    const z = [-0.485, 0.5597, 0.6717];
    const l = Math.hypot(z[2], z[0]);
    const x = [z[2] / l, 0, -z[0] / l];
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    const d = (a) => -(a[0] * c[0] + a[1] * c[1] + a[2] * c[2]) / r;
    return new Float32Array([
      x[0] / r, y[0] / r, -z[0] / r, 0, x[1] / r, y[1] / r, -z[1] / r, 0, x[2] / r, y[2] / r, -z[2] / r, 0,
      d(x), d(y), -d(z), 1,
    ]);
  };

  const texture = (img, repeat, premultiply = false) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    const af = gl.getExtension("EXT_texture_filter_anisotropic");
    if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  };
  /** The words on each page: three sheets, top and bottom. Blank until they have been photographed. 6 is a visitor's reply, and 7 is always blank. */
  const blank = document.createElement("canvas");
  blank.width = blank.height = 1;
  const empties = texture(blank);
  const inks = Array.from({ length: 8 }, () => empties);
  const write = (i, picture) => {
    if (inks[i] !== empties && (i > 5 || inks[i] !== inks[i ^ 1])) gl.deleteTexture(inks[i]);
    gl.activeTexture(gl.TEXTURE0);
    inks[i] = texture(picture, false, true);
  };

  // What the closed envelope needs comes first. Everything else follows once it is on screen.
  const names = ["grain.png", "crease1.webp", "env-blank.webp"];
  let [grain, c1, front] = (await Promise.all(names.map((n) => image(base + n)))).map((im, i) => texture(im, i === 0));
  const plain = (colour) => {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = 1;
    g.fillStyle = colour;
    g.fillRect(0, 0, 1, 1);
    return texture(c);
  };
  let back = plain("#f3f3e6"), flap = back, liner = plain("#8fc1d3"), reverse = plain("#bfdce6");
  const address = (picture) => { gl.deleteTexture(front); gl.activeTexture(gl.TEXTURE0); front = texture(picture, false); };
  const creases = [c1, c1, c1, c1];
  const rest = async () => {
    const add = async (name, put) => { const im = await image(base + name); gl.activeTexture(gl.TEXTURE0); put(texture(im)); };
    await Promise.all([add("env-back.webp", (t) => { back = t; }), add("env-flap.webp", (t) => { flap = t; }), add("env-liner.webp", (t) => { liner = t; })]);
    await Promise.all([add("reverse.webp", (t) => { reverse = t; }), add("crease2.webp", (t) => { creases[2] = t; }), add("crease3.webp", (t) => { creases[3] = t; })]);
  };

  const mesh = ({ v, idx, uv }, dynamic) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, v, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    const stride = uv ? 32 : 40;
    [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([loc, size, off]) => {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off);
    });
    if (uv) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
    }
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 2, gl.FLOAT, false, uv ? 0 : 40, uv ? 0 : 32);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, vb, n: idx.length };
  };

  const half = EH / 2;
  const faceUv = (x, y) => [x + 0.5, 0.5 - y / EH];
  const parts = {
    body: mesh(strip(() => -half, () => half, faceUv, 2)),
    pocket: mesh(strip(() => -half, pocketTop, faceUv)),
    flap: mesh(strip((x) => -flapDrop(x), () => 0, (x, y) => [x + 0.5, -y / EH])),
  };

  let sheetMesh = null;
  let w = 1, h = 1, dpr = 1;
  let fbo = [];
  const target = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f };
  };
  let fw = 1, fh = 1;

  const resize = (cw, ch, ratio) => {
    if (cw === w && ch === h && ratio === dpr) return;
    [w, h, dpr] = [cw, ch, ratio];
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    fw = Math.max(1, Math.round(w / 4));
    fh = Math.max(1, Math.round(h / 4));
    fbo.forEach(({ t, f }) => { gl.deleteTexture(t); gl.deleteFramebuffer(f); });
    fbo = [target(), target()];
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  const bind = (unit, t) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
  };

  function draw(scene, sheet) {
    // One CSS pixel at z = 0 is one CSS pixel on the page.
    const dist = Math.max(h, 700) * 1.9;
    const [n, f] = [dist * 0.05, dist * 8];
    const view = new Float32Array([
      (2 * dist) / w, 0, 0, 0, 0, (2 * dist) / h, 0, 0,
      0, 0, -(f + n) / (f - n), -1, 0, 0, (dist * (f + n) - 2 * f * n) / (f - n), dist,
    ]);

    const list = [];
    const { env, paper } = scene;
    if (env) {
      const m = model(env.p, env.q, env.w);
      const layer = (z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, z, 1]);
      const fa = env.flap;
      const [c, s] = [Math.cos(fa), Math.sin(fa)];
      const hinge = new Float32Array([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, half, lerpZ(fa), 1]);
      list.push({ mesh: parts.body, m: mmul(m, layer(0)), front: liner, back: front, flipBack: true });
      list.push({ mesh: parts.pocket, m: mmul(m, layer(0.02)), front: back, back: liner });
      list.push({ mesh: parts.flap, m: mmul(m, hinge), front: flap, back: liner });
    }
    if (paper) {
      const data = sheet.out;
      if (!sheetMesh) sheetMesh = mesh({ v: data, idx: sheet.tri, uv: sheet.uv }, true);
      else {
        gl.bindBuffer(gl.ARRAY_BUFFER, sheetMesh.vb);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      }
      list.push({ mesh: sheetMesh, m: model(paper.p, paper.q, paper.w), sheet: true });
    }

    const casts = scene.cast > 0.01 && list.length;
    const reach = env ? env.w * 1.05 : paper ? paper.w * 0.92 : 1;
    const light = lightView(env ? (paper ? [0, (env.p[1] + paper.p[1]) / 2, env.p[2]] : env.p) : paper ? paper.p : [0, 0, 0], reach);
    if (casts) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, depthFbo);
      gl.viewport(0, 0, 1536, 1536);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(flat.p);
      gl.uniformMatrix4fv(flat.u.uView, false, light);
      for (const it of list) {
        gl.uniformMatrix4fv(flat.u.uModel, false, it.m);
        gl.bindVertexArray(it.mesh.vao);
        gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_SHORT, 0);
      }
    }

    // Soft shadow: silhouette, blurred by how high the object is held, then offset.
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, fw, fh);
    const shadowOn = scene.shadow > 0.003 && list.length;
    if (shadowOn) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[0].f);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(flat.p);
      gl.uniformMatrix4fv(flat.u.uView, false, view);
      for (const it of list) {
        gl.uniformMatrix4fv(flat.u.uModel, false, it.m);
        gl.bindVertexArray(it.mesh.vao);
        gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_SHORT, 0);
      }
      gl.useProgram(blur.p);
      gl.uniform1i(blur.u.uTex, 0);
      gl.bindVertexArray(empty);
      const r = Math.max(0.35, scene.lift * 0.03);
      for (let i = 0; i < 4; i++) {
        const k = i < 2 ? r : r * 0.6;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[1 - (i % 2)].f);
        bind(0, fbo[i % 2].t);
        gl.uniform2f(blur.u.uStep, i % 2 ? 0 : k / fw, i % 2 ? k / fh : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (shadowOn) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(cast.p);
      bind(0, fbo[0].t);
      gl.uniform1i(cast.u.uTex, 0);
      gl.uniform2f(cast.u.uOffset, (scene.lift * 0.42) / w, (-scene.lift * 0.62) / h);
      gl.uniform1f(cast.u.uAlpha, scene.shadow);
      gl.bindVertexArray(empty);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.BLEND);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(main.p);
    const { u } = main;
    gl.uniformMatrix4fv(u.uView, false, view);
    gl.uniform1i(u.uTex, 0);
    gl.uniform1i(u.uGrain, 1);
    gl.uniform1i(u.uCreaseA, 2);
    gl.uniform1i(u.uCreaseB, 3);
    gl.uniform1i(u.uBack, 5);
    bind(5, reverse);
    gl.uniform1i(u.uInkA, 6);
    gl.uniform1i(u.uInkB, 7);
    gl.uniform3fv(u.uPaper, paperRgb);
    bind(4, depthTex);
    gl.uniform1i(u.uDepth, 4);
    gl.uniformMatrix4fv(u.uLight, false, light);
    gl.uniform1f(u.uReach, reach);
    gl.uniform1f(u.uCast, casts ? scene.cast : 0);
    for (const it of list) {
      gl.uniformMatrix4fv(u.uModel, false, it.m);
      gl.bindVertexArray(it.mesh.vao);
      if (it.sheet) {
        bind(1, grain);
        bind(2, creases[paper.to]);
        bind(3, creases[paper.from]);
        const [ia, ib, im] = paper.ink ?? [0, 0, 0];
        bind(6, inks[ia]);
        bind(7, inks[ib]);
        gl.uniform1f(u.uInk, im);
        gl.uniform1f(u.uTextured, 0);
        gl.uniform1f(u.uShade, 1);
        gl.uniform1f(u.uCrease, paper.mix);
        gl.uniform1f(u.uFlip, 1);
        gl.uniform2f(u.uGrainScale, paper.grain / 256, (paper.grain * Math.SQRT2) / 256);
        gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_SHORT, 0);
      } else {
        gl.uniform1f(u.uTextured, 1);
        gl.uniform1f(u.uShade, 0.9);
        gl.enable(gl.CULL_FACE);
        for (const [cull, tex] of [[gl.BACK, it.front], [gl.FRONT, it.back]]) {
          gl.cullFace(cull);
          bind(0, tex);
          gl.uniform1f(u.uFlip, 0);
          gl.uniform1f(u.uEdge, cull === gl.FRONT && it.flipBack ? 1 : 0);
          gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_SHORT, 0);
        }
        gl.disable(gl.CULL_FACE);
      }
    }
    gl.bindVertexArray(null);
  }
  // Closed, the flap lies over the pocket. Open, it rests behind the letter.
  const lerpZ = (a) => 0.025 - 0.027 * Math.min(1, a / Math.PI);

  return { draw, resize, write, address, rest, lost: () => gl.isContextLost() };
}
