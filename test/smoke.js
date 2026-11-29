'use strict';
// In-process smoke test: starts the app on a random port and exercises every endpoint.
require('../src/config').geminiApiKey = ''; // smoke test is offline; use `npm run test:live` for real Gemini
const app = require('../src/index');
const assert = require('assert');

(async () => {
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api`;
  const call = async (method, path, body, raw) => {
    const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: raw ?? (body ? JSON.stringify(body) : undefined) });
    return { status: r.status, body: await r.json() };
  };
  const shape = (r) => assert.ok('success' in r.body && 'data' in r.body && 'error' in r.body, 'envelope');

  let r = await call('GET', '/health'); shape(r); assert.equal(r.status, 200);
  console.log('health ok', r.body.data.geminiConfigured ? '(gemini configured)' : '(no gemini key)');

  r = await call('GET', '/demo'); shape(r);
  const d = r.body.data; assert.equal(d.scenarios.length, 3); assert.ok(d.illustrative);
  for (const s of d.scenarios) console.log(s.label, s.name, 'profit', s.metrics.monthlyProfit, 'breakEvenMonth', s.metrics.breakEvenMonth, 'runway', s.metrics.cashRunwayMonths, 'cash12', s.metrics.cashAtMonth12);
  console.log('timeline', JSON.stringify(d.charts.timeline[0]));

  r = await call('POST', '/what-if', { decisionId: 'demo-123', changedVariables: { rent: 80000, marketingBudget: 30000 }, previousScenarios: [] }); shape(r);
  assert.equal(r.status, 200);
  console.log('what-if:', r.body.data.explanation);
  console.log('baseline changes:', JSON.stringify(r.body.data.comparison[1].changedOutcomes.map((c) => [c.metric, c.before, c.after])));

  r = await call('POST', '/what-if', { decisionId: 'nope', changedVariables: { rent: 1 } }); assert.equal(r.status, 404); shape(r); console.log('404 ok:', r.body.error.code);
  r = await call('POST', '/what-if', { decisionId: 'demo-123', changedVariables: { foo: 1 } }); assert.equal(r.status, 400); console.log('unknown var ok:', r.body.error.code);
  r = await call('POST', '/what-if', { decisionId: 'demo-123', changedVariables: {} }); assert.equal(r.status, 400);
  r = await call('POST', '/simulate', { decision: 'x' }); assert.equal(r.status, 400); console.log('validation ok');
  r = await call('POST', '/simulate', null, '{bad'); assert.equal(r.status, 400); assert.equal(r.body.error.code, 'INVALID_JSON');
  r = await call('GET', '/nope'); assert.equal(r.status, 404);

  r = await call('POST', '/analyze-decision', { decision: 'I want to open a burger shop in Lahore', category: 'business', budget: 500000 }); shape(r);
  assert.equal(r.status, 503); console.log('analyze:', r.status, r.body.error?.code || 'OK');

  r = await call('POST', '/simulate', { decision: 'I want to open a burger shop in Lahore', category: 'business', budget: 500000 }); shape(r);
  console.log('simulate:', r.status, r.body.error?.code || `OK aiGenerated=${r.body.data.aiGenerated} id=${r.body.data.decisionId}`, r.body.data?.warnings);
  if (r.status === 200) {
    const id = r.body.data.decisionId;
    const w = await call('POST', '/what-if', { decisionId: id, changedVariables: { ordersPerDay: 90 } }); assert.equal(w.status, 200);
    console.log('what-if on simulated id ok');
  }
  r = await call('POST', '/simulate', { decision: 'Should I move abroad for a masters degree', category: 'education' });
  console.log('non-business simulate:', r.status, r.body.error?.code || 'OK');

  const e = require('../src/simulation-engine');
  const z = e.simulateBusinessScenario({ ordersPerDay: 0, avgOrderValue: 0, rent: 0, staffCost: 0, utilities: 0, marketingBudget: 0, budget: 0, setupCost: 0 }, 'baseline');
  assert.equal(z.breakEvenOrdersPerMonth, null);
  assert.equal(JSON.stringify(e.runAll({ model: 'business', variables: {} })), JSON.stringify(e.runAll({ model: 'business', variables: {} })));
  console.log('engine edge cases + determinism ok');
  server.close();
})().catch((err) => { console.error('FAIL', err); process.exit(1); });
