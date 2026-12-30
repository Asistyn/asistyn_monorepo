#!/bin/zsh -l
# Double-click this file on a Mac to start the app.
cd "$(dirname "$0")"
if ! command -v node >/dev/null; then echo "Node.js is not installed. Get the LTS version from https://nodejs.org, then open this file again."; read -k1; exit 1; fi
if ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=12)?0:1)'; then echo "Node.js 22.12 or newer is needed. You have $(node -v)."; read -k1; exit 1; fi
(sleep 8; open http://localhost:3000) &
node scripts/local.mjs
echo "The app has stopped. Press any key to close."; read -k1
