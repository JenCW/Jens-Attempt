/**
 * Memory Routes — migrated from MCP server to BF-Signal
 *
 * Full memory API: nodes, events, tasks, todos, docs, lessons, plans, search.
 * All endpoints mounted at /api/memory/*
 * Auth: x-bf-api-key header via requireRole middleware.
 *
 * Tenancy (ADR-001 Phase 3): every query runs inside withTenant(), which opens a
 * transaction and sets app.workspace_id. Forced row-level security on the owned tables
 * is the backstop. workspace_id is derived SERVER-SIDE (tenant-zero today) — never from
 * caller input. project_id stays a caller-chosen sub-scope within the tenant.
 */

const express = require('express');
const { withTenant } = require('../db/client');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

// Server-side tenant identity. All current keys are tenant-zero; per-tenant derivation
// from authenticated identity lands when the first client-tenant does. NOT caller-supplied.
const WORKSPACE_ID = process.env.CONTEXTSTREAM_WORKSPACE_ID || '0d16948a-223f-48cc-9eaf-73c8c5a26f42';
const PROJECT_ID = process.env.CONTEXTSTREAM_PROJECT_ID || 'bb2cc23e-93db-481e-b8d1-99314e4f4a08';

const auth = requireRole('read_only', 'executor', 'propose', 'admin');
const writeAuth = requireRole('executor', 'propose', 'admin');

// ==================== Status ====================

router.get('/status', auth, async (req, res) => {
  try {
    await withTenant(WORKSPACE_ID, (db) => db.query('SELECT 1'));
    res.json({ ok: true, backend: 'bf-signal', workspace: WORKSPACE_ID, project: PROJECT_ID });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// ==================== Nodes ====================

router.get('/nodes', auth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, node_type } = req.query;
    const rows = await withTenant(WORKSPACE_ID, async (db) => {
      let query = 'SELECT * FROM memory_nodes WHERE workspace_id = $1 AND superseded_by IS NULL';
      const params = [WORKSPACE_ID];
      if (project_id) { query += ' AND project_id = $2'; params.push(project_id); }
      if (node_type) { query += ` AND node_type = $${params.length + 1}`; params.push(node_type); }
      query += ' ORDER BY created_at DESC';
      return (await db.query(query, params)).rows;
    });
    res.json({ nodes: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/nodes', writeAuth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, node_type, title, content, tags, confidence } = req.body;
    const confidenceValue = ['high', 'medium', 'low'].includes(confidence) ? confidence : 'high';
    const node = await withTenant(WORKSPACE_ID, async (db) => {
      const result = await db.query(
        `INSERT INTO memory_nodes (workspace_id, project_id, node_type, title, content, tags, confidence)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [WORKSPACE_ID, project_id, node_type, title, content, tags || [], confidenceValue]
      );
      return result.rows[0];
    });
    res.json({ node });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/nodes/:id/supersede', writeAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { new_content, reason } = req.body;
    const result = await withTenant(WORKSPACE_ID, async (db) => {
      const old = await db.query('SELECT * FROM memory_nodes WHERE id = $1', [id]);
      if (old.rows.length === 0) return { notFound: true };
      const o = old.rows[0];
      const newNode = await db.query(
        `INSERT INTO memory_nodes (workspace_id, project_id, node_type, title, content, tags)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [o.workspace_id, o.project_id, o.node_type, o.title, new_content, o.tags]
      );
      await db.query(
        `UPDATE memory_nodes SET superseded_by = $1, superseded_at = CURRENT_TIMESTAMP, supersede_reason = $2 WHERE id = $3`,
        [newNode.rows[0].id, reason, id]
      );
      return { node: newNode.rows[0] };
    });
    if (result.notFound) return res.status(404).json({ error: 'Node not found' });
    res.json({ node: result.node });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== Decisions ====================

router.get('/decisions', auth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID } = req.query;
    const rows = await withTenant(WORKSPACE_ID, async (db) => {
      const result = await db.query(
        `SELECT * FROM memory_nodes WHERE workspace_id = $1 AND node_type = 'decision' AND superseded_by IS NULL ${project_id ? 'AND project_id = $2' : ''} ORDER BY created_at DESC`,
        project_id ? [WORKSPACE_ID, project_id] : [WORKSPACE_ID]
      );
      return result.rows;
    });
    res.json({ decisions: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== Events ====================

router.get('/events', auth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, event_type, limit = 100 } = req.query;
    const rows = await withTenant(WORKSPACE_ID, async (db) => {
      let query = 'SELECT * FROM events WHERE workspace_id = $1';
      const params = [WORKSPACE_ID];
      if (project_id) { query += ' AND project_id = $2'; params.push(project_id); }
      if (event_type) { query += ` AND event_type = $${params.length + 1}`; params.push(event_type); }
      query += ` ORDER BY created_at DESC LIMIT $${params.length + 1}`;
      params.push(parseInt(limit));
      return (await db.query(query, params)).rows;
    });
    res.json({ events: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/events', writeAuth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, event_type, title, content, tags, importance, metadata } = req.body;
    const event = await withTenant(WORKSPACE_ID, async (db) => {
      const result = await db.query(
        `INSERT INTO events (workspace_id, project_id, event_type, title, content, tags, importance, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [WORKSPACE_ID, project_id, event_type, title, content || '', tags || [], importance || 'medium', metadata || {}]
      );
      return result.rows[0];
    });
    res.json({ event });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== Tasks ====================

router.get('/tasks', auth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, status, plan_id } = req.query;
    const rows = await withTenant(WORKSPACE_ID, async (db) => {
      let query = 'SELECT * FROM memory_tasks WHERE workspace_id = $1';
      const params = [WORKSPACE_ID];
      if (project_id) { query += ' AND project_id = $2'; params.push(project_id); }
      if (status) { query += ` AND status = $${params.length + 1}`; params.push(status); }
      if (plan_id) { query += ` AND plan_id = $${params.length + 1}`; params.push(plan_id); }
      query += ' ORDER BY order_index NULLS LAST, created_at';
      return (await db.query(query, params)).rows;
    });
    res.json({ tasks: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/tasks', writeAuth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, title, description, priority, tags, plan_id, plan_step_id } = req.body;
    const task = await withTenant(WORKSPACE_ID, async (db) => {
      const result = await db.query(
        `INSERT INTO memory_tasks (workspace_id, project_id, title, description, priority, tags, plan_id, plan_step_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [WORKSPACE_ID, project_id, title, description || '', priority || 'medium', tags || [], plan_id || null, plan_step_id || null]
      );
      return result.rows[0];
    });
    res.json({ task });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/tasks/:id', writeAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, description, blocked_reason, priority } = req.body;
    const updates = [];
    const values = [];
    let p = 1;
    if (status !== undefined) {
      updates.push(`status = $${p++}`); values.push(status);
      if (status === 'completed') updates.push(`completed_at = CURRENT_TIMESTAMP`);
    }
    if (description !== undefined) { updates.push(`description = $${p++}`); values.push(description); }
    if (blocked_reason !== undefined) { updates.push(`blocked_reason = $${p++}`); values.push(blocked_reason); }
    if (priority !== undefined) { updates.push(`priority = $${p++}`); values.push(priority); }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
    values.push(id);
    const task = await withTenant(WORKSPACE_ID, async (db) => {
      const result = await db.query(
        `UPDATE memory_tasks SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${p} RETURNING *`,
        values
      );
      return result.rows[0];
    });
    res.json({ task });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== Todos ====================

router.get('/todos', auth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, status } = req.query;
    const rows = await withTenant(WORKSPACE_ID, async (db) => {
      let query = 'SELECT * FROM memory_todos WHERE workspace_id = $1';
      const params = [WORKSPACE_ID];
      if (project_id) { query += ' AND project_id = $2'; params.push(project_id); }
      if (status) { query += ` AND status = $${params.length + 1}`; params.push(status); }
      query += ' ORDER BY created_at';
      return (await db.query(query, params)).rows;
    });
    res.json({ todos: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/todos', writeAuth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, title, description, priority } = req.body;
    const todo = await withTenant(WORKSPACE_ID, async (db) => {
      const result = await db.query(
        `INSERT INTO memory_todos (workspace_id, project_id, title, description, priority)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [WORKSPACE_ID, project_id, title, description || '', priority || 'medium']
      );
      return result.rows[0];
    });
    res.json({ todo });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/todos/:id/complete', writeAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const todo = await withTenant(WORKSPACE_ID, async (db) => {
      const result = await db.query(
        `UPDATE memory_todos SET status = 'completed', completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`,
        [id]
      );
      return result.rows[0];
    });
    res.json({ todo });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== Docs ====================

router.get('/docs', auth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, doc_type } = req.query;
    const rows = await withTenant(WORKSPACE_ID, async (db) => {
      let query = 'SELECT * FROM docs WHERE workspace_id = $1';
      const params = [WORKSPACE_ID];
      if (project_id) { query += ' AND project_id = $2'; params.push(project_id); }
      if (doc_type) { query += ` AND doc_type = $${params.length + 1}`; params.push(doc_type); }
      query += ' ORDER BY created_at DESC';
      return (await db.query(query, params)).rows;
    });
    res.json({ docs: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/docs', writeAuth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, title, content, doc_type, metadata } = req.body;
    const doc = await withTenant(WORKSPACE_ID, async (db) => {
      const result = await db.query(
        `INSERT INTO docs (workspace_id, project_id, title, content, doc_type, metadata)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [WORKSPACE_ID, project_id, title, content, doc_type || 'general', metadata || {}]
      );
      return result.rows[0];
    });
    res.json({ doc });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== Lessons ====================

router.get('/lessons', auth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, category, severity } = req.query;
    const rows = await withTenant(WORKSPACE_ID, async (db) => {
      let query = 'SELECT * FROM lessons WHERE workspace_id = $1';
      const params = [WORKSPACE_ID];
      if (project_id) { query += ' AND project_id = $2'; params.push(project_id); }
      if (category) { query += ` AND category = $${params.length + 1}`; params.push(category); }
      if (severity) { query += ` AND severity = $${params.length + 1}`; params.push(severity); }
      query += ' ORDER BY created_at DESC';
      return (await db.query(query, params)).rows;
    });
    res.json({ lessons: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/lessons', writeAuth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, title, trigger, impact, prevention, severity, category, keywords } = req.body;
    const lesson = await withTenant(WORKSPACE_ID, async (db) => {
      const result = await db.query(
        `INSERT INTO lessons (workspace_id, project_id, title, trigger, impact, prevention, severity, category, keywords)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [WORKSPACE_ID, project_id, title, trigger, impact, prevention, severity || 'medium', category, keywords || []]
      );
      return result.rows[0];
    });
    res.json({ lesson });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== Plans ====================

router.get('/plans', auth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, status } = req.query;
    const rows = await withTenant(WORKSPACE_ID, async (db) => {
      let query = 'SELECT * FROM plans WHERE workspace_id = $1';
      const params = [WORKSPACE_ID];
      if (project_id) { query += ' AND project_id = $2'; params.push(project_id); }
      if (status) { query += ` AND status = $${params.length + 1}`; params.push(status); }
      query += ' ORDER BY created_at DESC';
      return (await db.query(query, params)).rows;
    });
    res.json({ plans: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/plans/:id', auth, async (req, res) => {
  try {
    const result = await withTenant(WORKSPACE_ID, (db) =>
      db.query('SELECT * FROM plans WHERE id = $1', [req.params.id])
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Plan not found' });
    res.json({ plan: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/plans', writeAuth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, title, steps } = req.body;
    const plan = await withTenant(WORKSPACE_ID, async (db) => {
      const result = await db.query(
        `INSERT INTO plans (workspace_id, project_id, title, steps)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [WORKSPACE_ID, project_id, title, JSON.stringify(steps)]
      );
      return result.rows[0];
    });
    res.json({ plan });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== Search ====================

router.post('/search', writeAuth, async (req, res) => {
  try {
    const { project_id = PROJECT_ID, query, limit = 20 } = req.body;
    const rows = await withTenant(WORKSPACE_ID, async (db) => {
      const searchQuery = `
        (SELECT 'node' as type, id, title, content, created_at,
                ts_rank(search_vector, plainto_tsquery('english', $3)) as rank
         FROM memory_nodes
         WHERE workspace_id = $1 AND (project_id = $2 OR $2 IS NULL)
           AND search_vector @@ plainto_tsquery('english', $3)
           AND superseded_by IS NULL)
        UNION ALL
        (SELECT 'event' as type, id, title, content, created_at,
                ts_rank(search_vector, plainto_tsquery('english', $3)) as rank
         FROM events
         WHERE workspace_id = $1 AND (project_id = $2 OR $2 IS NULL)
           AND search_vector @@ plainto_tsquery('english', $3))
        UNION ALL
        (SELECT 'doc' as type, id, title, content, created_at,
                ts_rank(search_vector, plainto_tsquery('english', $3)) as rank
         FROM docs
         WHERE workspace_id = $1 AND (project_id = $2 OR $2 IS NULL)
           AND search_vector @@ plainto_tsquery('english', $3))
        ORDER BY rank DESC, created_at DESC
        LIMIT $4
      `;
      return (await db.query(searchQuery, [WORKSPACE_ID, project_id || null, query, parseInt(limit)])).rows;
    });
    res.json({ results: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
