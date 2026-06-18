# 🔑 Getting Your Base44 Credentials

You need 3 pieces of information from your Base44 account:

## 1. Base44 API Key ✅
**You have this:** `44caa8f87d0b47d5934ddd5d03903946`

## 2. Base44 App ID (REQUIRED)
This identifies your specific Base44 project/app.

**Where to find it:**
1. Log in to Base44: https://base44.com
2. Go to your project dashboard
3. Look for: **Settings** → **API** → **App ID** or **Project ID**
4. It usually looks like: `app_abc123xyz` or a UUID like `550e8400-e29b-41d4-a716-446655440000`

## 3. Base44 Backend URL (REQUIRED)
This is the API endpoint for your Base44 project.

**Where to find it:**
1. In Base44 dashboard: **Settings** → **API** → **Backend URL** or **API Endpoint**
2. It usually looks like:
   - `https://your-project-name.base44.com`
   - `https://api.base44.com/projects/your-project-id`
   - `https://base44.com/api/v1/apps/your-app-id`

## 📝 Common Locations in Base44

Check these sections of your Base44 dashboard:
- **Settings** → **API Keys**
- **Settings** → **Project Settings**
- **Developer** → **API Configuration**
- **Integrations** → **API Access**

## 🚨 Quick Test

If you're unsure, the Base44 export you downloaded might have a config file:

```bash
# Check if there's a config in the original export
cd ~/Downloads
unzip -l bfclientportal.zip | grep -i config
unzip -l bfclientportal.zip | grep -i env
```

Sometimes Base44 includes a `.env.example` or `base44.config.json` with placeholders.

## ✅ Once You Have Them

Update `.env` in `company/client-portal/`:

```bash
VITE_BASE44_API_KEY=44caa8f87d0b47d5934ddd5d03903946
VITE_BASE44_APP_ID=your_actual_app_id
VITE_BASE44_BACKEND_URL=https://your-actual-url.base44.com
```

Then you're ready to deploy!

## 🆘 Can't Find It?

If you can't find these in Base44 dashboard:
1. Check Base44 documentation: https://docs.base44.com
2. Contact Base44 support: support@base44.com
3. Check your Base44 welcome email (may have setup info)

## 🔄 Alternative: Export Database from Base44

If you can't find the credentials or want to migrate now:
- Base44 should have a **Data Export** feature
- Export your clients, projects, content to CSV/JSON
- We can import that into Airtable instead
- Skip Base44 credentials entirely

Let me know what you find!
