export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
/** Progress of x through [a, b], clamped. */
export const span = (x, a, b) => clamp((x - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);
export const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const outCubic = (t) => 1 - (1 - t) ** 3;
export const inCubic = (t) => t * t * t;

export const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

// Quaternions as [x, y, z, w]
export const axis = (x, y, z, angle) => {
  const s = Math.sin(angle / 2);
  return [x * s, y * s, z * s, Math.cos(angle / 2)];
};
export const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const slerp = (a, b, t) => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const s = d < 0 ? -1 : 1;
  d *= s;
  let [wa, wb] = [1 - t, t * s];
  if (d < 0.9995) {
    const th = Math.acos(d);
    const si = Math.sin(th);
    wa = Math.sin((1 - t) * th) / si;
    wb = (Math.sin(t * th) / si) * s;
  }
  const q = a.map((v, i) => v * wa + b[i] * wb);
  const l = Math.hypot(...q);
  return q.map((v) => v / l);
};
/** Orientation whose +y points along `fwd` and whose +z leans toward `up`. */
export const look = (fwd, up) => {
  const y = norm(fwd);
  const k = dot(up, y);
  const z = norm([up[0] - y[0] * k, up[1] - y[1] * k, up[2] - y[2] * k]);
  const x = cross(y, z);
  const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  const tr = m[0] + m[4] + m[8];
  if (tr > 0) {
    const s = Math.sqrt(tr + 1) * 2;
    return [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4];
  }
  if (m[0] > m[4] && m[0] > m[8]) {
    const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2;
    return [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s];
  }
  if (m[4] > m[8]) {
    const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2;
    return [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s];
  }
  const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2;
  return [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s];
};

/** Column-major model matrix. */
export const model = (p, q, s) => {
  const [x, y, z, w] = q;
  return new Float32Array([
    (1 - 2 * (y * y + z * z)) * s, 2 * (x * y + z * w) * s, 2 * (x * z - y * w) * s, 0,
    2 * (x * y - z * w) * s, (1 - 2 * (x * x + z * z)) * s, 2 * (y * z + x * w) * s, 0,
    2 * (x * z + y * w) * s, 2 * (y * z - x * w) * s, (1 - 2 * (x * x + y * y)) * s, 0,
    p[0], p[1], p[2], 1,
  ]);
};
export const mmul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
};

/** Catmull-Rom through points, with its tangent. */
export const curve = (pts, t) => {
  const n = pts.length - 1;
  const f = clamp(t) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const u = f - i;
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p0 = pts[i - 1] ?? p1.map((v, k) => 2 * v - p2[k]);
  const p3 = pts[i + 2] ?? p2.map((v, k) => 2 * v - p1[k]);
  const at = (k) => {
    const a = 2 * p1[k];
    const b = p2[k] - p0[k];
    const c = 2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k];
    const d = -p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k];
    return [(a + b * u + c * u * u + d * u * u * u) / 2, (b + 2 * c * u + 3 * d * u * u) / 2];
  };
  const v = [at(0), at(1), at(2)];
  return { p: v.map((k) => k[0]), d: v.map((k) => k[1]) };
};
