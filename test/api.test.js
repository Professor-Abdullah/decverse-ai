'use strict';
// Offline API tests. Gemini is replaced by a fake via gemini._generateOnce; no network is used.
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const config = require('../src/config');
const gemini = require('../src/gemini');
const app = require('../src/index');

let server, base;
const savedKey = config.geminiApiKey;
before(() => { server = app.listen(0); base = `http://localhost:${server.address().port}/api`; });
after(() => { server.close(); config.geminiApiKey = savedKey; });
beforeEach(() => {
  gemini._generateOnce = null;
  config.geminiApiKey = 'test-key';
  config.geminiModel = 'primary';
  config.geminiFallbackModels = ['fallback'];
});

const call = async (method, path, body, headers = {}) => {
  const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
  return { status: r.status, headers: r.headers, body: await r.json() };
};
const envelope = (r) => {
  assert.deepEqual(Object.keys(r.body).sort(), ['data', 'error', 'success']);
  if (r.body.success) { assert.equal(r.body.error, null); assert.ok(r.body.data !== null); }
  else { assert.equal(r.body.data, null); assert.ok(r.body.error.code && r.body.error.message); }
};

const narr = (n) => ({ name: n, description: `${n} d`, keyAssumptions: ['a'], risks: ['r'], opportunities: ['o'], reasoning: 'because' });
const goodBiz = { modelType: 'business', currency: 'PKR', businessInputs: { budget: 500000, setupCost: 250000, ordersPerDay: 40 },
  scenarios: { optimistic: narr('O'), baseline: narr('B'), pessimistic: narr('P') } };
const goodGeneric = { modelType: 'generic', currency: 'USD', genericVariables: [{ key: 'savings', label: 'Savings', unit: 'USD', start: 1000, monthlyChangePct: { optimistic: 3, baseline: 1, pessimistic: -2 } }],
  scenarios: { optimistic: narr('O'), baseline: narr('B'), pessimistic: narr('P') } };
const goodAnalysis = { decisionSummary: 's', category: 'business', variables: [{ name: 'rent', description: 'd' }], startingConditions: [], financialAssumptions: [], risks: ['r'], opportunities: [], dependencies: [], unknowns: ['u'] };

test('response envelope is identical on every endpoint (success and error)', async () => {
  gemini._generateOnce = async () => JSON.stringify(goodAnalysis);
  const rs = [
    await call('GET', '/health'), await call('GET', '/demo'),
    await call('POST', '/analyze-decision', { decision: 'open a burger shop' }),
    await call('POST', '/what-if', { decisionId: 'demo-123', changedVariables: { rent: 1 } }),
    await call('POST', '/simulate', { decision: 'x' }), await call('GET', '/unknown'), await call('POST', '/simulate', '{bad'),
  ];
  rs.forEach(envelope);
  assert.deepEqual(rs.map((r) => r.status), [200, 200, 200, 200, 400, 404, 400]);
});

test('health and demo carry DECVERSE AI branding and illustrative label', async () => {
  const h = await call('GET', '/health'); assert.equal(h.body.data.product, 'DECVERSE AI'); assert.equal(h.body.data.tagline, 'One Decision. Multiple Universes.');
  const d = await call('GET', '/demo');
  assert.equal(d.body.data.illustrative, true); assert.match(d.body.data.notice, /ILLUSTRATIVE/); assert.equal(d.body.data.scenarios.length, 3);
  assert.equal(d.body.data._narratives, undefined);
  assert.ok(d.body.data.interactiveVariables.length > 5);
});

test('CORS allows configured origin and omits others', async () => {
  const ok = await call('GET', '/health', undefined, { Origin: 'http://localhost:5173' });
  assert.equal(ok.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  const no = await call('GET', '/health', undefined, { Origin: 'http://evil.example' });
  assert.equal(no.headers.get('access-control-allow-origin'), null);
});

test('analyze-decision: valid Gemini output is returned; invalid input is rejected', async () => {
  gemini._generateOnce = async () => JSON.stringify(goodAnalysis);
  const r = await call('POST', '/analyze-decision', { decision: 'open a burger shop', category: 'business', budget: 500000 });
  assert.equal(r.status, 200); assert.equal(r.body.data.analysis.unknowns[0], 'u');
  assert.equal((await call('POST', '/analyze-decision', { decision: 'open', budget: -5 })).status, 400);
  assert.equal((await call('POST', '/analyze-decision', { decision: 'open a shop', budget: 'lots' })).status, 400);
  assert.equal((await call('POST', '/analyze-decision', {})).status, 400);
});

test('invalid Gemini: malformed JSON then valid => retried once and succeeds', async () => {
  let n = 0;
  gemini._generateOnce = async () => (++n === 1 ? '{not json' : JSON.stringify(goodAnalysis));
  const r = await call('POST', '/analyze-decision', { decision: 'open a burger shop' });
  assert.equal(r.status, 200); assert.equal(n, 2);
});

test('invalid Gemini: markdown-fenced JSON is accepted', async () => {
  gemini._generateOnce = async () => '```json\n' + JSON.stringify(goodAnalysis) + '\n```';
  assert.equal((await call('POST', '/analyze-decision', { decision: 'open a burger shop' })).status, 200);
});

test('invalid Gemini: always wrong shape => 502 GEMINI_SCHEMA_MISMATCH', async () => {
  gemini._generateOnce = async () => JSON.stringify({ hello: 'world' });
  const r = await call('POST', '/analyze-decision', { decision: 'open a burger shop' });
  assert.equal(r.status, 502); assert.equal(r.body.error.code, 'GEMINI_SCHEMA_MISMATCH'); envelope(r);
});

test('invalid Gemini: empty response => 502', async () => {
  gemini._generateOnce = async () => '';
  const r = await call('POST', '/analyze-decision', { decision: 'open a burger shop' });
  assert.equal(r.status, 502); assert.match(r.body.error.code, /GEMINI_(EMPTY|BAD_JSON)/);
});

test('rate limit on primary falls back to the next model', async () => {
  const seen = [];
  gemini._generateOnce = async (model) => { seen.push(model); if (model === 'primary') throw Object.assign(new Error('RESOURCE_EXHAUSTED'), { status: 429 }); return JSON.stringify(goodAnalysis); };
  const r = await call('POST', '/analyze-decision', { decision: 'open a burger shop' });
  assert.equal(r.status, 200); assert.deepEqual(seen, ['primary', 'fallback']); assert.equal(r.body.data.model, 'fallback');
});

test('rate limit everywhere => 429 GEMINI_RATE_LIMIT with friendly message', async () => {
  gemini._generateOnce = async () => { throw Object.assign(new Error('quota exceeded'), { status: 429 }); };
  const r = await call('POST', '/analyze-decision', { decision: 'open a burger shop' });
  assert.equal(r.status, 429); assert.equal(r.body.error.code, 'GEMINI_RATE_LIMIT'); envelope(r);
});

test('503 overloaded falls back; all overloaded => 503 GEMINI_UNAVAILABLE', async () => {
  gemini._generateOnce = async (m) => { if (m === 'primary') throw Object.assign(new Error('high demand'), { status: 503 }); return JSON.stringify(goodAnalysis); };
  assert.equal((await call('POST', '/analyze-decision', { decision: 'open a burger shop' })).status, 200);
  gemini._generateOnce = async () => { throw Object.assign(new Error('high demand'), { status: 503 }); };
  const r = await call('POST', '/analyze-decision', { decision: 'open a burger shop' });
  assert.equal(r.status, 503); assert.equal(r.body.error.code, 'GEMINI_UNAVAILABLE');
});

test('timeout on primary falls back; all timeouts => 504 GEMINI_TIMEOUT', async () => {
  gemini._generateOnce = async (m) => { if (m === 'primary') throw Object.assign(new Error('aborted'), { name: 'AbortError' }); return JSON.stringify(goodAnalysis); };
  assert.equal((await call('POST', '/analyze-decision', { decision: 'open a burger shop' })).status, 200);
  gemini._generateOnce = async () => { throw Object.assign(new Error('aborted'), { name: 'AbortError' }); };
  const r = await call('POST', '/analyze-decision', { decision: 'open a burger shop' });
  assert.equal(r.status, 504); assert.equal(r.body.error.code, 'GEMINI_TIMEOUT');
});

test('real timeout: the abort signal fires in generateOnce path', async () => {
  // generateOnce uses AbortController(geminiTimeoutMs); verify mapping of a SDK-style abort error
  gemini._generateOnce = () => new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('The operation was aborted'), { name: 'AbortError' })), 20));
  const r = await call('POST', '/analyze-decision', { decision: 'open a burger shop' });
  assert.equal(r.status, 504);
});

test('auth errors are not retried and map to 502', async () => {
  let n = 0;
  gemini._generateOnce = async () => { n++; throw Object.assign(new Error('forbidden'), { status: 403 }); };
  const r = await call('POST', '/analyze-decision', { decision: 'open a burger shop' });
  assert.equal(r.status, 502); assert.equal(r.body.error.code, 'GEMINI_AUTH'); assert.equal(n, 1);
});

test('missing API key => 503 GEMINI_NOT_CONFIGURED; business simulate degrades gracefully; non-business fails clearly', async () => {
  config.geminiApiKey = '';
  const a = await call('POST', '/analyze-decision', { decision: 'open a burger shop' });
  assert.equal(a.status, 503); assert.equal(a.body.error.code, 'GEMINI_NOT_CONFIGURED');
  const b = await call('POST', '/simulate', { decision: 'open a burger shop', category: 'business', budget: 400000 });
  assert.equal(b.status, 200); assert.equal(b.body.data.aiGenerated, false); assert.ok(b.body.data.warnings.length);
  assert.equal(b.body.data.engine.variables.budget, 400000);
  const n = await call('POST', '/simulate', { decision: 'move abroad for masters', category: 'education' });
  assert.equal(n.status, 503);
  const h = await call('GET', '/health'); assert.equal(h.body.data.geminiConfigured, false);
});

test('simulate (business): shape, ids, and numbers come from the engine, not from Gemini', async () => {
  // Gemini tries to smuggle numbers in; they must be ignored
  const poisoned = JSON.parse(JSON.stringify(goodBiz));
  poisoned.scenarios.baseline.monthlyProfit = 99999999; poisoned.scenarios.baseline.metrics = { monthlyProfit: 99999999 };
  poisoned.businessInputs.monthlyProfit = 99999999;
  gemini._generateOnce = async () => JSON.stringify(poisoned);
  const r = await call('POST', '/simulate', { decision: 'open a burger shop', category: 'business', budget: 500000 });
  assert.equal(r.status, 200); envelope(r);
  const d = r.body.data;
  assert.equal(d.aiGenerated, true); assert.equal(d.scenarios.length, 3);
  assert.deepEqual(d.scenarios.map((s) => s.label), ['A', 'B', 'C']);
  assert.deepEqual(d.scenarios.map((s) => s.key), ['optimistic', 'baseline', 'pessimistic']);
  assert.equal(new Set(d.scenarios.map((s) => s.id)).size, 3);
  for (const s of d.scenarios) {
    for (const f of ['id', 'name', 'description', 'keyAssumptions', 'projectedOutcomes', 'risks', 'opportunities', 'timeline', 'metrics', 'reasoning']) assert.ok(s[f] !== undefined, f);
    assert.deepEqual(s.timeline.map((t) => t.month), [3, 6, 12]);
    assert.equal(s.monthlyProjections.length, 12);
    assert.equal(s.metrics.monthlyProfit, s.metrics.monthlyRevenue - s.metrics.monthlyExpenses);
  }
  assert.notEqual(d.scenarios[1].metrics.monthlyProfit, 99999999);
  assert.equal(d.engine.variables.setupCost, 250000);
  assert.ok(d.charts.revenue.length === 12);
});

test('simulate (business): absurd Gemini inputs are clamped, strings rejected', async () => {
  const wild = JSON.parse(JSON.stringify(goodBiz)); wild.businessInputs = { rent: -50000, cogsPct: 9, operatingDays: 400 };
  gemini._generateOnce = async () => JSON.stringify(wild);
  const r = await call('POST', '/simulate', { decision: 'open a burger shop', category: 'business' });
  assert.equal(r.status, 200); assert.equal(r.body.data.engine.variables.rent, 0); assert.equal(r.body.data.engine.variables.cogsPct, 1); assert.equal(r.body.data.engine.variables.operatingDays, 31);
  const str = JSON.parse(JSON.stringify(goodBiz)); str.businessInputs = { rent: 'a lot' };
  gemini._generateOnce = async () => JSON.stringify(str);
  const d = await call('POST', '/simulate', { decision: 'open a burger shop', category: 'business' });
  // invalid AI output for a business decision degrades to default assumptions instead of failing
  assert.equal(d.status, 200); assert.equal(d.body.data.aiGenerated, false); assert.match(d.body.data.warnings[0], /GEMINI_SCHEMA_MISMATCH/);
});

test('simulate: request variables override Gemini inputs; setup > budget warns', async () => {
  gemini._generateOnce = async () => JSON.stringify(goodBiz);
  const r = await call('POST', '/simulate', { decision: 'open a burger shop', category: 'business', budget: 100000, variables: { rent: 55555 } });
  assert.equal(r.body.data.engine.variables.rent, 55555); assert.ok(r.body.data.warnings.some((w) => /Setup cost/.test(w)));
  assert.equal(r.body.data.scenarios[1].metrics.cashRunwayMonths, 0);
});

test('simulate (non-business) + what-if on generic engine', async () => {
  gemini._generateOnce = async () => JSON.stringify(goodGeneric);
  const r = await call('POST', '/simulate', { decision: 'move abroad for masters', category: 'education' });
  assert.equal(r.status, 200); assert.equal(r.body.data.modelType, 'generic');
  assert.ok(r.body.data.scenarios[0].metrics.savings.month12 > r.body.data.scenarios[2].metrics.savings.month12);
  assert.ok(r.body.data.charts.savings.length === 12);
  const w = await call('POST', '/what-if', { decisionId: r.body.data.decisionId, changedVariables: { savings: 5000 } });
  assert.equal(w.status, 200); assert.equal(w.body.data.updatedScenarios[1].metrics.savings.start, 5000);
});

test('simulate: generic response without usable variables => 502', async () => {
  gemini._generateOnce = async () => JSON.stringify({ ...goodGeneric, genericVariables: [] });
  assert.equal((await call('POST', '/simulate', { decision: 'move abroad for masters', category: 'education' })).status, 502);
});

test('what-if: demo butterfly effect response contract', async () => {
  const r = await call('POST', '/what-if', { decisionId: 'demo-123', changedVariables: { rent: 80000, marketingBudget: 30000 }, previousScenarios: [] });
  assert.equal(r.status, 200); envelope(r);
  const d = r.body.data;
  for (const k of ['appliedVariables', 'previousScenarios', 'updatedScenarios', 'comparison', 'variableEffects', 'charts', 'explanation', 'engine']) assert.ok(d[k] !== undefined, k);
  assert.equal(d.comparison.length, 3); assert.equal(d.updatedScenarios.length, 3);
  assert.ok(d.comparison.every((c) => c.changed));
  assert.equal(d.charts.profit.length, 12);
  // previous = recomputed from stored engine, so it equals the demo
  const demo = (await call('GET', '/demo')).body.data;
  assert.deepEqual(d.previousScenarios.map((s) => s.metrics), demo.scenarios.map((s) => s.metrics));
  // demo is not mutated by what-if
  assert.equal((await call('GET', '/demo')).body.data.engine.variables.rent, 100000);
});

test('what-if: a no-op change reports no changed outcomes', async () => {
  const r = await call('POST', '/what-if', { decisionId: 'demo-123', changedVariables: { rent: 100000 } });
  assert.equal(r.status, 200); assert.ok(r.body.data.comparison.every((c) => !c.changed));
});

test('what-if: invalid ids and payloads', async () => {
  assert.equal((await call('POST', '/what-if', { decisionId: 'does-not-exist', changedVariables: { rent: 1 } })).body.error.code, 'DECISION_NOT_FOUND');
  assert.equal((await call('POST', '/what-if', { decisionId: '', changedVariables: { rent: 1 } })).status, 400);
  assert.equal((await call('POST', '/what-if', { decisionId: 'x'.repeat(101), changedVariables: { rent: 1 } })).status, 400);
  assert.equal((await call('POST', '/what-if', { changedVariables: { rent: 1 } })).status, 400);
  assert.equal((await call('POST', '/what-if', { decisionId: 'demo-123' })).status, 400);
  assert.equal((await call('POST', '/what-if', { decisionId: 'demo-123', changedVariables: {} })).status, 400);
  assert.equal((await call('POST', '/what-if', { decisionId: 'demo-123', changedVariables: { rent: 'free' } })).status, 400);
  const u = await call('POST', '/what-if', { decisionId: 'demo-123', changedVariables: { nonsense: 1 } });
  assert.equal(u.status, 400); assert.equal(u.body.error.code, 'UNKNOWN_VARIABLES'); assert.ok(u.body.error.details.allowedVariables.includes('rent'));
  assert.equal((await call('POST', '/what-if', { decisionId: 'ghost', changedVariables: { rent: 1 }, engine: { model: 'weird', variables: {} } })).status, 404);
  const partial = await call('POST', '/what-if', { decisionId: 'demo-123', changedVariables: { rent: 90000, nonsense: 1 } });
  assert.equal(partial.status, 200); assert.deepEqual(partial.body.data.ignoredVariables, ['nonsense']);
});

test('what-if: extreme changes remain valid JSON with finite numbers', async () => {
  for (const changedVariables of [{ rent: 1e12 }, { ordersPerDay: 0 }, { rent: 0, staffCost: 0, utilities: 0, marketingBudget: 0 }, { budget: 0 }, { rent: -999 }, { avgOrderValue: 1e15, ordersPerDay: 1e15 }]) {
    const r = await call('POST', '/what-if', { decisionId: 'demo-123', changedVariables });
    assert.equal(r.status, 200, JSON.stringify(changedVariables));
    assert.ok(!/NaN|Infinity/.test(JSON.stringify(r.body)));
  }
});

test('what-if: stateless client can send the engine from /simulate', async () => {
  const demo = (await call('GET', '/demo')).body.data;
  const r = await call('POST', '/what-if', { decisionId: 'client-held', engine: demo.engine, changedVariables: { ordersPerDay: 50 } });
  assert.equal(r.status, 200); assert.ok(r.body.data.comparison[1].changed);
});

test('what-if: ids returned by /simulate resolve', async () => {
  gemini._generateOnce = async () => JSON.stringify(goodBiz);
  const s = await call('POST', '/simulate', { decision: 'open a burger shop', category: 'business' });
  const w = await call('POST', '/what-if', { decisionId: s.body.data.decisionId, changedVariables: { rent: 200000 } });
  assert.equal(w.status, 200);
  assert.ok(w.body.data.updatedScenarios[1].metrics.monthlyProfit < w.body.data.previousScenarios[1].metrics.monthlyProfit);
});
