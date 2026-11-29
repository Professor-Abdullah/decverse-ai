'use strict';
// Live Gemini test. Skips (exit 0, clearly labelled) when GEMINI_API_KEY is missing.
const config = require('../src/config');
if (!config.geminiApiKey) { console.log('SKIPPED: GEMINI_API_KEY not set. Live Gemini NOT verified.'); process.exit(0); }
const app = require('../src/index');
const assert = require('assert');
(async () => {
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api`;
  const post = async (p, b) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); return { status: r.status, body: await r.json() }; };
  let r = await (await fetch(base + '/health?checkModel=true')).json();
  console.log('model check:', JSON.stringify(r.data.geminiModelCheck));
  r = await post('/analyze-decision', { decision: 'I want to open a burger shop in Lahore', category: 'business', budget: 500000 });
  console.log('analyze:', r.status, r.body.error ? JSON.stringify(r.body.error) : `OK model=${r.body.data.model} risks=${r.body.data.analysis.risks.length} unknowns=${r.body.data.analysis.unknowns.length}`);
  assert.equal(r.status, 200);
  r = await post('/simulate', { decision: 'I want to open a burger shop in Lahore', category: 'business', budget: 500000 });
  console.log('simulate business:', r.status, r.body.error ? JSON.stringify(r.body.error) : `aiGenerated=${r.body.data.aiGenerated} warnings=${JSON.stringify(r.body.data.warnings)}`);
  assert.equal(r.status, 200); assert.equal(r.body.data.aiGenerated, true);
  console.log('  inputs:', JSON.stringify(r.body.data.engine.variables));
  console.log('  baseline metrics:', JSON.stringify(r.body.data.scenarios[1].metrics));
  const id = r.body.data.decisionId;
  let w = await post('/what-if', { decisionId: id, changedVariables: { rent: 150000 } });
  assert.equal(w.status, 200); console.log('  what-if on AI sim ok');
  r = await post('/simulate', { decision: 'Should I leave my job to do a one-year masters degree abroad?', category: 'education' });
  console.log('simulate non-business:', r.status, r.body.error ? JSON.stringify(r.body.error) : `model=${r.body.data.modelType} vars=${r.body.data.engine.variables.map((v) => v.key).join(',')}`);
  assert.equal(r.status, 200);
  console.log('  baseline metrics:', JSON.stringify(r.body.data.scenarios[1].metrics));
  console.log('  outcomes:', r.body.data.scenarios[0].projectedOutcomes);
  const id2 = r.body.data.decisionId, k = r.body.data.engine.variables[0].key;
  w = await post('/what-if', { decisionId: id2, changedVariables: { [k]: r.body.data.engine.variables[0].start * 2 } });
  console.log('  generic what-if:', w.status, w.body.data?.explanation || JSON.stringify(w.body.error));
  assert.equal(w.status, 200);
  console.log('LIVE OK'); server.close();
})().catch((e) => { console.error('LIVE FAIL', e); process.exit(1); });
