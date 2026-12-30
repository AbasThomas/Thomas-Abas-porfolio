/**
 * The sheet. One mesh for the whole site: its triangles already contain the
 * letter folds, the airplane creases and the crumple creases, so it can become
 * any of them without being swapped for another object.
 *
 * Units: the sheet is 1 wide and √2 tall, centred on the origin, facing +z.
 */
const H = Math.SQRT2;
const TOP = H / 2;
const DEG = Math.PI / 180;
const EPS = 3.5e-4; // sheet widths
const WING = 6.5 * DEG; // must match the crease baked into the mesh

const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);

async function unpack(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  // Some servers decompress gzip on the way out. Only inflate if still packed.
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes.buffer;
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).arrayBuffer();
}

export async function loadSheet(base) {
  const buf = await unpack(`${base}sheet.bin`);
  const [nv, nr, nt] = new Uint16Array(buf, 0, 4);
  let o = 8;
  const flat = Float32Array.from(new Int16Array(buf, o, nv * 2), (v) => v / 20000);
  o += nv * 4;
  const map = new Uint16Array(buf, o, nr);
  o += nr * 2;
  const tri = new Uint16Array(buf.slice(o, o + nt * 6));

  const uv = new Float32Array(nr * 2);
  for (let i = 0; i < nr; i++) {
    uv[i * 2] = flat[map[i] * 2] + 0.5;
    uv[i * 2 + 1] = (TOP - flat[map[i] * 2 + 1]) / H;
  }
  return {
    nv, nr, nt, flat, map, tri, uv,
    pos: new Float32Array(nv * 3),
    ao: new Float32Array(nv * 2).fill(1),
    out: new Float32Array(nr * 8), // position, normal, occlusion (front, back)
    crumple: null,
  };
}

export async function loadCrumple(sheet, base) {
  const buf = await unpack(`${base}crumple.bin`);
  const [frames, nv] = new Uint16Array(buf, 0, 2);
  const n = frames * nv * 3;
  const lo = new Uint8Array(buf, 4, n);
  const hi = new Uint8Array(buf, 4 + n, n);
  const oc = new Uint8Array(buf, 4 + 2 * n, frames * nv * 2);
  const pos = new Float32Array(n);
  const ao = new Float32Array(frames * nv * 2);
  for (let f = 0; f < frames; f++) {
    for (let c = 0; c < 3; c++) {
      for (let i = 0; i < nv; i++) {
        const src = (f * 3 + c) * nv + i;
        const z = lo[src] | (hi[src] << 8);
        const d = ((z >>> 1) ^ -(z & 1)) / 16000;
        const at = (f * nv + i) * 3 + c;
        pos[at] = d + (f ? pos[at - nv * 3] : 0);
      }
    }
    for (let c = 0; c < 2; c++) {
      for (let i = 0; i < nv; i++) {
        const at = (f * nv + i) * 2 + c;
        const prev = f ? Math.round(ao[at - nv * 2] * 255) : 0;
        ao[at] = ((oc[(f * 2 + c) * nv + i] + prev) & 255) / 255;
      }
    }
  }
  sheet.crumple = { frames, pos, ao };
}

/** Folded in thirds. `top` and `bottom` go from 0 (flat) to 1 (closed). */
export function foldLetter(sheet, top, bottom) {
  const { nv, flat, pos, ao } = sheet;
  const third = H / 6;
  const at = clamp01(top) * 179.1 * DEG;
  const ab = clamp01(bottom) * 179.5 * DEG;
  const [ct, st, cb, sb] = [Math.cos(at), Math.sin(at), Math.cos(ab), Math.sin(ab)];
  for (let i = 0; i < nv; i++) {
    const y = flat[i * 2 + 1];
    let py = y;
    let pz = 0;
    let shade = 1;
    if (y > third) {
      const d = y - third;
      py = third + d * ct;
      pz = d * st + 0.0022 * top;
      shade = 1 - 0.55 * top * Math.exp(-d * 9);
    } else if (y < -third) {
      const d = -third - y;
      py = -third - d * cb;
      pz = d * sb;
      shade = 1 - 0.55 * bottom * Math.exp(-d * 9);
    } else {
      shade = 1 - 0.5 * top * Math.exp(-(third - y) * 9) - 0.5 * bottom * Math.exp(-(y + third) * 9);
    }
    pos[i * 3] = flat[i * 2];
    pos[i * 3 + 1] = py;
    pos[i * 3 + 2] = pz;
    ao[i * 2] = shade;
    ao[i * 2 + 1] = 1;
  }
}

/**
 * A dart, folded the way you would fold one. Every crease passes through the
 * nose, so each fold is a rotation about a ray at a known angle.
 *   corners: corners to the centre line
 *   edges:   slanted edges to the centre line
 *   half:    the two halves close like a book
 *   wings:   wings fold back out
 */
export function foldPlane(sheet, corners, edges, half, wings) {
  const { nv, flat, pos, ao } = sheet;
  const a1 = corners * 176.5 * DEG;
  const a2 = edges * 177 * DEG;
  const a3 = half * 84 * DEG;
  const a4 = -wings * 82 * DEG;
  const trig = [a1, a2, a3, a4].map((a) => [Math.cos(a), Math.sin(a)]);
  const rays = [45 * DEG, 22.5 * DEG, WING].map((a) => [Math.sin(a), Math.cos(a)]);

  for (let i = 0; i < nv; i++) {
    const x = flat[i * 2];
    const side = x < 0 ? -1 : 1;
    let a = Math.abs(x); // out from the centre line
    let b = TOP - flat[i * 2 + 1]; // down from the nose
    let z = 0;

    // Which side of each crease a point is on comes from its place on the flat
    // sheet, so rounding in a half-made fold can never split a triangle.
    const th = Math.atan2(a, b);
    const eps = EPS / Math.max(1e-3, Math.hypot(a, b));
    const m1 = th > 45 * DEG + eps;
    const t1 = m1 ? 90 * DEG - th : th;
    const m2 = t1 > 22.5 * DEG + eps;
    const t2 = m2 ? 45 * DEG - t1 : t1;
    const m3 = t2 > WING + eps;

    const fold = (ray, [c, s]) => {
      const along = a * ray[0] + b * ray[1];
      const off = a * ray[1] - b * ray[0];
      const o2 = off * c - z * s;
      z = off * s + z * c;
      a = along * ray[0] + o2 * ray[1];
      b = along * ray[1] - o2 * ray[0];
    };
    if (m1 && a1) { fold(rays[0], trig[0]); z += 0.0016 * corners; }
    if (m2 && a2) { fold(rays[1], trig[1]); z += 0.0016 * edges; }
    if (m3 && a4) fold(rays[2], trig[3]);

    const [c3, s3] = trig[2];
    const ax = a * c3 - z * s3;
    const az = a * s3 + z * c3;
    pos[i * 3] = side * ax;
    pos[i * 3 + 1] = TOP - b;
    pos[i * 3 + 2] = az;
    // The channel between the wings sits in shade.
    const deep = clamp01(1 - az / 0.12) * half * wings;
    ao[i * 2] = 1 - 0.6 * deep;
    ao[i * 2 + 1] = 1 - 0.25 * deep;
  }
}

/** t = 0 is flat, 1 is the tightest ball the simulation reached. */
export function crumple(sheet, t) {
  const { nv, pos, ao, flat, crumple: c } = sheet;
  if (!c) return foldLetter(sheet, 0, 0);
  const f = clamp01(t) * (c.frames - 1);
  const f0 = Math.min(c.frames - 2, Math.floor(f));
  const k = f - f0;
  const p0 = f0 * nv * 3;
  const p1 = p0 + nv * 3;
  for (let i = 0, n = nv * 3; i < n; i++) pos[i] = c.pos[p0 + i] + (c.pos[p1 + i] - c.pos[p0 + i]) * k;
  const a0 = f0 * nv * 2;
  const a1 = a0 + nv * 2;
  const seal = clamp01(f / 1.5); // frame 0 must match the page exactly
  for (let i = 0, n = nv * 2; i < n; i++) {
    const v = c.ao[a0 + i] + (c.ao[a1 + i] - c.ao[a0 + i]) * k;
    ao[i] = 1 + (v - 1) * seal;
  }
  if (t <= 0) for (let i = 0; i < nv; i++) { pos[i * 3] = flat[i * 2]; pos[i * 3 + 1] = flat[i * 2 + 1]; pos[i * 3 + 2] = 0; }
}

/** Normals are averaged inside a facet but never across a crease. */
export function finish(sheet) {
  const { nr, nt, map, tri, pos, ao, out } = sheet;
  for (let i = 0; i < nr; i++) {
    const v = map[i] * 3;
    const o = i * 8;
    out[o] = pos[v];
    out[o + 1] = pos[v + 1];
    out[o + 2] = pos[v + 2];
    out[o + 3] = out[o + 4] = out[o + 5] = 0;
    out[o + 6] = ao[map[i] * 2];
    out[o + 7] = ao[map[i] * 2 + 1];
  }
  for (let t = 0; t < nt * 3; t += 3) {
    const a = tri[t] * 8;
    const b = tri[t + 1] * 8;
    const c = tri[t + 2] * 8;
    const ux = out[b] - out[a], uy = out[b + 1] - out[a + 1], uz = out[b + 2] - out[a + 2];
    const vx = out[c] - out[a], vy = out[c + 1] - out[a + 1], vz = out[c + 2] - out[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    out[a + 3] += nx; out[a + 4] += ny; out[a + 5] += nz;
    out[b + 3] += nx; out[b + 4] += ny; out[b + 5] += nz;
    out[c + 3] += nx; out[c + 4] += ny; out[c + 5] += nz;
  }
  return out;
}
