import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
export function labelLayer(el) { const r = new CSS2DRenderer(); r.domElement.style.cssText = 'position:absolute;inset:0;pointer-events:none'; el.append(r.domElement); return r; }
export function label(text, pos) { const d = document.createElement('div'); d.className = 'lab3d'; d.textContent = text; const o = new CSS2DObject(d); o.position.set(...pos); o.center.set(0, 0.5); o.userData.set = (t) => { if (d.textContent !== t) d.textContent = t; }; return o; }
