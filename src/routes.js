'use strict';
const crypto = require('crypto');
const express = require('express');
const config = require('./config');
const { ApiError } = require('./errors');
const gemini = require('./gemini');
const eng = require('./simulation-engine');
const schemas = require('./schemas');
const prompts = require('./prompts');
const store = require('./store');
const { assemble, fallbackNarratives, DISCLAIMER, fmt } = require('./scenario-builder');
const { buildDemo, DEMO_ID } = require('./demo');

const PRODUCT = { name: 'DECVERSE AI', tagline: 'One Decision. Multiple Universes.' };
const router = express.Router();
const ok = (res, data, extra = {}) => res.json({ success: true, data, error: null, ...extra });
const handler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function validate(schema, body) {
  const r = schema.safeParse(body ?? {});
  if (!r.success) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid request: ' + r.error.issues.map((i) => `${i.path.join('.') || 'body'} ${i.message}`).join('; '), r.error.issues);
  }
  return r.data;
}

// seed the demo so /api/what-if works on "demo-123" immediately
const demo = buildDemo();
store.set(DEMO_ID, { engine: demo.engine, narratives: demo._narratives, currency: demo.currency, decision: demo.decision, scenarios: demo.scenarios, illustrative: true });

router.get('/health', handler(async (req, res) => {
  const wantModel = req.query.checkModel === 'true';
  ok(res, {
    status: 'ok',
    product: PRODUCT.name,
    tagline: PRODUCT.tagline,
    uptimeSeconds: Math.round(process.uptime()),
    geminiConfigured: gemini.isConfigured(),
    geminiModel: config.geminiModel,
    ...(wantModel ? { geminiModelCheck: await gemini.checkModel() } : {}),
  });
}));

router.post('/analyze-decision', handler(async (req, res) => {
  const input = validate(schemas.analyzeRequest, req.body);
  const { data, model } = await gemini.generateJson(prompts.analyzePrompt(input), schemas.analysisOutput);
  ok(res, { analysis: data, input, disclaimer: DISCLAIMER, model });
}));

router.post('/simulate', handler(async (req, res) => {
  const input = validate(schemas.simulateRequest, req.body);
  const decisionId = `sim-${crypto.randomUUID().slice(0, 8)}`;
  const warnings = [];
  let ai = null;
  let modelUsed = null;
  try {
    const r = await gemini.generateJson(prompts.simulatePrompt(input), schemas.simulationOutput);
    ai = r.data;
    modelUsed = r.model;
  } catch (e) {
    const isBusiness = (input.category || '').toLowerCase() === 'business';
    if (!isBusiness) throw e;
    warnings.push(`Gemini unavailable (${e.code || e.message}); used default business assumptions and template narratives.`);
  }

  let engineDef;
  let narratives;
  let currency = ai?.currency || 'PKR';
  if (!ai || ai.modelType === 'business') {
    const vars = { ...(ai?.businessInputs || {}), ...(input.budget !== undefined ? { budget: input.budget } : {}), ...(input.variables || {}) };
    const norm = eng.normalizeBusinessVars(vars);
    if (norm.setupCost > norm.budget) {
      warnings.push('Setup cost exceeds the budget; starting cash is negative.');
    }
    engineDef = { model: 'business', variables: norm, modifiers: eng.BUSINESS_MODIFIERS };
    narratives = ai ? ai.scenarios : fallbackNarratives(input.decision);
  } else {
    const gv = eng.normalizeGenericVars(ai.genericVariables);
    if (gv.length === 0) throw new ApiError(502, 'GEMINI_SCHEMA_MISMATCH', 'Gemini did not return usable variables for this decision. Try again.');
    for (const [k, val] of Object.entries(input.variables || {})) {
      const t = gv.find((v) => v.key === k);
      if (t) t.start = val;
    }
    engineDef = { model: 'generic', variables: gv };
    narratives = ai.scenarios;
  }

  const built = assemble({ decisionId, eng: engineDef, narratives, currency });
  const data = {
    decisionId,
    decision: input.decision,
    category: input.category || (engineDef.model === 'business' ? 'business' : 'other'),
    modelType: engineDef.model,
    currency,
    illustrative: false,
    aiGenerated: Boolean(ai),
    model: modelUsed,
    engine: engineDef,
    scenarios: built.scenarios,
    charts: built.charts,
    warnings,
    disclaimer: DISCLAIMER,
  };
  store.set(decisionId, { engine: engineDef, narratives, currency, decision: input.decision, scenarios: built.scenarios });
  ok(res, data);
}));

function describeEffect(effect, currency, modelType) {
  const base = effect.effects.baseline || [];
  const pick = (name) => base.find((c) => c.metric === name);
  const bits = [];
  if (modelType === 'business') {
    const p = pick('monthlyProfit');
    const c = pick('cashAtMonth12');
    const b = pick('breakEvenOrdersPerDay');
    if (p) bits.push(`baseline monthly profit ${p.delta >= 0 ? 'rises' : 'falls'} by ${fmt(Math.abs(p.delta), currency)}`);
    if (b) bits.push(`break-even moves from ${b.before} to ${b.after} orders/day`);
    if (c) bits.push(`month-12 cash changes by ${fmt(c.delta, currency)}`);
  } else {
    for (const c of base.slice(0, 2)) bits.push(`${c.metric} changes by ${c.delta}`);
  }
  return `${effect.variable}: ${effect.previousValue} -> ${effect.newValue}; ${bits.join(', ') || 'no measurable change in the baseline'}.`;
}

router.post('/what-if', handler(async (req, res) => {
  const input = validate(schemas.whatIfRequest, req.body);
  const saved = store.get(input.decisionId);
  const engineDef = input.engine || saved?.engine;
  if (!engineDef || !['business', 'generic'].includes(engineDef.model) || !engineDef.variables) {
    throw new ApiError(404, 'DECISION_NOT_FOUND', `No simulation found for decisionId "${input.decisionId}". Call POST /api/simulate first (or GET /api/demo), or send the "engine" object from the simulate response.`);
  }
  const currency = saved?.currency || 'PKR';
  const modelType = engineDef.model;
  const narratives = saved?.narratives || fallbackNarratives(saved?.decision || 'your decision');

  const { engine: newEngine, applied, ignored } = eng.applyChanges(engineDef, input.changedVariables);
  if (Object.keys(applied).length === 0) {
    throw new ApiError(400, 'UNKNOWN_VARIABLES', `None of the changed variables are recognised: ${ignored.join(', ')}.`, {
      allowedVariables: modelType === 'business' ? Object.keys(eng.BUSINESS_DEFAULTS) : eng.normalizeGenericVars(engineDef.variables).map((v) => v.key),
    });
  }

  const before = assemble({ decisionId: input.decisionId, eng: engineDef, narratives, currency });
  const after = assemble({ decisionId: input.decisionId, eng: newEngine, narratives, currency });

  const comparison = eng.SCENARIO_ORDER.map((key) => {
    const changes = eng.diffMetrics(eng.headlineMetrics(before.results[key]), eng.headlineMetrics(after.results[key]));
    return { scenario: key, scenarioId: `${input.decisionId}-${key}`, changed: changes.length > 0, changedOutcomes: changes };
  });
  const effects = eng.variableEffects(engineDef, applied);
  const explanationParts = effects.map((e) => describeEffect(e, currency, modelType));
  const explanation = `Changed ${Object.keys(applied).join(', ')}. ${explanationParts.join(' ')} These figures come from the deterministic simulation model under stated assumptions and are not predictions.`;

  ok(res, {
    decisionId: input.decisionId,
    illustrative: Boolean(saved?.illustrative),
    appliedVariables: applied,
    ignoredVariables: ignored,
    engine: newEngine,
    previousScenarios: before.scenarios,
    updatedScenarios: after.scenarios,
    comparison,
    variableEffects: effects,
    charts: after.charts,
    previousCharts: before.charts,
    explanation,
    disclaimer: DISCLAIMER,
  });
}));

router.get('/demo', (req, res) => {
  const { _narratives, ...data } = demo;
  ok(res, data);
});

module.exports = router;
