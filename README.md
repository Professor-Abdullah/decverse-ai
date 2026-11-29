# DECVERSE AI Backend

> One Decision. Multiple Universes.

Node.js + Express API for the DECVERSE AI parallel-universe decision simulator. Gemini (official `@google/genai` SDK) writes the analysis and scenario narratives. A deterministic JavaScript engine (`src/simulation-engine.js`) does all arithmetic.

## Setup
```bash
cd server
npm install
cp .env.example .env     # then set GEMINI_API_KEY (get one at https://aistudio.google.com/apikey)
npm start                # http://localhost:5000
npm test                 # offline unit + API tests (42) + smoke test; no key or server needed
npm run test:live        # real Gemini calls (needs GEMINI_API_KEY)
```
Check the model is available to your key: `GET /api/health?checkModel=true`. The model is set by `GEMINI_MODEL` (default `gemini-3.1-flash-lite`); `GEMINI_FALLBACK_MODELS` are tried on model-not-found, rate-limit, overload (503) or timeout. Model availability changes: a model can appear in the model list yet reject generation, so `?checkModel=true` makes a real test call. Pick one that passes. The key never leaves the server.

Without a key, `GET /api/health`, `GET /api/demo` and `POST /api/what-if` work fully. `POST /api/simulate` works for `category: "business"` using default assumptions and template narratives (`aiGenerated: false`). `/api/analyze-decision` returns 503 `GEMINI_NOT_CONFIGURED`.

## Response envelope
Success: `{ "success": true, "data": {...}, "error": null }`
Failure: `{ "success": false, "data": null, "error": { "code": "...", "message": "...", "details"?: ... } }`

Error codes: `VALIDATION_ERROR` 400, `INVALID_JSON` 400, `UNKNOWN_VARIABLES` 400, `DECISION_NOT_FOUND` 404, `GEMINI_RATE_LIMIT` 429, `GEMINI_NOT_CONFIGURED` 503, `GEMINI_TIMEOUT` 504, `GEMINI_UNAVAILABLE` 503, `GEMINI_*` 502, `REQUEST_TIMEOUT` 504.

## Endpoints
### GET /api/health
`{ status, uptimeSeconds, geminiConfigured, geminiModel }` (+ `geminiModelCheck` with `?checkModel=true`).

### POST /api/analyze-decision
Body: `{ "decision": "I want to open a burger shop in Lahore", "category": "business", "budget": 500000 }` (`category`, `budget` optional).
Returns `data.analysis`: `decisionSummary, category, variables[], startingConditions[], financialAssumptions[], risks[], opportunities[], dependencies[], unknowns[]`.

### POST /api/simulate
Body: `{ decision, category?, budget?, analysis?, variables? }`. `variables` overrides engine inputs (see list below).
Returns `data`: `decisionId, modelType ("business"|"generic"), currency, aiGenerated, engine, scenarios[3], charts, warnings, disclaimer`.
Each scenario: `id, key (optimistic|baseline|pessimistic), label (A|B|C), name, description, keyAssumptions, projectedOutcomes, risks, opportunities, timeline (months 3/6/12), metrics, monthlyProjections (12 months), reasoning`.
Business metrics: `initialInvestment, startingCash, monthlyRevenue, monthlyExpenses, monthlyProfit, fixedCostsPerMonth, contributionMarginPerOrder, breakEvenOrdersPerMonth, breakEvenOrdersPerDay, breakEvenMonth, paybackMonth, cashRunwayMonths (null = not burning cash), cashAtMonth12`.
Non-business decisions get 3-5 Gemini-chosen measurable variables (e.g. savings, skill level), projected by the engine with per-scenario monthly % change.

### POST /api/what-if
Body: `{ "decisionId": "demo-123", "changedVariables": { "rent": 80000, "marketingBudget": 30000 }, "previousScenarios": [] }`.
Each call applies the changes to the *original* simulation stored for `decisionId` (absolute values, not cumulative). Stateless clients may also send the `engine` object from `/api/simulate`.
Returns: `appliedVariables, ignoredVariables, previousScenarios, updatedScenarios, comparison[]` (per scenario: `changed`, `changedOutcomes[] {metric, before, after, delta, percentChange}`), `variableEffects[]` (effect of each variable alone), `charts`, `previousCharts`, `explanation`, `engine`.
Server memory holds the last 500 simulations; restarting the server clears them (`demo-123` is always re-seeded).

### GET /api/demo
Illustrative burger-shop-in-Lahore scenario (Rs. 500,000 capital), `decisionId: "demo-123"`, flagged `illustrative: true` with a `notice`. Includes `interactiveVariables` (key, label, unit, value, min, max, step) for sliders, three scenarios, and `charts`.

## Charts (Recharts)
`charts.revenue | profit | cash` are arrays of 12 rows: `{ month, label, optimistic, baseline, pessimistic }`. Use `<XAxis dataKey="month"/>` and one `<Line dataKey="optimistic"/>` per scenario. `charts.timeline` has rows for months 3, 6, 12 (`optimisticRevenue`, `baselineProfit`, `pessimisticCash`, ...). Non-business simulations have one array per variable key.

## Business engine variables
`budget, setupCost, rent, staffCost, utilities, marketingBudget, referenceMarketing, marketingElasticity, avgOrderValue, ordersPerDay, operatingDays, cogsPct, rampStartPct, rampMonths`.
Formulas: `monthlyProfit = revenue - expenses`; `breakEvenOrders = fixedCosts / (avgOrderValue * (1 - cogsPct))`; `cashRunway = startingCash / month-1 net burn` (`startingCash = budget - setupCost`); demand scales with `((marketingBudget + 0.25*referenceMarketing) / (1.25*referenceMarketing)) ^ marketingElasticity` (25% organic floor, so zero marketing does not zero demand). Division by zero returns `null`. Scenario multipliers are in `BUSINESS_MODIFIERS`.

All outputs are simulations under stated assumptions, not predictions.
