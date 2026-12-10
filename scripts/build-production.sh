#!/usr/bin/env bash
# Build on your PC (or any machine with Node.js), then upload dist/ to the frontend subdomain.
# Usage: VITE_API_BASE_URL=https://eventhubbackend.ayelectronicss.com/api bash scripts/build-production.sh
set -euo pipefail

cd "$(dirname "$0")/.."

export VITE_API_BASE_URL="${VITE_API_BASE_URL:-https://eventhubbackend.ayelectronicss.com/api}"

echo "Building frontend with VITE_API_BASE_URL=$VITE_API_BASE_URL"
npm ci
npm run build
echo "Upload everything inside the dist/ folder to your frontend subdomain document root."