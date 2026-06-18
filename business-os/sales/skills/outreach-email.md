# Skill: outreach-email

## Purpose
Drafts an async-first outreach or follow-up email in the branded+Flow voice — no hard sell, no pressure, no templated openers.

## When to use
- When a lead scores Warm or Hot and needs first contact
- When following up on a stalled lead or post-discovery conversation
- When a referral needs a warm intro email
- When a cold lead shows a re-engagement signal

## Inputs
- Lead name and business name (required)
- Outreach type: first contact / follow-up / post-discovery / referral intro / re-engagement
- Lead source and qualification notes (from Airtable)
- Any context about their specific situation (what they build, pain point, signal that triggered outreach)
- branded+Flow voice guidelines from `context/copy-rules.md`

## Steps
1. Load copy rules and voice guidelines
2. Identify the single most relevant thing about this lead — what makes this email worth sending to them specifically?
3. Write subject line: specific, non-clickbait, 6-10 words
4. Write opening: acknowledge something real about them or their work — no "I hope this finds you well"
5. Write body: 2-3 short paragraphs — what branded+Flow does, why it's relevant to their situation, what makes it different
6. Write close: one low-friction CTA (a question, a short call offer, or an invitation — not "let me know your availability")
7. Check: async-first (no urgency pressure), no jargon, no pitch-deck energy
8. Save draft

## Output format
Plain text email saved to `outputs/outreach-[lead-slug]-YYYY-MM-DD.md`:
- Subject line
- Body
- Character/word count
- Recommended send time (if signal suggests timing preference)

## Rules
- Never open with "I" as the first word
- Never use "just checking in" or "circling back"
- No more than 200 words in the body
- Do not send — output is a draft for Jennifer's review only
- Every email must be specific to this lead — no generic copy-paste openers
