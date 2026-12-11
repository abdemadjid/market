#!/usr/bin/env bash
# Usage (dans WSL) :  bash update.sh /chemin/vers/votre/depot
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)"; REPO="${1:?Indiquez le dossier du dépôt}"
cd "$REPO"
rm -rf app lib components public proxy.ts          # ancien projet remplacé
cp -r "$SRC"/. .
npm install --no-audit --no-fund
npx tsc --noEmit && echo "✔ types OK"
git add -A && git commit -m "Shop & Pass : design de la vidéo, admin unique, caisse fonctionnelle" && git push
