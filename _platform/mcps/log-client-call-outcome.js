const fs = require('fs').promises;
const path = require('path');

function normalizePhone(value) {
  return String(value || '').replace(/\D/g, '');
}

async function loadBase(absPath) {
  const raw = await fs.readFile(absPath, 'utf8');
  return JSON.parse(raw);
}

async function saveBase(absPath, data) {
  await fs.writeFile(absPath, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = {
  description: 'Write client-specific call outcome logs into the dummy base for receptionist demo/testing.',

  params: {
    client_id: {
      type: 'string',
      required: false,
      description: 'Client identifier.',
    },
    caller_phone: {
      type: 'string',
      required: false,
      description: 'Caller phone to resolve client.',
    },
    caller_email: {
      type: 'string',
      required: false,
      description: 'Caller email to resolve client.',
    },
    call_outcome: {
      type: 'string',
      required: true,
      description: 'Outcome label (booked, curious, voicemail, not_interested, etc.).',
    },
    call_summary: {
      type: 'string',
      required: false,
      description: 'Short call summary.',
    },
    next_action: {
      type: 'string',
      required: false,
      description: 'Suggested next action.',
    },
    dummy_file: {
      type: 'string',
      required: false,
      description:
        'Path to dummy client base JSON. Default: foundation/schemas/airtable/seed-data/dummy-client-job-base.json',
    },
  },

  async execute(params = {}, context = {}) {
    const projectRoot = context?.PROJECT_ROOT || context?.projectRoot || process.cwd();
    const dummyFile =
      params.dummy_file || 'foundation/schemas/airtable/seed-data/dummy-client-job-base.json';
    const absPath = path.join(projectRoot, dummyFile);

    let base;
    try {
      base = await loadBase(absPath);
    } catch (error) {
      return { ok: false, error: `Failed to load dummy base: ${error.message}` };
    }

    const clients = Array.isArray(base.clients) ? base.clients : [];
    const byClientId = String(params.client_id || '').trim();
    const byEmail = String(params.caller_email || '').trim().toLowerCase();
    const byPhone = normalizePhone(params.caller_phone);

    const client = clients.find((c) => {
      if (byClientId && c.client_id === byClientId) return true;
      if (byEmail && String(c.contact_email || '').toLowerCase() === byEmail) return true;
      if (byPhone && normalizePhone(c.contact_phone) === byPhone) return true;
      return false;
    });

    if (!client) {
      return {
        ok: false,
        error: 'No client found for call log write.',
      };
    }

    if (!Array.isArray(client.call_history)) {
      client.call_history = [];
    }

    const logEntry = {
      at: new Date().toISOString(),
      call_outcome: String(params.call_outcome || 'unknown'),
      call_summary: String(params.call_summary || ''),
      next_action: String(params.next_action || ''),
      caller_phone: String(params.caller_phone || ''),
      caller_email: String(params.caller_email || ''),
    };

    client.call_history.push(logEntry);
    client.last_call = logEntry;

    try {
      await saveBase(absPath, base);
    } catch (error) {
      return { ok: false, error: `Failed to save dummy base: ${error.message}` };
    }

    return {
      ok: true,
      client_id: client.client_id,
      business_name: client.business_name,
      last_call: logEntry,
      call_history_count: client.call_history.length,
    };
  },
};

