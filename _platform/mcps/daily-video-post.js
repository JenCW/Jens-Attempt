/**
 * daily-video-post.js
 *
 * Daily Video Posting MCP — "AI at 50" series + future content
 *
 * What it does (3 modes via `action` param):
 *   1. action="draft"   → Generates 5 platform-tuned captions for one video via Claude,
 *                         writes them to Airtable "Daily Video Posts" with status=pending_approval.
 *   2. action="approve" → Marks an Airtable row approved, sets scheduled_at per platform,
 *                         based on the rules in SCHEDULE below.
 *   3. action="post"    → Posts the approved video+caption to ONE platform via its API.
 *                         Called by n8n cron every 15 min, one row+platform at a time.
 *
 * Platforms: LinkedIn (priority), YouTube, Instagram, Facebook, TikTok
 *   - LinkedIn/YouTube/Instagram/Facebook: full native API posting
 *   - TikTok: queues a "ready to post manually" notification until Content Posting API
 *     app review clears (2-4 weeks). Caption + video are pre-staged in Airtable.
 *
 * Schedule (US Pacific):
 *   LinkedIn  Mon-Fri 7:30am   ← priority slot
 *   Facebook  every day 1:00pm
 *   YouTube   every day 5:00pm
 *   Instagram every day 7:00pm
 *   TikTok    every day 7:00pm (manual notification)
 *
 * Required env vars (populated post-OAuth setup; missing creds = graceful skip):
 *   ANTHROPIC_API_KEY, AIRTABLE_API_KEY, AIRTABLE_DAILY_POSTS_TABLE_ID
 *   LINKEDIN_ACCESS_TOKEN, LINKEDIN_AUTHOR_URN
 *     (LINKEDIN_AUTHOR_URN = urn:li:organization:{id} for the @brandedandflow company page;
 *      legacy LINKEDIN_PERSON_URN env var still accepted for back-compat)
 *   YOUTUBE_REFRESH_TOKEN, YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET
 *   META_PAGE_ACCESS_TOKEN, META_PAGE_ID, META_IG_USER_ID
 *   TIKTOK_ACCESS_TOKEN, TIKTOK_OPEN_ID  (when app review clears)
 *
 * Make.com webhook env vars (preferred posting backend — when set, native API
 * code above is bypassed for that platform; eliminates dev-portal work):
 *   MAKE_LINKEDIN_HOOK, MAKE_YOUTUBE_HOOK, MAKE_FACEBOOK_HOOK,
 *   MAKE_INSTAGRAM_HOOK, MAKE_TIKTOK_HOOK
 *
 * Directive: business-os/marketing/daily-video-post-directive.md
 */

const axios = require('axios');

const AIRTABLE_BASE = process.env.AIRTABLE_MASTER_BASE_ID || 'appYXzdeB0MUlwqFN';
const AIRTABLE_TABLE = process.env.AIRTABLE_DAILY_POSTS_TABLE_ID || 'Daily Video Posts';

// ─── Posting schedule (Pacific Time) ────────────────────────────────────────

const SCHEDULE = {
  linkedin:  { time: '07:30', days: [1, 2, 3, 4, 5], priority: 1 },
  facebook:  { time: '13:00', days: [0, 1, 2, 3, 4, 5, 6], priority: 4 },
  youtube:   { time: '17:00', days: [0, 1, 2, 3, 4, 5, 6], priority: 2 },
  instagram: { time: '19:00', days: [0, 1, 2, 3, 4, 5, 6], priority: 3 },
  tiktok:    { time: '19:00', days: [0, 1, 2, 3, 4, 5, 6], priority: 5, manual: true },
};

const PLATFORMS = Object.keys(SCHEDULE);

// ─── Caption drafter (Claude) ───────────────────────────────────────────────

const CAPTION_SYSTEM_PROMPT = `You are Jennifer Cortez-Walters, founder of branded+Flow. You're documenting a 50-day journey called "AI at 50 — getting my first client at 50" on social.

Your voice:
- Direct, real, no corporate fluff
- Mom of 4 rebuilding after personal/financial loss
- Building a brand+automation system for custom home builders ($5M+ projects, SoCal)
- Writes how she talks: short sentences, plainspoken, occasional dry humor
- Never markets at people — shares what she's doing and what she's learning

You will receive: a description of tonight's video, plus the day number.

Output: a JSON object with 5 captions, one per platform, each tuned to that platform's algorithm + audience norms.

Platform rules:

LINKEDIN (priority — most important channel)
- 1300-1800 chars. Long-form storytelling works.
- First line is a HOOK that earns the "see more" click. Often a contrarian take, a vulnerable admission, or a sharp observation.
- Whitespace between paragraphs. 1-2 sentence paragraphs.
- 3-4 hashtags at the end max. Use #AIAt50 + 2-3 industry tags (#CustomHomes, #ConstructionTech, #SoCalRealEstate, #SmallBusiness, #FoundersJourney).
- No emojis at the start. Sparing emojis in body OK.
- End with a question or a statement that invites reply.

INSTAGRAM
- 150 char first line is the hook (this is what shows in feed before "more").
- Total 500-1000 chars OK.
- Conversational, slightly more personality than LinkedIn.
- 8-12 hashtags at the end. Mix of #AIAt50, #CustomHomeBuilder, #SoCalBuilder, #FoundersJourney, #WomenInBusiness, #BuildInPublic, #StartupLife, #MomEntrepreneur.
- 1-3 relevant emojis OK.

YOUTUBE (Shorts)
- "title": ≤55 chars. Front-load the hook. Include "Day N" and "AI at 50".
- "description": 200-400 chars. First 2 lines are hook + value prop.
- 3-5 hashtags inline at end of description: #Shorts #AIAt50 + topical.
- No emojis in title.

FACEBOOK
- 80-150 chars optimal. Conversational.
- 1-2 hashtags max. FB doesn't reward hashtag spam.
- 1-2 emojis OK.

TIKTOK
- 100-150 chars.
- Hook in first 5 words.
- 4-6 hashtags. Always include #AIAt50, #fyp. Topical: #SmallBusinessTok, #FoundersOfTikTok, #SoCalBusiness, #WomenInTech.
- Casual, slightly punchier than IG.

CRITICAL:
- Always include "Day N" or "Day N of 50" naturally in LinkedIn, IG, YouTube title, TikTok.
- Never use the word "journey" in a corporate way. Avoid "exciting", "thrilled", "honored", "humbled".
- Never make claims about what she's going to do — only what she's doing or what she did/learned.
- Output STRICT JSON only. No prose before/after. No markdown fences.

Output schema:
{
  "linkedin": "string",
  "instagram": "string",
  "youtube": { "title": "string", "description": "string" },
  "facebook": "string",
  "tiktok": "string"
}`;

async function draftCaptions({ video_description, day_number, anthropic_key }) {
  if (!anthropic_key) {
    return { ok: false, error: 'ANTHROPIC_API_KEY missing' };
  }
  const userMsg = `Day ${day_number}.\n\nVideo: ${video_description}\n\nGenerate the 5 captions as strict JSON.`;
  try {
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-6',
        max_tokens: 3000,
        system: CAPTION_SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userMsg }],
      },
      {
        headers: {
          'x-api-key': anthropic_key,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        timeout: 60000,
      }
    );
    const raw = response.data?.content?.[0]?.text || '';
    const cleaned = raw.replace(/```json\s*|\s*```/g, '').trim();
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    const jsonSlice = firstBrace >= 0 && lastBrace > firstBrace
      ? cleaned.slice(firstBrace, lastBrace + 1)
      : cleaned;
    const captions = JSON.parse(jsonSlice);
    return { ok: true, captions };
  } catch (err) {
    return { ok: false, error: `Caption generation failed: ${err.message}` };
  }
}

// ─── Schedule helper ────────────────────────────────────────────────────────

function nextSlotPT(platform, fromDate = new Date()) {
  const cfg = SCHEDULE[platform];
  if (!cfg) return null;
  const [hh, mm] = cfg.time.split(':').map(Number);
  // Walk forward day-by-day until day-of-week matches.
  for (let i = 0; i < 14; i++) {
    const candidate = new Date(fromDate.getTime() + i * 24 * 60 * 60 * 1000);
    // Convert to PT to read day-of-week + check whether the slot is still in the future.
    const ptString = candidate.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' });
    const ptDate = new Date(ptString);
    const dow = ptDate.getDay();
    if (!cfg.days.includes(dow)) continue;
    ptDate.setHours(hh, mm, 0, 0);
    // Convert PT slot back to UTC ISO.
    const offsetMin = ptDate.getTimezoneOffset() - new Date(ptDate.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })).getTimezoneOffset();
    const slotUtc = new Date(ptDate.getTime() + offsetMin * 60 * 1000);
    if (slotUtc.getTime() > fromDate.getTime()) return slotUtc.toISOString();
  }
  return null;
}

// ─── Airtable helpers ───────────────────────────────────────────────────────

async function airtableCreate(record, key) {
  const url = `https://api.airtable.com/v0/${AIRTABLE_BASE}/${encodeURIComponent(AIRTABLE_TABLE)}`;
  const res = await axios.post(url, { fields: record }, {
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    timeout: 20000,
  });
  return res.data;
}

async function airtableUpdate(recordId, fields, key) {
  const url = `https://api.airtable.com/v0/${AIRTABLE_BASE}/${encodeURIComponent(AIRTABLE_TABLE)}/${recordId}`;
  const res = await axios.patch(url, { fields }, {
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    timeout: 20000,
  });
  return res.data;
}

async function airtableGet(recordId, key) {
  const url = `https://api.airtable.com/v0/${AIRTABLE_BASE}/${encodeURIComponent(AIRTABLE_TABLE)}/${recordId}`;
  const res = await axios.get(url, {
    headers: { Authorization: `Bearer ${key}` },
    timeout: 20000,
  });
  return res.data;
}

// ─── Platform posters ───────────────────────────────────────────────────────
// Each returns { ok, post_id?, post_url?, error? }.
// Real API calls; env-gated so missing creds = graceful skip with clear error.

async function postToLinkedIn({ video_url, caption, creds = {} }) {
  const token = creds.LINKEDIN_ACCESS_TOKEN || process.env.LINKEDIN_ACCESS_TOKEN;
  // Accepts either urn:li:person:{id} or urn:li:organization:{id}.
  // For branded+Flow this is the company page org URN.
  const authorUrn = process.env.LINKEDIN_AUTHOR_URN || process.env.LINKEDIN_PERSON_URN;
  if (!token || !authorUrn) return { ok: false, error: 'LinkedIn creds missing (run OAuth setup)' };
  // 1. Register upload
  const reg = await axios.post(
    'https://api.linkedin.com/v2/assets?action=registerUpload',
    {
      registerUploadRequest: {
        recipes: ['urn:li:digitalmediaRecipe:feedshare-video'],
        owner: authorUrn,
        serviceRelationships: [{ relationshipType: 'OWNER', identifier: 'urn:li:userGeneratedContent' }],
      },
    },
    { headers: { Authorization: `Bearer ${token}`, 'X-Restli-Protocol-Version': '2.0.0' }, timeout: 30000 }
  );
  const uploadUrl = reg.data?.value?.uploadMechanism?.['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest']?.uploadUrl;
  const asset = reg.data?.value?.asset;
  if (!uploadUrl || !asset) return { ok: false, error: 'LinkedIn upload registration failed' };
  // 2. Stream the video bytes to LinkedIn
  const videoBuf = (await axios.get(video_url, { responseType: 'arraybuffer', timeout: 120000 })).data;
  await axios.put(uploadUrl, videoBuf, {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/octet-stream' },
    maxBodyLength: Infinity,
    timeout: 300000,
  });
  // 3. Create the share
  const post = await axios.post(
    'https://api.linkedin.com/v2/ugcPosts',
    {
      author: authorUrn,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: { text: caption },
          shareMediaCategory: 'VIDEO',
          media: [{ status: 'READY', media: asset }],
        },
      },
      visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
    },
    { headers: { Authorization: `Bearer ${token}`, 'X-Restli-Protocol-Version': '2.0.0' }, timeout: 60000 }
  );
  const id = post.data?.id || post.headers?.['x-restli-id'];
  return { ok: true, post_id: id, post_url: id ? `https://www.linkedin.com/feed/update/${id}` : null };
}

async function postToYouTube({ video_url, caption, creds = {} }) {
  const refreshToken = creds.YOUTUBE_REFRESH_TOKEN || process.env.YOUTUBE_REFRESH_TOKEN;
  const clientId = creds.YOUTUBE_CLIENT_ID || process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = creds.YOUTUBE_CLIENT_SECRET || process.env.YOUTUBE_CLIENT_SECRET;
  if (!refreshToken || !clientId || !clientSecret) {
    return { ok: false, error: 'YouTube creds missing (run OAuth setup)' };
  }
  // Refresh access token
  const tokRes = await axios.post('https://oauth2.googleapis.com/token', new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  }).toString(), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 20000 });
  const accessToken = tokRes.data?.access_token;
  if (!accessToken) return { ok: false, error: 'YouTube token refresh failed' };
  // Resumable upload
  const meta = {
    snippet: { title: caption.title, description: caption.description, categoryId: '22' },
    status: { privacyStatus: 'public', selfDeclaredMadeForKids: false },
  };
  const initRes = await axios.post(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    meta,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Type': 'video/*',
      },
      timeout: 30000,
    }
  );
  const sessionUrl = initRes.headers?.location;
  if (!sessionUrl) return { ok: false, error: 'YouTube resumable session failed' };
  const videoBuf = (await axios.get(video_url, { responseType: 'arraybuffer', timeout: 120000 })).data;
  const upRes = await axios.put(sessionUrl, videoBuf, {
    headers: { 'Content-Type': 'video/*' },
    maxBodyLength: Infinity,
    timeout: 600000,
  });
  const id = upRes.data?.id;
  return { ok: true, post_id: id, post_url: id ? `https://youtube.com/shorts/${id}` : null };
}

async function postToFacebook({ video_url, caption, creds = {} }) {
  const token = creds.META_PAGE_ACCESS_TOKEN || process.env.META_PAGE_ACCESS_TOKEN;
  const pageId = process.env.META_PAGE_ID;
  if (!token || !pageId) return { ok: false, error: 'Facebook creds missing (run OAuth setup)' };
  const res = await axios.post(
    `https://graph.facebook.com/v19.0/${pageId}/videos`,
    null,
    {
      params: { file_url: video_url, description: caption, access_token: token },
      timeout: 300000,
    }
  );
  const id = res.data?.id;
  return { ok: true, post_id: id, post_url: id ? `https://facebook.com/${id}` : null };
}

async function postToInstagram({ video_url, caption, creds = {} }) {
  const token = creds.META_PAGE_ACCESS_TOKEN || process.env.META_PAGE_ACCESS_TOKEN;
  const igUserId = process.env.META_IG_USER_ID;
  if (!token || !igUserId) return { ok: false, error: 'Instagram creds missing (run OAuth setup)' };
  // 1. Create container (Reels)
  const containerRes = await axios.post(
    `https://graph.facebook.com/v19.0/${igUserId}/media`,
    null,
    {
      params: {
        media_type: 'REELS',
        video_url,
        caption,
        share_to_feed: true,
        access_token: token,
      },
      timeout: 60000,
    }
  );
  const creationId = containerRes.data?.id;
  if (!creationId) return { ok: false, error: 'IG container creation failed' };
  // 2. Poll for FINISHED status
  const start = Date.now();
  while (Date.now() - start < 5 * 60 * 1000) {
    const status = await axios.get(`https://graph.facebook.com/v19.0/${creationId}`, {
      params: { fields: 'status_code', access_token: token },
      timeout: 20000,
    });
    if (status.data?.status_code === 'FINISHED') break;
    if (status.data?.status_code === 'ERROR') return { ok: false, error: 'IG processing error' };
    await new Promise(r => setTimeout(r, 5000));
  }
  // 3. Publish
  const pub = await axios.post(
    `https://graph.facebook.com/v19.0/${igUserId}/media_publish`,
    null,
    { params: { creation_id: creationId, access_token: token }, timeout: 60000 }
  );
  const id = pub.data?.id;
  return { ok: true, post_id: id, post_url: id ? `https://instagram.com/p/${id}` : null };
}

async function postToTikTok({ video_url, caption, creds = {} }) {
  // TikTok Content Posting API requires app review (2-4 weeks).
  // Until that clears, this returns a "manual_required" signal so n8n/Hub can notify Jen.
  const token = creds.TIKTOK_ACCESS_TOKEN || process.env.TIKTOK_ACCESS_TOKEN;
  if (!token) {
    return {
      ok: false,
      manual_required: true,
      error: 'TikTok awaiting app review — manual post required',
      manual_payload: { video_url, caption },
    };
  }
  // Real implementation drops in here once app review clears.
  // POST https://open.tiktokapis.com/v2/post/publish/inbox/video/init/  (Direct Post or Inbox)
  return { ok: false, error: 'TikTok poster not implemented yet — app review pending' };
}

// ─── Make.com webhook layer ──────────────────────────────────────────────────
// Make's pre-registered platform apps eliminate the developer-portal work.
// When MAKE_<PLATFORM>_HOOK is set, posts route through Make; otherwise the
// native API code above runs as fallback. Native code is retained, not removed.

const MAKE_HOOK_ENV = {
  linkedin:  'MAKE_LINKEDIN_HOOK',
  youtube:   'MAKE_YOUTUBE_HOOK',
  facebook:  'MAKE_FACEBOOK_HOOK',
  instagram: 'MAKE_INSTAGRAM_HOOK',
  tiktok:    'MAKE_TIKTOK_HOOK',
};

async function postViaMakeHook(platform, { video_url, caption }) {
  const hookUrl = process.env[MAKE_HOOK_ENV[platform]];
  if (!hookUrl) return null; // signal: not configured, caller should fall back
  try {
    const captionText =
      platform === 'youtube'
        ? `${caption?.title || ''}\n\n${caption?.description || ''}`.trim()
        : caption;
    const payload = {
      platform,
      video_url,
      caption: captionText,
      ...(platform === 'youtube'
        ? { youtube_title: caption?.title, youtube_description: caption?.description }
        : {}),
      posted_at: new Date().toISOString(),
    };
    const res = await axios.post(hookUrl, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 300000,
      validateStatus: () => true,
    });
    if (res.status >= 200 && res.status < 300) {
      const data = typeof res.data === 'object' ? res.data : {};
      return {
        ok: true,
        via: 'make.com',
        post_id: data.post_id || data.id || null,
        post_url: data.post_url || data.url || null,
        raw: data,
      };
    }
    return {
      ok: false,
      via: 'make.com',
      error: `Make webhook returned ${res.status}: ${typeof res.data === 'string' ? res.data.slice(0, 200) : JSON.stringify(res.data).slice(0, 200)}`,
    };
  } catch (err) {
    return { ok: false, via: 'make.com', error: `Make webhook error: ${err.message}` };
  }
}

function makeFirstPoster(nativeFn, platform) {
  return async function postWithMakeFirst(args) {
    const makeResult = await postViaMakeHook(platform, args);
    if (makeResult !== null) return makeResult; // Make is configured — use its result, success or failure
    return nativeFn(args);                       // Make not configured — fall back to native API
  };
}

const POSTERS = {
  linkedin:  makeFirstPoster(postToLinkedIn,  'linkedin'),
  youtube:   makeFirstPoster(postToYouTube,   'youtube'),
  facebook:  makeFirstPoster(postToFacebook,  'facebook'),
  instagram: makeFirstPoster(postToInstagram, 'instagram'),
  tiktok:    makeFirstPoster(postToTikTok,    'tiktok'),
};

// ─── Main entrypoint ────────────────────────────────────────────────────────

module.exports = {
  description:
    'Daily video posting MCP. Drafts 5 platform-tuned captions via Claude, queues for Hub approval, and posts to LinkedIn, YouTube, Instagram, Facebook, TikTok at algorithm-optimal times. Built for the "AI at 50" 50-day series.',

  params: {
    action: {
      type: 'string',
      required: true,
      description: '"draft" | "approve" | "post"',
    },
    video_url: { type: 'string', required: false, description: 'Public URL to the video file (required for draft).' },
    video_description: { type: 'string', required: false, description: 'What\'s in tonight\'s video — fed to Claude (required for draft).' },
    day_number: { type: 'number', required: false, description: 'Day N of the AI-at-50 series (required for draft).' },
    record_id: { type: 'string', required: false, description: 'Airtable record id (required for approve & post).' },
    platform: { type: 'string', required: false, description: 'For action=post: linkedin|youtube|instagram|facebook|tiktok' },
    edited_captions: { type: 'object', required: false, description: 'For approve: Jen\'s edited captions if any. Schema matches draft output.' },
    dryRun: { type: 'boolean', required: false, description: 'If true, generate captions but skip all Airtable writes and platform posts.' },
  },

  async execute(params, context) {
    const creds = (context && context.creds) || {};
    const anthropicKey = creds.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY;
    const airtableKey = creds.AIRTABLE_API_KEY || process.env.AIRTABLE_API_KEY;
    const action = params.action;
    const dryRun = !!params.dryRun;

    // ── action: draft ──────────────────────────────────────────────────────
    if (action === 'draft') {
      const { video_url, video_description, day_number } = params;
      if (!video_url || !video_description || day_number === undefined) {
        return { ok: false, error: 'draft requires video_url, video_description, day_number' };
      }
      const captions = await draftCaptions({ video_description, day_number, anthropic_key: anthropicKey });
      if (!captions.ok) return captions;

      if (dryRun) {
        return { ok: true, captions: captions.captions, dryRun: true, warning: 'dryRun=true — Airtable write skipped' };
      }
      if (!airtableKey) {
        return { ok: true, captions: captions.captions, warning: 'AIRTABLE_API_KEY missing — draft not saved' };
      }
      const record = await airtableCreate({
        'Day Number': day_number,
        'Video URL': video_url,
        'Video Description': video_description,
        'Status': 'pending_approval',
        'LinkedIn Caption': captions.captions.linkedin,
        'Instagram Caption': captions.captions.instagram,
        'YouTube Title': captions.captions.youtube?.title,
        'YouTube Description': captions.captions.youtube?.description,
        'Facebook Caption': captions.captions.facebook,
        'TikTok Caption': captions.captions.tiktok,
        'Drafted At': new Date().toISOString(),
      }, airtableKey);
      return { ok: true, record_id: record.id, captions: captions.captions };
    }

    // ── action: approve ────────────────────────────────────────────────────
    if (action === 'approve') {
      const { record_id, edited_captions } = params;
      if (!record_id) return { ok: false, error: 'approve requires record_id' };
      if (!airtableKey) return { ok: false, error: 'AIRTABLE_API_KEY missing' };

      const updates = {
        Status: 'approved',
        'Approved At': new Date().toISOString(),
      };
      if (edited_captions) {
        if (edited_captions.linkedin)  updates['LinkedIn Caption']    = edited_captions.linkedin;
        if (edited_captions.instagram) updates['Instagram Caption']   = edited_captions.instagram;
        if (edited_captions.youtube?.title)       updates['YouTube Title']       = edited_captions.youtube.title;
        if (edited_captions.youtube?.description) updates['YouTube Description'] = edited_captions.youtube.description;
        if (edited_captions.facebook)  updates['Facebook Caption']    = edited_captions.facebook;
        if (edited_captions.tiktok)    updates['TikTok Caption']      = edited_captions.tiktok;
      }
      const now = new Date();
      for (const p of PLATFORMS) {
        const slot = nextSlotPT(p, now);
        const fieldName = `${p[0].toUpperCase() + p.slice(1)} Scheduled At`;
        if (slot) updates[fieldName] = slot;
        updates[`${p[0].toUpperCase() + p.slice(1)} Status`] = 'scheduled';
      }
      if (dryRun) {
        return { ok: true, dryRun: true, would_update: updates, record_id };
      }
      const result = await airtableUpdate(record_id, updates, airtableKey);
      return { ok: true, record_id: result.id, scheduled: updates };
    }

    // ── action: post ───────────────────────────────────────────────────────
    if (action === 'post') {
      const { record_id, platform } = params;
      if (!record_id || !platform) return { ok: false, error: 'post requires record_id and platform' };
      if (!POSTERS[platform]) return { ok: false, error: `unknown platform: ${platform}` };
      if (!airtableKey) return { ok: false, error: 'AIRTABLE_API_KEY missing' };

      const rec = await airtableGet(record_id, airtableKey);
      const f = rec.fields || {};
      const video_url = f['Video URL'];
      const captionMap = {
        linkedin:  f['LinkedIn Caption'],
        instagram: f['Instagram Caption'],
        youtube:   { title: f['YouTube Title'], description: f['YouTube Description'] },
        facebook:  f['Facebook Caption'],
        tiktok:    f['TikTok Caption'],
      };
      const caption = captionMap[platform];
      if (!video_url || !caption) {
        return { ok: false, error: `Missing video_url or ${platform} caption on record` };
      }

      if (dryRun) {
        return { ok: true, dryRun: true, platform, would_post: { video_url, caption } };
      }

      const result = await POSTERS[platform]({ video_url, caption, creds });
      const cap = platform[0].toUpperCase() + platform.slice(1);
      const updates = {};
      if (result.ok) {
        updates[`${cap} Status`] = 'posted';
        updates[`${cap} Posted At`] = new Date().toISOString();
        if (result.post_url) updates[`${cap} Post URL`] = result.post_url;
        if (result.post_id)  updates[`${cap} Post ID`]  = result.post_id;
      } else if (result.manual_required) {
        updates[`${cap} Status`] = 'manual_required';
        updates[`${cap} Notes`] = result.error;
      } else {
        updates[`${cap} Status`] = 'error';
        updates[`${cap} Notes`] = result.error;
      }
      await airtableUpdate(record_id, updates, airtableKey);
      return { ok: result.ok, platform, ...result };
    }

    return { ok: false, error: `unknown action: ${action}` };
  },
};
