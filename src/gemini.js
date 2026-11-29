'use strict';
const { GoogleGenAI } = require('@google/genai');
const config = require('./config');
const { ApiError } = require('./errors');

let client = null;
const getClient = () => {
  if (!config.geminiApiKey) {
    throw new ApiError(503, 'GEMINI_NOT_CONFIGURED', 'GEMINI_API_KEY is not set. Add it to server/.env and restart the server.');
  }
  if (!client) client = new GoogleGenAI({ apiKey: config.geminiApiKey });
  return client;
};

const isConfigured = () => Boolean(config.geminiApiKey);

/** Map SDK / network errors to ApiErrors with useful messages. */
function mapError(err) {
  if (err instanceof ApiError) return err;
  const status = err?.status || err?.code || err?.error?.code;
  const msg = String(err?.message || err);
  if (err?.name === 'TimeoutError' || err?.name === 'AbortError' || /timed? ?out/i.test(msg)) {
    return new ApiError(504, 'GEMINI_TIMEOUT', `Gemini did not respond within ${config.geminiTimeoutMs} ms. Try again.`);
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota|rate/i.test(msg)) {
    return new ApiError(429, 'GEMINI_RATE_LIMIT', 'Gemini rate limit or quota reached. Wait a moment and retry.');
  }
  if (status === 400 && /API key/i.test(msg)) return new ApiError(502, 'GEMINI_BAD_KEY', 'Gemini rejected the API key. Check GEMINI_API_KEY.');
  if (status === 503 || /UNAVAILABLE|high demand|overloaded/i.test(msg)) {
    return new ApiError(503, 'GEMINI_UNAVAILABLE', 'Gemini is temporarily overloaded. Try again shortly.');
  }
  if (status === 401 || status === 403) return new ApiError(502, 'GEMINI_AUTH', 'Gemini rejected the credentials or the key lacks access to this model.');
  if (status === 404) return new ApiError(502, 'GEMINI_MODEL_NOT_FOUND', 'Configured Gemini model is not available for this API key. Check GEMINI_MODEL.');
  return new ApiError(502, 'GEMINI_ERROR', `Gemini request failed: ${msg.slice(0, 300)}`);
}

function parseJsonText(text) {
  if (!text) throw new ApiError(502, 'GEMINI_EMPTY', 'Gemini returned an empty response.');
  const cleaned = String(text).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new ApiError(502, 'GEMINI_BAD_JSON', 'Gemini returned malformed JSON.');
  }
}

async function generateOnce(model, prompt) {
  if (module.exports._generateOnce) return module.exports._generateOnce(model, prompt); // test hook
  const ai = getClient();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.geminiTimeoutMs);
  try {
    const res = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.4,
        abortSignal: controller.signal,
      },
    });
    return res.text;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Call Gemini, parse JSON and validate with a Zod schema.
 * Retries once on invalid output, then tries fallback models on model-not-found / rate limit.
 */
async function generateJson(prompt, zodSchema) {
  const models = [config.geminiModel, ...config.geminiFallbackModels.filter((m) => m !== config.geminiModel)];
  const deadline = Date.now() + Math.max(config.requestTimeoutMs - 5000, config.geminiTimeoutMs);
  const NEXT_MODEL = ['GEMINI_MODEL_NOT_FOUND', 'GEMINI_RATE_LIMIT', 'GEMINI_UNAVAILABLE', 'GEMINI_TIMEOUT'];
  const FATAL = ['GEMINI_NOT_CONFIGURED', 'GEMINI_BAD_KEY', 'GEMINI_AUTH'];
  let lastErr;
  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      if (Date.now() > deadline) throw lastErr || new ApiError(504, 'GEMINI_TIMEOUT', 'Gemini did not respond in time.');
      try {
        const text = await generateOnce(model, attempt === 0 ? prompt : `${prompt}\n\nYour previous reply was invalid. Return ONLY valid JSON matching the requested shape.`);
        const parsed = zodSchema.safeParse(parseJsonText(text));
        if (parsed.success) return { data: parsed.data, model };
        lastErr = new ApiError(502, 'GEMINI_SCHEMA_MISMATCH', 'Gemini output did not match the expected structure.', parsed.error.issues.slice(0, 5).map((i) => `${i.path.join('.')}: ${i.message}`));
      } catch (e) {
        lastErr = mapError(e);
        if (FATAL.includes(lastErr.code)) throw lastErr;
        if (NEXT_MODEL.includes(lastErr.code)) break; // switch to the next model
        // GEMINI_BAD_JSON / GEMINI_EMPTY / other: retry same model once
      }
    }
  }
  throw lastErr || new ApiError(502, 'GEMINI_ERROR', 'Gemini request failed.');
}

/** Check that the configured model is available to this key. */
async function checkModel() {
  if (!isConfigured()) return { configured: false, model: config.geminiModel, available: false, note: 'GEMINI_API_KEY not set' };
  try {
    const ai = getClient();
    const names = [];
    const pager = await ai.models.list({ config: { pageSize: 100 } });
    for await (const m of pager) names.push(String(m.name || '').replace(/^models\//, ''));
    let available = names.includes(config.geminiModel);
    let probeNote = '';
    if (available) {
      // listing is not proof of access: do a tiny real generation call
      try {
        await ai.models.generateContent({ model: config.geminiModel, contents: 'Reply with the word ok', config: { maxOutputTokens: 256 } });
      } catch (e) {
        available = false;
        probeNote = mapError(e).message;
      }
    }
    return {
      configured: true, model: config.geminiModel, available,
      note: available ? 'ok' : probeNote ? probeNote : `Model not listed for this key. Try one of: ${names.filter((n) => /gemini/.test(n) && !/embed|image|tts/.test(n)).slice(0, 8).join(', ')}`,
    };
  } catch (e) {
    return { configured: true, model: config.geminiModel, available: false, note: mapError(e).message };
  }
}

module.exports = { generateJson, isConfigured, checkModel };
