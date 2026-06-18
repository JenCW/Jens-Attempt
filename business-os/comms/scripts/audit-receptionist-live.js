#!/usr/bin/env node
// business-os/comms/scripts/audit-receptionist-live.js
// Read-only audit of the live receptionist stack (spec 2 of
// docs/superpowers/specs/2026-06-11-receptionist-go-live-design.md).
// ZERO mutations. Only POST is Retell's /v2/list-calls (a read query).
// Never prints secret values.

const fs = require('fs');
const path = require('path');
const https = require('https');
const { cipaPresent, voiceConfigDiff, findPhone, missingBookingTools } = require('./audit-checks');

const REPO = path.resolve(__dirname, '..', '..', '..');
const OFFICIAL_LINE = '+19495065900';
const RETELL = 'https://api.retellai.com';

function loadEnvFile(filePath, overwrite) {
  if (!fs.existsSync(filePath)) return false;
  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const key = t.slice(0, eq).trim();
    let val = t.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (overwrite || process.env[key] === undefined) process.env[key] = val;
  }
  return true;
}

function req(url, { method = 'GET', headers = {}, body } = {}) {
  return new Promise((resolve) => {
    const u = new URL(url);
    const handleError = (err) => resolve({ status: 0, error: err });
    const r = https.request(
      { hostname: u.hostname, path: u.pathname + u.search, method, headers },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          let json = null;
          try { json = JSON.parse(data); } catch { /* non-JSON */ }
          resolve({ status: res.statusCode, json, raw: data.slice(0, 300) });
        });
      }
    );
    r.on('error', (e) => handleError(e.message));
    r.setTimeout(20000, () => { r.destroy(); handleError('timeout'); });
    if (body) r.write(body);
    r.end();
  });
}

function unwrapArray(response, fallbackKey = 'items') {
  return Array.isArray(response) ? response : response[fallbackKey];
}

async function retellGet(p) {
  // Retell mixes /v2 and unversioned routes; try /v2 first, fall back once.
  const h = { Authorization: `Bearer ${process.env.RETELL_API_KEY}` };
  let res = await req(`${RETELL}/v2${p}`, { headers: h });
  if (res.status === 404) res = await req(`${RETELL}${p}`, { headers: h });
  return res;
}

const rows = [];
const failDetails = [];
function add(check, result, evidence, detail) {
  rows.push({ check, result, evidence });
  if (result === 'FAIL' && detail) failDetails.push({ check, ...detail });
  console.log(`${result.padEnd(4)} | ${check} | ${evidence}`);
}

async function main() {
  loadEnvFile(path.join(REPO, '.env'), false);
  const mcpEnv = loadEnvFile(path.join(REPO, '_platform', 'mcp-server', '.env'), true);
  add('env file: _platform/mcp-server/.env present', mcpEnv ? 'PASS' : 'FAIL', mcpEnv ? 'loaded' : 'file missing');

  for (const k of ['RETELL_API_KEY', 'RETELL_WEBHOOK_SECRET', 'TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'CAL_COM_API_KEY', 'N8N_API_KEY']) {
    const present = !!process.env[k];
    add(`env: ${k} set`, present ? 'PASS' : 'FAIL', present ? 'present (value hidden)' : 'missing');
  }

  // ---- 1. Twilio: who owns the number, where does voice point ----
  const sid = process.env.TWILIO_ACCOUNT_SID, tok = process.env.TWILIO_AUTH_TOKEN;
  let twilioNum = null;
  if (sid && tok) {
    const auth = Buffer.from(`${sid}:${tok}`).toString('base64').trim();
    const t = await req(`https://api.twilio.com/2010-04-01/Accounts/${sid}/IncomingPhoneNumbers.json?PageSize=50`, {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (t.status === 200 && t.json && t.json.incoming_phone_numbers) {
      twilioNum = findPhone(t.json.incoming_phone_numbers, OFFICIAL_LINE);
      add('twilio: account reachable', 'PASS', `${t.json.incoming_phone_numbers.length} number(s) on account`);
      if (twilioNum) {
        const hook = twilioNum.voice_url || twilioNum.trunk_sid || '(none)';
        add(`twilio: ${OFFICIAL_LINE} on account`, 'PASS', `voice -> ${String(hook).slice(0, 80)}`);
      } else {
        add(`twilio: ${OFFICIAL_LINE} on account`, 'FAIL', 'number not found on this Twilio account', {
          expected: `${OFFICIAL_LINE} owned by this account`, actual: 'absent',
          fix: 'locate which account/service owns the line (may be Retell-purchased) before any rollout',
        });
      }
    } else {
      add('twilio: account reachable', 'FAIL', `HTTP ${t.status} ${t.error || ''}`, {
        expected: '200 with number list', actual: `HTTP ${t.status}`, fix: 'verify TWILIO_ACCOUNT_SID/AUTH_TOKEN pair (Render env group)',
      });
    }
  } else {
    add('twilio checks', 'SKIP', 'TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN missing');
  }

  // ---- 2. Retell: number binding ----
  let inboundId = null, outboundId = null, binding = null;
  if (process.env.RETELL_API_KEY) {
    const pn = await retellGet('/list-phone-numbers');
    const pnList = pn.json && unwrapArray(pn.json, 'items');
    if (pn.status === 200 && Array.isArray(pnList)) {
      binding = findPhone(pnList, OFFICIAL_LINE);
      if (binding) {
        inboundId = binding.inbound_agent_id || null;
        outboundId = binding.outbound_agent_id || null;
        const inStr = `${inboundId || 'NONE'} v${binding.inbound_agent_version ?? '?'}`;
        const outStr = `${outboundId || 'NONE'} v${binding.outbound_agent_version ?? '?'}`;
        add('retell: number registered', 'PASS', `inbound=${inStr} / outbound=${outStr}`);
        add('retell: inbound agent bound', inboundId ? 'PASS' : 'FAIL', inboundId || 'no inbound agent on the line',
          inboundId ? undefined : { expected: 'inbound agent id', actual: 'none', fix: 'bind inbound agent (fix-spec)' });
        add('retell: outbound agent bound', outboundId ? 'PASS' : 'FAIL', outboundId || 'no outbound agent on the line',
          outboundId ? undefined : { expected: 'outbound agent id', actual: 'none', fix: 'bind outbound agent (speed-to-lead fix-spec)' });
        if (inboundId && outboundId && inboundId !== outboundId) {
          add('retell: inbound/outbound same agent', 'FAIL', `inbound ${inboundId} != outbound ${outboundId}`, {
            expected: 'both directions on the current published agent (known drift: outbound pinned v29)',
            actual: 'different agents/versions', fix: 're-bind outbound (fix-spec, Jen yes)',
          });
        }
      } else {
        add('retell: number registered', 'FAIL', `${OFFICIAL_LINE} not in Retell phone numbers`, {
          expected: 'line registered to Retell', actual: 'absent', fix: 'investigate number import before go-live',
        });
      }
    } else {
      add('retell: list-phone-numbers', 'FAIL', `HTTP ${pn.status} ${pn.error || ''}`, {
        expected: '200 array', actual: `HTTP ${pn.status}`, fix: 'verify RETELL_API_KEY against Render env group',
      });
    }

    // ---- 3. Each bound agent: published? voice? CIPA? tools? webhook? ----
    for (const [dir, agentId] of [['inbound', inboundId], ['outbound', outboundId]]) {
      if (!agentId) { add(`agent(${dir}) checks`, 'SKIP', 'no agent bound'); continue; }
      const a = await retellGet(`/get-agent/${agentId}`);
      if (a.status !== 200 || !a.json) {
        add(`agent(${dir}): fetch`, 'FAIL', `HTTP ${a.status}`, { expected: '200', actual: `HTTP ${a.status}`, fix: 'check agent id / key' });
        continue;
      }
      const ag = a.json;
      add(`agent(${dir}): identity`, 'PASS', `${ag.agent_name || '(unnamed)'} v${ag.version ?? '?'} published=${ag.is_published ?? 'unknown'}`);
      if (ag.is_published === false) {
        add(`agent(${dir}): published`, 'FAIL', 'live binding points at a DRAFT', {
          expected: 'is_published true', actual: 'false', fix: 'POST /publish-agent then verify by GET (fix-spec)',
        });
      }
      const vd = voiceConfigDiff(ag);
      add(`agent(${dir}): voice locked values`, vd.length === 0 ? 'PASS' : 'FAIL', vd.length === 0 ? 'matches Jen-locked config' : vd.join('; '),
        vd.length ? { expected: 'locked 2026-05-25 voice config', actual: vd.join('; '), fix: 'restore + publish (fix-spec, Jen yes)' } : undefined);
      // Strip the query string: Retell webhook URLs carry the shared secret as a param.
      add(`agent(${dir}): webhook url set`, ag.webhook_url ? 'PASS' : 'FAIL', ag.webhook_url ? String(ag.webhook_url).split('?')[0] : 'no webhook_url on agent',
        ag.webhook_url ? undefined : { expected: 'MCP end-of-call webhook', actual: 'none', fix: 'wire webhook (fix-spec)' });

      const llmId = ag.response_engine?.llm_id;
      if (!llmId) { add(`agent(${dir}): llm`, 'FAIL', 'no llm_id resolvable', { expected: 'response_engine.llm_id', actual: 'missing', fix: 'inspect agent config in dashboard' }); continue; }
      const llm = await retellGet(`/get-retell-llm/${llmId}`);
      if (llm.status !== 200 || !llm.json) { add(`agent(${dir}): llm fetch`, 'FAIL', `HTTP ${llm.status}`, { expected: '200', actual: `HTTP ${llm.status}`, fix: 'check llm id' }); continue; }
      const greeting = `${llm.json.begin_message || ''}\n${llm.json.general_prompt || ''}`;
      add(`agent(${dir}): CIPA disclosure in greeting/prompt`, cipaPresent(greeting) ? 'PASS' : 'FAIL',
        cipaPresent(greeting) ? 'recording disclosure found' : 'NO recording disclosure anywhere in begin_message or prompt',
        cipaPresent(greeting) ? undefined : { expected: '"this call may be recorded" in greeting', actual: 'absent', fix: 'CIPA greeting fix-spec (top priority)' });
      const missing = missingBookingTools(llm.json.general_tools);
      add(`agent(${dir}): booking tools wired`, missing.length === 0 ? 'PASS' : 'FAIL',
        missing.length === 0 ? 'check_availability_cal + book_appointment_cal present' : `missing: ${missing.join(', ')}`,
        missing.length ? { expected: 'both cal tools on LLM', actual: `missing ${missing.join(', ')}`, fix: 'booking fix-spec' } : undefined);
    }

    // ---- 4. Recent calls (read-only query; POST verb but no mutation) ----
    const calls = await req(`${RETELL}/v2/list-calls`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RETELL_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ limit: 3, sort_order: 'descending' }),
    });
    const list = calls.json && unwrapArray(calls.json, 'calls');
    if (calls.status === 200 && Array.isArray(list)) {
      if (list.length === 0) {
        add('calls: recent activity', 'INFO', 'no calls on record — end-to-end trace needs Jen\'s live test call');
      } else {
        for (const c of list) {
          const when = c.start_timestamp ? new Date(c.start_timestamp).toISOString() : '?';
          add('calls: recent', 'INFO', `${c.call_id} ${when} status=${c.call_status} analyzed=${!!c.call_analysis}`);
        }
      }
    } else {
      add('calls: list-calls', 'FAIL', `HTTP ${calls.status} ${calls.error || ''}`, { expected: '200', actual: `HTTP ${calls.status}`, fix: 'check key/route' });
    }
  } else {
    add('retell checks', 'SKIP', 'RETELL_API_KEY missing');
  }

  // ---- 5. Pipeline reachability ----
  const mcp = await req('https://brandedflow.onrender.com/health');
  add('mcp server (webhook host) reachable', mcp.status === 200 ? 'PASS' : mcp.status === 404 ? 'INFO' : 'FAIL',
    `HTTP ${mcp.status}${mcp.status === 404 ? ' (/health missing; host up)' : ''}`,
    mcp.status === 0 ? { expected: 'reachable', actual: mcp.error, fix: 'check Render service' } : undefined);
  const hub = await req('https://brandedflow-hub-api.onrender.com/health');
  add('hub api reachable', hub.status === 200 ? 'PASS' : hub.status === 404 ? 'INFO' : 'FAIL', `HTTP ${hub.status}`);

  if (process.env.N8N_API_KEY) {
    const base = (process.env.N8N_URL || 'https://n8n-automation-r6iy.onrender.com').replace(/\/$/, '');
    const wf = await req(`${base}/api/v1/workflows?active=true`, { headers: { 'X-N8N-API-KEY': process.env.N8N_API_KEY } });
    const items = wf.json?.data;
    if (wf.status === 200 && Array.isArray(items)) {
      const retellFlows = items.filter((w) => /retell|end.of.call|receptionist/i.test(w.name || ''));
      const hasReceptionist = retellFlows.length > 0;
      add('n8n: retell routing workflow active', hasReceptionist ? 'PASS' : 'FAIL',
        hasReceptionist ? retellFlows.map((w) => w.name).join(' | ') : 'no active workflow matching /retell|end-of-call|receptionist/',
        hasReceptionist ? undefined : { expected: 'active end-of-call routing flow', actual: 'none active', fix: 'activate/import flow (fix-spec)' });
    } else {
      add('n8n: api', 'FAIL', `HTTP ${wf.status} ${wf.error || ''}`, { expected: '200', actual: `HTTP ${wf.status}`, fix: 'verify N8N_API_KEY' });
    }
  } else {
    add('n8n checks', 'SKIP', 'N8N_API_KEY missing');
  }

  // ---- 6. Cal.com ----
  if (process.env.CAL_COM_API_KEY) {
    const calHeaders = { Authorization: `Bearer ${process.env.CAL_COM_API_KEY}` };
    const me = await req('https://api.cal.com/v2/me', { headers: calHeaders });
    const meData = me.json && me.json.data;
    if (me.status === 200 && meData) {
      add('cal.com: key valid (v2)', 'PASS', `account: ${meData.username || meData.email || '(unnamed)'}`);
      const ev = await req('https://api.cal.com/v2/event-types', { headers: { ...calHeaders, 'cal-api-version': '2024-06-14' } });
      const types = ev.json && ev.json.data;
      add('cal.com: event types', ev.status === 200 && Array.isArray(types) && types.length > 0 ? 'PASS' : 'FAIL',
        Array.isArray(types) ? types.map((t) => `${t.title} (${t.lengthInMinutes}min)`).slice(0, 5).join(' | ') : `HTTP ${ev.status}`,
        Array.isArray(types) && types.length ? undefined : { expected: 'at least one bookable event type', actual: 'none/error', fix: 'booking fix-spec' });
    } else {
      add('cal.com: key valid (v2)', 'FAIL', `HTTP ${me.status}`, { expected: '200', actual: `HTTP ${me.status}`, fix: 'verify CAL_COM_API_KEY (Render env group)' });
    }
  } else {
    add('cal.com checks', 'SKIP', 'CAL_COM_API_KEY missing');
  }

  // NOTE deliberately not checked here: whether Cal.com availability mirrors Jen's
  // real calendar (needs her eyes — part of her live test), and Hub call-log entries
  // (no public read endpoint; Jen verifies on screen).

  // ---- report ----
  const date = new Date().toISOString().slice(0, 10);
  const outDir = path.join(REPO, 'business-os', 'comms', 'outputs');
  fs.mkdirSync(outDir, { recursive: true });
  const lines = [
    `# receptionist live audit — ${new Date().toISOString()}`,
    '',
    'Zero mutations performed. Sources: live Twilio/Retell/n8n/Cal.com/MCP/Hub APIs.',
    '',
    '| # | check | result | evidence |',
    '|---|-------|--------|----------|',
    ...rows.map((r, i) => `| ${i + 1} | ${r.check} | ${r.result} | ${String(r.evidence).replace(/\|/g, '/')} |`),
    '',
    '## FAIL details',
    ...failDetails.flatMap((f) => [`### ${f.check}`, `- expected: ${f.expected}`, `- actual: ${f.actual}`, `- candidate fix-spec: ${f.fix}`, '']),
  ];
  const outPath = path.join(outDir, `${date}-receptionist-audit.md`);
  fs.writeFileSync(outPath, lines.join('\n'));
  const counts = { PASS: 0, FAIL: 0, SKIP: 0 };
  rows.forEach((r) => { if (counts[r.result] !== undefined) counts[r.result]++; });
  console.log(`\nReport: ${path.relative(REPO, outPath)}`);
  console.log(`Totals: ${rows.length} checks — ${counts.PASS} PASS / ${counts.FAIL} FAIL / ${counts.SKIP} SKIP`);
}

main().catch((e) => { console.error('audit crashed:', e.message); process.exit(1); });
