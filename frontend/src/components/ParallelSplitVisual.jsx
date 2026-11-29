import React from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../data/sampleSimulation';

/**
 * Signature DECVERSE AI visual:
 * A single decision nexus splitting into 3 shimmering parallel future paths.
 * When `worlds` or `pulseKey` change, the trajectory slopes & nodes animate dynamically.
 */
export default function ParallelSplitVisual({
  decisionText = 'Decision Origin',
  worlds = null,
  currency = 'Rs.',
  compact = false,
  pulseKey = 0,
  onSelectWorld = null,
}) {
  // Compute vertical target deflections based on net profit / trajectory strength
  const wA = worlds?.[0];
  const wB = worlds?.[1];
  const wC = worlds?.[2];

  const profitA = wA?.metrics?.netProfit ?? 180000;
  const profitB = wB?.metrics?.netProfit ?? 70000;
  const profitC = wC?.metrics?.netProfit ?? -18000;

  // Map profits into clean SVG Y coordinates (viewBox height 260)
  const clampY = (val, min, max) => Math.max(min, Math.min(max, val));
  const yA = worlds ? clampY(58 - (profitA - 120000) / 14000, 34, 88) : 48;
  const yB = worlds ? clampY(130 - (profitB - 60000) / 10000, 102, 158) : 130;
  const yC = worlds ? clampY(210 - profitC / 9000, 174, 232) : 212;

  const pathA = `M 92 130 C 215 130, 260 ${yA}, 460 ${yA}`;
  const pathB = `M 92 130 C 210 130, 275 ${yB}, 460 ${yB}`;
  const pathC = `M 92 130 C 215 130, 260 ${yC}, 460 ${yC}`;

  const branches = [
    {
      id: 'worldA',
      label: 'WORLD A — OPTIMISTIC',
      metric: wA ? `${formatCurrency(wA.metrics.netProfit, currency)}/mo` : '+38% Velocity',
      sub: wA ? `${wA.probability}% likelihood` : 'High upside',
      path: pathA,
      y: yA,
      color: '#34d399',
      glow: 'rgba(52, 211, 153, 0.7)',
      pillBg: 'border-emerald-400/40 bg-emerald-950/60 text-emerald-200',
    },
    {
      id: 'worldB',
      label: 'WORLD B — BASELINE',
      metric: wB ? `${formatCurrency(wB.metrics.netProfit, currency)}/mo` : 'Steady Path',
      sub: wB ? `${wB.probability}% likelihood` : 'Most probable',
      path: pathB,
      y: yB,
      color: '#a78bfa',
      glow: 'rgba(167, 139, 250, 0.7)',
      pillBg: 'border-violet-400/40 bg-violet-950/60 text-violet-200',
    },
    {
      id: 'worldC',
      label: 'WORLD C — PESSIMISTIC',
      metric: wC ? `${formatCurrency(wC.metrics.netProfit, currency)}/mo` : 'Runway Stress',
      sub: wC ? `${wC.probability}% likelihood` : 'Downside guard',
      path: pathC,
      y: yC,
      color: '#f59e0b',
      glow: 'rgba(245, 158, 11, 0.7)',
      pillBg: 'border-amber-400/40 bg-amber-950/60 text-amber-200',
    },
  ];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#070D21]/80 backdrop-blur-xl ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-80 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee] animate-pulse" />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300/90">
            Quantum Branching Engine
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          1 Origin → 3 Divergent Realities
        </span>
      </div>

      <div className="relative grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
        {/* SVG Branching Canvas */}
        <div className="lg:col-span-8">
          <svg
            viewBox="0 0 500 260"
            className={`w-full ${compact ? 'h-44 sm:h-52' : 'h-56 sm:h-64'}`}
            fill="none"
          >
            <defs>
              <radialGradient id="nexusCore" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e0f2fe" />
                <stop offset="45%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
              </radialGradient>
              <filter id="neonBlur" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle horizontal reference grid */}
            <line x1="92" y1="130" x2="468" y2="130" stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />
            <line x1="250" y1="20" x2="250" y2="240" stroke="rgba(148,163,184,0.08)" strokeDasharray="3 6" />

            {/* Branching Paths */}
            {branches.map((b, idx) => (
              <g key={`${b.id}-${pulseKey}`}>
                {/* Soft glow backdrop path */}
                <motion.path
                  d={b.path}
                  stroke={b.color}
                  strokeWidth="6"
                  strokeOpacity="0.16"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1, d: b.path }}
                  transition={{ duration: 0.9, delay: idx * 0.12, ease: 'easeOut' }}
                />
                {/* Crisp primary trajectory */}
                <motion.path
                  d={b.path}
                  stroke={b.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  filter="url(#neonBlur)"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1, d: b.path }}
                  transition={{ duration: 0.95, delay: idx * 0.12, ease: 'easeOut' }}
                />

                {/* Animated traveling energy pulse */}
                <circle r="3.5" fill="#ffffff" filter="url(#neonBlur)">
                  <animateMotion
                    dur={`${2.6 + idx * 0.45}s`}
                    repeatCount="indefinite"
                    path={b.path}
                  />
                </circle>

                {/* Terminal World Node */}
                <motion.circle
                  cx="460"
                  cy={b.y}
                  r="7"
                  fill={b.color}
                  stroke="#f8fafc"
                  strokeWidth="2"
                  animate={{ cy: b.y, scale: [1, 1.18, 1] }}
                  transition={{
                    cy: { duration: 0.6 },
                    scale: { duration: 2.4, repeat: Infinity, delay: idx * 0.3 },
                  }}
                />
              </g>
            ))}

            {/* Origin Decision Core */}
            <motion.circle
              cx="84"
              cy="130"
              r="34"
              fill="url(#nexusCore)"
              animate={{ r: [30, 38, 30], opacity: [0.55, 0.85, 0.55] }}
              transition={{ duration: 3.2, repeat: Infinity }}
            />
            <circle cx="84" cy="130" r="14" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="84" cy="130" r="5" fill="#e0f2fe" />
            <text
              x="84"
              y="182"
              textAnchor="middle"
              className="fill-slate-300 font-mono text-[10px] uppercase tracking-widest"
            >
              Decision Core
            </text>
          </svg>
        </div>

        {/* Live Branch Readouts */}
        <div className="flex flex-col gap-2.5 lg:col-span-4">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Active Decision Node
            </div>
            <div className="mt-0.5 line-clamp-2 text-xs font-medium text-slate-200">
              {decisionText}
            </div>
          </div>

          {branches.map((b, idx) => (
            <motion.button
              type="button"
              key={b.id}
              onClick={() => onSelectWorld && onSelectWorld(b.id)}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + idx * 0.08 }}
              className={`group flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                b.pillBg
              } ${onSelectWorld ? 'cursor-pointer hover:brightness-125' : 'cursor-default'}`}
            >
              <div>
                <div className="font-mono text-[10px] tracking-wider opacity-85">{b.label}</div>
                <div className="text-sm font-semibold text-white">{b.metric}</div>
              </div>
              <div className="text-right">
                <div className="text-[11px] opacity-80">{b.sub}</div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
