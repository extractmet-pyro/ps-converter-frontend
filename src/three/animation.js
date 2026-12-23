import * as THREE from 'three';
export const ease = (a, b, dt, rate = 2.2) => a + (b - a) * (1 - Math.exp(-rate * dt));
/* Capped particle pool. Count follows data only qualitatively; this is a schematic, not CFD. */
const disc = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#ffffffd0'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); };
export class Pool {
  constructor(parent, cap, size, color, opacity) { this.cap = cap; this.p = new Float32Array(cap * 3).fill(-999); this.v = new Float32Array(cap * 3); this.life = new Float32Array(cap); this.g = new THREE.BufferGeometry(); this.g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); this.o = new THREE.Points(this.g, new THREE.PointsMaterial({ size, color, map: disc(), transparent: true, opacity, depthWrite: false })); this.o.frustumCulled = false; parent.add(this.o); this.acc = 0; this.i = 0; }
  step(dt, rate, spawn, drag = 0) { this.acc += rate * dt; while (this.acc >= 1) { this.acc--; const i = this.i++ % this.cap, s = spawn(); if (!s) continue; this.p.set(s.p, i * 3); this.v.set(s.v, i * 3); this.life[i] = s.life; } for (let i = 0; i < this.cap; i++) { if (this.life[i] <= 0) continue; this.life[i] -= dt; for (let k = 0; k < 3; k++) { this.p[i * 3 + k] += this.v[i * 3 + k] * dt; this.v[i * 3 + k] *= 1 - drag * dt; } if (this.life[i] <= 0) this.p[i * 3 + 1] = -999; } this.g.attributes.position.needsUpdate = true; }
  clear() { this.life.fill(0); this.p.fill(-999); this.g.attributes.position.needsUpdate = true; }
}
