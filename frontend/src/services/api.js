import axios from 'axios';
import {
  createBurgerSampleSimulation,
  createGenericDemoSimulation,
  runDemoWhatIf,
} from '../data/sampleSimulation';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Normalizes varied backend response schemas into DECVERSE AI's canonical simulation shape.
 */
export function normalizeSimulationResponse(raw, originalInput = {}) {
  const payload = raw?.data || raw?.simulation || raw;
  const currency = payload?.currency || originalInput?.currency || 'Rs.';

  const rawWorlds =
    payload?.worlds ||
    payload?.futures ||
    payload?.scenarios ||
    [payload?.optimistic, payload?.baseline, payload?.pessimistic].filter(Boolean);

  const worldMeta = [
    { id: 'worldA', code: 'WORLD A', title: 'Optimistic Future', theme: 'optimistic' },
    { id: 'worldB', code: 'WORLD B', title: 'Baseline Future', theme: 'baseline' },
    { id: 'worldC', code: 'WORLD C', title: 'Pessimistic Future', theme: 'pessimistic' },
  ];

  const normalizedWorlds = (Array.isArray(rawWorlds) ? rawWorlds : []).slice(0, 3).map((w, idx) => {
    const meta = worldMeta[idx] || worldMeta[1];
    const metrics = w.metrics || {};
    const monthlyRevenue = Number(metrics.monthlyRevenue ?? w.monthlyRevenue ?? 0);
    const monthlyExpenses = Number(metrics.monthlyExpenses ?? w.monthlyExpenses ?? 0);
    const netProfit = Number(metrics.netProfit ?? w.netProfit ?? monthlyRevenue - monthlyExpenses);

    const series =
      Array.isArray(w.monthlySeries) && w.monthlySeries.length > 0
        ? w.monthlySeries
        : Array.from({ length: 12 }, (_, mIdx) => {
            const m = mIdx + 1;
            const factor = 0.78 + (m / 12) * 0.34;
            const rev = Math.round(monthlyRevenue * factor);
            const exp = Math.round(monthlyExpenses * (0.94 + (m / 12) * 0.08));
            return {
              month: `M${m}`,
              monthNumber: m,
              label: `Month ${m}`,
              revenue: rev,
              expenses: exp,
              netProfit: rev - exp,
              cumulativeCash: Math.round((Number(originalInput?.budget) || 500000) * 0.35 + (rev - exp) * m),
            };
          });

    return {
      id: w.id || meta.id,
      code: w.code || meta.code,
      title: w.title || w.name || meta.title,
      subtitle: w.subtitle || w.tagline || '',
      theme: w.theme || meta.theme,
      probability: Number(w.probability ?? (idx === 1 ? 50 : 25)),
      description: w.description || w.summary || '',
      assumptions: Array.isArray(w.assumptions) ? w.assumptions : [],
      risks: Array.isArray(w.risks) ? w.risks : [],
      opportunities: Array.isArray(w.opportunities) ? w.opportunities : [],
      metrics: {
        monthlyRevenue,
        monthlyExpenses,
        netProfit,
        breakEvenMonths:
          metrics.breakEvenMonths !== undefined ? metrics.breakEvenMonths : w.breakEvenMonths ?? null,
        cashRunwayMonths: Number(metrics.cashRunwayMonths ?? w.cashRunwayMonths ?? 6),
        yearOneNet: Number(metrics.yearOneNet ?? netProfit * 12),
        roiPercent: Number(metrics.roiPercent ?? 0),
      },
      timeline: w.timeline || {
        month3: {
          label: 'Month 3',
          summary: w.month3Summary || 'Early traction & operational calibration.',
          revenue: series[2]?.revenue ?? monthlyRevenue,
          expenses: series[2]?.expenses ?? monthlyExpenses,
          netProfit: series[2]?.netProfit ?? netProfit,
          cumulativeCash: series[2]?.cumulativeCash ?? 0,
        },
        month6: {
          label: 'Month 6',
          summary: w.month6Summary || 'Mid-horizon stability & unit margin optimization.',
          revenue: series[5]?.revenue ?? monthlyRevenue,
          expenses: series[5]?.expenses ?? monthlyExpenses,
          netProfit: series[5]?.netProfit ?? netProfit,
          cumulativeCash: series[5]?.cumulativeCash ?? 0,
        },
        month12: {
          label: 'Month 12',
          summary: w.month12Summary || 'Full-year run rate & capital return checkpoint.',
          revenue: series[11]?.revenue ?? monthlyRevenue,
          expenses: series[11]?.expenses ?? monthlyExpenses,
          netProfit: series[11]?.netProfit ?? netProfit,
          cumulativeCash: series[11]?.cumulativeCash ?? 0,
        },
      },
      monthlySeries: series,
    };
  });

  const normalizedVars = Array.isArray(payload?.variables)
    ? payload.variables.map((v) => ({
        key: v.key || v.name || v.id,
        label: v.label || v.name || v.key,
        unit: v.unit || currency,
        value: Number(v.value ?? v.defaultValue ?? 0),
        defaultValue: Number(v.defaultValue ?? v.value ?? 0),
        min: Number(v.min ?? 0),
        max: Number(v.max ?? Math.max(100, Number(v.value || 100) * 3)),
        step: Number(v.step ?? 1),
        description: v.description || '',
      }))
    : [];

  return {
    id: payload?.id || `sim-${Date.now()}`,
    source: 'api',
    decision: payload?.decision || originalInput?.decision || '',
    category: payload?.category || originalInput?.category || 'Business',
    budget: Number(payload?.budget ?? originalInput?.budget ?? 0),
    currency,
    timeHorizon: payload?.timeHorizon || originalInput?.timeHorizon || '12 months',
    context: payload?.context || originalInput?.context || '',
    executiveSummary: payload?.executiveSummary || payload?.summary || '',
    startingAssumptions: Array.isArray(payload?.startingAssumptions)
      ? payload.startingAssumptions
      : [],
    variables: normalizedVars,
    worlds: normalizedWorlds,
    engine: payload?.engine ?? raw?.engine ?? null,
    keyTakeaways: Array.isArray(payload?.keyTakeaways) ? payload.keyTakeaways : [],
    createdAt: payload?.createdAt || new Date().toISOString(),
  };
}

/**
 * Calls POST /api/analyze-decision on the backend.
 * Throws rich error metadata so the UI can display real errors or let user enter Demo Mode.
 */
export async function analyzeDecision(decisionInput) {
  try {
    const response = await apiClient.post('/api/analyze-decision', {
      decision: decisionInput.decision,
      category: decisionInput.category,
      budget: Number(String(decisionInput.budget || '0').replace(/[^\d.]/g, '')) || 0,
      currency: decisionInput.currency || 'Rs.',
      timeHorizon: decisionInput.timeHorizon || '12 months',
      context: decisionInput.context || '',
    });

    const normalized = normalizeSimulationResponse(response.data, decisionInput);
    if (!normalized.worlds || normalized.worlds.length < 3) {
      throw new Error('Backend returned an incomplete set of parallel worlds.');
    }
    return normalized;
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Unable to reach DECVERSE AI simulation server.';
    const err = new Error(message);
    err.isNetworkError = !error?.response;
    err.status = error?.response?.status || null;
    err.endpoint = `${API_BASE_URL}/api/analyze-decision`;
    throw err;
  }
}

/**
 * Calls POST /api/what-if on the backend, or executes clearly-labeled Demo Engine when in Demo Mode.
 */
export async function simulateWhatIf({ simulation, updatedVariables, isDemoMode }) {
  if (isDemoMode || simulation?.source === 'demo') {
    // Brief authentic computation micro-delay for smooth UX transitions
    await new Promise((r) => setTimeout(r, 380));
    return runDemoWhatIf(simulation, updatedVariables);
  }

  try {
    const response = await apiClient.post('/api/what-if', {
      simulationId: simulation.id,
      decision: simulation.decision,
      category: simulation.category,
      budget: simulation.budget,
      currency: simulation.currency,
      timeHorizon: simulation.timeHorizon,
      engine: simulation.engine ?? undefined,
      previousVariables: Object.fromEntries(
        simulation.variables.map((v) => [v.key, v.value])
      ),
      updatedVariables,
      currentWorlds: simulation.worlds,
    });

    const raw = response.data?.data || response.data;
    const normalized = normalizeSimulationResponse(
      { ...raw, variables: simulation.variables },
      simulation
    );

    const prevBase = simulation.worlds[1] || simulation.worlds[0];
    const nextBase = normalized.worlds[1] || normalized.worlds[0];

    const changedVars = simulation.variables
      .filter((v) => Number(updatedVariables[v.key]) !== Number(v.value))
      .map((v) => ({
        key: v.key,
        label: v.label,
        unit: v.unit,
        before: Number(v.value),
        after: Number(updatedVariables[v.key]),
      }));

    return {
      source: 'api',
      worlds: normalized.worlds,
      engine: raw?.engine ?? normalized.engine ?? simulation.engine ?? null,
      explanation:
        raw?.explanation ||
        raw?.aiExplanation ||
        'Backend AI recalculated your parallel worlds based on the updated variables.',
      insights: Array.isArray(raw?.insights) ? raw.insights : [],
      butterflySummary: raw?.butterflySummary || {
        changedVariables: changedVars,
        impacts: {
          monthlyExpenses: {
            before: prevBase.metrics.monthlyExpenses,
            after: nextBase.metrics.monthlyExpenses,
            delta: nextBase.metrics.monthlyExpenses - prevBase.metrics.monthlyExpenses,
          },
          netProfit: {
            before: prevBase.metrics.netProfit,
            after: nextBase.metrics.netProfit,
            delta: nextBase.metrics.netProfit - prevBase.metrics.netProfit,
          },
          breakEvenMonths: {
            before: prevBase.metrics.breakEvenMonths,
            after: nextBase.metrics.breakEvenMonths,
            delta:
              prevBase.metrics.breakEvenMonths && nextBase.metrics.breakEvenMonths
                ? Number(
                    (nextBase.metrics.breakEvenMonths - prevBase.metrics.breakEvenMonths).toFixed(1)
                  )
                : null,
          },
          cashRunwayMonths: {
            before: prevBase.metrics.cashRunwayMonths,
            after: nextBase.metrics.cashRunwayMonths,
            delta: Number(
              (nextBase.metrics.cashRunwayMonths - prevBase.metrics.cashRunwayMonths).toFixed(1)
            ),
          },
        },
      },
    };
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'What-If API request failed.';
    const err = new Error(message);
    err.isNetworkError = !error?.response;
    err.endpoint = `${API_BASE_URL}/api/what-if`;
    throw err;
  }
}

export function buildDemoSimulation(decisionInput) {
  if (
    !decisionInput?.decision ||
    decisionInput.decision.toLowerCase().includes('burger') ||
    decisionInput.decision.toLowerCase().includes('lahore')
  ) {
    return createBurgerSampleSimulation(decisionInput);
  }
  return createGenericDemoSimulation(decisionInput);
}

export { API_BASE_URL };
