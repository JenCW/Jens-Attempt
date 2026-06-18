// AIRTABLE_SCHEMA_IS_LIVE-FIRST (from CLAUDE.md hard rules).
//
// The Airtable branch of this tool is intentionally stubbed until the 11 intake fields are
// provisioned in the master base (appYXzdeB0MUlwqFN, Clients table). Before wiring the live
// Airtable read:
//   1. Run the discovery_protocol in intake/schema.json § airtable.discovery_protocol.
//      It queries https://api.airtable.com/v0/meta/bases/appYXzdeB0MUlwqFN/tables and returns
//      real field ids.
//   2. If the 11 intake fields are missing, route to the airtable-schema-designer skill
//      (.claude/skills-library/airtable-schema-designer/SKILL.md) to design + create them.
//   3. Once live, replace design_proposal:true with the resolved field ids in schema.json
//      and implement the airtable branch of execute() below using the canonical Airtable
//      client at _platform/mcps/_lib/ (same one used by add-client-to-airtable,
//      dual-write-lead-to-airtable, etc.).
//
// Do NOT ship the airtable branch without running the discovery_protocol first — that is the
// entire point of the live-first rule.

const fs = require('fs');
const path = require('path');
const { requireClientId } = require('../../tools/_lib/client');
const { getClientDir } = require('../../tools/_lib/client');

const REQUIRED_TOPICS = [
  'business_facts',
  'ideal_client',
  'project_type',
  'price_point',
  'geography',
  'reputation',
  'proof_points',
  'founder_story',
  'aesthetic_preferences',
  'competitors',
  'red_flags',
];

function topicToHeading(id) {
  return id
    .split('_')
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}

function parseMarkdown(text) {
  const topics = {};
  const headingToId = {};
  for (const id of REQUIRED_TOPICS) headingToId[topicToHeading(id).toLowerCase()] = id;

  const lines = text.split(/\r?\n/);
  let currentId = null;
  let buffer = [];
  const warnings = [];

  const flush = () => {
    if (currentId) {
      const body = buffer.join('\n').trim();
      if (body.length > 0) topics[currentId] = body;
    }
    buffer = [];
  };

  for (const line of lines) {
    const m = line.match(/^##\s+(.+?)\s*$/);
    if (m) {
      flush();
      const headingLower = m[1].trim().toLowerCase();
      if (headingToId[headingLower]) {
        currentId = headingToId[headingLower];
      } else {
        currentId = null;
        warnings.push(`unrecognized heading "## ${m[1]}"`);
      }
      continue;
    }
    if (currentId) buffer.push(line);
  }
  flush();
  return { topics, warnings };
}

async function readMarkdownFallback(PROJECT_ROOT, clientId) {
  const mdPath = path.join(getClientDir(PROJECT_ROOT, clientId), 'brand', 'intake.md');
  if (!fs.existsSync(mdPath)) return null;
  const text = fs.readFileSync(mdPath, 'utf8');
  return parseMarkdown(text);
}

function computeMissing(topics) {
  return REQUIRED_TOPICS.filter((t) => {
    const v = topics[t];
    if (!v) return true;
    if (typeof v === 'string') return v.trim().length === 0;
    if (typeof v === 'object') return Object.keys(v).length === 0;
    return true;
  });
}

module.exports = {
  description:
    'Collect Brand OS intake for a client. Pulls the 11 required topics from Airtable (primary) or reads the markdown fallback at clients/{id}/brand/intake.md. Writes structured intake.json. Returns missing topics if the intake is incomplete — does NOT advance the milestone on its own.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
    source: {
      type: 'string',
      required: false,
      description: 'One of: "airtable" | "markdown" | "auto" (default "auto" — try Airtable, fall back to markdown)',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, validate inputs and return effect without writing.',
    },
  },

  async execute(params, context) {
    const clientId = requireClientId(params);
    const PROJECT_ROOT = context?.PROJECT_ROOT || process.env.PROJECT_ROOT || process.cwd();
    const dryRun = params.dryRun === true;
    const source = (params.source || 'auto').trim();

    if (!['airtable', 'markdown', 'auto'].includes(source)) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'error',
        required_action: 'use one of: airtable | markdown | auto',
        reason: `unknown source "${source}"`,
        record_id: `${clientId}:brand-os:intake`,
      };
    }

    // Airtable read intentionally stubbed. The Airtable client lives at
    // _platform/mcps/_lib/ — wire in the live-first schema lookup when the
    // intake fields are provisioned. Until then, markdown fallback is the
    // working path.
    let topics = {};
    let usedSource = null;
    const warnings = [];

    if (source === 'markdown' || source === 'auto') {
      const parsed = await readMarkdownFallback(PROJECT_ROOT, clientId);
      if (parsed) {
        topics = parsed.topics;
        warnings.push(...parsed.warnings);
        usedSource = 'markdown';
      }
    }

    if (source === 'airtable') {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'not-implemented',
        severity: 'warn',
        required_action:
          'provision Airtable intake fields per intake/schema.json, then implement the Airtable read branch in collect-intake.js',
        reason: 'Airtable intake read path is not yet wired — use source=markdown or source=auto with a markdown fallback',
        record_id: `${clientId}:brand-os:intake`,
      };
    }

    if (!usedSource) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'no-source',
        severity: 'error',
        required_action: `create clients/${clientId}/brand/intake.md with the 11 topic headings, or wire Airtable`,
        reason: 'no intake source available (Airtable stubbed, markdown fallback missing)',
        record_id: `${clientId}:brand-os:intake`,
      };
    }

    const missing = computeMissing(topics);

    const output = {
      version: 1,
      client_id: clientId,
      collected_at: new Date().toISOString(),
      source: usedSource,
      topics,
      missing,
      parse_warnings: warnings,
    };

    const outPath = path.join(
      getClientDir(PROJECT_ROOT, clientId),
      'brand',
      'intake.json'
    );

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: missing.length > 0 ? 'warn' : 'info',
        required_action:
          missing.length > 0
            ? `populate missing topics: ${missing.join(', ')}`
            : 'run again without dryRun to persist',
        reason: `would write ${Object.keys(topics).length}/11 topics from ${usedSource}`,
        record_id: `${clientId}:brand-os:intake`,
        output_preview: output,
      };
    }

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(output, null, 2));

    return {
      ok: missing.length === 0,
      action_taken: 'intake_written',
      client_id: clientId,
      signal: missing.length === 0 ? 'ready' : 'incomplete',
      severity: missing.length === 0 ? 'info' : 'warn',
      required_action:
        missing.length === 0
          ? 'mark cdf.brand.intake=complete via record-brand-os-milestone'
          : `populate missing topics: ${missing.join(', ')}`,
      reason: `wrote intake.json (${Object.keys(topics).length}/11 topics from ${usedSource})`,
      record_id: `${clientId}:brand-os:intake`,
      artifact_path: path.posix.join('clients', clientId, 'brand', 'intake.json'),
      missing,
      source: usedSource,
      parse_warnings: warnings,
    };
  },
};
