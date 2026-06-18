# PWA Icons Required

This directory needs the following icon files for the PWA to work correctly:

## Required Icons

1. **icon-72x72.png** - 72x72px PNG
2. **icon-96x96.png** - 96x96px PNG  
3. **icon-128x128.png** - 128x128px PNG
4. **icon-144x144.png** - 144x144px PNG
5. **icon-152x152.png** - 152x152px PNG (for iOS)
6. **icon-192x192.png** - 192x192px PNG (standard, also used for apple-touch-icon)
7. **icon-384x384.png** - 384x384px PNG
8. **icon-512x512.png** - 512x512px PNG
9. **icon-192x192-maskable.png** - 192x192px PNG with safe zone (maskable)
10. **icon-512x512-maskable.png** - 512x512px PNG with safe zone (maskable)

## How to Generate

You can use the Enzo Mortgages logo (`/images/Enzo_Site_Logo.png`) as the base:

1. Use an online tool like [PWA Asset Generator](https://github.com/onderceylan/pwa-asset-generator) or [RealFaviconGenerator](https://realfavicongenerator.net/)
2. Or use ImageMagick/Photoshop to resize the logo to each size
3. For maskable icons, ensure the logo has a safe zone (padding) so it doesn't get cut off when masked

## Quick Command (if you have ImageMagick)

```bash
# Create icons directory
mkdir -p public/icons

# Generate icons from logo (adjust source path as needed)
convert public/images/Enzo_Site_Logo.png -resize 72x72 public/icons/icon-72x72.png
convert public/images/Enzo_Site_Logo.png -resize 96x96 public/icons/icon-96x96.png
convert public/images/Enzo_Site_Logo.png -resize 128x128 public/icons/icon-128x128.png
convert public/images/Enzo_Site_Logo.png -resize 144x144 public/icons/icon-144x144.png
convert public/images/Enzo_Site_Logo.png -resize 152x152 public/icons/icon-152x152.png
convert public/images/Enzo_Site_Logo.png -resize 192x192 public/icons/icon-192x192.png
convert public/images/Enzo_Site_Logo.png -resize 384x384 public/icons/icon-384x384.png
convert public/images/Enzo_Site_Logo.png -resize 512x512 public/icons/icon-512x512.png

# For maskable icons, add padding (safe zone)
convert public/images/Enzo_Site_Logo.png -resize 144x144 -background transparent -gravity center -extent 192x192 public/icons/icon-192x192-maskable.png
convert public/images/Enzo_Site_Logo.png -resize 384x384 -background transparent -gravity center -extent 512x512 public/icons/icon-512x512-maskable.png
```

## Note

Until these icons are created, the PWA will show warnings but the manifest and service worker will still function.
