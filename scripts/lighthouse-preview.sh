#!/usr/bin/env bash
set -euo pipefail
mkdir -p test-results/lighthouse
npm run preview:site >test-results/lighthouse/server.log 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for i in $(seq 1 40); do
  if curl -fsS http://localhost:4173/ >/dev/null; then break; fi
  sleep 1
done
curl -fsS http://localhost:4173/ >/dev/null
export CHROME_PATH="$(node --input-type=module -e "import {chromium} from '@playwright/test'; console.log(chromium.executablePath())")"
for run in 1 2 3; do
for item in 'home:/' 'poster:/split-image-for-printing/' 'spanish:/es/'; do
  name="${item%%:*}"; route="${item#*:}"
  npx --yes lighthouse@13.7.0 "http://localhost:4173$route" --quiet --chrome-flags="--headless --no-sandbox --disable-dev-shm-usage" --only-categories=performance,accessibility,best-practices --output=json --output-path="test-results/lighthouse/$name-$run.json"
done
npx --yes lighthouse@13.7.0 http://localhost:4173/ --quiet --preset=desktop --chrome-flags="--headless --no-sandbox --disable-dev-shm-usage" --only-categories=performance,accessibility,best-practices --output=json --output-path="test-results/lighthouse/home-desktop-$run.json"
done
node scripts/lighthouse-summary.mjs
