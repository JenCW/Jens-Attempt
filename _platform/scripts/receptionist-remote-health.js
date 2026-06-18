#!/usr/bin/env node
/**
 * Read-only receptionist stack check using local .env files.
 * Does not print secrets. Loads: repo root .env, then _platform/mcp-server/.env (later wins on duplicate keys).
 *
 * Usage: node _platform/scripts/receptionist-remote-health.js
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const REPO = path.resolve(__dirname, '..', '..');

/** Last file that set each key (merge order: root .env then mcp-server/.env overwrites). */
const envKeySource = {};

function loadEnvFile(filePath, overwrite) {
  if (!fs.existsSync(filePath)) return;
  const rel = path.relative(REPO, filePath);
  const text = fs.readFileSync(filePath, 'utf8');
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const key = t.slice(0, eq).trim();
    let val = t.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (overwrite || process.env[key] === undefined) {
      process.env[key] = val;
      envKeySource[key] = rel;
    }
  }
}

function describeTwilioAccountSid(sid) {
  if (sid == null || String(sid).trim() === '') return 'empty';
  const raw = String(sid);
  const trimmed = raw.trim();
  if (trimmed !== raw) {
    return 'has spaces or newlines around value — trim in .env';
  }
  if (trimmed.startsWith('SK') && trimmed.length >= 30) {
    return 'starts with SK — that is an API Key SID, not the Account SID; Twilio Basic auth needs AC…';
  }
  if (trimmed.startsWith('AC') && trimmed.length === 34) {
    return 'AC + 34 chars — correct shape for Account SID';
  }
  if (trimmed.startsWith('AC')) {
    return `AC… but length ${trimmed.length} (expect 34) — check copy/paste`;
  }
  return `unexpected prefix/length (${trimmed.slice(0, 4)}…, len ${trimmed.length})`;
}

function httpsJson(url, options = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = https.request(
      {
        hostname: u.hostname,
        path: u.pathname + u.search,
        method: options.method || 'GET',
        headers: options.headers || {},
      },
      (res) => {
        let body = '';
        res.on('data', (c) => {
          body += c;
        });
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(body);
          } catch {
            json = { _raw: body.slice(0, 200) };
          }
          resolve({ status: res.statusCode, json, body });
        });
      }
    );
    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

function maskPhone(p) {
  if (!p || p.length < 4) return '(hidden)';
  return `…${String(p).slice(-4)}`;
}

async function main() {
  loadEnvFile(path.join(REPO, '.env'), false);
  loadEnvFile(path.join(REPO, '4-automate', 'mcp-server', '.env'), true);

  console.log('\n=== Receptionist stack (read-only API check) ===\n');

  // n8n
  try {
    const n8nBase = process.env.N8N_URL || 'https://n8n-automation-r6iy.onrender.com';
    const h = await httpsJson(`${n8nBase.replace(/\/$/, '')}/healthz`);
    console.log(
      `n8n (${n8nBase}):`,
      h.status === 200 ? 'UP (healthz OK)' : `HTTP ${h.status}`
    );
  } catch (e) {
    console.log('n8n: could not reach healthz —', e.message);
  }

  // Twilio incoming numbers (read-only)
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (sid && token) {
    const sidSrc = envKeySource.TWILIO_ACCOUNT_SID || '(unknown)';
    const tokSrc = envKeySource.TWILIO_AUTH_TOKEN || '(unknown)';
    const sidPreview =
      String(sid).length >= 8
        ? `${String(sid).slice(0, 4)}…${String(sid).slice(-4)}`
        : '(too short)';
    console.log(`Twilio env: TWILIO_ACCOUNT_SID from ${sidSrc} — ${sidPreview} — ${describeTwilioAccountSid(sid)}`);
    console.log(`Twilio env: TWILIO_AUTH_TOKEN from ${tokSrc} (value not shown)`);
    try {
      const auth = Buffer.from(`${sid}:${token}`).toString('base64');
      const pathIn = `/2010-04-01/Accounts/${sid}/IncomingPhoneNumbers.json`;
      const h = await httpsJson(`https://api.twilio.com${pathIn}`, {
        headers: { Authorization: `Basic ${auth}` },
      });
      if (h.status === 200 && h.json.incoming_phone_numbers) {
        const nums = h.json.incoming_phone_numbers;
        console.log(`Twilio: OK — ${nums.length} incoming number(s).`);
        for (const n of nums.slice(0, 5)) {
          const voice = n.voice_url || n.voice_application_sid || '(no voice URL in summary)';
          console.log(
            `  - Number ${maskPhone(n.phone_number)} — voice hook: ${typeof voice === 'string' && voice.length > 60 ? voice.slice(0, 60) + '…' : voice}`
          );
        }
        if (nums.length > 5) console.log(`  … and ${nums.length - 5} more`);
      } else {
        console.log('Twilio: API returned HTTP', h.status, '(check SID/token pair)');
        if (h.status === 401 && String(sid).trim().startsWith('SK')) {
          console.log(
            '  Hint: put the Account SID (AC…) in TWILIO_ACCOUNT_SID in the file shown above — SK… will always 401 here.'
          );
        }
      }
    } catch (e) {
      console.log('Twilio: request failed —', e.message);
    }
  } else {
    console.log('Twilio: skipped (TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN not in .env)');
  }

  // Retell list agents
  const retellKey = process.env.RETELL_API_KEY;
  if (retellKey) {
    try {
      const h = await httpsJson('https://api.retellai.com/list-agents', {
        headers: { Authorization: `Bearer ${retellKey}` },
      });
      if (h.status === 200 && Array.isArray(h.json)) {
        const seen = new Set();
        const uniq = h.json.filter((a) => {
          const id = a.agent_id || a.agentId || a.id || '';
          if (!id || seen.has(id)) return false;
          seen.add(id);
          return true;
        });
        console.log(
          `Retell: OK — ${uniq.length} unique voice agent(s) (${h.json.length} rows from API).`
        );
        for (const a of uniq.slice(0, 8)) {
          const id = a.agent_id || a.agentId || a.id || '?';
          const name = a.agent_name || a.agentName || a.name || '';
          console.log(`  - ${id}${name ? ` (${name})` : ''}`);
        }
        const envAgent = process.env.RETELL_AGENT_ID;
        if (envAgent) {
          const match = h.json.some((a) => (a.agent_id || a.agentId || a.id) === envAgent);
          console.log(
            envAgent,
            match
              ? 'matches RETELL_AGENT_ID in .env'
              : 'RETELL_AGENT_ID in .env not found in this list — check dashboard'
          );
        }
      } else {
        console.log('Retell: HTTP', h.status, '(key may be wrong or API changed)');
      }
    } catch (e) {
      console.log('Retell: request failed —', e.message);
    }
  } else {
    console.log('Retell: skipped (RETELL_API_KEY not in .env)');
  }

  console.log(
    '\nElevenLabs: not checked here (voice is set inside Retell’s website, not this script).'
  );
  console.log(
    'If something failed above, your keys may be in a different .env file — copy them into root or mcp-server .env, or run after `npm run sync:env` if you use that.\n'
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
