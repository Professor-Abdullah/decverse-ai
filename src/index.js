'use strict';
const express = require('express');
const cors = require('cors');
const config = require('./config');
const { ApiError } = require('./errors');
const routes = require('./routes');
const gemini = require('./gemini');

const app = express();
app.disable('x-powered-by');

app.use(cors({
  origin(origin, cb) {
    if (!origin || config.corsOrigins.includes('*') || config.corsOrigins.includes(origin)) return cb(null, true);
    cb(null, false);
  },
  methods: ['GET', 'POST', 'OPTIONS'],
}));
app.use(express.json({ limit: '200kb' }));

// request timeout
app.use((req, res, next) => {
  res.setTimeout(config.requestTimeoutMs, () => {
    if (!res.headersSent) res.status(504).json({ success: false, data: null, error: { code: 'REQUEST_TIMEOUT', message: 'The request timed out.' } });
  });
  next();
});

app.use('/api', routes);

app.use((req, res) => {
  res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found.` } });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  let e = err;
  if (err?.type === 'entity.parse.failed') e = new ApiError(400, 'INVALID_JSON', 'Request body is not valid JSON.');
  else if (err?.type === 'entity.too.large') e = new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large.');
  else if (!(err instanceof ApiError)) {
    console.error('Unhandled error:', err);
    e = new ApiError(500, 'INTERNAL_ERROR', 'Unexpected server error.');
  }
  if (res.headersSent) return;
  res.status(e.status).json({ success: false, data: null, error: { code: e.code, message: e.message, ...(e.details ? { details: e.details } : {}) } });
});

if (require.main === module) {
  app.listen(config.port, async () => {
    console.log(`DECVERSE AI API listening on http://localhost:${config.port}`);
    const check = await gemini.checkModel();
    console.log(`Gemini: ${check.configured ? (check.available ? `model ${check.model} OK` : `WARNING ${check.note}`) : 'GEMINI_API_KEY not set (AI endpoints disabled; /api/demo and /api/what-if still work)'}`);
  });
}

module.exports = app;
