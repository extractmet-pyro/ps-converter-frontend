export function createStore(init) { let s = { ...init }; const subs = new Set(); return { get: () => s, set(p) { s = { ...s, ...p }; for (const f of [...subs]) f(s, p); }, on(f) { subs.add(f); return () => subs.delete(f); } }; }
// Merge a trend slice that starts at index `since` into column arrays. A slice starting at 0 replaces everything.
export function mergeTrend(cur, slice) { const out = {}; for (const [k, v] of Object.entries(slice.series)) { const base = slice.since === 0 ? [] : (cur[k] || []).slice(0, slice.since); out[k] = base.concat(v); } return out; }
