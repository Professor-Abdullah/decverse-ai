import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  Briefcase,
  GraduationCap,
  Wallet,
  Rocket,
  Building2,
  Compass,
  Clock,
  DollarSign,
  FlaskConical,
  Zap,
} from 'lucide-react';
import { BURGER_EXAMPLE_DECISION } from '../data/sampleSimulation';

const CATEGORIES = [
  { id: 'Business', label: 'Business', icon: Building2 },
  { id: 'Career', label: 'Career', icon: Briefcase },
  { id: 'Education', label: 'Education', icon: GraduationCap },
  { id: 'Personal Finance', label: 'Personal Finance', icon: Wallet },
  { id: 'Startup', label: 'Startup', icon: Rocket },
  { id: 'Other', label: 'Other', icon: Compass },
];

const HORIZONS = ['3 months', '6 months', '12 months', '24 months', '36 months'];
const CURRENCIES = ['Rs.', '$', '€', '£'];

export default function DecisionInputPage({
  initialForm,
  onSubmitDecision,
  onRunDemoImmediately,
}) {
  const [form, setForm] = useState({
    decision: initialForm?.decision || '',
    category: initialForm?.category || 'Business',
    budget: initialForm?.budget || '',
    currency: initialForm?.currency || 'Rs.',
    timeHorizon: initialForm?.timeHorizon || '12 months',
    context: initialForm?.context || '',
  });
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (initialForm) {
      setForm({
        decision: initialForm.decision || '',
        category: initialForm.category || 'Business',
        budget: initialForm.budget || '',
        currency: initialForm.currency || 'Rs.',
        timeHorizon: initialForm.timeHorizon || '12 months',
        context: initialForm.context || '',
      });
    }
  }, [initialForm]);

  const fillBurgerExample = () => {
    setValidationError('');
    setForm({ ...BURGER_EXAMPLE_DECISION });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.decision.trim() || form.decision.trim().length < 8) {
      setValidationError(
        'Please describe your decision in a little more detail (at least 8 characters).'
      );
      return;
    }
    setValidationError('');
    onSubmitDecision(form);
  };

  return (
    <div className="relative z-10 mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-200">
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
          <span>Decision Synthesis Input</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
          Configure Your Decision Matrix
        </h1>
        <p className="mt-2 text-sm text-slate-400 sm:text-base">
          DECVERSE AI extracts key variables and projects three diverging universes over your chosen horizon.
        </p>
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="glass-panel rounded-3xl p-6 sm:p-8"
      >
        {/* Clickable Example Banner */}
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-cyan-400/25 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-violet-500/10 p-4 sm:flex-row sm:items-center">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
              One-Click Example Scenario
            </div>
            <button
              type="button"
              onClick={fillBurgerExample}
              className="mt-1 text-left text-sm font-medium text-white hover:text-cyan-200 underline decoration-cyan-400/40 underline-offset-4 transition-colors"
            >
              &ldquo;I want to open a burger business in Lahore with Rs. 500,000.&rdquo;
            </button>
          </div>
          <button
            type="button"
            onClick={fillBurgerExample}
            className="btn-glass shrink-0 border-cyan-400/35 bg-cyan-500/15 text-xs text-cyan-100 hover:bg-cyan-500/25"
          >
            <Zap className="h-3.5 w-3.5 text-cyan-300" />
            <span>Load Example</span>
          </button>
        </div>

        {/* Main Decision Input */}
        <div>
          <label
            htmlFor="decision-textarea"
            className="block font-display text-sm font-semibold text-white sm:text-base"
          >
            What decision are you thinking about?
          </label>
          <textarea
            id="decision-textarea"
            rows={3}
            value={form.decision}
            onChange={(e) => setForm({ ...form, decision: e.target.value })}
            placeholder="e.g., I want to open a burger business in Lahore with Rs. 500,000."
            className="mt-2.5 w-full rounded-2xl border border-white/15 bg-[#040918]/90 px-4 py-3.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 sm:text-base"
          />
        </div>

        {/* Category Pills */}
        <div className="mt-6">
          <label className="block font-display text-sm font-semibold text-white">
            Category
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const selected = form.category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setForm({ ...form, category: cat.id })}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                    selected
                      ? 'border-cyan-400/60 bg-gradient-to-r from-cyan-500/20 to-violet-500/20 text-white shadow-[0_0_20px_-6px_rgba(34,211,238,0.6)]'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${selected ? 'text-cyan-300' : 'text-slate-400'}`} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Budget & Time Horizon */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="budget-input"
              className="flex items-center gap-1.5 font-display text-sm font-semibold text-white"
            >
              <DollarSign className="h-4 w-4 text-cyan-300" />
              <span>Available Budget</span>
            </label>
            <div className="mt-2 flex overflow-hidden rounded-xl border border-white/15 bg-[#040918]/90 focus-within:border-cyan-400/60 focus-within:ring-2 focus-within:ring-cyan-400/20">
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                aria-label="Currency"
                className="border-r border-white/10 bg-white/[0.04] px-3 py-3 text-sm font-medium text-cyan-200 focus:outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c} className="bg-[#0A1128] text-white">
                    {c}
                  </option>
                ))}
              </select>
              <input
                id="budget-input"
                type="text"
                inputMode="numeric"
                value={form.budget}
                onChange={(e) =>
                  setForm({ ...form, budget: e.target.value.replace(/[^\d.]/g, '') })
                }
                placeholder="500000"
                className="w-full bg-transparent px-3.5 py-3 text-sm text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="horizon-select"
              className="flex items-center gap-1.5 font-display text-sm font-semibold text-white"
            >
              <Clock className="h-4 w-4 text-violet-300" />
              <span>Time Horizon</span>
            </label>
            <select
              id="horizon-select"
              value={form.timeHorizon}
              onChange={(e) => setForm({ ...form, timeHorizon: e.target.value })}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#040918]/90 px-3.5 py-3 text-sm text-white focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            >
              {HORIZONS.map((h) => (
                <option key={h} value={h} className="bg-[#0A1128] text-white">
                  {h}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional Context */}
        <div className="mt-6">
          <label
            htmlFor="context-textarea"
            className="block font-display text-sm font-semibold text-white"
          >
            Optional Context <span className="font-normal text-slate-400">(location, constraints, goals)</span>
          </label>
          <textarea
            id="context-textarea"
            rows={2}
            value={form.context}
            onChange={(e) => setForm({ ...form, context: e.target.value })}
            placeholder="e.g., Cloud kitchen near Gulberg targeting late-night delivery via Foodpanda and direct WhatsApp..."
            className="mt-2 w-full rounded-2xl border border-white/15 bg-[#040918]/90 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
          />
        </div>

        {validationError && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
            {validationError}
          </div>
        )}

        {/* Submit Actions */}
        <div className="mt-8 flex flex-col items-stretch justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => onRunDemoImmediately(form.decision.trim() ? form : BURGER_EXAMPLE_DECISION)}
            className="btn-glass border-amber-400/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20"
          >
            <FlaskConical className="h-4 w-4" />
            <span>Preview in Demo Mode</span>
          </button>

          <button type="submit" className="btn-glow-primary px-8 py-3.5 text-sm sm:text-base">
            <span>GENERATE MY FUTURES</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </motion.form>
    </div>
  );
}
