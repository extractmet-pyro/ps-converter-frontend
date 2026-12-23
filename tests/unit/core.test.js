// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { resolveBase, wsUrl } from '../../src/api/client.js';
import { backoff } from '../../src/api/websocket.js';
import { createStore, mergeTrend } from '../../src/state/store.js';
import { segFraction, levelFor, layerOutline } from '../../src/three/geometry.js';
import { heatColor } from '../../src/components/strip.js';
import { fmt, chem, h, clock } from '../../src/components/dom.js';
import { table } from '../../src/components/tables.js';
import { sankey } from '../../src/components/sankey.js';
import { ternary, segments } from '../../src/components/ternary.js';
import { current, flat } from '../../src/router.js';
import { checkState, okTrend } from '../../src/api/schemas.js';
describe('connection settings', () => {
  it('derives wss from https', () => expect(wsUrl('https://api.example.com', 'b-1')).toBe('wss://api.example.com/api/v1/ws/batches/b-1'));
  it('refuses mixed content', () => expect(() => resolveBase('http://api.example.com', { protocol: 'https:' })).toThrow(/Mixed content/));
  it('strips trailing slashes and allows local http', () => expect(resolveBase('http://127.0.0.1:8000//', { protocol: 'https:' })).toBe('http://127.0.0.1:8000'));
  it('backs off within a bound', () => { expect(backoff(1)).toBe(1200); expect(backoff(20)).toBe(15000); });
});
describe('state', () => {
  it('notifies and unsubscribes', () => { const s = createStore({ a: 1 }); let n = 0; const off = s.on(() => n++); s.set({ a: 2 }); off(); s.set({ a: 3 }); expect([n, s.get().a]).toEqual([1, 3]); });
  it('merges a delta without duplicates and replaces on restart', () => { const c = { t_min: [0, 1, 2] }; expect(mergeTrend(c, { since: 2, series: { t_min: [2, 3] } }).t_min).toEqual([0, 1, 2, 3]); expect(mergeTrend(c, { since: 0, series: { t_min: [0] } }).t_min).toEqual([0]); });
  it('rejects a foreign state shape', () => { expect(() => checkState({})).toThrow(); expect(okTrend({ series: { t_min: [] }, since: 0, next: 0 })).toBe(true); });
});
describe('geometry matches the backend relation', () => {
  it('half full is half the diameter', () => { expect(segFraction(1.75, 3.5)).toBeCloseTo(0.5, 9); expect(levelFor((Math.PI * 3.5 ** 2 * 9.8) / 8, 3.5, 9.8)).toBeCloseTo(1.75, 6); });
  it('level is not linear in volume', () => expect(levelFor(0.1 * 94.3, 3.5, 9.8) / 3.5).toBeGreaterThan(0.1));
  it('layer outline stays inside the circle', () => { for (const [z, y] of layerOutline(0.2, 1.4, 3.5)) expect(Math.hypot(z, y)).toBeLessThanOrEqual(1.7501); });
});
describe('presentation', () => {
  it('shows missing values as a dash, never zero', () => { expect(fmt(null)).toBe('–'); expect(fmt(0, 1)).toBe('0.0'); expect(clock(125)).toBe('2 h 05 min'); });
  it('formats formulae', () => expect(chem('Fe3O4 and SO2')).toBe('Fe₃O₄ and SO₂'));
  it('heat colour is bounded', () => { expect(heatColor(null)).toBe('var(--line)'); expect(heatColor(500)).toMatch(/^rgb/); expect(heatColor(2000)).toMatch(/^rgb/); });
  it('never parses text as HTML', () => { const e = h('p', {}, '<img src=x onerror=alert(1)>'); expect(e.querySelector('img')).toBeNull(); });
  it('tables page, filter and sort', () => { const t = table([{ k: 'a', t: 'A' }], Array.from({ length: 30 }, (_, i) => ({ a: i })), { tools: true, page: 10 }); expect(t.querySelectorAll('tbody tr')).toHaveLength(10); const q = t.querySelector('input'); q.value = '29'; q.dispatchEvent(new Event('input')); expect(t.querySelectorAll('tbody tr')).toHaveLength(1); });
  it('draws balance and ternary figures', () => { expect(sankey([{ n: 'A', v: 2, c: 'c1' }], [{ n: 'B', v: 2, c: 'c2' }], 't').querySelectorAll('path')).toHaveLength(2); const s = segments({ t_min: [0, 1, 2], stage: ['a', 'a', 'a'], x: [1, null, 2], y: [1, 1, 1], z: [1, 1, 1] }, ['x', 'y', 'z']); expect(s).toHaveLength(2); expect(ternary(['a', 'b', 'c'], [[[1, 1, 1], [2, 1, 1]]]).querySelectorAll('polyline')).toHaveLength(1); });
  it('routes fall back to the overview', () => { expect(current('#/nope')).toBe('overview'); expect(current('#/mpc')).toBe('mpc'); expect(flat).toHaveLength(22); });
});
