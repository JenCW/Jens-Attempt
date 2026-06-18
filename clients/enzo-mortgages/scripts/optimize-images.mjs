import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readdirSync, statSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const publicDir = join(__dirname, '..', 'public');

// List of large images to optimize
const imagesToOptimize = [
  // Logo - CRITICAL 19MB file
  'images/Enzo_Site_Logo.png',
  // Hero images
  'images/context/va-loans-hero.png',
  'images/context/foreign-national-hero.png',
  'images/context/cash-out-hero.png',
  'images/context/refinance-hero.png',
  'images/context/first-time-buyer-hero.png',
  'images/context/emergency-cash-hero.png',
  // Location images
  'images/location/irvine.png',
  'images/location/anaheim.png',
  'images/location/newport-beach.png',
  'images/location/santa-ana.png',
  // Trust images
  'images/trust/client-handshake.png',
  'images/trust/consultation-meeting.png',
  'images/trust/explaining-options.png',
  // Landing page heroes
  'images/hero/landing-cash-out.png',
  'images/hero/landing-emergency-cash.png',
  'images/hero/landing-refinance.png',
  'images/hero/services-hero.png',
  'images/hero/home-hero-color.png',
];

async function optimizeImage(imagePath) {
  const fullPath = join(publicDir, imagePath);
  const outputPath = fullPath.replace(/\.png$/, '.webp');

  try {
    const stats = statSync(fullPath);
    const sizeMB = (stats.size / 1024 / 1024).toFixed(2);

    console.log(`Optimizing ${imagePath} (${sizeMB}MB)...`);

    await sharp(fullPath)
      .webp({
        quality: 85,
        effort: 6,
        lossless: false
      })
      .toFile(outputPath);

    const newStats = statSync(outputPath);
    const newSizeMB = (newStats.size / 1024 / 1024).toFixed(2);
    const savings = ((1 - newStats.size / stats.size) * 100).toFixed(1);

    console.log(`✓ Created ${outputPath.replace(publicDir, '')}`);
    console.log(`  ${sizeMB}MB → ${newSizeMB}MB (${savings}% smaller)\n`);
  } catch (error) {
    console.error(`✗ Failed to optimize ${imagePath}:`, error.message);
  }
}

async function main() {
  console.log('Starting image optimization...\n');

  for (const imagePath of imagesToOptimize) {
    await optimizeImage(imagePath);
  }

  console.log('Image optimization complete!');
}

main();
