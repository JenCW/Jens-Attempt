#!/bin/bash

# Update all PNG references to WebP for optimized images
cd /Users/jennifercortez-walters/brandedflow/clients/enzo-mortgages/04_website

echo "Updating image references from PNG to WebP..."

# Array of images to update
images=(
  "va-loans-hero"
  "foreign-national-hero"
  "cash-out-hero"
  "refinance-hero"
  "first-time-buyer-hero"
  "emergency-cash-hero"
  "irvine"
  "anaheim"
  "newport-beach"
  "santa-ana"
  "client-handshake"
  "consultation-meeting"
  "explaining-options"
  "landing-cash-out"
  "landing-emergency-cash"
  "landing-refinance"
  "services-hero"
  "home-hero-color"
)

# Update each image reference
for img in "${images[@]}"; do
  echo "Updating $img.png to $img.webp..."
  # Use perl for in-place editing with backup
  find app -type f \( -name "*.tsx" -o -name "*.ts" \) -exec perl -i.bak -pe "s/${img}\.png/${img}.webp/g" {} \;
done

# Remove backup files
find app -type f -name "*.bak" -delete

echo "✓ Image references updated successfully!"
