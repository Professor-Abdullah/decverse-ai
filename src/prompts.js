'use strict';
const { BUSINESS_DEFAULTS } = require('./simulation-engine');

const ctx = ({ decision, category, budget }) =>
  `Decision: ${JSON.stringify(decision)}\nCategory hint: ${category || 'not given'}\nBudget: ${budget ?? 'not given'}`;

const analyzePrompt = (input) => `You are a careful decision analyst. Analyse the user's real-world decision. Be specific, concise and realistic. Never claim certainty.
${ctx(input)}

Return ONLY a JSON object with exactly these keys:
{
 "decisionSummary": string,
 "category": string (one of: business, career, education, finance, health, relocation, personal, other),
 "variables": [{"name": string, "description": string, "currentValue": string|number|null}],
 "startingConditions": string[],
 "financialAssumptions": string[] (empty if not relevant; state amounts and currency explicitly),
 "risks": string[],
 "opportunities": string[],
 "dependencies": string[],
 "unknowns": string[]
}`;

const simulatePrompt = (input) => `You are a scenario planner for a simulation engine. Create three alternative futures (optimistic, baseline, pessimistic) for the decision below. These are illustrative simulations, never predictions.
${ctx(input)}
${input.analysis ? `Prior analysis: ${JSON.stringify(input.analysis).slice(0, 3000)}` : ''}

Rules:
- Do NOT compute totals, profits, break-even or runway. A deterministic engine does that. You only supply input assumptions and narrative.
- If the decision is a for-profit business/venture/investment, set "modelType":"business" and fill "businessInputs" with realistic monthly numbers in the local currency (set "currency", e.g. "PKR"). Allowed keys and defaults (example only, adapt to the decision and budget): ${JSON.stringify(BUSINESS_DEFAULTS)}. "setupCost" must not exceed "budget". cogsPct, rampStartPct are fractions between 0 and 1.
- Otherwise set "modelType":"generic" and provide "genericVariables": 3 to 5 measurable variables relevant to the decision (e.g. savings, skill level 0-100, stress level 0-10). Each: {"key": camelCase string, "label": string, "unit": string, "start": number, "min": number|null, "max": number|null, "monthlyChangePct": {"optimistic": number, "baseline": number, "pessimistic": number}} where monthlyChangePct is the percent change per month as a whole-number percentage (2 means +2% per month, -1.5 means -1.5% per month; not a fraction like 0.02). Use a negative rate for variables that should shrink (e.g. savings spent on tuition).
- Each scenario needs: name, description, keyAssumptions (3-5 strings, state numbers), risks (2-4), opportunities (2-4), reasoning (2-3 sentences explaining why this future could happen).

Return ONLY JSON:
{"modelType":"business"|"generic","currency":string,"businessInputs":{...}|undefined,"genericVariables":[...]|undefined,
 "scenarios":{"optimistic":{...},"baseline":{...},"pessimistic":{...}}}`;

module.exports = { analyzePrompt, simulatePrompt };
