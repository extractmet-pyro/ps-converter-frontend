// REST client. Tokens stay in sessionStorage; only idempotent GETs are retried.
export function resolveBase(env, loc) { const v = (env || '').trim().replace(/\/+$/, ''); if (v) { const u = new URL(v); if (!/^https?:$/.test(u.protocol)) throw new Error('VITE_API_BASE_URL must be http(s)'); if (loc?.protocol === 'https:' && u.protocol === 'http:' && !/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) throw new Error('Mixed content: the page is HTTPS but VITE_API_BASE_URL is HTTP'); return v; } return 'http://127.0.0.1:8000'; }
export const wsUrl = (base, id) => `${base.replace(/^http/, 'ws')}/api/v1/ws/batches/${encodeURIComponent(id)}`;
export const BASE = resolveBase(import.meta.env?.VITE_API_BASE_URL, globalThis.location);
export class ApiError extends Error { constructor(status, code, message, detail) { super(message); Object.assign(this, { status, code, detail }); } }
const mem = {}; const store = { get(k) { try { return sessionStorage.getItem(k); } catch { return mem[k] ?? null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch { mem[k] = v; } } };
export const session = { get token() { return store.get('ps.token'); }, get role() { return store.get('ps.role') || 'viewer'; }, get user() { return store.get('ps.user') || ''; }, set(d) { store.set('ps.token', d.token); store.set('ps.role', d.role); store.set('ps.user', d.user); } };
export async function call(method, path, body, o = {}) {
  const tries = method === 'GET' ? 3 : 1; let err;
  for (let i = 0; i < tries; i++) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), o.timeout || 45000); o.signal?.addEventListener('abort', () => c.abort());
    try {
      const r = await fetch(BASE + path, { method, signal: c.signal, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(session.token ? { Authorization: `Bearer ${session.token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
      if (o.blob && r.ok) return await r.blob(); const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new ApiError(r.status, j.error?.code || `HTTP_${r.status}`, j.error?.message || `Request failed (${r.status})`, j.error?.detail); return o.raw ? j : j.data ?? j;
    } catch (e) { err = e; if (o.signal?.aborted) throw e; if (e instanceof ApiError && ![502, 503, 504].includes(e.status)) throw e; if (i < tries - 1) await new Promise((q) => setTimeout(q, 700 * 2 ** i)); } finally { clearTimeout(t); }
  }
  throw err instanceof ApiError ? err : new ApiError(0, 'NETWORK', 'The server did not answer. Check the connection; a sleeping free instance can take a minute to wake.');
}
export const get = (p, o) => call('GET', p, null, o), post = (p, b, o) => call('POST', p, b || {}, o), del = (p) => call('DELETE', p);
export async function ensureSession() { if (session.token) { try { await get('/api/v1/auth/me'); return; } catch (e) { if (e.status !== 401) throw e; } } session.set(await post('/api/v1/auth/session', { role: 'engineer' })); }
export async function job(id, on) { for (;;) { const j = await get(`/api/v1/jobs/${id}`); on?.(j); if (!['QUEUED', 'RUNNING'].includes(j.status)) return j; await new Promise((r) => setTimeout(r, 500)); } }
