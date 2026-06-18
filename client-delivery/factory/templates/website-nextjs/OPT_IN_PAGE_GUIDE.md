# Opt-In Consent Page - Setup Guide

## Overview

This opt-in page provides a dedicated, compliant consent page for SMS and email communications. It serves as proof of consent for messaging services like Twilio.

## URLs

### Company Website (Branded+Flow)
- **URL:** `https://brandedandflow.com/opt-in`
- **Location:** `marketing-site/src/app/opt-in/page.tsx`

### Client Websites (Template)
- **URL:** `https://[client-domain]/opt-in`
- **Location:** `app/opt-in/page.tsx`

## Features

✅ **Compliant Consent Collection**
- Separate checkboxes for SMS and Email consent
- Clear language about what users are consenting to
- Opt-out instructions prominently displayed

✅ **Accessible & User-Friendly**
- Mobile-responsive design
- Keyboard navigable
- Screen reader friendly
- Clear visual hierarchy

✅ **Compliance Ready**
- Records consent with timestamp
- Includes IP address tracking (via API)
- Terms and privacy links
- Opt-out instructions

## What Users See

1. **Header:** Clear title and description
2. **Form:** Name, phone, email, and consent checkboxes
3. **Privacy Information:** What you'll receive and privacy guarantees
4. **Opt-Out Instructions:** How to unsubscribe
5. **Terms & Privacy:** Links to privacy policy and terms

## API Integration

The page currently has a placeholder API endpoint. You'll need to:

1. **Create API Route:**
   - Next.js: `app/api/opt-in/route.ts`
   - Vite: Add to your API server

2. **Store Consent:**
   - Save to database (Airtable, PostgreSQL, etc.)
   - Record: phone, email, consent types, timestamp, IP address
   - Link to user record if applicable

3. **Update Messaging Service:**
   - Add phone/email to your SMS/email lists
   - Mark as opted-in in your CRM

## Example API Route (Next.js)

```typescript
// app/api/opt-in/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';

    // Save to database
    // await saveOptIn({
    //   ...body,
    //   timestamp: new Date(),
    //   ipAddress: ip,
    // });

    // Add to messaging service
    // if (body.consentSMS) {
    //   await addToSMSList(body.phone);
    // }
    // if (body.consentEmail) {
    //   await addToEmailList(body.email);
    // }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to process opt-in' },
      { status: 500 }
    );
  }
}
```

## Using for Twilio Consent

When setting up Twilio messaging, use this URL as your **"Opt-in URL"**:

```text
https://yourdomain.com/opt-in
```

This URL serves as proof that users can opt-in to receive messages, which is required for:
- Twilio Messaging Services
- TCPA compliance
- CAN-SPAM compliance

## Customization

### Update Brand Colors
- Company website: Uses `teal-400` and `yellow-400` (matches brand)
- Client websites: Uses `primary` color from Tailwind config

### Update Content
- Change "What You'll Receive" section
- Update opt-out instructions
- Modify terms and privacy links

### Add Additional Fields
- Company name
- Industry/interest categories
- Preferred communication time

## Testing

1. **Test the form:**
   - Submit with only SMS consent
   - Submit with only Email consent
   - Submit with both
   - Test validation errors

2. **Test accessibility:**
   - Keyboard navigation (Tab through form)
   - Screen reader (VoiceOver, NVDA)
   - Mobile responsiveness

3. **Test API integration:**
   - Verify data is saved correctly
   - Check timestamp and IP recording
   - Confirm messaging service updates

## Deployment Checklist

- [ ] API endpoint created and tested
- [ ] Database schema ready for opt-in records
- [ ] Messaging service integration configured
- [ ] Privacy policy and terms pages exist
- [ ] Page is accessible at `/opt-in`
- [ ] Mobile responsive design verified
- [ ] Analytics tracking added (optional)
- [ ] URL added to Twilio/messaging service settings

## Compliance Notes

This page helps with:
- **TCPA (Telephone Consumer Protection Act):** Clear consent for SMS
- **CAN-SPAM Act:** Clear consent for email
- **GDPR (if applicable):** Explicit consent with opt-out options
- **Twilio Requirements:** Public URL showing opt-in capability

## Support

For questions or issues:
- Check API logs for submission errors
- Verify database connection
- Test messaging service integration
- Review browser console for client-side errors
