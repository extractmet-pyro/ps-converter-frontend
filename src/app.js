import { h, fill, fmt, STAGE, clock } from './components/dom.js';
import { badge } from './components/status.js';
import { toast, confirmBox } from './components/dialogs.js';
import { strip } from './components/strip.js';
import { ROUTES, current } from './router.js';
import { app, boot, select, sim, createBatch } from './state/batch.js';
import { conn } from './state/connection.js';
import { ensureSession, session, job } from './api/client.js';
const VIEWS = import.meta.glob('./views/*.js');
export const err = (e) => toast(e.message || String(e), true);
let view = null, name = null, root, rail, top, bar, main, frame = 0, tick = 0;
export const theme = { get: () => document.documentElement.dataset.theme || 'dark', set(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('ps.theme', t); } catch { /* storage blocked */ } schedule(); } };
export async function start(el) {
  root = el; let t = 'dark'; try { t = localStorage.getItem('ps.theme') || 'dark'; } catch { /* default */ } document.documentElement.dataset.theme = t;
  rail = h('nav', { class: 'rail', 'aria-label': 'Screens' }); top = h('div', { class: 'top' }); bar = h('div', { class: 'strip' }); main = h('main', { id: 'main', tabindex: '-1' }); fill(root, rail, top, bar, main); drawRail(); fill(main, h('div', { class: 'empty', role: 'status' }, 'Connecting to the twin. A sleeping free server can take about a minute to wake.'));
  try { await ensureSession(); await boot(); let id = null; try { id = sessionStorage.getItem('ps.batch'); } catch { /* none */ } const L = app.get().list; if (L.some((b) => b.id === id)) await select(id); else if (L.length) await select(L[0].id); else await createBatch({ name: 'Standard cycle', scenario: 'standard' }); } catch (e) { fill(main, h('div', { class: 'empty' }, h('p', {}, h('b', {}, 'Cannot reach the twin. ')), h('p', {}, e.message), h('button', { class: 'btn pri', style: 'margin-top:10px', onclick: () => location.reload() }, 'Try again'))); return; }
  app.on(schedule); conn.on(drawTop); addEventListener('hashchange', route); setInterval(drawTop, 1000); addEventListener('resize', schedule); await route();
}
function drawRail() {
  const k = current(), n = app.get().state?.alarms?.filter((a) => !a.acknowledged).length || 0; fill(rail, h('div', { class: 'brand' }, 'Peirce–Smith converter twin', h('small', {}, 'Level-2 advisory desk')), ROUTES.map(([g, r]) => [h('h2', {}, g), r.map(([id, t]) => h('a', { href: `#/${id}`, 'aria-current': id === k ? 'page' : null, onclick: () => rail.classList.remove('open') }, t, id === 'alarms' && n ? h('b', { 'aria-label': `${n} unacknowledged` }, n) : null))]));
}
let topKey = '';
function drawTop() {
  const S = app.get().state, c = conn.get(); if (!S) return; const age = c.last ? Math.round((Date.now() - c.last) / 1000) : null, run = S.status.startsWith('RUNNING'), key = JSON.stringify([S.batch_id, S.name, S.status, S.stage, Math.round(S.t_min), c.status, run && age > 15 ? Math.round(age / 5) : 0, S.speed, session.role, S.auto, S.failure]); if (key === topKey) return; topKey = key;
  const kv = (l, v) => h('div', { class: 'kv' }, h('span', {}, l), h('b', {}, v)); const act = (a, b) => (e) => { const t = e.currentTarget; t.disabled = true; sim(a, b).catch(err).finally(() => { t.disabled = false; topKey = ''; drawTop(); }); };
  const st = { live: ['Live', 'good'], polling: ['Polling', 'warn'], reconnecting: ['Reconnecting', 'warn'], connecting: ['Connecting', 'mut'], denied: ['Signed out', 'bad'], offline: ['Offline', 'bad'] }[c.status] || ['Offline', 'bad'];
  const sp = h('select', { 'aria-label': 'Simulation speed', style: 'width:auto', onchange: (e) => sim(run ? 'resume' : 'speed', { speed: Number(e.target.value) }).catch(err) }, [1, 10, 60, 180, 600].map((v) => h('option', { value: String(v), selected: v === S.speed }, `${v}× speed`))); sp.value = String([1, 10, 60, 180, 600].includes(S.speed) ? S.speed : 60);
  fill(top, h('button', { class: 'btn menu', 'aria-label': 'Open screens menu', onclick: () => rail.classList.toggle('open') }, '☰'), kv(S.batch_id, S.name), badge('Synthetic demo', 'warn'), badge({ SIMULATION: 'Simulation', REPLAY: 'Replay', SHADOW: 'Shadow' }[S.mode] || app.get().list.find((b) => b.id === S.batch_id)?.mode?.toLowerCase().replace(/^./, (x) => x.toUpperCase()) || 'Simulation'), kv('Stage', STAGE[S.stage] || S.stage), kv('Batch time', clock(S.t_min)), kv('Status', { RUNNING: 'Running', RUNNING_FAST: 'Running to end', PAUSED: 'Paused', COMPLETE: 'Complete', FAILED: 'Stopped: model failure', BLOCKED: 'Blocked by permissive' }[S.status] || S.status), h('div', { class: 'grow' }),
    h('div', { class: 'row', role: 'group', 'aria-label': 'Simulation controls' }, S.status === 'COMPLETE' ? null : run ? h('button', { class: 'btn pri', onclick: act('pause') }, 'Pause') : h('button', { class: 'btn pri', onclick: act('start') }, S.t_min > 0 ? 'Resume' : 'Start'), h('button', { class: 'btn', disabled: run || S.status === 'COMPLETE', onclick: act('step', { minutes: 5 }) }, 'Step 5 min'), h('button', { class: 'btn', disabled: run || S.status === 'COMPLETE', onclick: (e) => { const t = e.currentTarget; t.disabled = true; sim('run_to_end').then((r) => job(r.job.id)).catch(err); } }, 'Run to end'), sp, h('button', { class: 'btn', disabled: run, onclick: async () => { if (await confirmBox('Reset this simulation?', 'The simulated batch returns to its start and its trajectory is cleared. Saved recommendations and the audit trail stay.', 'Reset simulation')) sim('reset').catch(err); } }, 'Reset')), h('span', { title: age === null ? '' : `Last message ${age} s ago` }, badge(st[0] + (run && age > 15 ? `, data ${age} s old` : ''), run && age > 15 ? 'warn' : st[1])));
}
function drawStrip() { const c = app.get(); if (!c.state) return; const q = strip(c); fill(bar, h('div', { style: 'position:relative' }, q.svg, h('div', { style: 'position:absolute;left:0;right:0;bottom:0;height:17px;font-size:.84rem;color:var(--ink2)' }, q.labels.map((l) => h('span', { style: `position:absolute;left:${l.x}%;width:${l.w}%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-left:3px` }, l.name))))); }
export function schedule() { if (frame) return; frame = requestAnimationFrame(() => { frame = 0; const c = app.get(); drawTop(); drawStrip(); if (tick++ % 3 === 0) drawRail(); try { if (c.state) view?.update?.(c); } catch (e) { console.error(e); } }); }
async function route() {
  const k = current(); if (k === name) return; name = k; view?.destroy?.(); view = null; drawRail(); try { const m = await VIEWS[`./views/${k}.js`](); if (name !== k) return; const box = h('div'); fill(main, box); view = m.mount(box, app.get()); main.scrollTop = 0; schedule(); } catch (e) { console.error(e); fill(main, h('div', { class: 'empty' }, `This screen could not open: ${e.message}`)); }
}
