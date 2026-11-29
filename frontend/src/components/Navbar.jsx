import React from 'react';
import {
  Sparkles,
  GitBranch,
  Sliders,
  Zap,
  TrendingUp,
  FileText,
  PlusCircle,
  RotateCcw,
  Radio,
  FlaskConical,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'landing', label: 'Overview', icon: Sparkles, requiresSim: false },
  { id: 'input', label: 'Decision', icon: PlusCircle, requiresSim: false },
  { id: 'worlds', label: 'Parallel Worlds', icon: GitBranch, requiresSim: true },
  { id: 'control-room', label: 'Control Room', icon: Sliders, requiresSim: true },
  { id: 'butterfly', label: 'Butterfly Effect', icon: Zap, requiresSim: true },
  { id: 'timeline', label: 'Timeline', icon: TrendingUp, requiresSim: true },
  { id: 'report', label: 'Report', icon: FileText, requiresSim: true },
];

export default function Navbar({
  currentPage,
  onNavigate,
  hasSimulation,
  isDemoMode,
  onToggleDemoMode,
  onResetSession,
  onLoadSample,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030712]/80 backdrop-blur-2xl no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 shadow-[0_0_20px_rgba(56,189,248,0.45)] transition-transform group-hover:scale-105">
            <GitBranch className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
              DECVERSE <span className="text-cyan-400">AI</span>
            </div>
            <div className="hidden text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 sm:block">
              One Decision. Multiple Universes.
            </div>
          </div>
        </button>

        {/* Center Navigation Pills */}
        <nav className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            const disabled = item.requiresSim && !hasSimulation;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (disabled) {
                    onLoadSample();
                  } else {
                    onNavigate(item.id);
                  }
                }}
                title={
                  disabled
                    ? 'Click to launch sample simulation or enter your decision first'
                    : item.label
                }
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500/25 to-violet-500/25 text-white border border-cyan-400/35 shadow-[0_0_18px_-4px_rgba(34,211,238,0.45)]'
                    : disabled
                    ? 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDemoMode}
            title="Toggle Demo Fallback Mode vs Live Backend API"
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
              isDemoMode
                ? 'border-amber-400/40 bg-amber-500/15 text-amber-200 shadow-[0_0_16px_-4px_rgba(245,158,11,0.5)]'
                : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
            }`}
          >
            {isDemoMode ? (
              <>
                <FlaskConical className="h-3.5 w-3.5 text-amber-300" />
                <span>DEMO MODE</span>
              </>
            ) : (
              <>
                <Radio className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
                <span className="hidden sm:inline">LIVE API</span>
                <span className="sm:hidden">API</span>
              </>
            )}
          </button>

          {hasSimulation && (
            <button
              type="button"
              onClick={onResetSession}
              title="Start a new simulation"
              className="btn-glass px-2.5 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile horizontal scrollable nav */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-t border-white/5 px-4 py-2 lg:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.id;
          const disabled = item.requiresSim && !hasSimulation;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => (disabled ? onLoadSample() : onNavigate(item.id))}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                active
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35'
                  : disabled
                  ? 'text-slate-500 bg-white/[0.02]'
                  : 'text-slate-300 bg-white/[0.04]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
