# 🎯 BrandedFlow Client Portal - Build From Scratch Plan

## Philosophy
Build a **simple, focused client portal** using your existing infrastructure:
- Airtable for data storage
- MCP server for backend logic
- n8n for workflows
- Netlify for hosting

**No Base44. No migration headaches. Just what you need.**

---

## 🎨 What Features Do You Actually Need?

Let's start minimal and add features as clients request them:

### Phase 1: Core Features (MVP - 4-6 hours)
**Essential for clients:**
1. ✅ **Login** - Simple password-protected access (Netlify Identity)
2. ✅ **Dashboard** - Welcome page with client name and recent activity
3. ✅ **Projects View** - List of active projects/services
4. ✅ **Files/Deliverables** - Download completed work
5. ✅ **Contact Form** - Submit requests/questions

### Phase 2: Nice-to-Haves (Add Later - 2-3 hours each)
**If clients need them:**
- 📅 Project timeline/milestones
- 💬 Simple messaging/comments
- 📊 Monthly reports view
- 🎨 Brand assets library
- 📝 Content calendar

---

## 🏗️ Architecture (Super Simple)

```text
Client Portal (React + Vite)
    ↓
Netlify Identity (Auth)
    ↓
Your MCP Server (https://brandedflow.onrender.com)
    ↓
Airtable (Database)
```

**That's it. No complex middleware, no serverless functions, no third-party backends.**

---

## 📋 Step-by-Step Build Plan

### Step 1: Set Up Airtable Schema (30 minutes)

**Single Airtable Base:** Your existing `appYXzdeB0MUlwqFN`

**Add 3 simple tables:**

#### Table 1: Portal_Clients
```bash
client_id (text, primary) - e.g., "enzo-mortgages"
company_name (text)
contact_name (text)
email (email)
password_hash (text) - Or use Netlify Identity instead
status (select: active, paused)
created_date (date)
```

#### Table 2: Portal_Projects
```bash
project_id (autonumber)
client_id (link to Portal_Clients)
project_name (text) - e.g., "Website Redesign"
status (select: in_progress, completed, on_hold)
description (long text)
due_date (date)
```

#### Table 3: Portal_Files
```bash
file_id (autonumber)
client_id (link to Portal_Clients)
project_id (link to Portal_Projects)
file_name (text)
file_url (url) - Cloudinary or direct link
file_type (select: document, design, final)
uploaded_date (date)
```

**Action:** I can create an Airtable CSV import file for you to copy-paste.

---

### Step 2: Create Minimal Portal UI (2-3 hours)

**New structure:** `company/client-portal-v2/` (fresh start)

```text
company/client-portal-v2/
├── src/
│   ├── pages/
│   │   ├── Login.jsx           # Netlify Identity login
│   │   ├── Dashboard.jsx       # Welcome + overview
│   │   ├── Projects.jsx        # List projects
│   │   ├── Files.jsx           # Download deliverables
│   │   └── Contact.jsx         # Contact form
│   ├── components/
│   │   ├── Layout.jsx          # Header, nav, footer
│   │   └── ProtectedRoute.jsx # Auth wrapper
│   ├── lib/
│   │   ├── api.js              # MCP server calls
│   │   └── auth.js             # Netlify Identity
│   └── App.jsx
├── index.html
├── package.json
├── netlify.toml
└── README.md
```

**Tech stack:**
- React 18 + Vite (fast, simple)
- Tailwind CSS (styling)
- React Router (navigation)
- Netlify Identity (auth)

**Reuse from Base44 export:**
- Tailwind config
- UI components (buttons, cards, etc.)
- Design/branding
- Color scheme

---

### Step 3: Create 3 Simple MCP Endpoints (1-2 hours)

**Files to create in `automations/mcps/`:**

#### 1. `portal-get-client-data.js`
```javascript
// Returns client info, projects, and files for logged-in user
// Input: { client_id: "enzo-mortgages" }
// Output: { client: {...}, projects: [...], files: [...] }
```

#### 2. `portal-download-file.js`
```javascript
// Generates secure download link for file
// Input: { file_id: 123 }
// Output: { download_url: "cloudinary_url" }
```

#### 3. `portal-submit-contact.js`
```javascript
// Handles contact form submission
// Input: { client_id, subject, message }
// Output: { success: true }
// Triggers: Email notification to you via Resend
```

**These are super simple - just Airtable reads/writes.**

---

### Step 4: Wire Everything Together (1 hour)

**API Client:** `src/lib/api.js`

```javascript
const MCP_URL = import.meta.env.VITE_MCP_SERVER_URL;
const MCP_KEY = import.meta.env.VITE_MCP_API_KEY;

export async function getClientData(clientId) {
  const response = await fetch(`${MCP_URL}/run`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': MCP_KEY
    },
    body: JSON.stringify({
      automation: 'portal-get-client-data',
      params: { client_id: clientId }
    })
  });
  return response.json();
}

export async function submitContact(data) {
  // Similar pattern
}
```

**Auth:** `src/lib/auth.js` (Netlify Identity)

```javascript
import netlifyIdentity from 'netlify-identity-widget';

netlifyIdentity.init();

export const auth = {
  currentUser: () => netlifyIdentity.currentUser(),
  login: () => netlifyIdentity.open('login'),
  logout: () => netlifyIdentity.logout()
};
```

---

### Step 5: Basic Pages (1-2 hours)

**Dashboard.jsx** - Simple welcome:
```jsx
function Dashboard() {
  const { client, projects } = useClientData();
  
  return (
    <div>
      <h1>Welcome, {client.company_name}!</h1>
      <div className="grid">
        <Card>
          <h3>Active Projects</h3>
          <p>{projects.filter(p => p.status === 'in_progress').length}</p>
        </Card>
        <Card>
          <h3>Completed</h3>
          <p>{projects.filter(p => p.status === 'completed').length}</p>
        </Card>
      </div>
      <RecentActivity />
    </div>
  );
}
```

**Projects.jsx** - List view:
```jsx
function Projects() {
  const { projects } = useClientData();
  
  return (
    <div>
      <h1>Your Projects</h1>
      {projects.map(project => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}
```

**Files.jsx** - Downloads:
```jsx
function Files() {
  const { files } = useClientData();
  
  return (
    <div>
      <h1>Your Files</h1>
      <FileGrid files={files} />
    </div>
  );
}
```

---

## ⏱️ Timeline

| Task | Time | Status |
|------|------|--------|
| Airtable schema | 30 min | Ready to do |
| Portal UI scaffold | 1 hour | Can generate |
| 3 MCP endpoints | 2 hours | Can generate |
| Wire up API + Auth | 1 hour | Can generate |
| Basic pages | 2 hours | Can generate |
| Testing + Deploy | 1 hour | Your part |
| **Total** | **~6-7 hours** | |

**I can do most of this for you in the next 30-60 minutes.**

---

## 🎯 What I'll Generate For You

If you say "go," I'll create:

1. ✅ **Airtable schema** (CSV import file)
2. ✅ **3 MCP automation files** (portal-get-client-data.js, etc.)
3. ✅ **Portal starter template** (clean React + Vite app)
4. ✅ **API client** (talks to your MCP server)
5. ✅ **Auth setup** (Netlify Identity integration)
6. ✅ **Basic pages** (Dashboard, Projects, Files, Contact)
7. ✅ **Netlify config** (netlify.toml with auth)
8. ✅ **Deployment guide** (step-by-step)

**Result:** Working client portal using YOUR infrastructure, no Base44, no migration.

---

## 📐 Design Approach

**Reuse from Base44 export:**
- Copy the good UI components (buttons, cards, forms)
- Keep the color scheme and branding
- Use their Tailwind config as starting point

**But simplify:**
- Remove unnecessary complexity
- Only build what you actually need
- Easy to add features later

---

## 🚀 Ready to Build?

Say **"go"** and I'll start generating:
1. The Airtable schema (you can import it)
2. The 3 MCP automation files
3. A clean portal starter in `company/client-portal-v2/`

Or ask me to adjust the plan first!

**What features are most important to you?**
- Projects list? ✅
- File downloads? ✅
- Contact form? ✅
- Anything else critical?
