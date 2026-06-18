# Skill: feed-ingestion

## Purpose

Pulls and categorizes raw data from Gmail, iMessage, Calendar, and RSS feeds into a structured signal cache for
other skills to consume.

## When to use

- At the start of daily-brief execution
- When any skill needs fresh data from an external source
- On-demand when Jennifer requests a feed refresh

## Inputs

- Gmail API access (OAuth token)
- Google Calendar API access
- iMessage export or shortcut output (if available)
- RSS feed URLs (from config or `foundation/` pointer doc)
- Lookback window (default: 24 hours; configurable)

## Steps

1. Gmail pull:
   - Fetch unread messages from primary inbox within lookback window
   - Fetch starred/flagged messages regardless of read status
   - Categorize by sender type: client, lead, vendor, personal, noise
2. Calendar pull:
   - Fetch events for today + next 48 hours
   - Tag each event: client call, internal, admin, personal, deadline
3. iMessage pull (if available):
   - Parse shortcut output or export file
   - Flag any messages from known leads or clients (cross-reference Airtable contacts)
4. RSS pull:
   - Fetch new items from each configured feed
   - Categorize: industry news, competitor signal, content inspiration, noise
5. Write structured output to `hub/outputs/feed-cache-YYYY-MM-DD.json` (or `outputs/` at repo root)
6. Print ingestion summary: count per source, any errors

## Output format

JSON file with structure:

```json
{
  "pulled_at": "ISO timestamp",
  "gmail": { "unread": [], "flagged": [] },
  "calendar": { "today": [], "upcoming": [] },
  "imessage": { "flagged": [] },
  "rss": { "items": [] }
}
```

Console summary line per source: "Gmail: 12 unread, 3 flagged"

## Rules

- Never store email body content longer than 500 characters in cache — summaries only
- iMessage pull is optional; skip gracefully if not available
- RSS errors do not block Gmail or Calendar pulls — log and continue
- Cache is ephemeral — do not commit feed-cache files to git
