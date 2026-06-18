const KEYWORDS = {
  unsubscribe: ['unsubscribe', 'remove me', 'take me off', 'stop emailing', 'opt out'],
  bounce: ['mailbox unavailable', 'delivery failed', 'undeliverable', 'recipient address rejected'],
  outOfOffice: ['out of office', 'ooo', 'automatic reply', 'away until'],
  hostile: ['stop contacting me', 'spam', 'leave me alone', 'wtf', 'fuck off'],
  notInterested: ['not interested', 'no thanks', 'pass', 'we are good', 'no need'],
  wrongPerson: ['wrong person', 'not the right person', 'i am not the person', 'best to contact'],
  referral: ['reach out to', 'contact ', 'speak with', 'talk to'],
  interested: ['interested', 'let us talk', 'let\'s talk', 'book', 'call next week', 'sounds good'],
};

function includesAny(text, phrases) {
  return phrases.some((phrase) => text.includes(phrase));
}

function classifyWithRules(text) {
  if (includesAny(text, KEYWORDS.unsubscribe)) return 'unsubscribe';
  if (includesAny(text, KEYWORDS.bounce)) return 'bounce';
  if (includesAny(text, KEYWORDS.outOfOffice)) return 'out-of-office';
  if (includesAny(text, KEYWORDS.hostile)) return 'hostile';
  if (includesAny(text, KEYWORDS.notInterested)) return 'not-interested';
  if (includesAny(text, KEYWORDS.wrongPerson)) return 'wrong-person';
  if (includesAny(text, KEYWORDS.referral)) return 'referral';
  if (includesAny(text, KEYWORDS.interested)) return 'interested';
  return 'objection';
}

function draftReply(intent, lead, bookingUrl = '') {
  const firstName = lead.contactName?.split(' ')?.[0] || 'there';

  switch (intent) {
    case 'interested':
      return {
        subject: `Re: ${lead.subject || lead.businessName}`,
        body: bookingUrl
          ? `Thanks ${firstName}. Happy to keep it simple. If it helps, here is the easiest way to grab a short time: ${bookingUrl}`
          : `Thanks ${firstName}. Happy to keep it simple. If it helps, send over two times that work next week and I will meet you there.`,
      };
    case 'objection':
      return {
        subject: `Re: ${lead.subject || lead.businessName}`,
        body: `Thanks ${firstName}. That makes sense. If it helps, I can send a short breakdown of what I was seeing and you can decide if it is worth revisiting later.`,
      };
    case 'wrong-person':
      return {
        subject: `Re: ${lead.subject || lead.businessName}`,
        body: `Thanks for the heads-up. Who would be the best person for me to send this to? I can keep it brief.`,
      };
    case 'referral':
      return {
        subject: `Re: ${lead.subject || lead.businessName}`,
        body: `Thanks ${firstName}. Appreciate the redirect. If you send me the best contact, I will keep the note short and relevant.`,
      };
    default:
      return { subject: '', body: '' };
  }
}

export function classifyReply(message, lead, { bookingUrl = '' } = {}) {
  const text = String(message || '').trim().toLowerCase();
  const intent = classifyWithRules(text);

  const mapping = {
    interested: { status: 'replied', reply_status: 'open', blocked: ['reply_open'] },
    objection: { status: 'replied', reply_status: 'open', blocked: ['reply_open'] },
    'wrong-person': { status: 'replied', reply_status: 'needs-contact-swap', blocked: ['reply_open'] },
    referral: { status: 'replied', reply_status: 'needs-new-contact', blocked: ['reply_open'] },
    'not-interested': { status: 'closed-lost', reply_status: 'closed', blocked: ['reply_closed'] },
    unsubscribe: { status: 'unsubscribed', reply_status: 'closed', blocked: ['unsubscribed'] },
    bounce: { status: 'bounced', reply_status: 'closed', blocked: ['bounced'] },
    'out-of-office': { status: 'replied', reply_status: 'paused', blocked: ['reply_open'] },
    hostile: { status: 'do-not-contact', reply_status: 'closed', blocked: ['do_not_contact'] },
  };

  const mapped = mapping[intent] || mapping.objection;
  const draft = draftReply(intent, lead, bookingUrl);

  return {
    intent,
    status: mapped.status,
    reply_status: mapped.reply_status,
    blocked_reasons: mapped.blocked,
    reply_draft_subject: draft.subject,
    reply_draft_body: draft.body,
    reply_requires_approval: Boolean(draft.subject || draft.body),
  };
}
