import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Clock, FileText, Sliders } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatCurrency } from '../data/sampleSimulation';
import { getWorldTheme } from '../components/worldThemes';

export default function FutureTimelinePage({ simulation, onNavigate }) {
  const [selectedCheckpoint, setSelectedCheckpoint] = useState('month6');
  const currency = simulation?.currency || 'Rs.';
  const worlds = simulation?.worlds || [];
  const wA = worlds[0];
  const wB = worlds[1];
  const wC = worlds[2];

  const trajectoryData = useMemo(() => {
    const len = wB?.monthlySeries?.length || 12;
    return Array.from({ length: len }, (_, i) => ({
      month: `M${i + 1}`,
      monthNum: i + 1,
      WorldA_Profit: wA?.monthlySeries?.[i]?.netProfit ?? 0,
      WorldB_Profit: wB?.monthlySeries?.[i]?.netProfit ?? 0,
      WorldC_Profit: wC?.monthlySeries?.[i]?.netProfit ?? 0,
      WorldA_Cash: wA?.monthlySeries?.[i]?.cumulativeCash ?? 0,
      WorldB_Cash: wB?.monthlySeries?.[i]?.cumulativeCash ?? 0,
      WorldC_Cash: wC?.monthlySeries?.[i]?.cumulativeCash ?? 0,
    }));
  }, [wA, wB, wC]);

  const milestoneComparisonData = useMemo(() => {
    const indices = [
      { label: 'Month 3', idx: 2 },
      { label: 'Month 6', idx: 5 },
      { label: 'Month 12', idx: 11 },
    ];
    return indices.map(({ label, idx }) => ({
      checkpoint: label,
      'World A (Optimistic)': wA?.monthlySeries?.[idx]?.netProfit ?? 0,
      'World B (Baseline)': wB?.monthlySeries?.[idx]?.netProfit ?? 0,
      'World C (Pessimistic)': wC?.monthlySeries?.[idx]?.netProfit ?? 0,
    }));
  }, [wA, wB, wC]);

  const checkpoints = [
    { key: 'month3', label: 'Month 3' },
    { key: 'month6', label: 'Month 6' },
    { key: 'month12', label: 'Month 12' },
  ];

  return (
    <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-violet-500/15 px-3 py-1 font-mono text-[11px] text-violet-200">
            <TrendingUp className="h-3.5 w-3.5" />
            TEMPORAL DIVERGENCE — MONTH 3 / 6 / 12
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-4xl">
            Future Timeline Matrix
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Track how Optimistic, Baseline, and Pessimistic worlds diverge across Month 3, Month 6, and Month 12.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('control-room')}
            className="btn-glass text-xs sm:text-sm"
          >
            <Sliders className="h-4 w-4 text-cyan-300" />
            <span>Tune Variables</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="btn-glow-primary py-2.5 text-xs sm:text-sm"
          >
            <FileText className="h-4 w-4" />
            <span>View Full Report</span>
          </button>
        </div>
      </div>

      {/* Checkpoint Selector + Milestone Cards */}
      <div className="mb-8 glass-panel rounded-3xl p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-cyan-300" />
            <h2 className="font-display text-base font-semibold text-white">
              Horizon Checkpoint Inspector
            </h2>
          </div>

          <div className="flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
            {checkpoints.map((cp) => (
              <button
                key={cp.key}
                type="button"
                onClick={() => setSelectedCheckpoint(cp.key)}
                className={`rounded-lg px-3.5 py-1.5 font-mono text-xs font-medium transition-all ${
                  selectedCheckpoint === cp.key
                    ? 'bg-gradient-to-r from-cyan-500/30 to-violet-500/30 text-white border border-cyan-400/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cp.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {worlds.map((world, idx) => {
            const theme = getWorldTheme(world.id, idx);
            const tp = world.timeline?.[selectedCheckpoint] || {};
            return (
              <motion.div
                key={`${world.id}-${selectedCheckpoint}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl border p-4 bg-gradient-to-b ${theme.bgGradient} ${theme.borderClass}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${theme.badgeClass}`}>
                    {world.code}
                  </span>
                  <span className="font-mono text-xs text-slate-300">{tp.label}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-[11px] text-slate-400">Net Profit/mo</div>
                    <div className="font-mono text-sm font-bold text-white">
                      {formatCurrency(tp.netProfit ?? 0, currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Cash Position</div>
                    <div className="font-mono text-sm font-bold text-cyan-200">
                      {formatCurrency(tp.cumulativeCash ?? 0, currency)}
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">{tp.summary}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Charts Grid: Line Chart + Area Chart + Comparison Bar Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. LINE CHART */}
        <div className="glass-panel rounded-3xl p-6">
          <div className="mb-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
              Line Chart
            </span>
            <h3 className="font-display text-lg font-semibold text-white">
              Monthly Net Profit Trajectory (M1–M12)
            </h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trajectoryData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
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
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="WorldA_Profit"
                  name="World A (Optimistic)"
                  stroke="#34d399"
                  strokeWidth={2.5}
                  dot={{ r: 2.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="WorldB_Profit"
                  name="World B (Baseline)"
                  stroke="#8b5cf6"
                  strokeWidth={2.5}
                  dot={{ r: 2.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="WorldC_Profit"
                  name="World C (Pessimistic)"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  dot={{ r: 2.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. AREA CHART */}
        <div className="glass-panel rounded-3xl p-6">
          <div className="mb-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-violet-300">
              Area Chart
            </span>
            <h3 className="font-display text-lg font-semibold text-white">
              Cumulative Cash Reserve Envelope
            </h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trajectoryData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradA" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradB" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradC" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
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
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area
                  type="monotone"
                  dataKey="WorldA_Cash"
                  name="World A Cash"
                  stroke="#34d399"
                  fill="url(#gradA)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="WorldB_Cash"
                  name="World B Cash"
                  stroke="#8b5cf6"
                  fill="url(#gradB)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="WorldC_Cash"
                  name="World C Cash"
                  stroke="#f59e0b"
                  fill="url(#gradC)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. COMPARISON CHART (Month 3, Month 6, Month 12) */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-2">
          <div className="mb-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
              Comparison Chart
            </span>
            <h3 className="font-display text-lg font-semibold text-white">
              Month 3 vs Month 6 vs Month 12 Side-by-Side Net Profit
            </h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={milestoneComparisonData}
                margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
              >
                <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" />
                <XAxis dataKey="checkpoint" stroke="#cbd5e1" fontSize={12} />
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
                <Bar dataKey="World A (Optimistic)" fill="#34d399" radius={[6, 6, 0, 0]} />
                <Bar dataKey="World B (Baseline)" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="World C (Pessimistic)" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
