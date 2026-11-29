'use strict';
/**
 * Deterministic simulation engine. No AI, no randomness: same inputs => same outputs.
 * All figures are illustrative model outputs, not predictions.
 */

const HORIZON = 12;
const SNAPSHOT_MONTHS = [3, 6, 12];
const SCENARIO_ORDER = ['optimistic', 'baseline', 'pessimistic'];

// ---------- safe math helpers ----------
const num = (v, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const round = (v, d = 0) => {
  if (v === null || v === undefined || !Number.isFinite(v)) return null;
  const f = 10 ** d;
  return Math.round(v * f) / f;
};
/** a / b, or `fallback` (default null) when b is 0 / invalid. */
const safeDiv = (a, b, fallback = null) => (Number.isFinite(a) && Number.isFinite(b) && b !== 0 ? a / b : fallback);

// ---------- business model ----------
const BUSINESS_DEFAULTS = {
  budget: 500000, // total capital available
  setupCost: 250000, // one-off initial investment (equipment, fit-out, licences)
  rent: 100000, // per month
  staffCost: 150000, // per month
  utilities: 35000, // per month
  marketingBudget: 20000, // per month
  referenceMarketing: 20000, // marketing level at which demand multiplier = 1
  marketingElasticity: 0.3, // demand ~ ((marketing + 0.25*reference) / (1.25*reference)) ^ elasticity
  avgOrderValue: 600, // revenue per order
  ordersPerDay: 35, // steady-state orders/day in the baseline
  operatingDays: 30, // days per month
  cogsPct: 0.4, // cost of goods as fraction of revenue (0..1)
  rampStartPct: 0.35, // fraction of steady-state demand in month 1
  rampMonths: 5, // months to reach steady state
};

const BUSINESS_LABELS = {
  budget: { label: 'Total capital', unit: 'PKR' },
  setupCost: { label: 'Initial investment (setup)', unit: 'PKR' },
  rent: { label: 'Monthly rent', unit: 'PKR/month' },
  staffCost: { label: 'Monthly staff cost', unit: 'PKR/month' },
  utilities: { label: 'Monthly utilities', unit: 'PKR/month' },
  marketingBudget: { label: 'Monthly marketing budget', unit: 'PKR/month' },
  referenceMarketing: { label: 'Reference marketing level', unit: 'PKR/month' },
  marketingElasticity: { label: 'Marketing elasticity of demand', unit: 'ratio' },
  avgOrderValue: { label: 'Average order value', unit: 'PKR' },
  ordersPerDay: { label: 'Steady-state orders per day', unit: 'orders/day' },
  operatingDays: { label: 'Operating days per month', unit: 'days' },
  cogsPct: { label: 'Cost of goods (fraction of revenue)', unit: 'ratio' },
  rampStartPct: { label: 'Month-1 demand (fraction of steady state)', unit: 'ratio' },
  rampMonths: { label: 'Months to reach steady state', unit: 'months' },
};

/** Per-scenario multipliers applied on top of the shared variables. */
const BUSINESS_MODIFIERS = {
  optimistic: { demand: 1.25, cogs: 0.95, fixedCosts: 1.0, rampMonths: -1 },
  baseline: { demand: 1.0, cogs: 1.0, fixedCosts: 1.0, rampMonths: 0 },
  pessimistic: { demand: 0.65, cogs: 1.1, fixedCosts: 1.1, rampMonths: 2 },
};

function normalizeBusinessVars(input = {}) {
  const v = { ...BUSINESS_DEFAULTS };
  for (const k of Object.keys(BUSINESS_DEFAULTS)) {
    if (input[k] !== undefined && input[k] !== null && Number.isFinite(Number(input[k]))) v[k] = Number(input[k]);
  }
  // clamp to sane ranges
  for (const k of ['budget', 'setupCost', 'rent', 'staffCost', 'utilities', 'marketingBudget', 'referenceMarketing', 'avgOrderValue', 'ordersPerDay']) {
    v[k] = Math.max(0, v[k]);
  }
  v.operatingDays = Math.min(31, Math.max(1, v.operatingDays));
  v.cogsPct = Math.min(1, Math.max(0, v.cogsPct));
  v.rampStartPct = Math.min(1, Math.max(0, v.rampStartPct));
  v.rampMonths = Math.max(1, Math.round(v.rampMonths));
  v.marketingElasticity = Math.min(1, Math.max(0, v.marketingElasticity));
  return v;
}

function rampFactor(month, startPct, rampMonths) {
  if (rampMonths <= 1) return 1;
  const t = Math.min(1, (month - 1) / (rampMonths - 1));
  return startPct + (1 - startPct) * t;
}

function simulateBusinessScenario(rawVars, scenarioKey, modifiers) {
  const v = normalizeBusinessVars(rawVars);
  const dm = BUSINESS_MODIFIERS[scenarioKey] || BUSINESS_MODIFIERS.baseline;
  const mod = modifiers && typeof modifiers === 'object' ? modifiers : {};
  const pick = (k, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(Number(mod[k])) && mod[k] !== null && mod[k] !== '' ? Number(mod[k]) : dm[k]));
  const m = { demand: pick('demand', 0, 10), cogs: pick('cogs', 0, 5), fixedCosts: pick('fixedCosts', 0, 10), rampMonths: Math.round(pick('rampMonths', -12, 12)) };
  const initialInvestment = v.setupCost;
  const startingCash = v.budget - v.setupCost; // can be negative => underfunded
  const fixedCosts = (v.rent + v.staffCost + v.utilities + v.marketingBudget) * m.fixedCosts;
  const cogsPct = Math.min(1, v.cogsPct * m.cogs);
  const rampMonths = Math.max(1, v.rampMonths + m.rampMonths);
  const marketingMult = v.referenceMarketing > 0 ? ((v.marketingBudget + 0.25 * v.referenceMarketing) / (1.25 * v.referenceMarketing)) ** v.marketingElasticity : 1; // 25% organic floor: zero marketing does not zero demand
  const steadyOrders = v.ordersPerDay * v.operatingDays * m.demand * marketingMult;

  const contributionMarginPerOrder = v.avgOrderValue * (1 - cogsPct);
  const breakEvenOrdersPerMonth = safeDiv(fixedCosts, contributionMarginPerOrder);

  const months = [];
  let cash = startingCash;
  let cumulativeProfit = 0;
  let firstProfitMonth = null;
  let paybackMonth = null;
  let cashOutMonth = null;
  for (let t = 1; t <= HORIZON; t++) {
    const orders = steadyOrders * rampFactor(t, v.rampStartPct, rampMonths);
    const revenue = orders * v.avgOrderValue;
    const cogs = revenue * cogsPct;
    const expenses = cogs + fixedCosts;
    const profit = revenue - expenses; // monthlyProfit = monthlyRevenue - monthlyExpenses
    cash += profit;
    cumulativeProfit += profit;
    if (firstProfitMonth === null && profit >= 0 && revenue > 0) firstProfitMonth = t;
    if (paybackMonth === null && cumulativeProfit >= initialInvestment && initialInvestment > 0) paybackMonth = t;
    if (cashOutMonth === null && cash < 0) cashOutMonth = t;
    months.push({
      month: t,
      orders: round(orders),
      revenue: round(revenue),
      expenses: round(expenses),
      profit: round(profit),
      cash: round(cash),
      cumulativeProfit: round(cumulativeProfit),
    });
  }

  const m1 = months[0];
  const burn = -m1.profit; // month-1 net burn (positive = losing money)
  const cashRunwayMonths = startingCash <= 0 ? 0 : burn > 0 ? round(safeDiv(startingCash, burn), 1) : null; // null => not burning cash
  const last = months[HORIZON - 1];

  return {
    model: 'business',
    initialInvestment: round(initialInvestment),
    startingCash: round(startingCash),
    fixedCostsPerMonth: round(fixedCosts),
    contributionMarginPerOrder: round(contributionMarginPerOrder, 2),
    breakEvenOrdersPerMonth: round(breakEvenOrdersPerMonth),
    breakEvenOrdersPerDay: round(safeDiv(breakEvenOrdersPerMonth, v.operatingDays), 1),
    monthlyRevenue: last.revenue, // steady-state (month 12)
    monthlyExpenses: last.expenses,
    monthlyProfit: last.profit,
    firstProfitableMonth: firstProfitMonth,
    paybackMonth, // month when cumulative profit recovers the initial investment (null => not within 12 months)
    cashRunwayMonths, // null => month-1 profit is non-negative (no burn)
    cashDepletedInMonth: cashOutMonth,
    month1MonthlyProfit: m1.profit,
    cashAtMonth12: last.cash,
    months,
    milestones: SNAPSHOT_MONTHS.map((t) => ({ month: t, ...months[t - 1] })),
  };
}

// ---------- generic (non-business) model ----------
/**
 * variables: [{ key, label, unit, start, monthlyChangePct: {optimistic, baseline, pessimistic}, min?, max? }]
 * value(t) = start * (1 + rate)^t, clamped to [min, max]. t = 0 is the start.
 */
function normalizeGenericVars(input) {
  const arr = Array.isArray(input) ? input : [];
  return arr
    .filter((x) => x && typeof x.key === 'string' && Number.isFinite(Number(x.start)))
    .map((x) => ({
      key: x.key,
      label: x.label || x.key,
      unit: x.unit || '',
      start: Number(x.start),
      min: Number.isFinite(Number(x.min)) && x.min !== null && x.min !== undefined ? Number(x.min) : null,
      max: Number.isFinite(Number(x.max)) && x.max !== null && x.max !== undefined ? Number(x.max) : null,
      monthlyChangePct: {
        optimistic: num(Number(x.monthlyChangePct?.optimistic)),
        baseline: num(Number(x.monthlyChangePct?.baseline)),
        pessimistic: num(Number(x.monthlyChangePct?.pessimistic)),
      },
    }));
}

function simulateGenericScenario(rawVars, scenarioKey) {
  const vars = normalizeGenericVars(rawVars);
  const months = [];
  for (let t = 1; t <= HORIZON; t++) {
    const row = { month: t };
    for (const v of vars) {
      const rate = v.monthlyChangePct[scenarioKey] / 100;
      let val = v.start * (1 + rate) ** t;
      if (v.min !== null) val = Math.max(v.min, val);
      if (v.max !== null) val = Math.min(v.max, val);
      row[v.key] = round(val, 2);
    }
    months.push(row);
  }
  return {
    model: 'generic',
    metricDefinitions: vars.map((v) => ({ key: v.key, label: v.label, unit: v.unit, start: v.start })),
    months,
    milestones: SNAPSHOT_MONTHS.map((t) => months[t - 1]),
  };
}

// ---------- unified API ----------
/** Run all three scenarios. engine = { model, variables, modifiers? } */
function runAll(engine) {
  const out = {};
  for (const key of SCENARIO_ORDER) {
    out[key] =
      engine.model === 'business'
        ? simulateBusinessScenario(engine.variables, key, engine.modifiers?.[key])
        : simulateGenericScenario(engine.variables, key);
  }
  return out;
}

/** Flat headline metrics used for before/after comparison. */
function headlineMetrics(result) {
  if (result.model === 'business') {
    const keys = [
      'monthlyRevenue', 'monthlyExpenses', 'monthlyProfit', 'breakEvenOrdersPerMonth', 'breakEvenOrdersPerDay',
      'firstProfitableMonth', 'paybackMonth', 'cashRunwayMonths', 'cashAtMonth12', 'startingCash',
    ];
    return Object.fromEntries(keys.map((k) => [k, result[k]]));
  }
  const last = result.months[result.months.length - 1];
  const out = {};
  for (const d of result.metricDefinitions) out[`${d.key}_month12`] = last[d.key];
  return out;
}

/** Recharts-ready data: arrays of flat objects, one row per month. */
function buildCharts(results) {
  const charts = {};
  if (Object.values(results)[0].model === 'business') {
    const series = (field) =>
      Array.from({ length: HORIZON }, (_, i) => {
        const row = { month: i + 1, label: `Month ${i + 1}` };
        for (const k of SCENARIO_ORDER) row[k] = results[k].months[i][field];
        return row;
      });
    charts.revenue = series('revenue');
    charts.profit = series('profit');
    charts.cash = series('cash');
    charts.timeline = SNAPSHOT_MONTHS.map((t) => {
      const row = { month: t, label: `Month ${t}` };
      for (const k of SCENARIO_ORDER) {
        row[`${k}Revenue`] = results[k].months[t - 1].revenue;
        row[`${k}Profit`] = results[k].months[t - 1].profit;
        row[`${k}Cash`] = results[k].months[t - 1].cash;
      }
      return row;
    });
    charts.config = {
      library: 'recharts',
      xKey: 'month',
      series: SCENARIO_ORDER.map((k) => ({ dataKey: k, name: k })),
      unit: 'PKR',
    };
  } else {
    const defs = results.baseline.metricDefinitions;
    for (const d of defs) {
      charts[d.key] = Array.from({ length: HORIZON }, (_, i) => {
        const row = { month: i + 1, label: `Month ${i + 1}` };
        for (const k of SCENARIO_ORDER) row[k] = results[k].months[i][d.key];
        return row;
      });
    }
    charts.timeline = SNAPSHOT_MONTHS.map((t) => {
      const row = { month: t, label: `Month ${t}` };
      for (const k of SCENARIO_ORDER) for (const d of defs) row[`${k}_${d.key}`] = results[k].months[t - 1][d.key];
      return row;
    });
    charts.config = { library: 'recharts', xKey: 'month', series: SCENARIO_ORDER.map((k) => ({ dataKey: k, name: k })), metrics: defs };
  }
  return charts;
}

/** Compare two headline-metric objects. */
function diffMetrics(before, after) {
  const changes = [];
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const b = before[key] ?? null;
    const a = after[key] ?? null;
    if (b === a) continue;
    const delta = typeof a === 'number' && typeof b === 'number' ? round(a - b, 2) : null;
    const pct = delta !== null && b !== 0 ? round((delta / Math.abs(b)) * 100, 1) : null;
    changes.push({ metric: key, before: b, after: a, delta, percentChange: pct });
  }
  return changes;
}

/** Apply changed variables to an engine definition (returns a new engine). */
function applyChanges(engine, changed) {
  if (engine.model === 'business') {
    const known = Object.keys(BUSINESS_DEFAULTS);
    const applied = {};
    const ignored = [];
    const variables = { ...normalizeBusinessVars(engine.variables) };
    for (const [k, val] of Object.entries(changed)) {
      if (known.includes(k) && Number.isFinite(Number(val))) {
        variables[k] = Number(val);
        applied[k] = Number(val);
      } else ignored.push(k);
    }
    return { engine: { ...engine, variables: normalizeBusinessVars(variables) }, applied, ignored };
  }
  const vars = normalizeGenericVars(engine.variables).map((v) => ({ ...v }));
  const applied = {};
  const ignored = [];
  for (const [k, val] of Object.entries(changed)) {
    const target = vars.find((v) => v.key === k);
    if (target && Number.isFinite(Number(val))) {
      target.start = Number(val);
      applied[k] = Number(val);
    } else ignored.push(k);
  }
  return { engine: { ...engine, variables: vars }, applied, ignored };
}

/** Isolated effect of each changed variable (one-at-a-time) on each scenario's headline metrics. */
function variableEffects(engine, changed) {
  const base = runAll(engine);
  const effects = [];
  for (const [k, val] of Object.entries(changed)) {
    const { engine: single, applied } = applyChanges(engine, { [k]: val });
    if (!(k in applied)) continue;
    const res = runAll(single);
    const perScenario = {};
    for (const s of SCENARIO_ORDER) perScenario[s] = diffMetrics(headlineMetrics(base[s]), headlineMetrics(res[s]));
    const previousValue = engine.model === 'business' ? normalizeBusinessVars(engine.variables)[k] : normalizeGenericVars(engine.variables).find((x) => x.key === k)?.start;
    effects.push({ variable: k, previousValue, newValue: applied[k], effects: perScenario });
  }
  return effects;
}

module.exports = {
  HORIZON, SNAPSHOT_MONTHS, SCENARIO_ORDER, BUSINESS_DEFAULTS, BUSINESS_LABELS, BUSINESS_MODIFIERS,
  safeDiv, round, normalizeBusinessVars, normalizeGenericVars,
  simulateBusinessScenario, simulateGenericScenario, runAll, headlineMetrics, buildCharts,
  diffMetrics, applyChanges, variableEffects,
};
