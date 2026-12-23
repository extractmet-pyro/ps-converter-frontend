// Small DOM helper: text is always set as text, never parsed as HTML.
export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  add(e, kids); return e;
}
export function add(e, kids) { for (const k of [kids].flat(9)) if (k !== null && k !== undefined && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k))); return e; }
export function fill(e, ...kids) { e.replaceChildren(); return add(e, kids); }
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...kids) { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v); for (const k of kids.flat(9)) if (k !== null && k !== undefined && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k))); return e; }
export const fmt = (v, d = 1) => (v === null || v === undefined || Number.isNaN(v) ? '–' : Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }));
export const sig = (v, n = 3) => (v === null || v === undefined ? '–' : v === 0 ? '0' : Math.abs(v) < 1e-3 || Math.abs(v) >= 1e6 ? Number(v).toExponential(1) : Number(v.toPrecision(n)).toLocaleString('en-US', { maximumFractionDigits: 6 }));
// Chemical formulae with proper subscripts.
export const chem = (t) => String(t).replace(/(Cu2S|Fe3O4|SiO2|Al2O3|Cu2O|SO2|H2O|O2|N2|Fe2SiO4)\b/g, (m) => m.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]));
export const clock = (m) => (m === null || m === undefined ? '–' : `${Math.floor(m / 60)} h ${String(Math.floor(m % 60)).padStart(2, '0')} min`);
export const STAGE = { IDLE: 'Idle', MATTE_CHARGE: 'Matte charge', FLUX_CHARGE: 'Flux charge', SLAG_BLOW: 'Slag blow', SKIM: 'Slag skim', HOLD: 'Hold', COPPER_BLOW: 'Copper blow', ENDPOINT_HOLD: 'Endpoint hold', BLISTER_TAP: 'Blister tap', POST_TAP: 'After tap', INTERRUPTED: 'Interrupted', ABORTED: 'Aborted' };
export function download(name, data, type = 'text/csv') { const b = data instanceof Blob ? data : new Blob([data], { type }); const a = h('a', { href: URL.createObjectURL(b), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
