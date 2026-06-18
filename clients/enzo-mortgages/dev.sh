#!/bin/bash
# Development server script for Enzo Mortgages Next.js site
# This runs the Next.js dev server, NOT the Vite client app

cd "$(dirname "$0")"

echo "🚀 Starting Enzo Mortgages Next.js development server..."
echo "📁 Working directory: $(pwd)"
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
  echo "❌ Error: package.json not found. Make sure you're in the 04_website directory."
  exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  npm install
fi

# Run Next.js dev server
echo "▶️  Starting Next.js dev server on port 3000..."
echo "🌐 Your site will be available at: http://localhost:3000"
echo ""
npx next dev -p 3000
