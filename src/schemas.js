'use strict';
const { z } = require('zod');

const strList = z.array(z.string()).default([]);
const optNum = z.number().finite().optional();

// ---------- request schemas ----------
const decisionText = z.string().trim().min(5, 'decision must be at least 5 characters').max(1000, 'decision must be at most 1000 characters');

const analyzeRequest = z.object({
  decision: decisionText,
  category: z.string().trim().max(50).optional(),
  budget: z.number().finite().nonnegative().optional(),
});

const simulateRequest = z.object({
  decision: decisionText,
  category: z.string().trim().max(50).optional(),
  budget: z.number().finite().nonnegative().optional(),
  analysis: z.any().optional(), // optional output of /api/analyze-decision
  variables: z.record(z.string(), z.number().finite()).optional(), // optional overrides of engine variables
});

const whatIfRequest = z.object({
  decisionId: z.string().trim().min(1).max(100),
  changedVariables: z.record(z.string(), z.number().finite()).refine((o) => Object.keys(o).length > 0, 'changedVariables must contain at least one variable'),
  previousScenarios: z.array(z.any()).optional().default([]),
  engine: z.any().optional(), // optional: engine definition returned by /api/simulate (for stateless clients)
});

// ---------- Gemini output schemas ----------
const analysisOutput = z.object({
  decisionSummary: z.string(),
  category: z.string(),
  variables: z.array(z.object({ name: z.string(), description: z.string().default(''), currentValue: z.union([z.string(), z.number()]).nullable().optional() })).default([]),
  startingConditions: strList,
  financialAssumptions: strList,
  risks: strList,
  opportunities: strList,
  dependencies: strList,
  unknowns: strList,
});

const narrative = z.object({
  name: z.string(),
  description: z.string(),
  keyAssumptions: strList,
  risks: strList,
  opportunities: strList,
  reasoning: z.string().default(''),
});

const genericVar = z.object({
  key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/),
  label: z.string(),
  unit: z.string().default(''),
  start: z.number().finite(),
  min: z.number().finite().nullable().optional(),
  max: z.number().finite().nullable().optional(),
  monthlyChangePct: z.object({ optimistic: z.number().finite(), baseline: z.number().finite(), pessimistic: z.number().finite() }),
});

const simulationOutput = z.object({
  modelType: z.enum(['business', 'generic']),
  currency: z.string().default('PKR'),
  businessInputs: z.record(z.string(), z.number().finite()).optional(),
  genericVariables: z.array(genericVar).optional(),
  scenarios: z.object({ optimistic: narrative, baseline: narrative, pessimistic: narrative }),
});

module.exports = { analyzeRequest, simulateRequest, whatIfRequest, analysisOutput, simulationOutput, narrative };
