# iOS Shortcut: "Post Today"

A one-tap iPhone shortcut that grabs your latest video and kicks off the daily-post pipeline.

## What it does

1. Asks "What day are we on?" → you tap a number
2. Asks "What's this video about?" → you dictate 1-2 sentences (Siri voice-to-text is fine)
3. Picks the most recent video from your Camera Roll
4. Uploads it to a temporary public URL (via the BF n8n upload endpoint)
5. POSTs `{ video_url, day_number, video_description }` to the n8n webhook
6. Shows you a confirmation: "Drafted. Check Hub in ~30 seconds."

The whole thing takes you ~15 seconds.

---

## Install (one time, on your iPhone)

1. Open **Shortcuts** app on your iPhone
2. Tap **+** (top right) → "New Shortcut"
3. Add these actions in order:

### Action 1 — Ask for day number
- Search "Ask for Input"
- Prompt: `What day are we on?`
- Input Type: **Number**
- Save the result as variable `DayNumber`

### Action 2 — Ask for video description
- Search "Ask for Input"
- Prompt: `What's this video about? (1-2 sentences)`
- Input Type: **Text**
- Save the result as variable `Description`

### Action 3 — Get latest video from camera roll
- Search "Get Latest Photos"
- Set: Get Latest **1** photo
- Filter: Media Type is **Video**
- Save the result as variable `Video`

### Action 4 — Upload video to BF
- Search "Get Contents of URL"
- URL: `https://brandedflow.onrender.com/upload/video`
- Method: **POST**
- Headers:
  - `X-API-Key`: *(use the value from BF .env — Jen has this)*
  - `Content-Type`: `multipart/form-data`
- Request Body: **Form**
  - `file`: select variable `Video`
- Save the result as variable `UploadResult`

### Action 5 — Trigger the draft webhook
- Search "Get Contents of URL"
- URL: `https://brandedflow.onrender.com/run`
- Method: **POST**
- Headers:
  - `X-API-Key`: *(same as above)*
  - `Content-Type`: `application/json`
- Request Body: **JSON**
```json
{
  "automation": "daily-video-post",
  "params": {
    "action": "draft",
    "video_url": "{{UploadResult.url}}",
    "day_number": "{{DayNumber}}",
    "video_description": "{{Description}}"
  }
}
```

### Action 6 — Show confirmation
- Search "Show Notification"
- Title: `Day {{DayNumber}} drafted`
- Body: `Check Hub in 30 sec to approve all 5 captions.`

4. Tap the shortcut name at the top → rename to **Post Today**
5. Tap the share icon → **Add to Home Screen** (gives you a one-tap launcher)

---

## Daily routine (after install)

1. Film your video on iPhone like normal
2. Tap **Post Today** on home screen
3. Type the day number, dictate the description
4. Confirmation appears
5. ~30 sec later, open Hub on phone or laptop → approval card waiting
6. Read all 5 captions, tap edit if you want to tweak any, tap **Approve All**
7. Done. Posts go out tomorrow at the scheduled times.

---

## Backup plan

If the Shortcut breaks, you can hit the same webhook from any tool — Make.com, Zapier, or just curl:

```bash
curl -X POST https://brandedflow.onrender.com/run \
  -H "X-API-Key: <key>" \
  -H "Content-Type: application/json" \
  -d '{
    "automation": "daily-video-post",
    "params": {
      "action": "draft",
      "video_url": "https://...",
      "day_number": 5,
      "video_description": "Talking about how I research builders all morning before the kids wake up."
    }
  }'
```
