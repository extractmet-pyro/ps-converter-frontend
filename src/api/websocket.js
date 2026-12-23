import { BASE, wsUrl, session } from './client.js';
export const backoff = (n) => Math.min(15000, 600 * 2 ** n);
// Live stream with bounded reconnect. After four failures the caller falls back to polling. Nothing is ever queued for later sending.
export class Live {
  constructor(id, since, on) { Object.assign(this, { id, on, since, n: 0, closed: false, seq: 0 }); this.open(); }
  open() {
    if (this.closed) return; this.on('status', this.n ? 'reconnecting' : 'connecting'); let ws; try { ws = new WebSocket(wsUrl(BASE, this.id)); } catch { return this.retry(); } this.ws = ws; this.seq = 0;
    ws.onopen = () => ws.send(JSON.stringify({ token: session.token, since: this.since() }));
    ws.onmessage = (e) => { const m = JSON.parse(e.data); this.n = 0; if (this.seq && m.seq !== this.seq + 1) { ws.close(); return; } this.seq = m.seq; this.on('status', 'live'); if (m.type !== 'heartbeat') this.on('data', m); };
    ws.onclose = (e) => { if (e.code === 4401 || e.code === 4404) { this.closed = true; this.on('status', 'denied'); } else this.retry(); };
  }
  retry() { if (this.closed) return; this.n++; this.on('status', this.n > 4 ? 'polling' : 'reconnecting'); this.t = setTimeout(() => this.open(), backoff(this.n)); }
  close() { this.closed = true; clearTimeout(this.t); try { this.ws?.close(); } catch { /* already closed */ } }
}
