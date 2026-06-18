const express = require('express');
const pool = require('../db/client');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

// POST /executions — log an execution outcome
router.post('/executions', requireRole('executor', 'admin'), async (req, res) => {
  const { directive_id, executor, status, result_summary } = req.body;

  if (!executor || !status) {
    return res.status(400).json({ ok: false, error: 'executor and status are required' });
  }

  try {
    const { rows } = await pool.query(`
      INSERT INTO bfcs.executions (directive_id, executor, status, result_summary)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [directive_id || null, executor, status, result_summary || null]);

    res.status(201).json({ ok: true, execution: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
