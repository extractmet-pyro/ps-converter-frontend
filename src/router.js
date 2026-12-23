// Hash routes work on any static host, including a GitHub Pages sub-path, with no rewrite rules.
export const ROUTES = [
  ['Operate', [['overview', 'Overview'], ['converter', '3D converter'], ['section', 'Section schematic'], ['flowsheet', 'Plant flowsheet'], ['events', 'Inputs and events']]],
  ['Process', [['chemistry', 'Chemistry and phases'], ['thermo', 'Reactions and kinetics'], ['balances', 'Heat and mass balances'], ['refractory', 'Refractory and heat loss'], ['slag', 'Slag and copper loss'], ['gas', 'Blast, gas, acid plant']]],
  ['Decide', [['endpoint', 'Estimator and endpoint'], ['mpc', 'MPC advice'], ['scenarios', 'What-if and schedule']]],
  ['Record', [['streams', 'Feeds and products'], ['trends', 'Trends and replay'], ['alarms', 'Alarms and diagnostics'], ['reports', 'Batch report']]],
  ['Configure', [['materials', 'Materials and recipe'], ['models', 'ML and calibration'], ['settings', 'Plant and settings'], ['help', 'Help']]],
];
export const flat = ROUTES.flatMap((g) => g[1]);
export const current = (hash = location.hash) => { const k = hash.replace(/^#\/?/, '').split('?')[0]; return flat.some((r) => r[0] === k) ? k : 'overview'; };
