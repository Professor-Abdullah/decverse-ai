'use strict';
const eng = require('./simulation-engine');
const { assemble } = require('./scenario-builder');

const DEMO_ID = 'demo-123';
const LABEL =
  'ILLUSTRATIVE DEMO DATA: all figures are made-up assumptions for a hypothetical burger shop in Lahore, not market research or predictions.';

const narratives = {
  optimistic: {
    name: 'Optimistic: Local Favourite',
    description: 'The shop builds a loyal following quickly through good word of mouth, delivery apps and a sharp menu.',
    keyAssumptions: [
      'Steady-state demand is about 25% above the baseline of 35 orders/day.',
      'Food cost is about 5% lower than baseline through supplier deals.',
      'Customers reach steady-state volume 1 month sooner than baseline.',
    ],
    risks: ['Rapid growth may strain kitchen capacity and quality.', 'Competitors may copy the menu.'],
    opportunities: ['Delivery-app listings', 'Catering and corporate orders', 'Second outlet after month 12'],
    reasoning: 'A strong location and consistent quality compound through repeat customers, so demand ramps faster and margins improve.',
  },
  baseline: {
    name: 'Baseline: Steady Grind',
    description: 'Demand grows gradually to a moderate level; the shop covers its costs after a few months.',
    keyAssumptions: [
      'About 35 orders/day at steady state, Rs. 600 average order.',
      'Food cost is 40% of revenue.',
      'Five-month ramp-up from 35% of steady-state demand.',
    ],
    risks: ['Foot traffic can be seasonal.', 'Rent or ingredient prices can rise.'],
    opportunities: ['Combo deals to raise order value', 'Loyalty discounts'],
    reasoning: 'Typical small food outlets need several months to build a customer base, so profit appears after the ramp-up.',
  },
  pessimistic: {
    name: 'Pessimistic: Slow Start',
    description: 'Demand stays well below plan and costs run higher, which strains the cash reserve.',
    keyAssumptions: [
      'Steady-state demand is about 35% below baseline.',
      'Food cost is about 10% higher than baseline; fixed costs about 10% higher.',
      'Ramp-up takes 2 months longer than baseline.',
    ],
    risks: ['Cash may run out before the shop becomes profitable.', 'Competition from nearby outlets.'],
    opportunities: ['Menu simplification to cut waste', 'Pivot to delivery-only to cut rent'],
    reasoning: 'Weak location fit or poor marketing slows customer growth while fixed costs keep running.',
  },
};

const interactiveVariables = Object.entries(eng.BUSINESS_DEFAULTS)
  .filter(([k]) => !['referenceMarketing', 'marketingElasticity'].includes(k))
  .map(([key, value]) => {
    const ranges = {
      budget: [200000, 1500000, 10000], setupCost: [100000, 800000, 10000], rent: [30000, 300000, 5000],
      staffCost: [50000, 400000, 5000], utilities: [5000, 80000, 1000], marketingBudget: [0, 100000, 1000],
      avgOrderValue: [300, 2000, 50], ordersPerDay: [10, 150, 5], operatingDays: [20, 31, 1],
      cogsPct: [0.2, 0.7, 0.01], rampStartPct: [0.1, 1, 0.05], rampMonths: [1, 10, 1],
    };
    const [min, max, step] = ranges[key];
    return { key, ...eng.BUSINESS_LABELS[key], value, min, max, step };
  });

function buildDemo() {
  const engine = { model: 'business', variables: eng.normalizeBusinessVars({}), modifiers: eng.BUSINESS_MODIFIERS };
  const built = assemble({ decisionId: DEMO_ID, eng: engine, narratives, currency: 'Rs.' });
  return {
    decisionId: DEMO_ID,
    product: 'DECVERSE AI',
    tagline: 'One Decision. Multiple Universes.',
    illustrative: true,
    notice: LABEL,
    decision: 'Launch a burger business in Lahore with Rs. 500,000 capital.',
    category: 'business',
    currency: 'Rs.',
    engine,
    interactiveVariables,
    scenarios: built.scenarios,
    charts: built.charts,
    disclaimer: 'Illustrative simulation only. Not a guaranteed prediction.',
    _narratives: narratives,
  };
}

module.exports = { buildDemo, DEMO_ID };
