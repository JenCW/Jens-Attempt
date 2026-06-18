# Google Search Console Verification Setup

## Why You Need This

Google verification allows you to use Google Search Console, which shows you:
- What search terms bring people to your site
- Which pages get the most traffic
- If there are any errors preventing Google from finding your pages
- Performance metrics and search analytics

**Without verification, you're flying blind** - you can't see how your SEO is performing.

## How to Get Your Verification Code

1. Go to [Google Search Console](https://search.google.com/search-console)
2. Click **"Add Property"**
3. Enter your website URL: `https://enzomortgages.com`
4. Choose **"HTML tag"** verification method
5. Copy the code that looks like: `content="abc123xyz789"`
6. The code is the part inside the quotes after `content=`

## Where to Add It

1. Open: `clients/enzo-mortgages/04_website/app/layout.tsx`
2. Find line 82 where it says:
   ```typescript
   google: "your-google-verification-code",
   ```
3. Replace `"your-google-verification-code"` with your actual code (keep the quotes)
4. Example:
   ```typescript
   google: "abc123xyz789",
   ```
5. Save and commit the change
6. Deploy to Netlify
7. Go back to Google Search Console and click **"Verify"**

## That's It!

Once verified, you'll have access to:
- Search performance data
- Index coverage reports
- Mobile usability reports
- Core Web Vitals data
- And much more
