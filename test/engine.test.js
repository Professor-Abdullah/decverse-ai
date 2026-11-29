'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const e = require('../src/simulation-engine');

const biz = (v, k = 'baseline') => e.simulateBusinessScenario(v, k);

test('formulas: profit, break-even, runway match hand calculation', () => {
  const r = biz({ budget: 500000, setupCost: 250000, rent: 100000, staffCost: 150000, utilities: 35000, marketingBudget: 20000, referenceMarketing: 20000,
    avgOrderValue: 600, ordersPerDay: 35, operatingDays: 30, cogsPct: 0.4, rampStartPct: 0.35, rampMonths: 5 });
  assert.equal(r.fixedCostsPerMonth, 305000);
  assert.equal(r.contributionMarginPerOrder, 360); // 600 * 0.6
  assert.equal(r.breakEvenOrdersPerMonth, Math.round(305000 / 360)); // 847
  assert.equal(r.monthlyRevenue, 35 * 30 * 600); // 630000 at month 12
  assert.equal(r.monthlyExpenses, 630000 * 0.4 + 305000);
  assert.equal(r.monthlyProfit, r.monthlyRevenue - r.monthlyExpenses);
  assert.equal(r.startingCash, 250000);
  const m1 = r.months[0];
  assert.equal(m1.revenue, Math.round(35 * 30 * 0.35 * 600));
  assert.equal(r.cashRunwayMonths, Math.round((250000 / -m1.profit) * 10) / 10);
  // cash roll-forward is consistent
  let cash = r.startingCash; for (const m of r.months.slice(0, 3)) { cash += m.profit; }
  assert.ok(Math.abs(r.months[2].cash - cash) <= 2);
});

test('milestones are months 3, 6, 12 and match monthly series', () => {
  const r = biz({});
  assert.deepEqual(r.milestones.map((m) => m.month), [3, 6, 12]);
  assert.equal(r.milestones[0].revenue, r.months[2].revenue);
  assert.equal(r.milestones[2].cash, r.months[11].cash);
});

test('scenarios are ordered optimistic > baseline > pessimistic on profit', () => {
  const all = e.runAll({ model: 'business', variables: {}, modifiers: e.BUSINESS_MODIFIERS });
  assert.ok(all.optimistic.monthlyProfit > all.baseline.monthlyProfit);
  assert.ok(all.baseline.monthlyProfit > all.pessimistic.monthlyProfit);
});

test('zero revenue: no NaN, break-even null, negative profit, cash depletes', () => {
  const r = biz({ ordersPerDay: 0 });
  assert.equal(r.monthlyRevenue, 0);
  assert.equal(r.monthlyProfit, -r.monthlyExpenses);
  assert.equal(r.firstProfitableMonth, null);
  assert.equal(r.paybackMonth, null);
  assert.ok(r.cashDepletedInMonth >= 1);
  assert.ok(r.monthlyProfit < 0);
  assert.ok(JSON.stringify(r).indexOf('NaN') === -1);
});

test('zero revenue and zero price: contribution margin 0 => break-even null (no divide by zero)', () => {
  const r = biz({ avgOrderValue: 0 });
  assert.equal(r.contributionMarginPerOrder, 0);
  assert.equal(r.breakEvenOrdersPerMonth, null);
  assert.equal(r.breakEvenOrdersPerDay, null);
});

test('zero expenses: always profitable, runway null (no burn), break-even 0', () => {
  const r = biz({ rent: 0, staffCost: 0, utilities: 0, marketingBudget: 0, cogsPct: 0, setupCost: 0 });
  assert.equal(r.fixedCostsPerMonth, 0);
  assert.equal(r.breakEvenOrdersPerMonth, 0);
  assert.equal(r.firstProfitableMonth, 1);
  assert.equal(r.cashRunwayMonths, null);
  assert.ok(r.monthlyProfit > 0);
});

test('zero cash runway when setup cost >= budget', () => {
  assert.equal(biz({ budget: 100000, setupCost: 100000 }).cashRunwayMonths, 0);
  const over = biz({ budget: 100000, setupCost: 300000 });
  assert.equal(over.cashRunwayMonths, 0);
  assert.equal(over.startingCash, -200000);
});

test('negative profit scenario reports a loss and finite runway', () => {
  const r = biz({ ordersPerDay: 10, budget: 600000, setupCost: 200000 });
  assert.ok(r.month1MonthlyProfit < 0);
  assert.ok(r.cashRunwayMonths > 0 && Number.isFinite(r.cashRunwayMonths));
});

test('missing / invalid variables fall back to defaults and are clamped', () => {
  const d = e.normalizeBusinessVars({});
  assert.deepEqual(d, e.BUSINESS_DEFAULTS);
  const bad = e.normalizeBusinessVars({ rent: 'abc', staffCost: null, cogsPct: 5, operatingDays: 99, rampMonths: 0, ordersPerDay: -10, avgOrderValue: NaN });
  assert.equal(bad.rent, e.BUSINESS_DEFAULTS.rent);
  assert.equal(bad.staffCost, e.BUSINESS_DEFAULTS.staffCost);
  assert.equal(bad.cogsPct, 1);
  assert.equal(bad.operatingDays, 31);
  assert.equal(bad.rampMonths, 1);
  assert.equal(bad.ordersPerDay, 0);
  assert.equal(bad.avgOrderValue, e.BUSINESS_DEFAULTS.avgOrderValue);
  assert.doesNotThrow(() => e.runAll({ model: 'business', variables: undefined }));
  assert.doesNotThrow(() => e.simulateBusinessScenario({}, 'baseline', { demand: 'x', cogs: null }));
});

test('deterministic: identical inputs give identical outputs', () => {
  const eng = { model: 'business', variables: { rent: 77777 }, modifiers: e.BUSINESS_MODIFIERS };
  assert.equal(JSON.stringify(e.runAll(eng)), JSON.stringify(e.runAll(eng)));
});

test('what-if: rent increase lowers profit by exactly the rent delta (baseline)', () => {
  const eng = { model: 'business', variables: {}, modifiers: e.BUSINESS_MODIFIERS };
  const { engine: ne, applied } = e.applyChanges(eng, { rent: e.BUSINESS_DEFAULTS.rent + 20000 });
  assert.deepEqual(applied, { rent: 120000 });
  const a = e.runAll(eng).baseline, b = e.runAll(ne).baseline;
  assert.equal(a.monthlyProfit - b.monthlyProfit, 20000);
  const diff = e.diffMetrics(e.headlineMetrics(a), e.headlineMetrics(b));
  assert.ok(diff.find((c) => c.metric === 'monthlyProfit' && c.delta === -20000));
  assert.ok(!diff.find((c) => c.metric === 'monthlyRevenue')); // revenue unchanged
});

test('what-if: more marketing raises revenue; unknown variables are ignored', () => {
  const eng = { model: 'business', variables: {}, modifiers: e.BUSINESS_MODIFIERS };
  const { engine: ne, ignored } = e.applyChanges(eng, { marketingBudget: 40000, bogus: 1 });
  assert.deepEqual(ignored, ['bogus']);
  assert.ok(e.runAll(ne).baseline.monthlyRevenue > e.runAll(eng).baseline.monthlyRevenue);
});

test('what-if: extreme values stay finite and JSON-safe', () => {
  const eng = { model: 'business', variables: {}, modifiers: e.BUSINESS_MODIFIERS };
  for (const changed of [{ rent: 1e12 }, { ordersPerDay: 1e9, avgOrderValue: 1e9 }, { rent: -5000, cogsPct: 7 }, { marketingBudget: 0 }, { budget: 0 }, { operatingDays: 0 }, { referenceMarketing: 0 }]) {
    const { engine: ne } = e.applyChanges(eng, changed);
    const out = JSON.stringify(e.runAll(ne));
    assert.ok(!/NaN|Infinity/.test(out), JSON.stringify(changed));
    assert.ok(JSON.parse(out));
  }
});

test('variableEffects isolates each variable', () => {
  const eng = { model: 'business', variables: {}, modifiers: e.BUSINESS_MODIFIERS };
  const fx = e.variableEffects(eng, { rent: 80000, marketingBudget: 30000 });
  assert.equal(fx.length, 2);
  const rent = fx.find((f) => f.variable === 'rent').effects.baseline.find((c) => c.metric === 'monthlyProfit');
  assert.equal(rent.delta, 20000); // default rent is 100000, so 80000 is a saving
});

test('generic model: compounding, clamping, what-if on start value', () => {
  const vars = [{ key: 'skill', label: 'Skill', unit: 'pts', start: 50, max: 55, monthlyChangePct: { optimistic: 5, baseline: 2, pessimistic: -1 } }];
  const all = e.runAll({ model: 'generic', variables: vars });
  assert.equal(all.baseline.months[2].skill, Math.round(50 * 1.02 ** 3 * 100) / 100);
  assert.equal(all.optimistic.months[11].skill, 55); // clamped to max
  assert.ok(all.pessimistic.months[11].skill < 50);
  const { engine: ne, applied } = e.applyChanges({ model: 'generic', variables: vars }, { skill: 40, nope: 1 });
  assert.deepEqual(applied, { skill: 40 });
  assert.equal(e.runAll(ne).baseline.months[0].skill, 40.8);
  assert.deepEqual(e.runAll({ model: 'generic', variables: [] }).baseline.months.length, 12);
  assert.doesNotThrow(() => e.runAll({ model: 'generic', variables: 'garbage' }));
});

test('charts are Recharts-shaped', () => {
  const c = e.buildCharts(e.runAll({ model: 'business', variables: {}, modifiers: e.BUSINESS_MODIFIERS }));
  for (const k of ['revenue', 'profit', 'cash']) {
    assert.equal(c[k].length, 12);
    assert.deepEqual(Object.keys(c[k][0]), ['month', 'label', 'optimistic', 'baseline', 'pessimistic']);
  }
  assert.deepEqual(c.timeline.map((r) => r.month), [3, 6, 12]);
});
