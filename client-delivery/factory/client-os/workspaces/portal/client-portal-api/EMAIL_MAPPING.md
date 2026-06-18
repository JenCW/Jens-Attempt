# Smart Email Mapping - How It Works

The Client Portal API uses **smart email mapping** to automatically identify which client a user belongs to.

---

## Two Strategies (Tries Both)

### Strategy 1: Domain Mapping (Automatic) ✨
**File:** `automations/mcps/lib/email-domain-map.js`

If user's email domain is recognized, automatically maps to client:

| Email Domain | Maps To | Example Email |
|--------------|---------|---------------|
| `@brandedandflow.com` | `brandedflow` | `jen@brandedandflow.com` |
| `@enzomortgages.com` | `enzo-mortgages` | `john@enzomortgages.com` |
| `@aqremodeling.com` | `aq-remodeling` | `maria@aqremodeling.com` |

**Benefits:**
- ✅ No Airtable entry needed
- ✅ Just invite in Netlify Identity
- ✅ Works immediately
- ✅ Perfect for company emails

### Strategy 2: Table Lookup (Fallback) 📊
**Table:** Airtable → Portal Users

If domain not recognized (personal emails), looks up in table:

| Email | Maps To |
|-------|---------|
| `john@gmail.com` | `enzo-mortgages` |
| `maria@icloud.com` | `aq-remodeling` |
| `contractor@yahoo.com` | `brandedflow` |

**Benefits:**
- ✅ Use any email address
- ✅ Manual control
- ✅ Can deactivate users
- ✅ Track names and roles

---

## How It Works

```text
User logs in → jen@enzomortgages.com
  ↓
Backend checks domain → Found @enzomortgages.com
  ↓
Auto-mapped to → enzo-mortgages
  ↓
Shows only Enzo data ✓
```

**OR**

```text
User logs in → john@gmail.com
  ↓
Backend checks domain → Personal email, not in domain map
  ↓
Looks up in Airtable Portal Users table
  ↓
Found: john@gmail.com → enzo-mortgages
  ↓
Shows only Enzo data ✓
```

---

## Adding New Clients

### If client has company domain:

**File:** `automations/mcps/lib/email-domain-map.js`

Add to `domainMap`:
```javascript
"newclientdomain.com": "new-client-id",
```

**Then:**
1. Commit and push to GitHub
2. Render will auto-deploy
3. Done! Any `@newclientdomain.com` email works

### If client uses personal emails:

**Airtable → Portal Users table**

Add record for each user:
- email: `user@gmail.com`
- client_id: `client-id`
- name: Full name
- role: `client`
- is_active: ✓

**Then:**
1. Invite in Netlify Identity
2. Done! They can log in

---

## Priority Order

1. **Domain mapping first** (fastest, no database lookup)
2. **Table lookup second** (flexible, for personal emails)
3. **Error if neither** (user not authorized)

---

## Current Domain Mappings

See `automations/mcps/lib/email-domain-map.js`:

- `brandedandflow.com` → `brandedflow`
- `enzomortgages.com` → `enzo-mortgages`
- `aqremodeling.com` → `aq-remodeling`

---

## Examples

### ✅ Company Email (Auto-mapped)
```text
jen@enzomortgages.com
→ Domain: enzomortgages.com
→ Mapped to: enzo-mortgages
→ No Airtable entry needed!
```

### ✅ Personal Email (Table lookup)
```text
john@gmail.com
→ Domain: gmail.com (not in map)
→ Look up in Portal Users table
→ Found: client_id = enzo-mortgages
→ Airtable entry required
```

### ❌ Unknown Email (Error)
```text
stranger@unknown.com
→ Domain: unknown.com (not in map)
→ Look up in Portal Users table
→ Not found
→ Error: "User not authorized"
```

---

## Benefits of This Approach

| Scenario | Solution | Effort |
|----------|----------|--------|
| Client with company domain | Add domain to code | One-time (all emails work) |
| Client with personal email | Add to Portal Users | Per user |
| Company has both | Use domain mapping, override exceptions in table | Best of both |
| Deactivate user | Uncheck in Portal Users or remove domain | Easy |

---

## Quick Setup for New Client

**Option A: Company domain**
1. Add domain to `email-domain-map.js`
2. Deploy
3. Invite all users in Netlify
4. Done!

**Option B: Personal emails**
1. Add users to Portal Users table
2. Invite in Netlify
3. Done!

**Option C: Mixed**
1. Add domain for most users
2. Add Portal Users entries for exceptions
3. Done!

---

## Security Note

**Both strategies require:**
- Valid Netlify Identity login
- Email in JWT token
- Active user status

**Neither allows:**
- Access without login
- Access to other clients' data
- Bypassing authentication
