import 'dotenv/config';
import express from 'express';
import handler from '../api/quote.js';

const app = express();

app.all('/api/quote', (req, res) => {
  // Forward the raw request/response to the existing handler (it reads the raw stream)
  Promise.resolve()
    .then(() => handler(req as any, res as any))
    .catch((err) => {
      console.error('handler error', err);
      if (!res.headersSent) {
        res.status(500).json({ ok: false, message: err?.message || 'handler error' });
      }
    });
});

const port = Number(process.env.DEV_API_PORT || 3000);
app.listen(port, () => {
  console.log(`Dev API listening: http://localhost:${port}/api/quote`);
});
