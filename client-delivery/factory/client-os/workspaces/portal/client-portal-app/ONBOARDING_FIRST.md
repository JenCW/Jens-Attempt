# 🎯 Client Onboarding - COMPLETE FLOW

## What You Already Have ✅

### MCP Automations (Working)
- ✅ `create-client-folder.js` - Creates folder structure
- ✅ `process-client-intake.js` - Processes intake data
- ✅ `notify-client-email.js` - Sends emails
- ✅ `extract-client-info.js` - Extracts info
- ✅ `load-client-profile.js` - Loads profile

### Forms (Working)
- ✅ `intake-form.html` - Client intake form
- ✅ `unified-client-form.html` - Combined form
- ✅ `new-client-setup-form.html` - Setup form

### n8n Workflows
- ✅ Setup New Client Project workflow
- ✅ Lead capture workflows

## 🚨 What's Missing for COMPLETE Onboarding

### 1. Airtable Client Table
You have a Leads table, but need a **Clients** table for onboarded clients.

### 2. Onboarding → Portal Access
After onboarding, client needs login credentials for portal.

### 3. Automated Welcome Email
With portal login link and instructions.

---

## 🚀 Complete Onboarding Flow (What We'll Build NOW)

```text
New Client Fills Form
    ↓
n8n Webhook Receives Data
    ↓
MCP: Create Client Folder + Profile (✅ You have this)
    ↓
MCP: Add Client to Airtable Clients Table (🔧 Need to add)
    ↓
Netlify Identity: Create Client Account (🔧 Need to add)
    ↓
MCP: Send Welcome Email with Portal Link (✅ You have notify-client-email)
    ↓
✅ Client can log in to portal immediately
```

---

## 📋 Step 1: Create Airtable Clients Table (5 minutes)

Add this table to your Master Airtable Base (`appYXzdeB0MUlwqFN`):

**Table Name:** `Clients`

**Fields:**
```bash
client_id (Single line text, Primary) - e.g., "enzo-mortgages"
business_name (Single line text)
contact_name (Single line text)
contact_email (Email)
contact_phone (Phone number)
industry (Single select: Real Estate, Healthcare, Food & Beverage, Professional Services, Other)
package_type (Single select: Sprint, Monthly, Annual)
status (Single select: Onboarding, Active, Paused, Completed)
onboarded_date (Date)
portal_access (Checkbox) - Has access to client portal?
notes (Long text)
created_date (Created time)
```

**I can create a CSV for you to import, or you can create these fields manually.**

---

## 📋 Step 2: Create MCP Automation to Add Client to Airtable

**File:** `automations/mcps/add-client-to-airtable.js`

This will:
1. Take client data from intake form
2. Add record to Airtable Clients table
3. Return Airtable record ID

---

## 📋 Step 3: Create MCP Automation for Portal Access

**File:** `automations/mcps/create-portal-access.js`

This will:
1. Create Netlify Identity user for client
2. Send invitation email
3. Return login credentials

---

## 📋 Step 4: Update n8n Workflow

Add nodes to existing "Setup New Client Project" workflow:

```text
Webhook (existing)
    ↓
MCP: process-client-intake (existing)
    ↓
MCP: create-client-folder (existing)
    ↓
🆕 MCP: add-client-to-airtable (new)
    ↓
🆕 MCP: create-portal-access (new)
    ↓
MCP: notify-client-email (existing, update email template)
```

---

## 📋 Step 5: Update Welcome Email Template

Include in welcome email:
- ✅ Welcome message
- ✅ Portal URL: `https://portal.brandedflow.com` (or whatever you deploy)
- ✅ Instructions: "Check your email for portal login invitation"
- ✅ What to expect next
- ✅ Your contact info

---

## ⏱️ Time to Complete

| Task | Time | Who |
|------|------|-----|
| Create Airtable Clients table | 5 min | You |
| Create `add-client-to-airtable.js` | 15 min | Me |
| Create `create-portal-access.js` | 20 min | Me |
| Update n8n workflow | 10 min | You (I'll give exact steps) |
| Update email template | 10 min | You (I'll give template) |
| Test full flow | 15 min | You |
| **Total** | **75 minutes** | |

---

## 🚀 Let's Start NOW

**I'll generate:**
1. ✅ Airtable CSV schema (for Clients table)
2. ✅ `add-client-to-airtable.js` (MCP automation)
3. ✅ `create-portal-access.js` (MCP automation)
4. ✅ Updated email template
5. ✅ n8n workflow update instructions

**This gets you:**
- Client fills form
- Auto-creates folder + Airtable record + portal access
- Client gets welcome email with login link
- Client can log in immediately

**Ready? Say "GO" and I'll generate all 5 pieces in the next 15-20 minutes.**

---

## 📌 After Onboarding is Done

**Then we build the portal (4-5 hours):**
- Dashboard showing their projects
- File downloads
- Contact form
- Project status

**But first: Get clients IN the system. That's the priority.**

Sound good?
