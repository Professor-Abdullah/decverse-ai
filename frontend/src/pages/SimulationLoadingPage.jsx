import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Loader2,
  AlertTriangle,
  RefreshCw,
  FlaskConical,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

const LOADING_STEPS = [
  'Understanding your decision.',
  'Extracting important variables.',
  'Constructing alternative futures.',
  'Calculating possible outcomes.',
  'Preparing your DECVERSE AI universes.',
];

export default function SimulationLoadingPage({
  decisionInput,
  status, // 'loading' | 'splitting' | 'error'
  errorDetails,
  onRetry,
  onUseDemoFallback,
  onBackToInput,
}) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (status !== 'loading') return;
    setActiveStep(0);
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 850);
    return () => clearInterval(interval);
  }, [status]);

  useEffect(() => {
    if (status === 'splitting') {
      setActiveStep(LOADING_STEPS.length);
    }
  }, [status]);

  return (
    <div className="relative z-10 mx-auto flex min-h-[calc(100vh-84px)] max-w-3xl flex-col items-center justify-center px-4 py-12">
      <div className="glass-panel relative w-full overflow-hidden rounded-3xl p-7 sm:p-10">
        {/* Ambient radial glow */}
        <div className="pointer-events-none absolute -top-28 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/20 via-violet-500/20 to-emerald-500/20 blur-3xl" />

        {status === 'error' ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-400/40 bg-rose-500/15 text-rose-300 shadow-[0_0_30px_-6px_rgba(244,63,94,0.5)]">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-white">
              Simulation Server Unavailable
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
              DECVERSE AI sent your decision to{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-cyan-200">
                {errorDetails?.endpoint || 'POST /api/analyze-decision'}
              </code>
              , but the live backend could not be reached or returned an error.
            </p>

            {errorDetails?.message && (
              <div className="mx-auto mt-4 max-w-lg rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 font-mono text-xs text-rose-200">
                {errorDetails.message}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={onRetry} className="btn-glass">
                <RefreshCw className="h-4 w-4" />
                <span>Retry Backend API</span>
              </button>

              <button
                type="button"
                onClick={onUseDemoFallback}
                className="btn-glow-primary"
              >
                <FlaskConical className="h-4 w-4" />
                <span>Launch Demo Simulation (Offline Mode)</span>
              </button>

              <button
                type="button"
                onClick={onBackToInput}
                className="btn-glass text-slate-400"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Edit Decision</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <div>
            {/* Orbital Quantum Core + Splitting Animation */}
            <div className="relative mx-auto mb-8 flex h-44 w-full max-w-md items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                className="absolute h-36 w-36 rounded-full border border-dashed border-cyan-400/40"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                className="absolute h-28 w-28 rounded-full border border-violet-400/45"
              />

              {/* Three Parallel Beams Splitting Out */}
              <svg viewBox="0 0 320 140" className="absolute inset-0 h-full w-full" fill="none">
                <motion.path
                  d="M 160 70 C 205 70, 225 26, 295 26"
                  stroke="#34d399"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.2 }}
                  animate={{
                    pathLength: status === 'splitting' || activeStep >= 2 ? 1 : 0.35,
                    opacity: status === 'splitting' ? 1 : 0.7,
                  }}
                  transition={{ duration: 0.7 }}
                />
                <motion.path
                  d="M 160 70 L 295 70"
                  stroke="#a78bfa"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.2 }}
                  animate={{
                    pathLength: status === 'splitting' || activeStep >= 2 ? 1 : 0.45,
                    opacity: status === 'splitting' ? 1 : 0.75,
                  }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                />
                <motion.path
                  d="M 160 70 C 205 70, 225 114, 295 114"
                  stroke="#f59e0b"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.2 }}
                  animate={{
                    pathLength: status === 'splitting' || activeStep >= 2 ? 1 : 0.35,
                    opacity: status === 'splitting' ? 1 : 0.7,
                  }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                />
              </svg>

              {/* Center Core */}
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 shadow-[0_0_40px_rgba(56,189,248,0.75)]"
              >
                <Sparkles className="h-7 w-7 text-white" />
              </motion.div>
            </div>

            <div className="text-center">
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300">
                {status === 'splitting'
                  ? 'Three Parallel Universes Synchronized'
                  : 'Synthesizing DECVERSE AI'}
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
                &ldquo;{decisionInput?.decision}&rdquo;
              </h2>
            </div>

            {/* 5-Stage Sequence */}
            <div className="mx-auto mt-8 max-w-md space-y-3">
              {LOADING_STEPS.map((label, idx) => {
                const completed = status === 'splitting' || idx < activeStep;
                const current = status === 'loading' && idx === activeStep;
                return (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-all ${
                      completed
                        ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-100'
                        : current
                        ? 'border-cyan-400/45 bg-cyan-500/10 text-white shadow-[0_0_24px_-8px_rgba(34,211,238,0.5)]'
                        : 'border-white/5 bg-white/[0.02] text-slate-500'
                    }`}
                  >
                    <AnimatePresence mode="wait">
                      {completed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      ) : current ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cyan-300" />
                      ) : (
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-600 ml-0.5 mr-1" />
                      )}
                    </AnimatePresence>
                    <span className="font-medium">{label}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
