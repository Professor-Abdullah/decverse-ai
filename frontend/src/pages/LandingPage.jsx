import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  GitBranch,
  Sliders,
  Zap,
  TrendingUp,
  FileText,
  Play,
  ShieldCheck,
  Cpu,
} from 'lucide-react';
import ParallelSplitVisual from '../components/ParallelSplitVisual';
import { LANDING_EXAMPLES } from '../data/sampleSimulation';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Define Your Decision',
    desc: 'Enter any high-stakes business, career, financial, or startup move with your budget and horizon.',
    icon: Cpu,
    accent: 'text-cyan-300 border-cyan-400/30 bg-cyan-500/10',
  },
  {
    step: '02',
    title: 'Split Into 3 Parallel Worlds',
    desc: 'DECVERSE AI models Optimistic, Baseline, and Pessimistic futures with assumptions, risks, and timelines.',
    icon: GitBranch,
    accent: 'text-violet-300 border-violet-400/30 bg-violet-500/10',
  },
  {
    step: '03',
    title: 'Stress-Test in Control Room',
    desc: 'Drag rent, pricing, demand, or budget sliders to witness real-time Butterfly Effect ripples.',
    icon: Sliders,
    accent: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10',
  },
  {
    step: '04',
    title: 'Export Decision Intelligence',
    desc: 'Compare Month 3, 6, and 12 trajectories and download a polished strategic report.',
    icon: FileText,
    accent: 'text-amber-300 border-amber-400/30 bg-amber-500/10',
  },
];

export default function LandingPage({
  onStartSimulate,
  onSelectExample,
  onLaunchBurgerDemo,
  hasSimulation,
  onContinueSession,
}) {
  return (
    <div className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      {/* HERO SECTION */}
      <section className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            <span>DECVERSE AI — Parallel Future Simulator</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="font-display text-4xl font-bold leading-[1.06] tracking-tight sm:text-6xl lg:text-[4.25rem]"
          >
            <span className="text-gradient-primary">One Decision.</span>
            <br />
            <span className="text-gradient-electric">Multiple Universes.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            Explore the consequences of your decisions before reality makes them permanent.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <button
              type="button"
              onClick={onStartSimulate}
              className="btn-glow-primary text-sm tracking-wide sm:text-base"
            >
              <span>SIMULATE MY FUTURE</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onLaunchBurgerDemo}
              className="btn-glass py-3.5 text-sm"
            >
              <Play className="h-4 w-4 text-cyan-300" />
              <span>Try Lahore Burger Sample</span>
            </button>

            {hasSimulation && (
              <button
                type="button"
                onClick={onContinueSession}
                className="btn-glass border-violet-400/35 bg-violet-500/10 py-3.5 text-sm text-violet-200 hover:bg-violet-500/20"
              >
                <GitBranch className="h-4 w-4" />
                <span>Resume Active Universe</span>
              </button>
            )}
          </motion.div>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>3-World Sensitivity Modeling</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-cyan-400" />
              <span>Real-Time Butterfly Ripples</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-violet-400" />
              <span>Month 3 / 6 / 12 Projections</span>
            </div>
          </div>
        </div>

        {/* Animated Parallel Universe Visual + Floating Scenario Cards */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative lg:col-span-6"
        >
          <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-cyan-500/15 via-violet-500/10 to-emerald-500/10 blur-2xl" />

          <ParallelSplitVisual
            decisionText="Open a burger business in Lahore with Rs. 500,000"
            compact={false}
          />

          {/* Floating Scenario Cards */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
              className="glass-panel rounded-xl border-emerald-400/25 p-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-emerald-300">WORLD A</span>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              </div>
              <div className="mt-1 text-xs font-semibold text-white">Viral Breakout</div>
              <div className="mt-0.5 font-mono text-[11px] text-emerald-300">+Rs. 198K / mo</div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              className="glass-panel rounded-xl border-violet-400/25 p-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-violet-300">WORLD B</span>
                <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_8px_#a78bfa]" />
              </div>
              <div className="mt-1 text-xs font-semibold text-white">Steady Payback</div>
              <div className="mt-0.5 font-mono text-[11px] text-violet-300">7.2 mo break-even</div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.1, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
              className="glass-panel rounded-xl border-amber-400/25 p-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-amber-300">WORLD C</span>
                <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />
              </div>
              <div className="mt-1 text-xs font-semibold text-white">Cost Squeeze</div>
              <div className="mt-0.5 font-mono text-[11px] text-amber-300">4.1 mo cash alert</div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* EXAMPLE DECISIONS */}
      <section className="mt-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-400">
              Instant Scenarios
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Example Decisions Ready to Simulate
            </h2>
          </div>
          <button
            type="button"
            onClick={onStartSimulate}
            className="text-xs font-medium text-cyan-300 hover:text-cyan-200 flex items-center gap-1"
          >
            Enter custom decision <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {LANDING_EXAMPLES.map((ex, idx) => (
            <motion.button
              type="button"
              key={ex.id}
              onClick={() => onSelectExample(ex)}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
              className="glass-panel-hover group flex flex-col justify-between rounded-2xl p-5 text-left"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                    {ex.category}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{ex.timeHorizon}</span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-white group-hover:text-cyan-200 transition-colors">
                  {ex.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  &ldquo;{ex.decision}&rdquo;
                </p>
              </div>

              <div className="mt-5 border-t border-white/10 pt-3">
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div>
                    <div className="text-emerald-400/80 font-mono">World A</div>
                    <div className="font-medium text-slate-200 truncate">{ex.preview.optimistic}</div>
                  </div>
                  <div>
                    <div className="text-violet-400/80 font-mono">World B</div>
                    <div className="font-medium text-slate-200 truncate">{ex.preview.baseline}</div>
                  </div>
                  <div>
                    <div className="text-amber-400/80 font-mono">World C</div>
                    <div className="font-medium text-slate-200 truncate">{ex.preview.pessimistic}</div>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                  <span>Load into Simulator</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* HOW DECVERSE AI WORKS */}
      <section className="mt-20">
        <div className="mb-8 text-center">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-violet-400">
            Simulation Architecture
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            How DECVERSE AI Works
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="glass-panel rounded-2xl p-5"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${item.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* PREMIUM FOOTER */}
      <footer className="mt-20 border-t border-white/10 pt-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="font-display text-base font-bold text-white">
              DECVERSE <span className="text-cyan-400">AI</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              One Decision. Multiple Universes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <button
              type="button"
              onClick={onStartSimulate}
              className="hover:text-cyan-300 transition-colors"
            >
              Decision Studio
            </button>
            <button
              type="button"
              onClick={onLaunchBurgerDemo}
              className="hover:text-cyan-300 transition-colors"
            >
              Sample Scenario
            </button>
            <span className="text-slate-600">|</span>
            <span className="font-mono text-[11px] text-slate-500">
              Quantum Decision Intelligence
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
