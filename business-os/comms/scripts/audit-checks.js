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
