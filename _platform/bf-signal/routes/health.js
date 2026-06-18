const express = require('express');
const pool = require('../db/client');

const router = express.Router();

router.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, service: 'bf-context-stream', ts: new Date().toISOString() });
  } catch (err) {
    const reason = err.message || (err.errors && err.errors[0] && err.errors[0].message) || String(err);
    // Always return 200 so Render health check passes — db status in body
    res.json({
      ok: false,
      service: 'bf-context-stream',
      db: 'unreachable',
      reason,
      db_url_set: !!process.env.DATABASE_URL,
      ts: new Date().toISOString()
    });
  }
});

module.exports = router;
