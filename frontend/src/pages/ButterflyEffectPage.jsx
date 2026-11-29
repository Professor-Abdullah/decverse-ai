import React from 'react';
import { motion } from 'framer-motion';
import {
  Zap,
  ArrowRight,
  Sliders,
  TrendingUp,
  TrendingDown,
  FlaskConical,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatCurrency } from '../data/sampleSimulation';

export default function ButterflyEffectPage({
  simulation,
  whatIfHistory,
  isDemoMode,
  onTriggerRentDemoShock,
  onNavigate,
}) {
  const currency = simulation?.currency || 'Rs.';
  const latestExperiment = whatIfHistory?.[0] || null;

  // Use latest real/demo experiment if present; otherwise compute an explicit preview for Monthly Rent 50k -> 80k on demo or guide user
  const hasExperiment = Boolean(latestExperiment?.butterflySummary);

  const changeVar = latestExperiment?.butterflySummary?.changedVariables?.[0] || {
    label: 'Monthly Rent',
    before: 50000,
    after: 80000,
    unit: currency,
  };

  const baseMetrics = simulation?.worlds?.[1]?.metrics || {};
  const impacts = latestExperiment?.butterflySummary?.impacts || {
    monthlyExpenses: {
      before: baseMetrics.monthlyExpenses ?? 612600,
      after: (baseMetrics.monthlyExpenses ?? 612600) + 30000,
      delta: 30000,
    },
    netProfit: {
      before: baseMetrics.netProfit ?? 69900,
      after: (baseMetrics.netProfit ?? 69900) - 30000,
      delta: -30000,
    },
    breakEvenMonths: {
      before: baseMetrics.breakEvenMonths ?? 7.2,
      after: baseMetrics.breakEvenMonths ? Number((baseMetrics.breakEvenMonths + 5.3).toFixed(1)) : 12.5,
      delta: 5.3,
    },
    cashRunwayMonths: {
      before: baseMetrics.cashRunwayMonths ?? 9.5,
      after: Number(Math.max(2, (baseMetrics.cashRunwayMonths ?? 9.5) - 3.7).toFixed(1)),
      delta: -3.7,
    },
  };

  const impactCards = [
    {
      id: 'expenses',
      title: 'Monthly Expenses',
      before: formatCurrency(impacts.monthlyExpenses?.before, currency),
      after: formatCurrency(impacts.monthlyExpenses?.after, currency),
      deltaVal: impacts.monthlyExpenses?.delta ?? 0,
      deltaLabel: `${(impacts.monthlyExpenses?.delta ?? 0) >= 0 ? '+' : ''}${formatCurrency(
        impacts.monthlyExpenses?.delta ?? 0,
        currency
      )}`,
      isGood: (impacts.monthlyExpenses?.delta ?? 0) <= 0,
      yTarget: 46,
    },
    {
      id: 'profit',
      title: 'Net Profit',
      before: formatCurrency(impacts.netProfit?.before, currency),
      after: formatCurrency(impacts.netProfit?.after, currency),
      deltaVal: impacts.netProfit?.delta ?? 0,
      deltaLabel: `${(impacts.netProfit?.delta ?? 0) >= 0 ? '+' : ''}${formatCurrency(
        impacts.netProfit?.delta ?? 0,
        currency
      )}`,
      isGood: (impacts.netProfit?.delta ?? 0) >= 0,
      yTarget: 122,
    },
    {
      id: 'breakeven',
      title: 'Break-Even Point',
      before: impacts.breakEvenMonths?.before ? `${impacts.breakEvenMonths.before} mo` : 'N/A',
      after: impacts.breakEvenMonths?.after ? `${impacts.breakEvenMonths.after} mo` : 'N/A',
      deltaVal: impacts.breakEvenMonths?.delta ?? 0,
      deltaLabel:
        impacts.breakEvenMonths?.delta !== null && impacts.breakEvenMonths?.delta !== undefined
          ? `${impacts.breakEvenMonths.delta >= 0 ? '+' : ''}${impacts.breakEvenMonths.delta} mo`
          : 'N/A',
      isGood: (impacts.breakEvenMonths?.delta ?? 0) <= 0,
      yTarget: 198,
    },
    {
      id: 'runway',
      title: 'Cash Runway',
      before: `${impacts.cashRunwayMonths?.before ?? 0} mo`,
      after: `${impacts.cashRunwayMonths?.after ?? 0} mo`,
      deltaVal: impacts.cashRunwayMonths?.delta ?? 0,
      deltaLabel: `${(impacts.cashRunwayMonths?.delta ?? 0) >= 0 ? '+' : ''}${
        impacts.cashRunwayMonths?.delta ?? 0
      } mo`,
      isGood: (impacts.cashRunwayMonths?.delta ?? 0) >= 0,
      yTarget: 274,
    },
  ];

  const barData = [
    {
      metric: 'Monthly Expenses',
      Before: Math.round(impacts.monthlyExpenses?.before ?? 0),
      After: Math.round(impacts.monthlyExpenses?.after ?? 0),
    },
    {
      metric: 'Net Profit',
      Before: Math.round(impacts.netProfit?.before ?? 0),
      After: Math.round(impacts.netProfit?.after ?? 0),
    },
  ];

  return (
    <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 font-mono text-[11px] text-amber-200">
              <Zap className="h-3.5 w-3.5" />
              CAUSAL RIPPLE ENGINE
            </span>
            {!hasExperiment && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] text-cyan-200">
                <FlaskConical className="h-3.5 w-3.5" />
                ILLUSTRATIVE RENT SHOCK PREVIEW (Rs. 50,000 → Rs. 80,000)
              </span>
            )}
            {(isDemoMode || simulation?.source === 'demo') && hasExperiment && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-mono text-[11px] text-amber-200">
                DEMO SIMULATION RESULT
              </span>
            )}
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-4xl">
            The Butterfly Effect
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            See how a single variable shift cascades into expenses, profit, break-even timeline, and cash runway.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!hasExperiment && (
            <button
              type="button"
              onClick={onTriggerRentDemoShock}
              className="btn-glow-primary py-2.5 text-xs sm:text-sm"
            >
              <Zap className="h-4 w-4" />
              <span>Run Live Rent Shock (50K → 80K)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('control-room')}
            className="btn-glass text-xs sm:text-sm"
          >
            <Sliders className="h-4 w-4 text-cyan-300" />
            <span>Test Another Variable</span>
          </button>
        </div>
      </div>

      {/* Main Animated Connecting Lines Ripple Diagram */}
      <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute left-1/4 top-0 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* LEFT: Trigger Before / After Node */}
          <div className="lg:col-span-4">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-3xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/15 via-[#09122B] to-violet-500/15 p-6 shadow-[0_0_40px_-14px_rgba(34,211,238,0.6)]"
            >
              <div className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
                Trigger Variable Shift
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-white">
                {changeVar.label}
              </h2>

              <div className="mt-5 space-y-3">
                <div className="rounded-2xl border border-white/10 bg-[#040918]/80 p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Before
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-slate-200">
                    {changeVar.unit === 'orders/day' || changeVar.unit === 'units/mo'
                      ? `${changeVar.before} ${changeVar.unit}`
                      : formatCurrency(changeVar.before, currency)}
                  </div>
                </div>

                <div className="flex justify-center">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full border border-cyan-400/40 bg-cyan-500/20 text-cyan-200">
                    <ArrowRight className="h-3.5 w-3.5 rotate-90" />
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                    After
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-white">
                    {changeVar.unit === 'orders/day' || changeVar.unit === 'units/mo'
                      ? `${changeVar.after} ${changeVar.unit}`
                      : formatCurrency(changeVar.after, currency)}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* CENTER: Animated SVG Connecting Lines */}
          <div className="hidden lg:block lg:col-span-3">
            <svg viewBox="0 0 220 320" className="h-80 w-full" fill="none">
              <defs>
                <filter id="butterflyGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {impactCards.map((card, idx) => {
                const pathD = `M 8 160 C 90 160, 120 ${card.yTarget}, 212 ${card.yTarget}`;
                const strokeColor = card.isGood ? '#34d399' : '#f59e0b';
                return (
                  <g key={card.id}>
                    <motion.path
                      d={pathD}
                      stroke={strokeColor}
                      strokeWidth="2.5"
                      strokeOpacity="0.85"
                      filter="url(#butterflyGlow)"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.8, delay: idx * 0.12 }}
                    />
                    <circle r="3.5" fill="#ffffff" filter="url(#butterflyGlow)">
                      <animateMotion
                        dur={`${2.1 + idx * 0.35}s`}
                        repeatCount="indefinite"
                        path={pathD}
                      />
                    </circle>
                    <circle cx="212" cy={card.yTarget} r="5" fill={strokeColor} />
                  </g>
                );
              })}

              <circle cx="8" cy="160" r="7" fill="#22d3ee" stroke="#ffffff" strokeWidth="2" />
            </svg>
          </div>

          {/* RIGHT: 4 Downstream Comparison Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {impactCards.map((card, idx) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.08 }}
                className={`flex items-center justify-between gap-4 rounded-2xl border p-4 ${
                  card.isGood
                    ? 'border-emerald-400/35 bg-emerald-500/[0.07]'
                    : 'border-amber-400/35 bg-amber-500/[0.07]'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold text-white">{card.title}</div>
                  <div className="mt-1 flex items-center gap-2 font-mono text-xs">
                    <span className="text-slate-400">{card.before}</span>
                    <ArrowRight className="h-3 w-3 text-slate-500" />
                    <span className="font-bold text-white">{card.after}</span>
                  </div>
                </div>

                <div
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
                    card.isGood
                      ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                      : 'border-amber-400/35 bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {card.deltaVal >= 0 ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" />
                  )}
                  <span>{card.deltaLabel}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Causal Explanation */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Causal Ripple Breakdown</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
            {latestExperiment?.explanation ||
              `Increasing ${changeVar.label} from ${formatCurrency(
                changeVar.before,
                currency
              )} to ${formatCurrency(
                changeVar.after,
                currency
              )} adds immediate fixed monthly burn, compressing net monthly profit and extending the time needed to recover your upfront capital while shortening your safety cash runway.`}
          </p>
        </div>
      </div>

      {/* Before vs After Bar Chart */}
      <div className="mt-6 glass-panel rounded-3xl p-6">
        <h3 className="font-display text-base font-semibold text-white">
          Financial Magnitude Comparison (Before vs After)
        </h3>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" />
              <XAxis dataKey="metric" stroke="#94a3b8" fontSize={12} />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickFormatter={(v) => `${Math.round(v / 1000)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#070D21',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
                formatter={(val) => formatCurrency(val, currency)}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Before" fill="#38bdf8" radius={[8, 8, 0, 0]} />
              <Bar dataKey="After" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
