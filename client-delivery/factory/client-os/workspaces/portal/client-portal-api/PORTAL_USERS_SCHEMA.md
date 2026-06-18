# Portal Users Table - Airtable Schema

This table maps email addresses to client IDs for portal access control.

## Table Name
`Portal Users`

## Fields

| Field Name | Type | Description | Required | Example |
|------------|------|-------------|----------|---------|
| **email** | Email | User's email address (used for login) | Yes | `jen@brandedandflow.com` |
| **client_id** | Single line text | Client ID from Clients table | Yes | `brandedflow` |
| **name** | Single line text | User's full name | Yes | `Jennifer Cortez-Walters` |
| **role** | Single select | User role | Yes | `client`, `admin`, `viewer` |
| **is_active** | Checkbox | Whether user has portal access | Yes | ✓ (checked) |
| **created_date** | Created time | Auto-populated | No | (automatic) |
| **notes** | Long text | Internal notes about this user | No | `Primary contact` |

## Single Select Options

### role
- `client` - Full client access (default)
- `admin` - Client admin (can invite others)
- `viewer` - Read-only access

## How It Works

1. User logs in to portal with their email
2. Backend API validates JWT token
3. Backend calls `get-client-id-by-email` MCP automation
4. Automation looks up email in this table
5. Returns `client_id` to backend
6. Backend filters all data by that `client_id`

## Example Records

| email | client_id | name | role | is_active |
|-------|-----------|------|------|-----------|
| jen@brandedandflow.com | brandedflow | Jennifer Cortez-Walters | admin | ✓ |
| john@gmail.com | enzo-mortgages | John Doe | client | ✓ |
| maria@personal.com | aq-remodeling | Maria Garcia | client | ✓ |
| old@user.com | enzo-mortgages | Old User | client | ☐ (inactive) |

## Adding New Users

1. Go to Airtable → Portal Users table
2. Click **+ Add record**
3. Fill in:
   - **email:** User's login email
   - **client_id:** Their client ID (must match Clients table)
   - **name:** Their full name
   - **role:** Usually `client`
   - **is_active:** Check the box ✓
4. Save

User can now log in to portal!

## Deactivating Users

1. Find user record in Portal Users table
2. Uncheck **is_active** box
3. User will get "User account is inactive" error on next login

## Important Notes

- Email lookup is **case-insensitive** (JEN@EMAIL.COM = jen@email.com)
- Each email can only map to ONE client_id
- Users must be in this table to access the portal
- If user not found: "User not authorized for portal access"
- If client_id missing: "User has no client_id assigned"
- If is_active unchecked: "User account is inactive"

## Migration from Netlify Identity

All existing Netlify Identity users need to be added to this table manually:

1. Export users from Netlify Identity (if possible)
2. Create records in Portal Users table
3. Map each email to their client_id
4. Test login for each user
