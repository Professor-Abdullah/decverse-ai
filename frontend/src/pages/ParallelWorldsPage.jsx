import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ShieldAlert,
  TrendingUp,
  Clock,
  CheckCircle2,
  X,
  Sliders,
  Zap,
  ArrowUpRight,
  FlaskConical,
} from 'lucide-react';
import ParallelSplitVisual from '../components/ParallelSplitVisual';
import { getWorldTheme } from '../components/worldThemes';
import { formatCurrency } from '../data/sampleSimulation';

export default function ParallelWorldsPage({
  simulation,
  onNavigate,
  isDemoMode,
}) {
  const [selectedWorldId, setSelectedWorldId] = useState(null);

  if (!simulation) return null;

  const currency = simulation.currency || 'Rs.';
  const worlds = simulation.worlds || [];
  const selectedWorld = worlds.find((w) => w.id === selectedWorldId) || null;
  const selectedTheme = selectedWorld
    ? getWorldTheme(selectedWorld.id, worlds.indexOf(selectedWorld))
    : null;

  return (
    <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-cyan-200">
              {simulation.category}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] text-slate-300">
              Horizon: {simulation.timeHorizon}
            </span>
            {(isDemoMode || simulation.source === 'demo') && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-mono text-[11px] text-amber-200">
                <FlaskConical className="h-3 w-3" />
                DEMO SAMPLE SIMULATION
              </span>
            )}
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold text-white sm:text-4xl">
            Parallel Worlds Divergence
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-300">
            {simulation.executiveSummary ||
              `Three distinct futures simulated for: "${simulation.decision}"`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('control-room')}
            className="btn-glow-primary py-2.5 text-xs sm:text-sm"
          >
            <Sliders className="h-4 w-4" />
            <span>Open Control Room</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('timeline')}
            className="btn-glass text-xs sm:text-sm"
          >
            <TrendingUp className="h-4 w-4 text-cyan-300" />
            <span>Compare Timelines</span>
          </button>
        </div>
      </div>

      {/* Signature 3-Path Splitting Visual */}
      <div className="mb-8">
        <ParallelSplitVisual
          decisionText={simulation.decision}
          worlds={worlds}
          currency={currency}
          compact
          onSelectWorld={(id) => setSelectedWorldId(id)}
        />
      </div>

      {/* Three Scenario Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {worlds.map((world, idx) => {
          const theme = getWorldTheme(world.id, idx);
          const m = world.metrics || {};

          return (
            <motion.div
              key={world.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => setSelectedWorldId(world.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setSelectedWorldId(world.id);
              }}
              className={`glass-panel group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1 ${theme.borderClass} ${theme.glowClass}`}
            >
              {/* Top Gradient Sheen */}
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${theme.bgGradient}`}
              />

              <div className="relative">
                {/* Code & Probability */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold tracking-wider ${theme.badgeClass}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${theme.dotClass}`} />
                    {world.code || theme.code}
                  </span>
                  <span className="font-mono text-xs text-slate-300">
                    {world.probability}% probability
                  </span>
                </div>

                {/* Title & Description */}
                <h2
                  className={`mt-4 bg-gradient-to-r ${theme.gradientText} bg-clip-text font-display text-2xl font-bold text-transparent`}
                >
                  {world.title}
                </h2>
                {world.subtitle && (
                  <p className="mt-0.5 text-xs font-medium text-slate-400">{world.subtitle}</p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{world.description}</p>

                {/* Main Metrics Grid */}
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border border-white/10 bg-[#050B1C]/80 p-3">
                    <div className="text-[11px] text-slate-400">Net Monthly Profit</div>
                    <div
                      className={`mt-0.5 font-mono text-sm font-bold ${
                        m.netProfit >= 0 ? 'text-white' : 'text-rose-300'
                      }`}
                    >
                      {formatCurrency(m.netProfit, currency)}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#050B1C]/80 p-3">
                    <div className="text-[11px] text-slate-400">Monthly Revenue</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-white">
                      {formatCurrency(m.monthlyRevenue, currency)}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#050B1C]/80 p-3">
                    <div className="text-[11px] text-slate-400">Break-Even Point</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-slate-100">
                      {m.breakEvenMonths ? `${m.breakEvenMonths} mo` : 'Not in 12m'}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#050B1C]/80 p-3">
                    <div className="text-[11px] text-slate-400">Cash Runway</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-slate-100">
                      {m.cashRunwayMonths} mo
                    </div>
                  </div>
                </div>

                {/* Key Assumptions Preview */}
                <div className="mt-5">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Core Assumptions</span>
                  </div>
                  <ul className="mt-2 space-y-1.5">
                    {(world.assumptions || []).slice(0, 2).map((a, i) => (
                      <li key={i} className="text-xs leading-relaxed text-slate-300">
                        • {a}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Risks & Opportunities Preview */}
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/10 pt-4">
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-rose-300/90">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>Primary Risk</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300 line-clamp-2">
                      {world.risks?.[0] || 'Execution variance'}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-300/90">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Top Opportunity</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300 line-clamp-2">
                      {world.opportunities?.[0] || 'Margin optimization'}
                    </p>
                  </div>
                </div>

                {/* Timeline Snapshot */}
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    <Clock className="h-3 w-3" />
                    <span>Timeline Checkpoints</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    {['month3', 'month6', 'month12'].map((k, tIdx) => (
                      <div key={k}>
                        <div className="font-mono text-[10px] text-slate-400">
                          M{[3, 6, 12][tIdx]}
                        </div>
                        <div className="font-mono font-semibold text-slate-100">
                          {formatCurrency(world.timeline?.[k]?.netProfit ?? 0, currency)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clickable Footer */}
              <div className="relative mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold text-cyan-300">
                <span>Inspect Full World Details</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Full World Detail Modal */}
      <AnimatePresence>
        {selectedWorld && selectedTheme && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedWorldId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className={`glass-panel relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border p-6 sm:p-8 ${selectedTheme.borderClass}`}
            >
              <button
                type="button"
                onClick={() => setSelectedWorldId(null)}
                aria-label="Close world details"
                className="absolute right-5 top-5 rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs font-semibold ${selectedTheme.badgeClass}`}
              >
                <span className={`h-2 w-2 rounded-full ${selectedTheme.dotClass}`} />
                {selectedWorld.code} — {selectedWorld.probability}% Probability
              </span>

              <h2
                className={`mt-3 bg-gradient-to-r ${selectedTheme.gradientText} bg-clip-text font-display text-3xl font-bold text-transparent`}
              >
                {selectedWorld.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {selectedWorld.description}
              </p>

              {/* Complete Metrics Row */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="text-xs text-slate-400">Monthly Revenue</div>
                  <div className="mt-1 font-mono text-base font-bold text-white">
                    {formatCurrency(selectedWorld.metrics.monthlyRevenue, currency)}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="text-xs text-slate-400">Monthly Expenses</div>
                  <div className="mt-1 font-mono text-base font-bold text-white">
                    {formatCurrency(selectedWorld.metrics.monthlyExpenses, currency)}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="text-xs text-slate-400">Net Monthly Profit</div>
                  <div className="mt-1 font-mono text-base font-bold text-cyan-200">
                    {formatCurrency(selectedWorld.metrics.netProfit, currency)}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="text-xs text-slate-400">Break-Even Point</div>
                  <div className="mt-1 font-mono text-base font-bold text-white">
                    {selectedWorld.metrics.breakEvenMonths
                      ? `${selectedWorld.metrics.breakEvenMonths} months`
                      : 'Beyond 12 mo'}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="text-xs text-slate-400">Cash Runway</div>
                  <div className="mt-1 font-mono text-base font-bold text-white">
                    {selectedWorld.metrics.cashRunwayMonths} months
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="text-xs text-slate-400">Year-1 Net Outcome</div>
                  <div className="mt-1 font-mono text-base font-bold text-emerald-300">
                    {formatCurrency(selectedWorld.metrics.yearOneNet, currency)}
                  </div>
                </div>
              </div>

              {/* Assumptions, Risks, Opportunities */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-cyan-300">
                    Assumptions
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300">
                    {(selectedWorld.assumptions || []).map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.04] p-4">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-rose-300">
                    Key Risks
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300">
                    {(selectedWorld.risks || []).map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-emerald-300">
                    Opportunities
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300">
                    {(selectedWorld.opportunities || []).map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Timeline Milestones */}
              <div className="mt-6">
                <h4 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  Timeline Progression
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {['month3', 'month6', 'month12'].map((k) => {
                    const tp = selectedWorld.timeline?.[k];
                    if (!tp) return null;
                    return (
                      <div key={k} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-semibold text-cyan-300">
                            {tp.label}
                          </span>
                          <span className="font-mono text-xs text-white">
                            {formatCurrency(tp.netProfit, currency)}/mo
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-slate-300">{tp.summary}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Modal Actions */}
              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedWorldId(null);
                    onNavigate('butterfly');
                  }}
                  className="btn-glass text-xs"
                >
                  <Zap className="h-3.5 w-3.5 text-amber-300" />
                  <span>Inspect Butterfly Effect</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedWorldId(null);
                    onNavigate('control-room');
                  }}
                  className="btn-glow-primary py-2.5 text-xs"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>Modify Variables in Control Room</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
