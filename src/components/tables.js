import { h, fill, download } from './dom.js';
// cols: [{k, t, n(umeric), f(ormat)}]. Sorting, filtering, paging and CSV export for any table.
export function table(cols, rows, o = {}) {
  let sort = o.sort || null, dir = 1, q = '', page = 0; const size = o.page || 25, box = h('div'); const cell = (r, c) => (c.f ? c.f(r[c.k], r) : r[c.k] ?? '–'); const txt = (x) => (x && x.nodeType ? x.textContent : String(x));
  const draw = () => {
    let v = rows; if (q) v = v.filter((r) => cols.some((c) => txt(cell(r, c)).toLowerCase().includes(q))); if (sort) v = [...v].sort((a, b) => { const x = a[sort], y = b[sort]; return (x === y ? 0 : x === null || x === undefined ? 1 : y === null || y === undefined ? -1 : x > y ? 1 : -1) * dir; });
    const pages = Math.max(1, Math.ceil(v.length / size)); page = Math.min(page, pages - 1); const cut = v.slice(page * size, page * size + size);
    fill(tb, cut.length ? cut.map((r) => h('tr', o.click ? { style: 'cursor:pointer', onclick: () => o.click(r) } : {}, cols.map((c) => h('td', { class: c.n ? 'n' : '' }, cell(r, c))))) : h('tr', {}, h('td', { colspan: String(cols.length) }, o.empty || 'No rows match.')));
    fill(foot, rows.length > size || o.tools ? [pages > 1 ? [h('button', { class: 'btn sm', disabled: page === 0, onclick: () => { page--; draw(); } }, 'Previous'), h('span', {}, `Page ${page + 1} of ${pages}`), h('button', { class: 'btn sm', disabled: page >= pages - 1, onclick: () => { page++; draw(); } }, 'Next')] : null] : null);
  };
  const tb = h('tbody'), foot = h('div', { class: 'row', style: 'margin-top:8px' }); const csv = () => download(`${o.name || 'table'}.csv`, [cols.map((c) => c.t), ...rows.map((r) => cols.map((c) => txt(cell(r, c))))].map((l) => l.map((x) => `"${String(x).replace(/"/g, '""').replace(/^([=+@])/, "'$1")}"`).join(',')).join('\n'));
  if (o.tools) box.append(h('div', { class: 'row', style: 'margin-bottom:8px' }, h('input', { type: 'search', placeholder: 'Filter rows', 'aria-label': 'Filter rows', style: 'max-width:220px', oninput: (e) => { q = e.target.value.toLowerCase(); page = 0; draw(); } }), h('button', { class: 'btn', onclick: csv }, 'Export CSV')));
  box.append(h('div', { class: `scroll ${size >= 30 ? 'long' : ''}`, tabindex: '0' }, h('table', {}, h('thead', {}, h('tr', {}, cols.map((c) => h('th', { class: c.n ? 'n' : '', scope: 'col' }, o.tools ? h('button', { onclick: () => { dir = sort === c.k ? -dir : 1; sort = c.k; draw(); } }, c.t) : c.t)))), tb)), foot);
  box.set = (r) => { rows = r; draw(); }; draw(); return box;
}
