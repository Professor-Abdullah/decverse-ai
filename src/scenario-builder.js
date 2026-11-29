'use strict';
const engine = require('./simulation-engine');

const LABELS = { optimistic: 'A', baseline: 'B', pessimistic: 'C' };
const DISCLAIMER = 'These are simulated scenarios based on stated assumptions, not guaranteed predictions.';

const fmt = (n, cur) => (n === null || n === undefined ? 'n/a' : `${cur} ${Math.round(n).toLocaleString('en-US')}`);

function businessOutcomes(r, cur) {
  const out = [];
  out.push(`Steady-state (month 12) monthly revenue of about ${fmt(r.monthlyRevenue, cur)} against expenses of ${fmt(r.monthlyExpenses, cur)}.`);
  out.push(r.monthlyProfit >= 0 ? `Monthly profit of about ${fmt(r.monthlyProfit, cur)} by month 12.` : `Monthly loss of about ${fmt(-r.monthlyProfit, cur)} by month 12.`);
  out.push(r.firstProfitableMonth ? `Monthly break-even reached in month ${r.firstProfitableMonth}.` : 'Monthly break-even is not reached within 12 months.');
  out.push(r.paybackMonth ? `Initial investment recovered in month ${r.paybackMonth}.` : 'Initial investment is not fully recovered within 12 months.');
  out.push(r.cashDepletedInMonth ? `Cash runs out in month ${r.cashDepletedInMonth} unless extra funding is found.` : `Cash stays positive through month 12 (${fmt(r.cashAtMonth12, cur)}).`);
  return out;
}

function businessTimeline(r, cur) {
  return r.milestones.map((m) => ({
    month: m.month,
    revenue: m.revenue, expenses: m.expenses, profit: m.profit, cash: m.cash,
    summary: `Month ${m.month}: revenue ${fmt(m.revenue, cur)}, profit/loss ${fmt(m.profit, cur)}, cash ${fmt(m.cash, cur)}.`,
  }));
}

function businessMetrics(r) {
  return {
    initialInvestment: r.initialInvestment,
    startingCash: r.startingCash,
    monthlyRevenue: r.monthlyRevenue,
    monthlyExpenses: r.monthlyExpenses,
    monthlyProfit: r.monthlyProfit,
    fixedCostsPerMonth: r.fixedCostsPerMonth,
    contributionMarginPerOrder: r.contributionMarginPerOrder,
    breakEvenOrdersPerMonth: r.breakEvenOrdersPerMonth,
    breakEvenOrdersPerDay: r.breakEvenOrdersPerDay,
    breakEvenMonth: r.firstProfitableMonth,
    paybackMonth: r.paybackMonth,
    cashRunwayMonths: r.cashRunwayMonths,
    cashAtMonth12: r.cashAtMonth12,
  };
}

function genericOutcomes(r) {
  const last = r.months[r.months.length - 1];
  return r.metricDefinitions.map((d) => `${d.label}: ${d.start} ${d.unit} today -> about ${last[d.key]} ${d.unit} at month 12.`);
}

function genericTimeline(r) {
  return r.milestones.map((m) => ({
    month: m.month,
    values: Object.fromEntries(r.metricDefinitions.map((d) => [d.key, m[d.key]])),
    summary: `Month ${m.month}: ` + r.metricDefinitions.map((d) => `${d.label} ${m[d.key]} ${d.unit}`).join('; ') + '.',
  }));
}

function genericMetrics(r) {
  const last = r.months[r.months.length - 1];
  return Object.fromEntries(r.metricDefinitions.map((d) => [d.key, { label: d.label, unit: d.unit, start: d.start, month3: r.months[2][d.key], month6: r.months[5][d.key], month12: last[d.key] }]));
}

/**
 * Assemble the public scenario objects from engine results + narrative text.
 * narratives: { optimistic, baseline, pessimistic } each {name, description, keyAssumptions, risks, opportunities, reasoning}
 */
function assemble({ decisionId, eng, narratives, currency = 'PKR' }) {
  const results = engine.runAll(eng);
  const scenarios = engine.SCENARIO_ORDER.map((key) => {
    const r = results[key];
    const n = narratives[key];
    const isBiz = r.model === 'business';
    return {
      id: `${decisionId}-${key}`,
      key,
      label: LABELS[key],
      name: n.name,
      description: n.description,
      keyAssumptions: n.keyAssumptions,
      projectedOutcomes: isBiz ? businessOutcomes(r, currency) : genericOutcomes(r),
      risks: n.risks,
      opportunities: n.opportunities,
      timeline: isBiz ? businessTimeline(r, currency) : genericTimeline(r),
      metrics: isBiz ? businessMetrics(r) : genericMetrics(r),
      monthlyProjections: r.months,
      reasoning: n.reasoning,
    };
  });
  return { scenarios, results, charts: engine.buildCharts(results) };
}

/** Template narratives used when Gemini is unavailable (business model only). */
function fallbackNarratives(decision) {
  const base = (name, tone, mult) => ({
    name,
    description: `${tone} outcome for: "${decision}". Numbers come from the deterministic simulation engine.`,
    keyAssumptions: [
      `Customer demand is ${mult.demand * 100}% of the baseline demand assumption.`,
      `Cost of goods is ${mult.cogs * 100}% of the baseline cost ratio.`,
      `Fixed costs are ${mult.fixedCosts * 100}% of the baseline; ramp-up changes by ${mult.rampMonths} month(s).`,
    ],
    risks: ['Demand may differ from assumptions.', 'Input costs and rent can change.'],
    opportunities: ['Repeat customers and delivery channels could raise demand.'],
    reasoning: 'Generated from fixed scenario multipliers (AI narrative unavailable).',
  });
  const M = engine.BUSINESS_MODIFIERS;
  return {
    optimistic: base('Optimistic Future', 'Favourable', M.optimistic),
    baseline: base('Baseline Future', 'Typical', M.baseline),
    pessimistic: base('Pessimistic Future', 'Difficult', M.pessimistic),
  };
}

module.exports = { assemble, fallbackNarratives, DISCLAIMER, LABELS, fmt };
