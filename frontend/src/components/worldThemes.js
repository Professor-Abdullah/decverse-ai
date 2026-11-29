export const WORLD_THEMES = {
  worldA: {
    id: 'worldA',
    code: 'WORLD A',
    label: 'Optimistic Future',
    accentHex: '#10b981',
    secondaryHex: '#22d3ee',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    borderClass: 'border-emerald-500/30 hover:border-emerald-400/60',
    glowClass: 'shadow-[0_0_40px_-12px_rgba(16,185,129,0.45)]',
    gradientText: 'from-emerald-300 via-teal-200 to-cyan-300',
    bgGradient: 'from-emerald-500/10 via-cyan-500/5 to-transparent',
    dotClass: 'bg-emerald-400 shadow-[0_0_12px_#34d399]',
    stroke: '#34d399',
  },
  worldB: {
    id: 'worldB',
    code: 'WORLD B',
    label: 'Baseline Future',
    accentHex: '#8b5cf6',
    secondaryHex: '#38bdf8',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
    borderClass: 'border-violet-500/30 hover:border-violet-400/60',
    glowClass: 'shadow-[0_0_40px_-12px_rgba(139,92,246,0.45)]',
    gradientText: 'from-cyan-300 via-sky-200 to-violet-300',
    bgGradient: 'from-violet-500/10 via-sky-500/5 to-transparent',
    dotClass: 'bg-violet-400 shadow-[0_0_12px_#a78bfa]',
    stroke: '#8b5cf6',
  },
  worldC: {
    id: 'worldC',
    code: 'WORLD C',
    label: 'Pessimistic Future',
    accentHex: '#f59e0b',
    secondaryHex: '#f43f5e',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    borderClass: 'border-amber-500/30 hover:border-amber-400/60',
    glowClass: 'shadow-[0_0_40px_-12px_rgba(245,158,11,0.4)]',
    gradientText: 'from-amber-300 via-orange-200 to-rose-300',
    bgGradient: 'from-amber-500/10 via-rose-500/5 to-transparent',
    dotClass: 'bg-amber-400 shadow-[0_0_12px_#fbbf24]',
    stroke: '#f59e0b',
  },
};

export function getWorldTheme(worldId, index = 1) {
  if (WORLD_THEMES[worldId]) return WORLD_THEMES[worldId];
  return [WORLD_THEMES.worldA, WORLD_THEMES.worldB, WORLD_THEMES.worldC][index] || WORLD_THEMES.worldB;
}
