import React, { useState } from 'react';
import {
  Download,
  Printer,
  Copy,
  Check,
  FileJson,
  ShieldAlert,
  Sparkles,
  FlaskConical,
  GitBranch,
  Zap,
} from 'lucide-react';
import { formatCurrency } from '../data/sampleSimulation';
import { getWorldTheme } from '../components/worldThemes';

function buildMarkdownReport(simulation, whatIfHistory) {
  const currency = simulation.currency || 'Rs.';
  const lines = [
    `# DECVERSE AI Decision Simulation Report`,
    ``,
    `**Generated:** ${new Date().toLocaleString()}`,
    `**Simulation Mode:** ${simulation.source === 'demo' ? 'Demo Fallback Engine' : 'Live AI Backend'}`,
    ``,
    `## 1. Original Decision`,
    `- **Decision:** ${simulation.decision}`,
    `- **Category:** ${simulation.category}`,
    `- **Available Budget:** ${formatCurrency(simulation.budget, currency)}`,
    `- **Time Horizon:** ${simulation.timeHorizon}`,
    simulation.context ? `- **Context:** ${simulation.context}` : '',
    ``,
    `## 2. Starting Assumptions`,
    ...(simulation.startingAssumptions || []).map((a) => `- ${a}`),
    ``,
    `## 3. Three Parallel Futures`,
  ];

  (simulation.worlds || []).forEach((w) => {
    lines.push(
      `### ${w.code} — ${w.title} (${w.probability}% probability)`,
      `${w.description}`,
      `- Monthly Revenue: ${formatCurrency(w.metrics?.monthlyRevenue, currency)}`,
      `- Monthly Expenses: ${formatCurrency(w.metrics?.monthlyExpenses, currency)}`,
      `- Net Profit/mo: ${formatCurrency(w.metrics?.netProfit, currency)}`,
      `- Break-Even: ${w.metrics?.breakEvenMonths ? `${w.metrics.breakEvenMonths} months` : 'Beyond 12 months'}`,
      `- Cash Runway: ${w.metrics?.cashRunwayMonths} months`,
      ``
    );
  });

  lines.push(`## 4. Key Risks`);
  (simulation.worlds || []).forEach((w) => {
    (w.risks || []).forEach((r) => lines.push(`- **[${w.code}]** ${r}`));
  });

  lines.push(``, `## 5. What-If Experiments`);
  if (!whatIfHistory.length) {
    lines.push(`- No What-If sensitivity adjustments recorded in this session.`);
  } else {
    whatIfHistory.forEach((exp, i) => {
      lines.push(`### Experiment ${i + 1} (${new Date(exp.timestamp).toLocaleTimeString()})`);
      lines.push(exp.explanation);
      lines.push('');
    });
  }

  lines.push(`## 6. Key Takeaways`);
  (simulation.keyTakeaways || []).forEach((t) => lines.push(`- ${t}`));

  return lines.filter((l) => l !== undefined).join('\n');
}

export default function ReportPage({ simulation, whatIfHistory, isDemoMode }) {
  const [copied, setCopied] = useState(false);

  if (!simulation) return null;

  const currency = simulation.currency || 'Rs.';
  const worlds = simulation.worlds || [];

  const handleDownloadMarkdown = () => {
    const md = buildMarkdownReport(simulation, whatIfHistory);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `decverse-ai-report-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      simulation,
      whatIfHistory,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `decverse-ai-data-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    const md = buildMarkdownReport(simulation, whatIfHistory);
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header & Download Controls */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end no-print">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] text-cyan-200">
              EXECUTIVE SIMULATION BRIEF
            </span>
            {(isDemoMode || simulation.source === 'demo') && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-mono text-[11px] text-amber-200">
                <FlaskConical className="h-3 w-3" />
                DEMO MODE REPORT
              </span>
            )}
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-4xl">
            DECVERSE AI Strategic Report
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleDownloadMarkdown} className="btn-glow-primary py-2.5 text-xs">
            <Download className="h-4 w-4" />
            <span>Download .MD</span>
          </button>
          <button type="button" onClick={handleDownloadJson} className="btn-glass text-xs">
            <FileJson className="h-4 w-4 text-cyan-300" />
            <span>Export .JSON</span>
          </button>
          <button type="button" onClick={() => window.print()} className="btn-glass text-xs">
            <Printer className="h-4 w-4 text-violet-300" />
            <span>Print / PDF</span>
          </button>
          <button type="button" onClick={handleCopy} className="btn-glass text-xs">
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Report Body */}
      <div className="space-y-6">
        {/* 1. Original Decision & Starting Assumptions */}
        <section className="glass-panel print-card rounded-3xl p-6 sm:p-7">
          <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-300">
            01 / Original Decision &amp; Starting Assumptions
          </div>
          <h2 className="mt-2 font-display text-xl font-bold text-white">
            &ldquo;{simulation.decision}&rdquo;
          </h2>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="text-[11px] text-slate-400">Category</div>
              <div className="mt-0.5 text-sm font-semibold text-white">{simulation.category}</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="text-[11px] text-slate-400">Starting Budget</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-white">
                {formatCurrency(simulation.budget, currency)}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="text-[11px] text-slate-400">Time Horizon</div>
              <div className="mt-0.5 text-sm font-semibold text-white">{simulation.timeHorizon}</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="text-[11px] text-slate-400">Engine Source</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-cyan-300">
                {simulation.source === 'demo' ? 'Demo Model' : 'Live AI'}
              </div>
            </div>
          </div>

          {simulation.startingAssumptions?.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Starting Assumptions
              </h3>
              <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {simulation.startingAssumptions.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 text-xs text-slate-300"
                  >
                    • {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* 2. Three Futures */}
        <section className="glass-panel print-card rounded-3xl p-6 sm:p-7">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-violet-300">
            <GitBranch className="h-3.5 w-3.5" />
            <span>02 / Three Simulated Futures</span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {worlds.map((w, idx) => {
              const theme = getWorldTheme(w.id, idx);
              return (
                <div key={w.id} className={`rounded-2xl border p-4 ${theme.borderClass} bg-white/[0.02]`}>
                  <div className="flex items-center justify-between">
                    <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${theme.badgeClass}`}>
                      {w.code}
                    </span>
                    <span className="font-mono text-xs text-slate-400">{w.probability}%</span>
                  </div>
                  <h3 className="mt-2.5 font-display text-base font-bold text-white">{w.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{w.description}</p>
                  <div className="mt-3 space-y-1 border-t border-white/10 pt-3 font-mono text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Net Profit/mo:</span>
                      <span className="text-white">{formatCurrency(w.metrics?.netProfit, currency)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Break-Even:</span>
                      <span className="text-white">
                        {w.metrics?.breakEvenMonths ? `${w.metrics.breakEvenMonths} mo` : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Cash Runway:</span>
                      <span className="text-white">{w.metrics?.cashRunwayMonths} mo</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Risks & Key Takeaways */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="glass-panel print-card rounded-3xl p-6">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-rose-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>03 / Cross-World Risk Register</span>
            </div>
            <ul className="mt-4 space-y-2.5">
              {worlds.flatMap((w) =>
                (w.risks || []).slice(0, 2).map((risk, rIdx) => (
                  <li
                    key={`${w.id}-${rIdx}`}
                    className="rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-3 text-xs leading-relaxed text-slate-300"
                  >
                    <span className="mr-1.5 font-mono font-semibold text-rose-300">[{w.code}]</span>
                    {risk}
                  </li>
                ))
              )}
            </ul>
          </section>

          <section className="glass-panel print-card rounded-3xl p-6">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>04 / Key Strategic Takeaways</span>
            </div>
            <ul className="mt-4 space-y-2.5">
              {(simulation.keyTakeaways || []).map((tk, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-3 text-xs leading-relaxed text-slate-200"
                >
                  {tk}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* 4. What-If Experiments Log */}
        <section className="glass-panel print-card rounded-3xl p-6 sm:p-7">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-amber-300">
            <Zap className="h-3.5 w-3.5" />
            <span>05 / What-If Experiments Log</span>
          </div>

          {whatIfHistory.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">
              No What-If adjustments have been simulated yet in this session. Visit the Control Room to test parameter changes.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {whatIfHistory.map((exp, idx) => (
                <div
                  key={exp.id || idx}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-cyan-300">
                      Experiment #{whatIfHistory.length - idx}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {new Date(exp.timestamp).toLocaleTimeString()} •{' '}
                      {exp.source === 'demo' ? 'Demo Engine' : 'Live AI'}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                    {exp.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
