import { createStore, mergeTrend } from './store.js';
import { get, post, del } from '../api/client.js';
import { checkState, okTrend } from '../api/schemas.js';
import { Live } from '../api/websocket.js';
import { conn } from './connection.js';
export const app = createStore({ cfg: null, mats: null, id: null, state: null, trend: {}, est: {}, stages: [], list: [], mpc: null });
let live = null, poll = null, estN = 0;
export async function boot() { const [cfg, mats] = await Promise.all([get('/api/v1/config'), get('/api/v1/materials')]); app.set({ cfg, mats }); await refreshList(); }
export async function refreshList() { app.set({ list: await get('/api/v1/batches') }); }
export function detach() { live?.close(); live = null; clearInterval(poll); poll = null; }
async function loadTrends(id) { const t = await get(`/api/v1/batches/${id}/trends?max_points=5000`); if (app.get().id === id) app.set({ trend: t.series, est: t.estimate, stages: t.stages }); return t.n; }
export async function select(id) {
  detach(); app.set({ id, state: null, trend: {}, est: {}, stages: [] }); const st = checkState(await get(`/api/v1/batches/${id}/state`)); if (app.get().id !== id) return; app.set({ state: st }); await loadTrends(id);
  try { sessionStorage.setItem('ps.batch', id); } catch { /* storage blocked */ }
  live = new Live(id, () => app.get().trend.t_min?.length || 0, (k, v) => {
    if (k === 'status') { conn.set({ status: v }); if (v === 'polling' && !poll) poll = setInterval(() => refresh().catch(() => {}), 4000); if (v === 'live') { clearInterval(poll); poll = null; } return; }
    const p = { state: checkState(v.state) }; conn.set({ last: Date.now() }); if (okTrend(v.trend)) p.trend = mergeTrend(app.get().trend, v.trend); p.stages = stagesFrom(p.trend || app.get().trend); app.set(p); if (++estN % 4 === 0 || !v.state.status.startsWith('RUNNING')) refreshEst(id);
  });
}
const stagesFrom = (t) => { const o = []; (t.stage || []).forEach((s, i) => { if (!o.length || o.at(-1).stage !== s) o.push({ stage: s, t: t.t_min[i] * 60 }); }); return o; };
let estBusy = false; async function refreshEst(id) { if (estBusy) return; estBusy = true; try { const t = await get(`/api/v1/batches/${id}/trends?keys=t_min&max_points=10`); if (app.get().id === id) app.set({ est: t.estimate, stages: t.stages }); } catch { /* next delta retries */ } finally { estBusy = false; } }
export async function refresh() { const id = app.get().id; if (!id) return; const st = checkState(await get(`/api/v1/batches/${id}/state`)); await loadTrends(id); app.set({ state: st }); conn.set({ last: Date.now() }); }
export async function createBatch(o) { const s = await post('/api/v1/batches', o); await refreshList(); await select(s.batch_id); return s; }
export async function removeBatch(id) { await del(`/api/v1/batches/${id}`); if (app.get().id === id) { detach(); app.set({ id: null, state: null, trend: {}, est: {}, stages: [] }); } await refreshList(); }
export const sim = (a, b) => post(`/api/v1/batches/${app.get().id}/simulation/${a}`, b).then((r) => { if (r.batch_id) app.set({ state: r }); if (a === 'reset') return loadTrends(app.get().id).then(() => r); return r; });
let evN = 0; export const event = (b) => post(`/api/v1/batches/${app.get().id}/events`, { idempotency_key: `ui-${Date.now()}-${evN++}`, ...b }).then(async (r) => { app.set({ state: r.state }); await refresh(); return r; });
