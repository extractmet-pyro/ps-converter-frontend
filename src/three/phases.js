import * as THREE from 'three';
import { layerOutline } from './geometry.js';
export const COL = { metal: 0xd9783a, matte: 0x6d6a3c, slag: 0x33505e, flux: 0xcbbf9d };
/* Glow factor from temperature: a display cue only. */
export const glow = (tC) => Math.max(0, Math.min(1, ((tC ?? 25) - 700) / 700));
export class Phases {
  constructor(parent) { this.g = new THREE.Group(); parent.add(this.g); this.m = {}; this.key = ''; }
  update(geo, tC, clip, white) {
    const D = geo.inner_d, L = geo.inner_l, h = [0, geo.level_metal, geo.level_matte, geo.level].map((v) => Math.min(D, v || 0)), k = [...h.map((v) => v.toFixed(3)), D, L].join(), gl = glow(tC);
    if (k !== this.key) { this.key = k; ['metal', 'matte', 'slag'].forEach((n, i) => { const a = h[i], b = h[i + 1]; let m = this.m[n]; if (!m) { m = this.m[n] = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: COL[n], roughness: n === 'slag' ? 0.85 : 0.35, metalness: n === 'slag' ? 0.05 : 0.55, emissive: n === 'slag' ? 0xa33a0c : 0xe06a1a, side: THREE.DoubleSide })); this.g.add(m); } m.visible = b - a > 0.004; if (!m.visible) return; const s = new THREE.Shape(layerOutline(a, b, D * 0.998).map(([z, y]) => new THREE.Vector2(z, y))); const g = new THREE.ExtrudeGeometry(s, { depth: L * 0.998, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -L * 0.499); g.rotateY(Math.PI / 2); g.scale(1, 1, -1); g.computeVertexNormals(); m.geometry.dispose(); m.geometry = g; }); }
    const f = { metal: 0.5, matte: 0.42, slag: 0.3 }; for (const n in this.m) { this.m[n].material.emissiveIntensity = gl * f[n]; } if (this.m.matte) this.m.matte.material.color.set(white ? 0x8b8f93 : COL.matte);
  }
}
