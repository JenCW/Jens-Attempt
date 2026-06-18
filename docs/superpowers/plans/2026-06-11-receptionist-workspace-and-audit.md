# Receptionist Specs 1+2 (Comms Workspace + Live Audit) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the `business-os/comms/` workspace (receptionist-scoped) and run a zero-mutation audit of the live receptionist stack, producing a PASS/FAIL report for Jen.

**Architecture:** Spec 1 clones `_platform/foundation/workspace-template/` into `business-os/comms/` with a directive scoped to the receptionist only. Spec 2 adds a small pure-function checks module (TDD'd) plus one read-only Node script that queries Twilio, Retell, n8n, Cal.com, MCP server, and Hub API live, and writes a markdown report to `business-os/comms/outputs/`.

**Tech Stack:** Node 18+ built-ins only (`https`, `fs`, `node:test`). No new dependencies. Credentials loaded from `_platform/mcp-server/.env` (never printed, never written).

**Spec:** `docs/superpowers/specs/2026-06-11-receptionist-go-live-design.md`

**Hard rules for every task:**
- ZERO mutations to live services. The only POST allowed is Retell's `POST /v2/list-calls`, which is a read-only query that happens to use POST.
- Never print or log a secret value. Key names yes, values never.
- Commits: Jen's standing rule is never commit without asking. Ask Jen once at execution start whether executors may commit per-task; if no, leave all work uncommitted and list the files at the end.

---

### Task 1: Clone the workspace template into business-os/comms

**Files:**
- Create: `business-os/comms/` (8 files from template)
- Delete: `business-os/comms/NOT_READY.md`

- [ ] **Step 1: Copy template files**

```bash
cp /Users/jennifercortez-walters/brandedflow-v2/_platform/foundation/workspace-template/*.md /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/
mkdir -p /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/inputs /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/outputs /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/ogevu-reports /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/scripts
```

- [ ] **Step 2: Delete NOT_READY.md (Jen's explicit decision 2026-06-11, recorded in the spec)**

```bash
rm /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/NOT_READY.md
```

- [ ] **Step 3: Fill the generic placeholders in the agent + log files**

```bash
cd /Users/jennifercortez-walters/brandedflow-v2/business-os/comms
sed -i '' 's/\[WORKSPACE NAME\]/Comms (Receptionist)/g; s/\[folder\]/business-os\/comms/g; s/\[folder, e.g. business-os\/sales\]/business-os\/comms/g' orchestrator-agent.md executor-agent.md validator-agent.md lessons.md writeback.md CLAUDE.md directive.md skill.md
```

- [ ] **Step 4: Verify**

Run: `ls /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/`
Expected: `CLAUDE.md directive.md executor-agent.md inputs lessons.md ogevu-reports orchestrator-agent.md outputs scripts skill.md validator-agent.md writeback.md` — and NO `NOT_READY.md`.

Run: `grep -rl 'WORKSPACE NAME' /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/ || echo CLEAN`
Expected: `CLEAN`

---

### Task 2: Write the comms directive (receptionist-scoped)

**Files:**
- Overwrite: `business-os/comms/directive.md`

- [ ] **Step 1: Write the full directive**

Write exactly this to `business-os/comms/directive.md`:

```markdown
# Directive — Comms (Receptionist)

**Zone:** `business-os/comms`
**Status:** active
**Owner:** Jennifer Cortez-Walters
**Inherits from:** `_platform/foundation/directives/00-ogevu.md`
**Purpose:** Run branded+Flow's AI phone receptionist (Marissa) as Jen's real front office on +19495065900. Jen is customer zero.
**Last updated:** 2026-06-11

---

## Scope

- IN: the AI phone receptionist only — inbound answering, outbound follow-up calls on consented leads, booking, call→Hub pipeline, and audits of that stack.
- OUT (explicitly, per Jen 2026-06-11): inbox/email triage, the comms communicator API. Do not build or route those here without a new decision from Jen.

## Governing decisions (locked by Jen 2026-06-11 — full record in `docs/superpowers/specs/2026-06-11-receptionist-go-live-design.md`)

1. +19495065900 is the official branded+Flow business line.
2. CIPA all-party consent disclosure lives inside the greeting, inbound AND outbound. It never comes out.
3. Go-live bar: answer + message + Hub; real booking on Jen's calendar; auto outbound follow-up on new consented leads.
4. Outbound fires automatically on a new lead, guarded by a business-hours window and a consented-sources-only rule. Scraped lists never dial.
5. Jen live-tests every scenario herself. Her calls are the only acceptance gate.

## Hard rules

- Voice config is LOCKED (11labs-Jenny, speed 1.05, volume 1.9, interrupt 0.95, delay 100ms, responsiveness 1.0). No change without Jen's explicit yes.
- Every Retell PATCH is followed by `POST /publish-agent`, then verified by an independent GET. Unpublished = not done.
- No pricing quotes on calls. Marissa books; Jen closes.
- Audit runs are read-only. Mutations to Retell/Twilio/n8n/Cal.com happen only inside an approved fix-spec with Jen's yes.

## Allowed tools

- Retell API (read: get-agent, list-phone-numbers, get-retell-llm, list-calls): audit + verification.
- Twilio API (read: IncomingPhoneNumbers): number binding checks.
- n8n API (read: workflows list): routing-workflow state.
- Cal.com API (read: me, event-types): booking wiring checks.
- MCP server + Hub API (read: health endpoints): pipeline reachability.
- File writes inside this workspace; status POST to `hub/outputs/company/comms/status.json` + live Hub per `hub/directives/hub-write.md`.
- Write tools against Retell/Twilio/n8n/Cal.com: ONLY when a fix-spec naming the exact mutation has Jen's yes.

## Success criteria

- Audit spec: a PASS/FAIL report in `outputs/` covering every line in the go-live spec's audit checklist, produced with zero live mutations, and presented to Jen.
- Go-live (later fix-specs): Jen's three live test calls pass — prospect call (hears CIPA line, gets booked on her real calendar), message call (lands in Hub with transcript), test lead (Marissa calls her back inside the window).

## Prohibited actions

- Do not send, charge, post, deploy, or place live calls to real people without Jen's explicit yes.
- Do not call tools not listed above.
- Do not write outside this workspace (except Hub status writes).
- Do not mark work done — only the validator may do that.
- Do not touch inbox/email or the comms API (out of scope).
```

- [ ] **Step 2: Verify**

Run: `grep -c '9495065900' /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/directive.md`
Expected: `1` or more.

---

### Task 3: Write the comms skill (audit procedure)

**Files:**
- Overwrite: `business-os/comms/skill.md`

- [ ] **Step 1: Write the full skill**

Write exactly this to `business-os/comms/skill.md`:

```markdown
# Skill — Comms (Receptionist)

**Version:** 1.0.0
**Last updated:** 2026-06-11

---

## Procedure: live-system audit (read-only)

1. Run unit tests first: `node --test business-os/comms/scripts/audit-checks.test.js` — all pass before any live call.
2. Run the audit: `node business-os/comms/scripts/audit-receptionist-live.js`.
3. The script loads creds from `_platform/mcp-server/.env` (root `.env` first, mcp-server overrides). If a key is missing or rejected by the vendor, that is a FINDING (report it), not a fixable error — never write `.env`, never ask Jen for key values (they live in Render env group `BrandedFlow_Environment_Group`).
4. Read the report it writes to `outputs/<date>-receptionist-audit.md`. Spot-check 2 findings against the raw API responses before presenting.
5. Present the report to Jen with FAILs first. Each FAIL becomes a candidate fix-spec; Jen rules on each.

## Output format

Markdown report:

    # receptionist live audit — <ISO date>
    Zero mutations performed. Sources: live Twilio/Retell/n8n/Cal.com/MCP/Hub APIs.

    | # | check | result | evidence |
    |---|-------|--------|----------|
    | 1 | <check name> | PASS / FAIL / SKIP (reason) | <one-line fact, no secrets> |

    ## FAIL details
    ### <check name>
    - expected: …
    - actual: …
    - candidate fix-spec: <one line>

## Known failure modes

- Vendor key missing/401: mark SKIP with reason, keep going — partial audit beats no audit. Validator checks every SKIP has a reason naming the env var (name only, never value).
- Retell returns multiple agents named alike: bind findings to agent_id, never to display name.
- `list-calls` empty: not a FAIL of the pipeline — mark INFO "no recent calls to trace" and flag that the end-to-end trace needs Jen's live test call instead.
- Docs vs live disagreement: live wins. Report what the API said, note the doc that disagrees.
```

- [ ] **Step 2: Verify**

Run: `grep -c 'Zero mutations' /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/skill.md`
Expected: `1`

---

### Task 4: Checks module — failing tests first (TDD)

**Files:**
- Create: `business-os/comms/scripts/audit-checks.test.js`

- [ ] **Step 1: Write the failing tests**

```javascript
// business-os/comms/scripts/audit-checks.test.js
const { test } = require('node:test');
const assert = require('node:assert');
const {
  cipaPresent,
  voiceConfigDiff,
  findPhone,
  missingBookingTools,
  LOCKED_VOICE,
} = require('./audit-checks');

test('cipaPresent: true when greeting discloses call recording', () => {
  assert.equal(cipaPresent('Hi, thank you for calling branded and flow — this call may be recorded — this is Marissa.'), true);
  assert.equal(cipaPresent('Calls are RECORDED for quality.'), true);
  assert.equal(cipaPresent('I am recording this conversation for accuracy.'), true);
  assert.equal(cipaPresent('You are on a recorded line.'), true);
});

test('cipaPresent: false when "record" appears without a call-recording disclosure', () => {
  assert.equal(cipaPresent('Hi, thank you for calling branded and flow. This is Marissa, how may I help you?'), false);
  assert.equal(cipaPresent('I will record your message after the beep.'), false);
  assert.equal(cipaPresent('We keep a record of your preferences.'), false);
  assert.equal(cipaPresent(''), false);
  assert.equal(cipaPresent(null), false);
});

test('voiceConfigDiff: empty array when config matches locked values', () => {
  const agent = {
    voice_id: '11labs-Jenny',
    voice_speed: 1.05,
    volume: 1.9,
    interruption_sensitivity: 0.95,
    responsiveness: 1.0,
  };
  assert.deepEqual(voiceConfigDiff(agent), []);
});

test('voiceConfigDiff: names each mismatched field with expected vs actual', () => {
  const agent = {
    voice_id: '11labs-Jenny',
    voice_speed: 1.0,
    volume: 1.9,
    interruption_sensitivity: 0.95,
    responsiveness: 0.8,
  };
  const diff = voiceConfigDiff(agent);
  assert.equal(diff.length, 2);
  assert.ok(diff[0].includes('voice_speed') && diff[0].includes('1.05') && diff[0].includes('1'));
  assert.ok(diff[1].includes('responsiveness'));
});

test('voiceConfigDiff: missing fields count as mismatches', () => {
  const diff = voiceConfigDiff({ voice_id: '11labs-Jenny' });
  assert.equal(diff.length, 4);
});

test('LOCKED_VOICE matches Jen-locked values of 2026-05-25', () => {
  assert.deepEqual(LOCKED_VOICE, {
    voice_id: '11labs-Jenny',
    voice_speed: 1.05,
    volume: 1.9,
    interruption_sensitivity: 0.95,
    responsiveness: 1.0,
  });
});

test('findPhone: matches E.164 regardless of formatting in API response', () => {
  const numbers = [
    { phone_number: '+15550001111', inbound_agent_id: 'a1' },
    { phone_number: '+1 (949) 506-5900', inbound_agent_id: 'a2', outbound_agent_id: 'a3' },
  ];
  const hit = findPhone(numbers, '+19495065900');
  assert.equal(hit.inbound_agent_id, 'a2');
});

test('findPhone: null when absent or list empty', () => {
  assert.equal(findPhone([], '+19495065900'), null);
  assert.equal(findPhone([{ phone_number: '+15550001111' }], '+19495065900'), null);
});

test('missingBookingTools: empty when both cal tools present', () => {
  const tools = [{ name: 'check_availability_cal' }, { name: 'book_appointment_cal' }, { name: 'end_call' }];
  assert.deepEqual(missingBookingTools(tools), []);
});

test('missingBookingTools: lists each absent tool; tolerates null input', () => {
  assert.deepEqual(missingBookingTools([{ name: 'end_call' }]), ['check_availability_cal', 'book_appointment_cal']);
  assert.deepEqual(missingBookingTools(null), ['check_availability_cal', 'book_appointment_cal']);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd /Users/jennifercortez-walters/brandedflow-v2 && node --test business-os/comms/scripts/audit-checks.test.js`
Expected: FAIL — `Cannot find module './audit-checks'`

---

### Task 5: Checks module — implementation

**Files:**
- Create: `business-os/comms/scripts/audit-checks.js`

- [ ] **Step 1: Implement the module**

```javascript
// business-os/comms/scripts/audit-checks.js
// Pure check functions for the receptionist live audit. No I/O here.

// Jen-locked 2026-05-25. Do not change without her explicit yes.
const LOCKED_VOICE = {
  voice_id: '11labs-Jenny',
  voice_speed: 1.05,
  volume: 1.9,
  interruption_sensitivity: 0.95,
  responsiveness: 1.0,
};

function cipaPresent(text) {
  if (!text) return false;
  // CIPA disclosure = "record*" and "call/conversation/line" in the same sentence.
  // Narrow on purpose: a false PASS here is legal exposure; a false FAIL just gets a human look.
  const sentence = /\b(calls?|conversations?|line)\b[^.!?\n]*\brecord(ed|ing)?\b|\brecord(ed|ing)?\b[^.!?\n]*\b(calls?|conversations?|line)\b/i;
  return sentence.test(text);
}

function voiceConfigDiff(agent) {
  const diffs = [];
  for (const [field, expected] of Object.entries(LOCKED_VOICE)) {
    const actual = agent ? agent[field] : undefined;
    if (actual !== expected) {
      diffs.push(`${field}: expected ${expected}, actual ${actual === undefined ? 'MISSING' : actual}`);
    }
  }
  return diffs;
}

function normalizePhone(p) {
  return String(p || '').replace(/[^\d+]/g, '');
}

function findPhone(numbers, e164) {
  if (!Array.isArray(numbers)) return null;
  const target = normalizePhone(e164);
  return numbers.find((n) => normalizePhone(n.phone_number) === target) || null;
}

const BOOKING_TOOLS = ['check_availability_cal', 'book_appointment_cal'];

function missingBookingTools(tools) {
  const names = new Set((Array.isArray(tools) ? tools : []).map((t) => t && t.name).filter(Boolean));
  return BOOKING_TOOLS.filter((t) => !names.has(t));
}

module.exports = { cipaPresent, voiceConfigDiff, findPhone, missingBookingTools, LOCKED_VOICE };
```

- [ ] **Step 2: Run tests to verify they pass**

Run: `cd /Users/jennifercortez-walters/brandedflow-v2 && node --test business-os/comms/scripts/audit-checks.test.js`
Expected: all tests pass, 0 fail.

---

### Task 6: The audit script (read-only, full stack)

**Files:**
- Create: `business-os/comms/scripts/audit-receptionist-live.js`

Notes for the engineer:
- The old `_platform/scripts/receptionist-remote-health.js` is STALE — it loads `.env` from `4-automate/mcp-server/`, a path that no longer exists. Do not copy it; this script replaces it for receptionist purposes.
- Retell mixes versioned and unversioned routes: `GET https://api.retellai.com/list-phone-numbers`, `GET /get-agent/{id}` and `GET /get-retell-llm/{id}` are under `/v2` in this repo's usage (`_platform/mcps/refresh-receptionist-knowledge.js` uses `https://api.retellai.com/v2`). `POST /v2/list-calls` is a read-only query. If a route 404s, retry once at the other version prefix and note which worked in the report.
- The ONLY allowed POST is `POST /v2/list-calls`. Everything else is GET.

- [ ] **Step 1: Write the script**

```javascript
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
    r.on('error', (e) => resolve({ status: 0, error: e.message }));
    r.setTimeout(20000, () => { r.destroy(); resolve({ status: 0, error: 'timeout' }); });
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
    add(`env: ${k} set`, process.env[k] ? 'PASS' : 'FAIL', process.env[k] ? 'present (value hidden)' : 'missing');
  }

  // ---- 1. Twilio: who owns the number, where does voice point ----
  const sid = process.env.TWILIO_ACCOUNT_SID, tok = process.env.TWILIO_AUTH_TOKEN;
  let twilioNum = null;
  if (sid && tok) {
    const auth = Buffer.from(`${sid}:${tok}`).toString('base64');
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
        add('retell: number registered', 'PASS', `inbound=${inboundId || 'NONE'} v${binding.inbound_agent_version ?? '?'} / outbound=${outboundId || 'NONE'} v${binding.outbound_agent_version ?? '?'}`);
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
      add(`agent(${dir}): webhook url set`, ag.webhook_url ? 'PASS' : 'FAIL', ag.webhook_url ? String(ag.webhook_url).slice(0, 80) : 'no webhook_url on agent',
        ag.webhook_url ? undefined : { expected: 'MCP end-of-call webhook', actual: 'none', fix: 'wire webhook (fix-spec)' });

      const llmId = ag.response_engine && ag.response_engine.llm_id;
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
    const items = wf.json && wf.json.data;
    if (wf.status === 200 && Array.isArray(items)) {
      const retellFlows = items.filter((w) => /retell|end.of.call|receptionist/i.test(w.name || ''));
      add('n8n: retell routing workflow active', retellFlows.length > 0 ? 'PASS' : 'FAIL',
        retellFlows.length ? retellFlows.map((w) => w.name).join(' | ') : 'no active workflow matching /retell|end-of-call|receptionist/',
        retellFlows.length ? undefined : { expected: 'active end-of-call routing flow', actual: 'none active', fix: 'activate/import flow (fix-spec)' });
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
  const fails = rows.filter((r) => r.result === 'FAIL').length;
  const skips = rows.filter((r) => r.result === 'SKIP').length;
  console.log(`\nReport: ${path.relative(REPO, outPath)}`);
  console.log(`Totals: ${rows.length} checks — ${rows.filter((r) => r.result === 'PASS').length} PASS / ${fails} FAIL / ${skips} SKIP`);
}

main().catch((e) => { console.error('audit crashed:', e.message); process.exit(1); });
```

- [ ] **Step 2: Static safety check — no mutating calls**

Run: `grep -nE "method: *'(POST|PATCH|PUT|DELETE)'" /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/scripts/audit-receptionist-live.js`
Expected: exactly ONE match — the `list-calls` query. Any other match is a plan violation; remove it.

- [ ] **Step 3: Syntax check**

Run: `node --check /Users/jennifercortez-walters/brandedflow-v2/business-os/comms/scripts/audit-receptionist-live.js`
Expected: no output (clean).

---

### Task 7: Run the audit and present to Jen

**Files:**
- Create (by the script): `business-os/comms/outputs/<date>-receptionist-audit.md`

- [ ] **Step 1: Run unit tests once more**

Run: `cd /Users/jennifercortez-walters/brandedflow-v2 && node --test business-os/comms/scripts/audit-checks.test.js`
Expected: all pass.

- [ ] **Step 2: Run the live audit**

Run: `cd /Users/jennifercortez-walters/brandedflow-v2 && node business-os/comms/scripts/audit-receptionist-live.js`
Expected: console PASS/FAIL/SKIP/INFO lines, then `Report: business-os/comms/outputs/<date>-receptionist-audit.md` and totals. Exit 0. 401s/missing keys appear as FAIL/SKIP rows, not crashes.

- [ ] **Step 3: Outbound trigger + last-call trace (manual analysis, appended to the report)**

Append a section `## outbound trigger trace` to the report file answering, with file/API evidence:

1. What can fire an outbound call today? Read `_platform/mcps/trigger-retell-call.js` (note: header says "unused in current flow" — confirm or refute against the n8n active-workflow list the audit printed) and grep the three repo n8n flows for outbound call nodes:
   `grep -il 'create-phone-call\|create_phone_call\|outbound' /Users/jennifercortez-walters/brandedflow-v2/_platform/n8n/*.json`
2. Which lead sources could reach a dialer? For each trigger found, name its lead source and whether it is consented (form fill / caller / replier) or scraped. Per the directive, scraped must never dial — flag any path that could.
3. If the audit found a recent call, trace it to Airtable: with `AIRTABLE_API_KEY` + `AIRTABLE_MASTER_BASE_ID` from the same env, `curl -s -H "Authorization: Bearer $AIRTABLE_API_KEY" "https://api.airtable.com/v0/$AIRTABLE_MASTER_BASE_ID/Leads?maxRecords=3&sort%5B0%5D%5Bfield%5D=Last%20Modified&sort%5B0%5D%5Bdirection%5D=desc"` (never echo the key) and report whether the call's number/lead appears. If the table name differs, list tables via the base schema endpoint first. Hub visibility stays a Jen-eyes check.

- [ ] **Step 4: Spot-check two findings**

Pick one PASS and one FAIL from the report; re-run the underlying API call manually (curl with the same env var, value never echoed) and confirm the report told the truth. If they disagree, fix the script before presenting anything.

- [ ] **Step 5: Present to Jen**

Show: totals, every FAIL with its candidate fix-spec, every SKIP with the env var name it needs. FAILs first. Do NOT propose fixes beyond naming candidate fix-specs — Jen rules on each (spec decision: fix-specs are written only after she sees the audit).

- [ ] **Step 6: Status write**

Write `hub/outputs/company/comms/status.json` with shape `{"last_run": "<ISO now>", "status": "audit-complete", "summary": "<n> checks: <p> pass / <f> fail / <s> skip"}` and POST the same JSON to `https://brandedflow-hub-api.onrender.com/status/comms` with header `x-hub-key: $(cat ~/.brandedflow/hub-write-key)` per `hub/directives/hub-write.md`.

---

## Out of scope for this plan (deferred to fix-specs, after Jen sees the audit)

- Any mutation: CIPA prompt edit, outbound re-bind, publish calls, n8n changes, Cal.com changes.
- Outbound speed-to-lead wiring (its own spec — biggest in the stack).
- Official-number rollout (site, signatures, GBP).
- SMS hot-call alerts and warm transfer (post-go-live specs).
