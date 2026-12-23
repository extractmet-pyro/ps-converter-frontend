import { h } from './dom.js';
export function field(label, input, hint) { return h('label', { class: 'field' }, h('span', {}, label), input, hint ? h('small', {}, hint) : null); }
export const num = (value, o = {}) => h('input', { type: 'number', value: value === null || value === undefined ? '' : String(value), step: o.step || 'any', min: o.min === undefined ? null : String(o.min), max: o.max === undefined ? null : String(o.max), required: o.required !== false, oninput: o.oninput, 'aria-label': o.label });
export const select = (opts, value, on) => { const e = h('select', { onchange: on ? () => on(e.value) : null }, opts.map((o) => h('option', { value: String(o[0]) }, o[1]))); e.value = String(value ?? opts[0]?.[0]); return e; };
export const valid = (root) => { const bad = [...root.querySelectorAll('input,select,textarea')].find((i) => !i.checkValidity()); if (bad) { bad.reportValidity(); return false; } return true; };
export async function busy(btn, fn) { if (btn.disabled) return; btn.disabled = true; const t = btn.textContent; btn.textContent = `${t}…`; try { return await fn(); } finally { btn.disabled = false; btn.textContent = t; } }
