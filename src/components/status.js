import { h } from './dom.js';
export const badge = (t, k = 'mut') => h('span', { class: `badge ${k}` }, { good: '✓', warn: '!', bad: '✕', mut: '' }[k], ' ', t);
// Readout strip. items: [label, value text, unit, sub, hot]
export const reads = (items) => h('div', { class: 'reads' }, items.map(([l, v, u, sub, hot]) => h('div', { class: hot ? 'hot' : '' }, h('span', {}, l), h('b', {}, v, u ? h('i', {}, u) : null), h('em', {}, sub || ''))));
export const bar = (f) => h('div', { class: 'bar' }, h('i', { style: `width:${Math.max(0, Math.min(100, 100 * f))}%` }));
