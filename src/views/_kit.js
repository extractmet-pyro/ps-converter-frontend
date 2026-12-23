import { h, fill, fmt } from '../components/dom.js';
import { page } from '../components/cards.js';
// Builds a screen from charts (objects with .update) and live panels ({el, update}).
export function screen(box, title, text, parts) { fill(box, page(title, text, parts.map((p) => p.el || p))); return { update: (c) => parts.forEach((p) => p.update?.(c)), destroy: () => parts.forEach((p) => p.destroy?.()) }; }
export function live(span, title, draw) { const b = h('div'), el = h('section', { class: `panel ${span}` }, title ? h('h2', {}, title) : null, b); let k = ''; return { el, update: (c) => { const r = draw(c, b); if (r) fill(b, r); } }; }
// Loads REST data for a panel at most every `ms`, and once more when the batch changes or stops.
export function remote(span, title, load, draw, ms = 6000) { const b = h('div', { class: 'note' }, 'Loading…'), el = h('section', { class: `panel ${span}` }, title ? h('h2', {}, title) : null, b); let t = 0, busy = false, key = ''; return { el, update: async (c) => { const k = `${c.state.batch_id}|${c.state.status}|${c.state.stage}`; if (busy || (k === key && (Date.now() - t < ms || !c.state.status.startsWith('RUN') && t && c.state.n === el._n))) return; busy = true; el._n = c.state.n; try { const d = await load(c); key = k; t = Date.now(); b.className = ''; fill(b, draw(d, c)); } catch (e) { fill(b, e.message); } finally { busy = false; } } }; }
export { h, fill, fmt };
