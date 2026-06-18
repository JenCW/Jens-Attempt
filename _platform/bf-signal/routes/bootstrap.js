const express = require('express');
const fs = require('fs');
const path = require('path');
const pool = require('../db/client');

const router = express.Router();

// The full orientation lives in _platform/foundation/bootstrap-body.md and is read
// fresh from disk on every request (no app restart needed). It is maintained in the
// repo — never hand-edited on the server. The deployed service reads its OWN git
// clone, so a change to the body file goes live only after it is committed + pushed
// to main and Render redeploys (auto-deploy on push). An unpushed change does
// nothing on bf-context-stream.onrender.com.
const REPO_ROOT = path.resolve(__dirname, '../../..');
const BOOTSTRAP_FILE = path.join(REPO_ROOT, '_platform/foundation/bootstrap-body.md');

function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (e) {
    return `[Warning: Could not read ${path.basename(filePath)}: ${e.message}]`;
  }
}

// Pulls every in-flight session thread from the DB and renders a short markdown digest.
// Appended to the bootstrap body so external AI tools (Claude.ai web, n8n LLM,
// ChatGPT, etc.) see what's actively in progress when they fetch /bootstrap.
async function getOpenThreadsDigest() {
  try {
    const { rows } = await pool.query(`
      SELECT topic, branch, next_session, created_at
      FROM bfcs.session_wraps
      WHERE status = 'open'
      ORDER BY created_at DESC
    `);

    if (rows.length === 0) {
      return '\n\n---\n\n## Open work threads\n\nNo open threads right now. The last time anyone worked, they closed everything they started.\n';
    }

    const lines = rows.map(r => {
      const topic = r.topic || '(no topic)';
      const branch = r.branch ? ` — branch \`${r.branch}\`` : '';
      const when = r.created_at ? new Date(r.created_at).toISOString().slice(0, 16).replace('T', ' ') : '';
      return `- **${topic}**${branch} (opened ${when})\n  Next: ${r.next_session}`;
    });

    return `\n\n---\n\n## Open work threads (${rows.length})\n\nThese are sessions that started work and didn't close it. Pick one up, or open a new thread for new work.\n\n${lines.join('\n\n')}\n`;
  } catch (err) {
    return `\n\n---\n\n## Open work threads\n\n[Warning: could not load open threads: ${err.message}]\n`;
  }
}

// GET /bootstrap — PUBLIC (no x-bf-api-key). This is read-only orientation for any
// external AI tool talking to Jen (Claude.ai web, ChatGPT custom GPTs, n8n LLM nodes,
// etc.); those tools fetch it live and shouldn't carry a write key. Intentionally
// unauthenticated so a tool with a stale/missing key still gets the current story
// instead of falling back to its own baked copy. The content points to the already-
// public GitHub repo — positioning + structure, no secrets. Writes stay key-gated.
// Body comes from `_platform/foundation/bootstrap-body.md`; live open-threads appended.
router.get('/bootstrap', async (req, res) => {
  const body = readFile(BOOTSTRAP_FILE);
  const digest = await getOpenThreadsDigest();
  // Never let any layer (CDN, proxy, OpenAI's Action fetcher) serve a stale copy.
  // /bootstrap is the live source of truth — a cached snapshot here is the exact bug
  // that had external GPTs replaying a months-old product story. Force fresh every hit.
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  res.json({
    ok: true,
    mode: 'normal',
    system_prompt: body + digest,
    generated_at: new Date().toISOString()
  });
});

module.exports = router;
