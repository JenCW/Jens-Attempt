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
