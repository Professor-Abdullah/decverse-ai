'use strict';
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });

const list = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);

module.exports = {
  port: Number(process.env.PORT) || 5000,
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
  geminiFallbackModels: list(process.env.GEMINI_FALLBACK_MODELS || 'gemini-3.5-flash-lite,gemini-3.8-flash'),
  geminiTimeoutMs: Number(process.env.GEMINI_TIMEOUT_MS) || 30000,
  requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS) || 120000,
  corsOrigins: list(process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:5173'),
};
