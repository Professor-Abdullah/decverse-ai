import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Sliders,
  Sparkles,
  RotateCcw,
  ArrowRight,
  Zap,
  AlertTriangle,
  FlaskConical,
  TrendingUp,
  TrendingDown,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import ParallelSplitVisual from '../components/ParallelSplitVisual';
import { formatCurrency } from '../data/sampleSimulation';

function MetricDeltaCard({ label, previousVal, currentVal, formatFn, invertGood = false }) {
  const hasPrev = previousVal !== null && previousVal !== undefined;
  const delta = hasPrev && currentVal !== null && currentVal !== undefined ? currentVal - previousVal : 0;
  const changed = hasPrev && Math.abs(delta) > 0.001;
  const isPositiveOutcome = invertGood ? delta < 0 : delta > 0;

  return (
    <div
      className={`rounded-2xl border p-3.5 transition-all ${
        changed
          ? isPositiveOutcome
            ? 'border-emerald-400/40 bg-emerald-500/10 shadow-[0_0_24px_-10px_rgba(16,185,129,0.5)]'
            : 'border-amber-400/40 bg-amber-500/10 shadow-[0_0_24px_-10px_rgba(245,158,11,0.5)]'
          : 'border-white/10 bg-[#050B1C]/80'
      }`}
    >
      <div className="text-[11px] text-slate-400">{label}</div>
      <div className="mt-1 font-mono text-base font-bold text-white">
        {currentVal !== null && currentVal !== undefined ? formatFn(currentVal) : 'N/A'}
      </div>
      {changed ? (
        <div className="mt-1 flex items-center gap-1.5 text-[11px]">
          <span className="text-slate-400 line-through">{formatFn(previousVal)}</span>
          <span
            className={`inline-flex items-center gap-0.5 font-mono font-semibold ${
              isPositiveOutcome ? 'text-emerald-300' : 'text-amber-300'
            }`}
          >
            {delta > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {delta > 0 ? '+' : ''}
            {formatFn(delta)}
          </span>
        </div>
      ) : (
        <div className="mt-1 text-[11px] text-slate-500">Unchanged</div>
      )}
    </div>
  );
}

export default function ControlRoomPage({
  simulation,
  previousWorlds,
  lastWhatIf,
  isSimulatingWhatIf,
  whatIfError,
  isDemoMode,
  onRunWhatIf,
  onEnableDemoMode,
  onNavigate,
}) {
  const variables = simulation?.variables || [];
  const currency = simulation?.currency || 'Rs.';

  const [draftValues, setDraftValues] = useState(() =>
    Object.fromEntries(variables.map((v) => [v.key, v.value]))
  );
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    setDraftValues(Object.fromEntries((simulation?.variables || []).map((v) => [v.key, v.value])));
    setPulseKey((k) => k + 1);
  }, [simulation]);

  const hasPendingEdits = useMemo(
    () => variables.some((v) => Number(draftValues[v.key]) !== Number(v.value)),
    [variables, draftValues]
  );

  const handleResetDefaults = () => {
    const defaults = Object.fromEntries(variables.map((v) => [v.key, v.defaultValue ?? v.value]));
    setDraftValues(defaults);
  };

  const applyRentShockPreset = () => {
    setDraftValues((prev) => ({
      ...prev,
      monthlyRent: 80000,
    }));
  };

  const handleSimulate = () => {
    onRunWhatIf(draftValues);
  };

  // Build chart data comparing World A, World B, World C and Previous World B
  const worlds = simulation?.worlds || [];
  const wA = worlds[0];
  const wB = worlds[1];
  const wC = worlds[2];
  const prevB = previousWorlds?.[1];

  const chartData = useMemo(() => {
    const len = wB?.monthlySeries?.length || 12;
    return Array.from({ length: len }, (_, i) => ({
      month: wB?.monthlySeries?.[i]?.month || `M${i + 1}`,
      Optimistic: wA?.monthlySeries?.[i]?.netProfit ?? 0,
      Baseline: wB?.monthlySeries?.[i]?.netProfit ?? 0,
      Pessimistic: wC?.monthlySeries?.[i]?.netProfit ?? 0,
      PreviousBaseline: prevB?.monthlySeries?.[i]?.netProfit ?? null,
    }));
  }, [wA, wB, wC, prevB]);

  const isBurger = simulation?.decision?.toLowerCase().includes('burger');

  return (
    <div className="relative z-10 mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      {/* Top Bar */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] text-cyan-200">
              <Sliders className="h-3.5 w-3.5" />
              REALITY SIMULATION CONTROL ROOM
            </span>
            {(isDemoMode || simulation?.source === 'demo') && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-mono text-[11px] text-amber-200">
                <FlaskConical className="h-3.5 w-3.5" />
                DEMO ENGINE (BACKEND OFFLINE)
              </span>
            )}
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            Interactive What-If Command Center
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Adjust variables on the left, then click <strong className="text-cyan-200">SIMULATE THIS CHANGE</strong> to recalculate all three worlds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isBurger && (
            <button
              type="button"
              onClick={applyRentShockPreset}
              className="btn-glass border-amber-400/35 bg-amber-500/10 text-xs text-amber-200 hover:bg-amber-500/20"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Preset: Rent Rs. 50K → 80K</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('butterfly')}
            className="btn-glass text-xs"
          >
            <Zap className="h-3.5 w-3.5 text-cyan-300" />
            <span>Butterfly Effect View</span>
          </button>
        </div>
      </div>

      {/* 3-Column Command Center Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* LEFT PANEL: Variable Controls */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-5 xl:col-span-4">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">
                Decision Variables
              </h2>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-300 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-5">
              {variables.map((v) => {
                const currentDraft = Number(draftValues[v.key] ?? v.value);
                const committedVal = Number(v.value);
                const diffFromCommitted = currentDraft - committedVal;
                const isModified = Math.abs(diffFromCommitted) > 0.001;

                return (
                  <div
                    key={v.key}
                    className={`rounded-2xl border p-3.5 transition-all ${
                      isModified
                        ? 'border-cyan-400/45 bg-cyan-500/[0.07]'
                        : 'border-white/10 bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <label
                          htmlFor={`var-${v.key}`}
                          className="text-xs font-semibold text-white sm:text-sm"
                        >
                          {v.label}
                        </label>
                        {v.description && (
                          <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                            {v.description}
                          </p>
                        )}
                      </div>
                      {isModified && (
                        <span className="shrink-0 rounded-full bg-cyan-500/20 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                          Pending
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <input
                        id={`var-${v.key}`}
                        type="range"
                        min={v.min}
                        max={v.max}
                        step={v.step}
                        value={currentDraft}
                        onChange={(e) =>
                          setDraftValues((prev) => ({
                            ...prev,
                            [v.key]: Number(e.target.value),
                          }))
                        }
                        className="rt-slider flex-1"
                      />
                      <div className="flex w-32 items-center rounded-xl border border-white/15 bg-[#040918] px-2.5 py-1.5">
                        <span className="mr-1 font-mono text-[11px] text-slate-400">
                          {v.unit === 'orders/day' || v.unit === 'units/mo' ? '' : v.unit}
                        </span>
                        <input
                          type="number"
                          min={v.min}
                          max={v.max}
                          step={v.step}
                          value={currentDraft}
                          onChange={(e) =>
                            setDraftValues((prev) => ({
                              ...prev,
                              [v.key]: Number(e.target.value),
                            }))
                          }
                          aria-label={`${v.label} numeric input`}
                          className="w-full bg-transparent text-right font-mono text-xs font-semibold text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-400">
                      <span>
                        Active:{' '}
                        {v.unit === 'orders/day' || v.unit === 'units/mo'
                          ? `${committedVal} ${v.unit}`
                          : formatCurrency(committedVal, currency)}
                      </span>
                      {isModified && (
                        <span className="text-cyan-300">
                          {diffFromCommitted > 0 ? '+' : ''}
                          {v.unit === 'orders/day' || v.unit === 'units/mo'
                            ? `${diffFromCommitted} ${v.unit}`
                            : formatCurrency(diffFromCommitted, currency)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={handleSimulate}
              disabled={isSimulatingWhatIf}
              className="btn-glow-primary w-full py-3.5 text-sm disabled:opacity-60"
            >
              {isSimulatingWhatIf ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>RECALCULATING WORLDS...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>SIMULATE THIS CHANGE</span>
                </>
              )}
            </button>
            {hasPendingEdits && !isSimulatingWhatIf && (
              <p className="mt-2 text-center font-mono text-[11px] text-cyan-300">
                Unsimulated variable edits queued — click above to compute results.
              </p>
            )}
          </div>
        </div>

        {/* CENTER PANEL: Animated 3-Path Visual + Charts + Changed Metrics */}
        <div className="flex flex-col gap-5 xl:col-span-5">
          {/* Signature Dynamic Path Split */}
          <ParallelSplitVisual
            decisionText={simulation.decision}
            worlds={worlds}
            currency={currency}
            compact
            pulseKey={pulseKey}
          />

          {/* Highlighted Changed Metrics (Baseline World B Before vs After) */}
          <div className="glass-panel rounded-3xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-white">
                Baseline World Impact (Previous vs New)
              </h3>
              <span className="font-mono text-[11px] text-slate-400">World B Telemetry</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <MetricDeltaCard
                label="Monthly Expenses"
                previousVal={prevB?.metrics?.monthlyExpenses}
                currentVal={wB?.metrics?.monthlyExpenses}
                formatFn={(v) => formatCurrency(v, currency)}
                invertGood
              />
              <MetricDeltaCard
                label="Net Monthly Profit"
                previousVal={prevB?.metrics?.netProfit}
                currentVal={wB?.metrics?.netProfit}
                formatFn={(v) => formatCurrency(v, currency)}
              />
              <MetricDeltaCard
                label="Break-Even Point"
                previousVal={prevB?.metrics?.breakEvenMonths}
                currentVal={wB?.metrics?.breakEvenMonths}
                formatFn={(v) => `${Number(v).toFixed(1)} mo`}
                invertGood
              />
              <MetricDeltaCard
                label="Cash Runway"
                previousVal={prevB?.metrics?.cashRunwayMonths}
                currentVal={wB?.metrics?.cashRunwayMonths}
                formatFn={(v) => `${Number(v).toFixed(1)} mo`}
              />
            </div>
          </div>

          {/* Animated Projection Chart */}
          <div className="glass-panel rounded-3xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-semibold text-white">
                  12-Month Net Profit Projection
                </h3>
                <p className="text-[11px] text-slate-400">
                  All 3 futures {prevB ? '+ dotted previous baseline' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('timeline')}
                className="text-xs font-medium text-cyan-300 hover:text-cyan-200 flex items-center gap-1"
              >
                Full Charts <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickFormatter={(val) => `${Math.round(val / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070D21',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                    formatter={(value) => formatCurrency(value, currency)}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line
                    type="monotone"
                    dataKey="Optimistic"
                    stroke="#34d399"
                    strokeWidth={2.4}
                    dot={false}
                    animationDuration={650}
                  />
                  <Line
                    type="monotone"
                    dataKey="Baseline"
                    stroke="#8b5cf6"
                    strokeWidth={2.6}
                    dot={false}
                    animationDuration={650}
                  />
                  <Line
                    type="monotone"
                    dataKey="Pessimistic"
                    stroke="#f59e0b"
                    strokeWidth={2.2}
                    dot={false}
                    animationDuration={650}
                  />
                  {prevB && (
                    <Line
                      type="monotone"
                      dataKey="PreviousBaseline"
                      name="Prev Baseline"
                      stroke="#64748b"
                      strokeWidth={1.8}
                      strokeDasharray="5 5"
                      dot={false}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: AI Explanation & Insights */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-5 xl:col-span-3">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-300" />
                <h2 className="font-display text-base font-semibold text-white">
                  Simulation Intelligence
                </h2>
              </div>
            </div>

            {whatIfError && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-200">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Live Backend Error</span>
                </div>
                <p className="mt-1.5 text-xs text-rose-200/90">{whatIfError}</p>
                <button
                  type="button"
                  onClick={onEnableDemoMode}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/20 px-3 py-1.5 text-xs font-medium text-amber-100 hover:bg-amber-500/30"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  <span>Switch to Demo Engine</span>
                </button>
              </motion.div>
            )}

            <div className="mt-4 rounded-2xl border border-white/10 bg-[#050B1C]/80 p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                {lastWhatIf
                  ? lastWhatIf.source === 'demo'
                    ? 'Butterfly Effect Explanation (Demo Engine)'
                    : 'AI Butterfly Effect Explanation'
                  : 'Baseline Analysis'}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                {lastWhatIf?.explanation ||
                  simulation.executiveSummary ||
                  'Modify any decision variable and run a What-If simulation to generate a causal Butterfly Effect breakdown.'}
              </p>
            </div>

            {/* Key Insights */}
            <div className="mt-4 space-y-2.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Strategic Insights
              </div>
              {(lastWhatIf?.insights?.length
                ? lastWhatIf.insights
                : simulation.keyTakeaways || []
              ).map((insight, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs leading-relaxed text-slate-300"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-300" />
                  <span>{insight}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => onNavigate('butterfly')}
              className="btn-glass w-full justify-between text-xs"
            >
              <span className="flex items-center gap-2">
                <Zap className="h-3.5 w-3.5 text-amber-300" />
                Visualize Butterfly Effect
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="btn-glass w-full justify-between text-xs"
            >
              <span>Export Full Report</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
