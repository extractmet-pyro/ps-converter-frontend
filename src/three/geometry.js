import * as THREE from 'three';
/* Vessel frame: x along the axis, y up, z toward the charging aisle. Angle a is measured from +y toward +z, so a positive
   tilt is a positive rotation about x: the mouth goes down to the aisle and the tuyere line rises. */
export const D2R = Math.PI / 180;
/* Fraction of a circle filled to height h (0..D). */
export function segFraction(h, D) { const x = Math.max(-1, Math.min(1, 1 - (2 * h) / D)); return (Math.acos(x) - x * Math.sqrt(Math.max(0, 1 - x * x))) / Math.PI; }
/* Level for a filled volume: bisection on the segment relation. */
export function levelFor(V, D, L) { const f = V / ((Math.PI * D * D * L) / 4); if (f <= 0) return 0; if (f >= 1) return D; let a = 0, b = D; for (let i = 0; i < 48; i++) { const m = (a + b) / 2; segFraction(m, D) > f ? (b = m) : (a = m); } return (a + b) / 2; }
/* Cross-section outline (y measured from the vessel axis) of the liquid between heights h1 and h2 above the invert. */
export function layerOutline(h1, h2, D, n = 26) { const r = D / 2, R = [], Lf = []; for (let i = 0; i <= n; i++) { const y = h1 + ((h2 - h1) * i) / n, z = Math.sqrt(Math.max(0, r * r - (y - r) ** 2)); R.push([z, y - r]); Lf.push([-z, y - r]); } return R.concat(Lf.reverse()); }
/* Cylindrical shell between two radii with a rectangular mouth opening, as one watertight-looking grid mesh. */
export function ringShell(ri, ro, L, hole, nt = 96, nx = 44) {
  const P = [], I = []; const xs = [], half = hole ? hole.len / 2 : 0; for (let i = 0; i <= nx; i++) xs.push(-L / 2 + (L * i) / nx); if (hole) for (const e of [-half, half]) { let k = 0; xs.forEach((x, i) => { if (Math.abs(x - e) < Math.abs(xs[k] - e)) k = i; }); xs[k] = e; }
  const inHole = (i, j) => hole && xs[i] >= -half - 1e-6 && xs[i + 1] <= half + 1e-6 && Math.abs((((j + 0.5) / nt) * 2 * Math.PI - hole.ang + 3 * Math.PI) % (2 * Math.PI) - Math.PI) < hole.half;
  const v = (r, i, j) => { const a = (j / nt) * 2 * Math.PI; P.push(xs[i], r * Math.cos(a), r * Math.sin(a)); return P.length / 3 - 1; };
  const quad = (a, b, c, d) => I.push(a, b, c, a, c, d);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nt; j++) { if (inHole(i, j)) continue; quad(v(ro, i, j), v(ro, i + 1, j), v(ro, i + 1, j + 1), v(ro, i, j + 1)); quad(v(ri, i, j), v(ri, i, j + 1), v(ri, i + 1, j + 1), v(ri, i + 1, j)); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if ((di && (i + di < 0 || i + di >= nx)) || !inHole(i + di, (j + dj + nt) % nt)) continue; const p = di ? [[i + (di > 0), j], [i + (di > 0), j + 1]] : [[i, j + (dj > 0)], [i + 1, j + (dj > 0)]]; quad(v(ri, ...p[0]), v(ri, ...p[1]), v(ro, ...p[1]), v(ro, ...p[0])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/* Flat half-ring (z >= 0) and wall strips used as the cut faces of the section view. */
export function halfRing(ri, ro) { const s = new THREE.Shape(); s.absarc(0, 0, ro, -Math.PI / 2, Math.PI / 2, false); s.absarc(0, 0, ri, Math.PI / 2, -Math.PI / 2, true); return new THREE.ShapeGeometry(s, 48).rotateY(-Math.PI / 2); }
export const strip = (x0, x1, y0, y1) => new THREE.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
/* Dished head */
export function head(r, depth, side) { const g = new THREE.SphereGeometry(r, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateZ(-Math.PI / 2 * side); g.scale(depth / r, 1, 1); return g; }
export function ladle(r, hgt) { const p = [[0, 0], [r * 0.72, 0], [r * 0.8, 0.05], [r, hgt], [r * 1.07, hgt], [r * 1.07, hgt - 0.12], [r * 0.93, hgt - 0.12]].map((q) => new THREE.Vector2(...q)); return new THREE.LatheGeometry(p, 40); }
