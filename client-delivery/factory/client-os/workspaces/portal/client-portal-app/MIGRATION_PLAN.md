# 🔄 Base44 to BrandedFlow Stack Migration Plan

## 🎯 Goal
Replace Base44 backend with your existing infrastructure:
- **Database:** Airtable (you already use this!)
- **Backend Logic:** MCP Server + n8n workflows (you already have these!)
- **Auth:** Netlify Identity (built into Netlify)
- **File Storage:** Cloudinary (you already use this!)

## 📊 What Needs Replacing

| Base44 Feature | Your Replacement | Status |
|----------------|------------------|--------|
| Client Database | Airtable Clients table | ✅ Already exists |
| Project/Milestones | Airtable Projects + Milestones tables | 🔧 Need to create |
| Serverless Functions | MCP automations + n8n | ✅ Already have most |
| File Uploads | Cloudinary | ✅ Already using |
| Authentication | Netlify Identity | 🔧 Need to add |
| Contact Forms | n8n webhook | ✅ Already have |

## 🗄️ Phase 1: Set Up Airtable Database (2-3 hours)

### Tables to Create in Your Master Airtable Base

You already have `appYXzdeB0MUlwqFN` (Master Base) with Leads table. Add these:

#### 1. **Clients Table**
```text
Fields:
- client_id (Single line text, primary)
- company_name (Single line text)
- contact_name (Single line text)
- email (Email)
- phone (Phone number)
- industry (Single select)
- package_type (Single select: sprint, monthly, annual)
- status (Single select: active, onboarding, paused, completed)
- created_date (Created time)
- notes (Long text)
- website_url (URL)
- logo_url (URL)
```

#### 2. **Projects Table**
```text
Fields:
- project_id (Auto number, primary)
- client (Link to Clients)
- project_name (Single line text)
- project_type (Single select: website, branding, marketing)
- status (Single select: planning, design, development, review, complete)
- due_date (Date)
- created_date (Created time)
```

#### 3. **Milestones Table**
```text
Fields:
- milestone_id (Auto number, primary)
- project (Link to Projects)
- title (Single line text)
- description (Long text)
- category (Single select: design, development, marketing)
- status (Single select: pending, in_progress, completed)
- due_date (Date)
- completed_date (Date)
```

#### 4. **Content Table** (for social posts, reports)
```text
Fields:
- content_id (Auto number, primary)
- client (Link to Clients)
- content_type (Single select: social_post, report, blog)
- title (Single line text)
- body (Long text)
- status (Single select: draft, scheduled, published)
- scheduled_at (Date)
- created_date (Created time)
```

#### 5. **Files Table** (deliverables, brand assets)
```text
Fields:
- file_id (Auto number, primary)
- client (Link to Clients)
- file_name (Single line text)
- file_url (URL, Cloudinary link)
- file_type (Single select: logo, document, image, video)
- uploaded_date (Created time)
```

**Action:** Create these tables in your Airtable base, or I can create an Airtable base schema JSON for you to import.

---

## 🔌 Phase 2: Create API Wrapper (3-4 hours)

Replace `src/api/base44Client.js` with `src/api/airtableClient.js` that talks to your MCP server.

### Step 1: Create Airtable Client Wrapper

**File:** `company/client-portal/src/api/airtableClient.js`

```javascript
// Replace Base44 SDK with your MCP server API
const MCP_SERVER_URL = import.meta.env.VITE_MCP_SERVER_URL;
const MCP_API_KEY = import.meta.env.VITE_MCP_API_KEY;

async function mcpCall(automation, params) {
  const response = await fetch(`${MCP_SERVER_URL}/run`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': MCP_API_KEY
    },
    body: JSON.stringify({ automation, params })
  });
  return response.json();
}

// Entity wrappers matching Base44 SDK interface
export const Client = {
  async list() {
    const result = await mcpCall('list-clients', {});
    return result.data;
  },
  
  async get(id) {
    const result = await mcpCall('get-client', { client_id: id });
    return result.data;
  },
  
  async create(data) {
    const result = await mcpCall('create-client', data);
    return result.data;
  },
  
  async update(id, data) {
    const result = await mcpCall('update-client', { client_id: id, ...data });
    return result.data;
  }
};

export const ProjectMilestone = {
  async filter(criteria) {
    const result = await mcpCall('list-milestones', criteria);
    return result.data;
  },
  
  async create(data) {
    const result = await mcpCall('create-milestone', data);
    return result.data;
  }
};

export const SocialPost = {
  async filter(criteria) {
    const result = await mcpCall('list-content', { ...criteria, content_type: 'social_post' });
    return result.data;
  }
};

// ... add other entities as needed
```

### Step 2: Create MCP Automations

You need to create these MCP automation files (similar to existing ones like `dual-write-lead-to-airtable.js`):

**Files to create in `automations/mcps/`:**
1. `list-clients.js` - List all clients from Airtable
2. `get-client.js` - Get single client
3. `create-client.js` - Create new client
4. `update-client.js` - Update client
5. `list-milestones.js` - List project milestones
6. `create-milestone.js` - Create milestone
7. `list-content.js` - List content (social posts, reports)

I can generate these for you - they'll be similar to your existing `dual-write-lead-to-airtable.js`.

---

## 🔐 Phase 3: Add Authentication (2-3 hours)

### Option A: Netlify Identity (Easiest)

**Enable in Netlify dashboard:**
1. Site settings → Identity → Enable Identity
2. Registration preferences: Invite only (for security)
3. External providers: Optional (Google, GitHub)

**Update portal code:**

```javascript
// src/lib/auth.js
import netlifyIdentity from 'netlify-identity-widget';

netlifyIdentity.init();

export const auth = {
  currentUser() {
    return netlifyIdentity.currentUser();
  },
  
  login() {
    netlifyIdentity.open('login');
  },
  
  logout() {
    netlifyIdentity.logout();
  },
  
  onAuthChange(callback) {
    netlifyIdentity.on('login', callback);
    netlifyIdentity.on('logout', callback);
  }
};
```

### Option B: Supabase Auth (More features)

If you want more control, use Supabase (free tier is generous).

---

## 📁 Phase 4: File Uploads via Cloudinary (1-2 hours)

Replace Base44's `UploadFile` with Cloudinary (you already use this for Enzo).

**Update:** `src/integrations/Core.js`

```javascript
import { Cloudinary } from '@cloudinary/url-gen';

const cloudinary = new Cloudinary({
  cloud: {
    cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
  }
});

export const UploadFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
  
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/upload`,
    {
      method: 'POST',
      body: formData
    }
  );
  
  return response.json();
};
```

---

## 🎨 Phase 5: Update Portal UI (1-2 hours)

Minimal changes needed - just update API calls:

**Files to update:**
1. `src/entities/all.js` - Import from `airtableClient` instead of `base44Client`
2. `src/api/base44Client.js` → Rename to `src/api/apiClient.js`
3. Update environment variable names

---

## 🧪 Phase 6: Testing (2-3 hours)

**Test checklist:**
- [ ] Login works (Netlify Identity)
- [ ] Client list loads from Airtable
- [ ] Create new client works
- [ ] Projects and milestones display
- [ ] File upload to Cloudinary works
- [ ] Contact form submits to n8n
- [ ] Content generation triggers MCP

---

## 📦 Phase 7: Deploy (30 minutes)

**Environment variables for Netlify:**
```bash
# Your MCP Server
VITE_MCP_SERVER_URL=https://brandedflow.onrender.com
VITE_MCP_API_KEY=napi_01qflpvmoygl387cel9thnv7hc3u05j9io9940ubk3exciydqii56p53euyytpze

# Airtable (for direct access if needed)
VITE_AIRTABLE_API_KEY=<SET_IN_ENV>
VITE_AIRTABLE_BASE_ID=appYXzdeB0MUlwqFN

# Cloudinary
VITE_CLOUDINARY_CLOUD_NAME=your_cloudinary_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_preset

# n8n (if calling directly)
VITE_N8N_WEBHOOK_URL=https://branded-plus-flow.app.n8n.cloud/webhook/...
```

---

## ⏱️ Total Time Estimate

| Phase | Time | Priority |
|-------|------|----------|
| 1. Airtable Setup | 2-3 hours | High |
| 2. API Wrapper | 3-4 hours | High |
| 3. Authentication | 2-3 hours | Medium |
| 4. File Uploads | 1-2 hours | Medium |
| 5. UI Updates | 1-2 hours | Low |
| 6. Testing | 2-3 hours | High |
| 7. Deploy | 0.5 hours | High |
| **Total** | **12-17.5 hours** | |

**Realistic estimate with breaks:** 2-3 full days of focused work

---

## 🚀 Quick Start (MVP in 4-6 hours)

Want to get something working fast? Do this minimal version:

**Step 1:** Create Clients table in Airtable (30 min)
**Step 2:** Create 3 MCP automations: list-clients, get-client, create-client (2 hours)
**Step 3:** Replace base44Client with airtableClient (1 hour)
**Step 4:** Skip auth for now (make it public) (0 min)
**Step 5:** Deploy to Netlify (30 min)

**Result:** Portal that shows client list and basic info. Add features incrementally.

---

## 🤝 What I Can Do

I can help you:

1. **Generate Airtable schema** - JSON import file for tables
2. **Write MCP automations** - All 7 automation files
3. **Create airtableClient.js** - Drop-in replacement for base44Client
4. **Update portal code** - All necessary file changes
5. **Write deployment guide** - Step-by-step with your credentials

**Want me to start? Which phase should I tackle first?**

My recommendation: Start with Phase 1 (Airtable) and Phase 2 (MCP automations). That gets you 80% of the way there.
