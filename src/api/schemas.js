// Light runtime checks of the envelope and state the UI depends on.
export function checkState(s) { if (!s || typeof s.batch_id !== 'string' || typeof s.current !== 'object' || typeof s.geometry !== 'object') throw new Error('Unexpected state shape: the frontend and backend versions differ'); return s; }
export const okTrend = (t) => t && Array.isArray(t.series?.t_min) && Number.isInteger(t.since) && Number.isInteger(t.next);
