export const BURGER_EXAMPLE_DECISION = {
  decision: 'I want to open a burger business in Lahore with Rs. 500,000.',
  category: 'Business',
  budget: '500000',
  currency: 'Rs.',
  timeHorizon: '12 months',
  context:
    'Cloud kitchen + compact takeaway counter near Gulberg / Johar Town targeting university students and late-night food delivery orders via Foodpanda and direct WhatsApp.',
};

export const LANDING_EXAMPLES = [
  {
    id: 'burger-lahore',
    title: 'Lahore Smash Burger Venture',
    category: 'Business',
    decision: 'I want to open a burger business in Lahore with Rs. 500,000.',
    budget: '500000',
    currency: 'Rs.',
    timeHorizon: '12 months',
    context:
      'Compact cloud kitchen + takeaway spot in Lahore focusing on smash burgers, loaded fries, and Foodpanda + direct WhatsApp delivery.',
    preview: {
      optimistic: '+Rs. 198K/mo profit',
      baseline: '7.2 mo break-even',
      pessimistic: '4.1 mo runway risk',
    },
  },
  {
    id: 'ai-saas-leap',
    title: 'Quit Job for AI SaaS Startup',
    category: 'Startup',
    decision:
      'Should I leave my full-time engineering role to build an AI workflow SaaS with $18,000 in savings?',
    budget: '18000',
    currency: '$',
    timeHorizon: '12 months',
    context:
      'Solo founder with 2 early design partners interested in paid pilots at $299/mo.',
    preview: {
      optimistic: '$14.5K MRR by M12',
      baseline: '9 mo runway',
      pessimistic: 'Savings depleted M7',
    },
  },
  {
    id: 'masters-abroad',
    title: 'MSc in Data Science Abroad',
    category: 'Education',
    decision:
      'Take a partial loan of $25,000 to pursue a 12-month MSc in Data Science in Germany.',
    budget: '25000',
    currency: '$',
    timeHorizon: '12 months',
    context:
      'Targeting part-time working student roles (20 hrs/wk) and post-study EU AI engineering placement.',
    preview: {
      optimistic: '2.4x salary jump',
      baseline: '11 mo debt payback',
      pessimistic: 'Delayed placement',
    },
  },
];

export function formatCurrency(amount, currency = 'Rs.') {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return `${currency} 0`;
  }
  const num = Number(amount);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  const formatted = Math.round(abs).toLocaleString('en-US');
  return currency === '$' ? `${sign}$${formatted}` : `${sign}${currency} ${formatted}`;
}

function buildMonthlyCurve({
  currency,
  dailyDemand,
  sellingPrice,
  rent,
  marketing,
  initialInvestment,
  cogsRatio,
  otherFixed,
  worldMultiplier,
  rampCurve,
}) {
  const months = [];
  const workingReserve = Math.max(initialInvestment * 0.36, 90000);
  let cumulativeCash = workingReserve;
  let cumulativeNet = -initialInvestment;

  for (let m = 1; m <= 12; m++) {
    const ramp = rampCurve[m - 1] ?? 1;
    const effectiveDemand = Math.max(
      8,
      Math.round(dailyDemand * worldMultiplier.demand * ramp)
    );
    const monthlyOrders = effectiveDemand * 30;
    const effectivePrice = Math.round(sellingPrice * worldMultiplier.price);
    const revenue = monthlyOrders * effectivePrice;
    const cogs = Math.round(revenue * cogsRatio);
    const fixedCosts = Math.round(
      rent + marketing * worldMultiplier.marketing + otherFixed
    );
    const expenses = cogs + fixedCosts;
    const netProfit = revenue - expenses;
    cumulativeCash += netProfit;
    cumulativeNet += netProfit;

    months.push({
      month: `M${m}`,
      monthNumber: m,
      label: `Month ${m}`,
      ordersPerDay: effectiveDemand,
      revenue,
      expenses,
      netProfit,
      cumulativeCash,
      cumulativeNet,
      currency,
    });
  }
  return months;
}

export function computeBurgerWhatIfWorlds(variablesMap, currency = 'Rs.') {
  const rent = Number(variablesMap.monthlyRent ?? 50000);
  const price = Number(variablesMap.sellingPrice ?? 650);
  const marketing = Number(variablesMap.marketingBudget ?? 25000);
  const demand = Number(variablesMap.customerDemand ?? 35);
  const investment = Number(variablesMap.initialInvestment ?? 500000);

  // Marketing lift factor (diminishing returns beyond Rs. 25,000 baseline)
  const marketingLift = 1 + Math.tanh((marketing - 25000) / 55000) * 0.22;
  // Price elasticity: higher prices gently dampen demand, lower prices gently stimulate
  const priceElasticity = Math.max(0.62, Math.min(1.28, Math.pow(650 / Math.max(price, 250), 0.55)));
  const adjustedDemand = Math.max(10, demand * marketingLift * priceElasticity);

  const configs = [
    {
      id: 'worldA',
      code: 'WORLD A',
      title: 'Optimistic Future',
      subtitle: 'Viral traction & high repeat order velocity',
      theme: 'optimistic',
      probability: Math.min(48, Math.max(18, Math.round(28 + (marketing - 25000) / 5000 - (rent - 50000) / 15000))),
      cogsRatio: 0.45,
      otherFixed: 195000,
      worldMultiplier: { demand: 1.38, price: 1.03, marketing: 1.0 },
      rampCurve: [0.85, 0.96, 1.08, 1.15, 1.2, 1.24, 1.28, 1.32, 1.35, 1.38, 1.42, 1.46],
      description:
        'Strong word-of-mouth in Gulberg and Johar Town plus high Foodpanda ratings push daily ticket volume 38% above baseline while combo upsells boost average order value.',
      assumptions: [
        '4.7+ delivery platform rating drives organic top-3 placement',
        '32% repeat customer rate via direct WhatsApp ordering (0% commission)',
        `Monthly rent locked at ${formatCurrency(rent, currency)} with zero mid-year hikes`,
        'Combo fries & drink attach rate reaches 58% of orders',
      ],
      risks: [
        'Kitchen prep bottleneck during 9 PM–1 AM weekend rush hours',
        'Beef patty & cheese supplier price volatility (+8–12% seasonal spike)',
        'Copycat smash burger stalls opening within a 2 km radius',
      ],
      opportunities: [
        'Launch second late-night cloud kitchen shift or DHA pop-up by Month 9',
        'Shift 40% of Foodpanda buyers onto direct zero-commission WhatsApp loyalty channel',
        'Corporate lunch box partnerships with nearby IT offices',
      ],
    },
    {
      id: 'worldB',
      code: 'WORLD B',
      title: 'Baseline Future',
      subtitle: 'Steady execution & predictable unit economics',
      theme: 'baseline',
      probability: 49,
      cogsRatio: 0.48,
      otherFixed: 210000,
      worldMultiplier: { demand: 1.0, price: 1.0, marketing: 1.0 },
      rampCurve: [0.76, 0.88, 0.96, 1.0, 1.02, 1.05, 1.07, 1.08, 1.1, 1.12, 1.13, 1.15],
      description:
        'Operations stabilize by Month 3 with healthy gross margins, balanced dine-away and delivery mix, and steady recovery of your initial capital inside the first year.',
      assumptions: [
        `Baseline demand averages ${Math.round(adjustedDemand)} orders/day at ${formatCurrency(price, currency)}`,
        `Fixed overhead anchored by ${formatCurrency(rent, currency)} rent + ${formatCurrency(marketing, currency)} marketing`,
        'Foodpanda accounts for ~60% of volume; direct takeaway covers 40%',
        'Staff retention stays stable with 2 kitchen cooks + 1 counter lead',
      ],
      risks: [
        'Aggregator commission increases (22%–28%) squeezing net margin per order',
        'Unexpected generator fuel or commercial electricity tariff adjustments',
        'Slower weekday lunch traffic requiring targeted promotional bundles',
      ],
      opportunities: [
        'Introduce high-margin loaded fries and signature shakes (+68% gross margin)',
        'University hostel late-night bundle drops from 11 PM to 2 AM',
        'Negotiate bulk bun & poultry contracts after Month 4 to trim COGS by 4%',
      ],
    },
    {
      id: 'worldC',
      code: 'WORLD C',
      title: 'Pessimistic Future',
      subtitle: 'Demand softness & fixed-cost compression',
      theme: 'pessimistic',
      probability: Math.max(14, Math.min(44, Math.round(23 + (rent - 50000) / 8000 - (marketing - 25000) / 10000))),
      cogsRatio: 0.52,
      otherFixed: 220000,
      worldMultiplier: { demand: 0.72, price: 0.96, marketing: 1.05 },
      rampCurve: [0.64, 0.72, 0.78, 0.82, 0.84, 0.86, 0.85, 0.87, 0.88, 0.9, 0.91, 0.92],
      description:
        'Higher customer acquisition cost, aggressive local discounting, and elevated fixed overhead compress margins, forcing tight cash discipline to prevent working-capital depletion.',
      assumptions: [
        'Initial brand discovery lags; paid ads yield lower ROAS than projected',
        'Heavy discounting required on delivery apps reduces net ticket value by 4%',
        'Higher food waste (6% spoilage) elevates effective COGS to 52%',
        `Overhead burden (${formatCurrency(rent, currency)} rent) absorbs early gross margin`,
      ],
      risks: [
        'Cash reserve squeeze between Months 3–6 if daily orders stay below 26/day',
        'Equipment repair or lease renewal deposit shock',
        'Price-sensitive student segment churning once launch discounts expire',
      ],
      opportunities: [
        'Pivot daytime hours to B2B office catering to utilize idle grill capacity',
        'Trim menu SKUs by 35% to eliminate perishable spoilage and speed ticket times',
        'Renegotiate revenue-share ghost kitchen space to cut fixed rent burden',
      ],
    },
  ];

  const worlds = configs.map((cfg) => {
    const curve = buildMonthlyCurve({
      currency,
      dailyDemand: adjustedDemand,
      sellingPrice: price,
      rent,
      marketing,
      initialInvestment: investment,
      cogsRatio: cfg.cogsRatio,
      otherFixed: cfg.otherFixed,
      worldMultiplier: cfg.worldMultiplier,
      rampCurve: cfg.rampCurve,
    });

    // Steady-state reference at Month 4–6 average for clean decision metrics
    const steady = curve[3]; // Month 4 represents stabilized baseline post-launch ramp
    const m3 = curve[2];
    const m6 = curve[5];
    const m12 = curve[11];

    const monthlyExpenses = steady.expenses;
    const monthlyRevenue = steady.revenue;
    const netProfit = steady.netProfit;

    const breakEvenMonths =
      netProfit > 0 ? Number((investment / netProfit).toFixed(1)) : null;

    const workingReserve = Math.max(investment * 0.36, 90000);
    // Cash runway: if profitable, runway reflects stress buffer coverage (months fixed costs covered + margin safety); if negative, exact months until reserve hits 0
    const fixedMonthly = Math.round(rent + marketing * cfg.worldMultiplier.marketing + cfg.otherFixed);
    const cashRunwayMonths =
      netProfit >= 0
        ? Number(
            Math.max(
              3.5,
              Math.min(24, (workingReserve / Math.max(fixedMonthly * 0.14, 18000)) * (1 + netProfit / 160000))
            ).toFixed(1)
          )
        : Number(Math.max(1.2, workingReserve / Math.abs(netProfit)).toFixed(1));

    const yearOneNet = curve.reduce((acc, row) => acc + row.netProfit, 0);
    const roiPercent = Math.round((yearOneNet / Math.max(investment, 1)) * 100);

    return {
      id: cfg.id,
      code: cfg.code,
      title: cfg.title,
      subtitle: cfg.subtitle,
      theme: cfg.theme,
      probability: cfg.probability,
      description: cfg.description,
      assumptions: cfg.assumptions,
      risks: cfg.risks,
      opportunities: cfg.opportunities,
      metrics: {
        monthlyRevenue,
        monthlyExpenses,
        netProfit,
        breakEvenMonths,
        cashRunwayMonths,
        dailyOrders: steady.ordersPerDay,
        yearOneNet,
        roiPercent,
      },
      timeline: {
        month3: {
          label: 'Month 3',
          summary:
            cfg.id === 'worldA'
              ? `Surpassing ${m3.ordersPerDay} orders/day with strong repeat delivery traction.`
              : cfg.id === 'worldB'
              ? `Reaching operational rhythm at ${m3.ordersPerDay} orders/day with positive cash flow.`
              : `Facing slower ramp at ${m3.ordersPerDay} orders/day; tight burn monitoring required.`,
          revenue: m3.revenue,
          expenses: m3.expenses,
          netProfit: m3.netProfit,
          cumulativeCash: m3.cumulativeCash,
        },
        month6: {
          label: 'Month 6',
          summary:
            cfg.id === 'worldA'
              ? `Cumulative cash reaches ${formatCurrency(m6.cumulativeCash, currency)}; ready to expand direct fleet.`
              : cfg.id === 'worldB'
              ? `Stable ${formatCurrency(m6.netProfit, currency)}/mo profit; supplier bulk discounts kick in.`
              : `Menu optimization stabilizing burn; net position at ${formatCurrency(m6.netProfit, currency)}/mo.`,
          revenue: m6.revenue,
          expenses: m6.expenses,
          netProfit: m6.netProfit,
          cumulativeCash: m6.cumulativeCash,
        },
        month12: {
          label: 'Month 12',
          summary:
            cfg.id === 'worldA'
              ? `Full capital recovered with ${formatCurrency(yearOneNet, currency)} Year-1 net profit.`
              : cfg.id === 'worldB'
              ? `Sustainable profitable operation generating ${formatCurrency(m12.netProfit, currency)}/mo.`
              : `Survival depends on controlling fixed costs; Year-1 net at ${formatCurrency(yearOneNet, currency)}.`,
          revenue: m12.revenue,
          expenses: m12.expenses,
          netProfit: m12.netProfit,
          cumulativeCash: m12.cumulativeCash,
        },
      },
      monthlySeries: curve,
    };
  });

  return worlds;
}

export function createBurgerSampleSimulation(decisionInput = BURGER_EXAMPLE_DECISION) {
  const initialInvestment = Number(decisionInput?.budget) || 500000;
  const currency = decisionInput?.currency || 'Rs.';

  const variables = [
    {
      key: 'monthlyRent',
      label: 'Monthly Rent',
      unit: currency,
      value: 50000,
      defaultValue: 50000,
      min: 20000,
      max: 150000,
      step: 5000,
      description: 'Kitchen space lease & commercial frontage fee in Lahore.',
    },
    {
      key: 'sellingPrice',
      label: 'Selling Price (Avg Ticket)',
      unit: currency,
      value: 650,
      defaultValue: 650,
      min: 400,
      max: 1200,
      step: 25,
      description: 'Average combo order price (smash burger + fries).',
    },
    {
      key: 'marketingBudget',
      label: 'Marketing Budget',
      unit: currency,
      value: 25000,
      defaultValue: 25000,
      min: 5000,
      max: 100000,
      step: 5000,
      description: 'Instagram reels, food blogger seeding & Foodpanda sponsored ads.',
    },
    {
      key: 'customerDemand',
      label: 'Customer Demand (Orders/Day)',
      unit: 'orders/day',
      value: 35,
      defaultValue: 35,
      min: 15,
      max: 90,
      step: 1,
      description: 'Expected daily burger orders across takeaway and delivery.',
    },
    {
      key: 'initialInvestment',
      label: 'Initial Investment',
      unit: currency,
      value: initialInvestment,
      defaultValue: initialInvestment,
      min: 250000,
      max: 1500000,
      step: 25000,
      description: 'Total upfront capital for grill setup, branding & reserve.',
    },
  ];

  const varMap = Object.fromEntries(variables.map((v) => [v.key, v.value]));
  const worlds = computeBurgerWhatIfWorlds(varMap, currency);

  return {
    id: `sim-demo-${Date.now()}`,
    source: 'demo',
    decision: decisionInput?.decision || BURGER_EXAMPLE_DECISION.decision,
    category: decisionInput?.category || 'Business',
    budget: initialInvestment,
    currency,
    timeHorizon: decisionInput?.timeHorizon || '12 months',
    context: decisionInput?.context || BURGER_EXAMPLE_DECISION.context,
    executiveSummary:
      'Launching a smash burger venture in Lahore with Rs. 500,000 is viable through a lean cloud-kitchen + takeaway model. Because Rs. 320,000 goes into kitchen equipment and branding, your Rs. 180,000 working-capital buffer makes fixed monthly rent and delivery platform fees your highest-leverage survival variables.',
    startingAssumptions: [
      `Upfront capital of ${formatCurrency(initialInvestment, currency)} split 64% setup / 36% liquidity reserve`,
      'Average combo price of Rs. 650 with ~48% baseline COGS & packaging cost',
      'Commercial rent anchored at Rs. 50,000/month in a high-density delivery zone',
      'Target baseline demand of 35 orders/day stabilizing by Month 4',
    ],
    variables,
    worlds,
    keyTakeaways: [
      'Fixed rent sensitivity is nonlinear: every Rs. 10,000 increase in monthly rent delays capital payback by ~1.5 months.',
      'Moving 30% of orders from Foodpanda (25% fee) to direct WhatsApp ordering boosts net profit faster than raising menu prices.',
      'Protect at least Rs. 150,000 in cash reserve for Months 1–3 ramp-up volatility.',
    ],
    createdAt: new Date().toISOString(),
  };
}

export function createGenericDemoSimulation(decisionInput) {
  const rawText = (decisionInput?.decision || '').toLowerCase();
  if (rawText.includes('burger') || rawText.includes('lahore') || rawText.includes('restaurant')) {
    return createBurgerSampleSimulation(decisionInput);
  }

  const budgetNum = Math.max(1000, Number(String(decisionInput?.budget || '50000').replace(/[^\d.]/g, '')) || 50000);
  const currency = decisionInput?.currency || (budgetNum >= 100000 ? 'Rs.' : '$');
  const category = decisionInput?.category || 'Business';

  const baseMonthlyCost = Math.round(budgetNum * 0.12);
  const baseSellingValue = currency === '$' ? 150 : 2500;
  const baseDemand = 30;

  const variables = [
    {
      key: 'monthlyRent',
      label: 'Monthly Fixed Overhead',
      unit: currency,
      value: Math.round(baseMonthlyCost * 0.45),
      defaultValue: Math.round(baseMonthlyCost * 0.45),
      min: Math.round(baseMonthlyCost * 0.15),
      max: Math.round(baseMonthlyCost * 1.4),
      step: Math.max(50, Math.round(baseMonthlyCost * 0.05)),
      description: 'Core recurring monthly commitment (space, tools, or living cost).',
    },
    {
      key: 'sellingPrice',
      label: 'Unit Value / Output Rate',
      unit: currency,
      value: baseSellingValue,
      defaultValue: baseSellingValue,
      min: Math.round(baseSellingValue * 0.4),
      max: Math.round(baseSellingValue * 2.2),
      step: Math.max(10, Math.round(baseSellingValue * 0.05)),
      description: 'Expected revenue or value generated per unit/milestone.',
    },
    {
      key: 'marketingBudget',
      label: 'Growth / Acquisition Spend',
      unit: currency,
      value: Math.round(baseMonthlyCost * 0.2),
      defaultValue: Math.round(baseMonthlyCost * 0.2),
      min: 0,
      max: Math.round(baseMonthlyCost * 0.8),
      step: Math.max(25, Math.round(baseMonthlyCost * 0.04)),
      description: 'Monthly investment into outreach, skill building, or distribution.',
    },
    {
      key: 'customerDemand',
      label: 'Monthly Volume / Velocity',
      unit: 'units/mo',
      value: baseDemand,
      defaultValue: baseDemand,
      min: 10,
      max: 90,
      step: 2,
      description: 'Expected monthly conversion, client, or output velocity.',
    },
    {
      key: 'initialInvestment',
      label: 'Starting Capital',
      unit: currency,
      value: budgetNum,
      defaultValue: budgetNum,
      min: Math.round(budgetNum * 0.4),
      max: Math.round(budgetNum * 2.5),
      step: Math.max(500, Math.round(budgetNum * 0.05)),
      description: 'Available upfront budget allocated to this decision.',
    },
  ];

  const varMap = Object.fromEntries(variables.map((v) => [v.key, v.value]));
  const worlds = computeGenericWhatIfWorlds(varMap, currency, category);

  return {
    id: `sim-demo-${Date.now()}`,
    source: 'demo',
    decision: decisionInput?.decision || 'Strategic Decision Simulation',
    category,
    budget: budgetNum,
    currency,
    timeHorizon: decisionInput?.timeHorizon || '12 months',
    context: decisionInput?.context || 'Evaluated using DECVERSE AI offline demo simulation model.',
    executiveSummary: `Demo simulation generated for your ${category} decision over ${
      decisionInput?.timeHorizon || '12 months'
    } with ${formatCurrency(budgetNum, currency)} starting capital. Connect the live backend to replace demo projections with AI-tailored domain modeling.`,
    startingAssumptions: [
      `Starting capital allocated: ${formatCurrency(budgetNum, currency)}`,
      `Evaluation horizon: ${decisionInput?.timeHorizon || '12 months'}`,
      `Category dynamics modeled for ${category}`,
      'Demo mode uses deterministic sensitivity modeling (backend offline fallback)',
    ],
    variables,
    worlds,
    keyTakeaways: [
      'Early fixed commitments have the strongest multiplier on cash runway in Months 1–6.',
      'Increasing unit value or conversion efficiency outperforms raw capital injection.',
      'Use the Control Room to stress-test downside overhead spikes before committing.',
    ],
    createdAt: new Date().toISOString(),
  };
}

export function computeGenericWhatIfWorlds(varMap, currency = '$', category = 'Business') {
  const overhead = Number(varMap.monthlyRent ?? 2500);
  const unitValue = Number(varMap.sellingPrice ?? 150);
  const growthSpend = Number(varMap.marketingBudget ?? 1000);
  const velocity = Number(varMap.customerDemand ?? 30);
  const capital = Number(varMap.initialInvestment ?? 50000);

  const scenarios = [
    {
      id: 'worldA',
      code: 'WORLD A',
      title: 'Optimistic Future',
      subtitle: 'Accelerated traction & compounding upside',
      theme: 'optimistic',
      probability: 31,
      mult: 1.38,
      costFactor: 0.34,
      description: `Strong execution and favorable ${category.toLowerCase()} tailwinds unlock rapid momentum and high net margin expansion by Month 4.`,
      assumptions: [
        'Velocity outperforms baseline by +38% through organic referrals',
        'Variable execution costs stay lean at 34% of revenue',
        'Capital reserve stays intact for strategic scaling',
      ],
      risks: [
        'Capacity strain during rapid Q3 growth',
        'Competitor response to early market share gains',
      ],
      opportunities: [
        'Reinvest surplus cash flow into compounding growth channels',
        'Lock in favorable long-term partnerships from a position of strength',
      ],
    },
    {
      id: 'worldB',
      code: 'WORLD B',
      title: 'Baseline Future',
      subtitle: 'Balanced trajectory & steady payback',
      theme: 'baseline',
      probability: 47,
      mult: 1.0,
      costFactor: 0.42,
      description: `Steady progress matching expected ${category.toLowerCase()} benchmarks with manageable risk and predictable capital recovery.`,
      assumptions: [
        `Monthly velocity averages ${Math.round(velocity)} units at ${formatCurrency(unitValue, currency)}`,
        `Fixed overhead held steady at ${formatCurrency(overhead, currency)}/mo`,
        'Consistent execution across the 12-month horizon',
      ],
      risks: [
        'Moderate sensitivity to unexpected fixed-cost inflation',
        'Slower ramp during seasonal dips in Month 2 and Month 7',
      ],
      opportunities: [
        'Optimize variable costs by 5–8% once volume stabilizes',
        'Introduce higher-tier offerings to lift unit economics',
      ],
    },
    {
      id: 'worldC',
      code: 'WORLD C',
      title: 'Pessimistic Future',
      subtitle: 'Headwinds & compressed cash runway',
      theme: 'pessimistic',
      probability: 22,
      mult: 0.7,
      costFactor: 0.5,
      description: `Slower adoption and elevated overhead put pressure on liquidity, requiring proactive pivots before Month 6.`,
      assumptions: [
        'Demand settles 30% below baseline expectations',
        'Higher friction increases variable delivery cost to 50%',
        'Fixed overhead consumes a larger share of monthly inflow',
      ],
      risks: [
        'Runway compression if unit economics are not adjusted early',
        'Delayed payback extending beyond the 12-month target',
      ],
      opportunities: [
        'Trim non-essential overhead early to double runway',
        'Pivot toward highest-margin core segment',
      ],
    },
  ];

  return scenarios.map((sc) => {
    const curve = [];
    let cash = Math.max(capital * 0.45, overhead * 4);
    for (let m = 1; m <= 12; m++) {
      const ramp = 0.72 + (m / 12) * 0.42;
      const rev = Math.round(velocity * sc.mult * ramp * unitValue);
      const exp = Math.round(overhead + growthSpend + rev * sc.costFactor);
      const net = rev - exp;
      cash += net;
      curve.push({
        month: `M${m}`,
        monthNumber: m,
        label: `Month ${m}`,
        revenue: rev,
        expenses: exp,
        netProfit: net,
        cumulativeCash: cash,
      });
    }
    const steady = curve[3];
    const breakEvenMonths =
      steady.netProfit > 0 ? Number((capital / steady.netProfit).toFixed(1)) : null;
    const cashRunwayMonths =
      steady.netProfit >= 0
        ? Number(Math.min(24, 6 + steady.netProfit / Math.max(overhead, 100) * 2.5).toFixed(1))
        : Number(Math.max(1.5, (capital * 0.45) / Math.abs(steady.netProfit)).toFixed(1));
    const yearOneNet = curve.reduce((a, b) => a + b.netProfit, 0);

    return {
      id: sc.id,
      code: sc.code,
      title: sc.title,
      subtitle: sc.subtitle,
      theme: sc.theme,
      probability: sc.probability,
      description: sc.description,
      assumptions: sc.assumptions,
      risks: sc.risks,
      opportunities: sc.opportunities,
      metrics: {
        monthlyRevenue: steady.revenue,
        monthlyExpenses: steady.expenses,
        netProfit: steady.netProfit,
        breakEvenMonths,
        cashRunwayMonths,
        yearOneNet,
        roiPercent: Math.round((yearOneNet / Math.max(capital, 1)) * 100),
      },
      timeline: {
        month3: {
          label: 'Month 3',
          summary: `Monthly net at ${formatCurrency(curve[2].netProfit, currency)} with ${formatCurrency(curve[2].cumulativeCash, currency)} reserve.`,
          ...curve[2],
        },
        month6: {
          label: 'Month 6',
          summary: `Mid-horizon checkpoint: ${formatCurrency(curve[5].revenue, currency)} revenue and ${formatCurrency(curve[5].netProfit, currency)} net.`,
          ...curve[5],
        },
        month12: {
          label: 'Month 12',
          summary: `Year-end run rate reaches ${formatCurrency(curve[11].netProfit, currency)}/mo (${formatCurrency(yearOneNet, currency)} cumulative).`,
          ...curve[11],
        },
      },
      monthlySeries: curve,
    };
  });
}

export function runDemoWhatIf(currentSimulation, updatedVarMap) {
  const isBurger =
    currentSimulation.decision.toLowerCase().includes('burger') ||
    currentSimulation.variables.some((v) => v.key === 'sellingPrice' && v.defaultValue === 650);

  const newWorlds = isBurger
    ? computeBurgerWhatIfWorlds(updatedVarMap, currentSimulation.currency)
    : computeGenericWhatIfWorlds(
        updatedVarMap,
        currentSimulation.currency,
        currentSimulation.category
      );

  const prevBase = currentSimulation.worlds.find((w) => w.id === 'worldB') || currentSimulation.worlds[1];
  const nextBase = newWorlds.find((w) => w.id === 'worldB') || newWorlds[1];

  const changedVars = currentSimulation.variables
    .filter((v) => Number(updatedVarMap[v.key]) !== Number(v.value))
    .map((v) => ({
      key: v.key,
      label: v.label,
      unit: v.unit,
      before: Number(v.value),
      after: Number(updatedVarMap[v.key]),
    }));

  const expenseDelta = nextBase.metrics.monthlyExpenses - prevBase.metrics.monthlyExpenses;
  const profitDelta = nextBase.metrics.netProfit - prevBase.metrics.netProfit;
  const runwayDelta = Number(
    (nextBase.metrics.cashRunwayMonths - prevBase.metrics.cashRunwayMonths).toFixed(1)
  );
  const breakEvenDelta =
    nextBase.metrics.breakEvenMonths && prevBase.metrics.breakEvenMonths
      ? Number((nextBase.metrics.breakEvenMonths - prevBase.metrics.breakEvenMonths).toFixed(1))
      : null;

  const primaryChange = changedVars[0] || {
    label: 'Monthly Rent',
    before: 50000,
    after: 80000,
    unit: currentSimulation.currency,
  };

  const currency = currentSimulation.currency;
  const explanation =
    changedVars.length === 0
      ? 'No variable values changed from the active baseline.'
      : `[Demo Engine] Adjusting ${primaryChange.label} from ${formatCurrency(
          primaryChange.before,
          currency
        )} to ${formatCurrency(primaryChange.after, currency)} shifts baseline monthly expenses by ${
          expenseDelta >= 0 ? '+' : ''
        }${formatCurrency(expenseDelta, currency)} and net profit by ${
          profitDelta >= 0 ? '+' : ''
        }${formatCurrency(profitDelta, currency)}/mo. Because profit compounds across 12 months, your cash runway shifts by ${
          runwayDelta >= 0 ? '+' : ''
        }${runwayDelta} months${
          breakEvenDelta !== null
            ? ` and break-even moves by ${breakEvenDelta >= 0 ? '+' : ''}${breakEvenDelta} months`
            : ''
        }.`;

  return {
    source: 'demo',
    worlds: newWorlds,
    explanation,
    butterflySummary: {
      changedVariables: changedVars,
      impacts: {
        monthlyExpenses: {
          before: prevBase.metrics.monthlyExpenses,
          after: nextBase.metrics.monthlyExpenses,
          delta: expenseDelta,
        },
        netProfit: {
          before: prevBase.metrics.netProfit,
          after: nextBase.metrics.netProfit,
          delta: profitDelta,
        },
        breakEvenMonths: {
          before: prevBase.metrics.breakEvenMonths,
          after: nextBase.metrics.breakEvenMonths,
          delta: breakEvenDelta,
        },
        cashRunwayMonths: {
          before: prevBase.metrics.cashRunwayMonths,
          after: nextBase.metrics.cashRunwayMonths,
          delta: runwayDelta,
        },
      },
    },
    insights: [
      profitDelta < 0
        ? `Margin compression alert: Baseline monthly profit declined by ${formatCurrency(
            Math.abs(profitDelta),
            currency
          )}. Consider offsetting via higher combo pricing or direct-channel orders.`
        : `Positive leverage detected: Baseline monthly profit improved by ${formatCurrency(
            profitDelta,
            currency
          )}, strengthening your resilience across all three worlds.`,
      nextBase.metrics.cashRunwayMonths < 6
        ? `Runway warning: Baseline runway compressed to ${nextBase.metrics.cashRunwayMonths} months — below the 6-month safety threshold.`
        : `Healthy liquidity: Baseline runway stands at ${nextBase.metrics.cashRunwayMonths} months.`,
    ],
  };
}
