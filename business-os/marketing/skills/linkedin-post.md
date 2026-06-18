# Skill: linkedin-post

## Purpose
Writes a LinkedIn post in the branded+Flow voice following copy rules and positioning guidelines.

## When to use
- When Jennifer requests a LinkedIn post on a topic or from a note/idea
- During content calendar execution when a post slot is due
- When a client win, insight, or industry moment is worth publishing

## Inputs
- Topic or raw idea (required)
- Post type: thought leadership / client story / behind-the-scenes / offer-adjacent / positioning
- Tone dial: professional / conversational / direct / warm (default: conversational + direct)
- Brand guidelines from `foundation/brand/` (load before writing)
- Copy rules from `context/copy-rules.md` (load before writing)
- Any reference content (article, note, conversation excerpt)

## Steps
1. Load brand guidelines and copy rules
2. Identify the one core insight or point of view the post should land
3. Write a hook (first 2 lines) — must stop the scroll without being clickbait
4. Develop the body — short paragraphs, no jargon, no agency-speak
5. Write a close — CTA or rhetorical question that invites engagement (not "DM me to learn more")
6. Check against copy rules: no buzzwords, no passive voice, no filler phrases
7. Check positioning: post should reinforce brand + website + automation as a unified system
8. Output final draft with character count

## Output format
Plain text post saved to `outputs/linkedin-YYYY-MM-DD-[slug].md`:
- Hook (2 lines)
- Body (3-6 short paragraphs or punchy line breaks)
- Close (1-2 lines)
- Character count note
- Optional: 3-5 hashtag suggestions (not appended to post by default)

## Rules
- Never use the word "leverage" or "synergy"
- Never write "DM me" as a CTA — use softer or more specific prompts
- Posts must sound like Jennifer, not a brand account
- No em-dash overuse — max one per post
- Do not publish — output is a draft for Jennifer's review only
