import { h } from './dom.js';
export const panel = (span, title, ...kids) => h('section', { class: `panel ${span}` }, title ? h('h2', {}, title) : null, kids);
export const page = (title, text, ...kids) => [h('header', { class: 'ph' }, h('h1', {}, title), text ? h('p', {}, text) : null), h('div', { class: 'grid' }, kids)];
