#!/bin/sh
# Uso: .fork/release.sh <versione, es. 5.0.2-allies.1> [--publish]
set -e
cd "$(dirname "$0")/.."
SRC=$PWD
V=$1; [ -n "$V" ] || { echo "uso: release.sh <versione> [--publish]" >&2; exit 1; }
REPO=Dlico23/FoundryVTT-Fabula-Ultima
OUT=$(mktemp -d); trap 'rm -rf "$OUT"' EXIT
git archive HEAD | tar -x -C "$OUT"
cd "$OUT"
sed -i "s|#{VERSION}#|$V|; s|#{URL}#|https://github.com/$REPO|; s|#{MANIFEST}#|https://github.com/$REPO/releases/latest/download/system.json|; s|#{DOWNLOAD}#|https://github.com/$REPO/releases/download/v$V/projectfu.zip|" system.json
node -e "JSON.parse(require('fs').readFileSync('system.json','utf8'))"
ln -s "$SRC/node_modules" node_modules
npm run pack >/dev/null
FILES=""; for f in template.json system.json README.md LICENSE.md CHANGELOG.md templates scripts styles packs module language lang; do [ -e "$f" ] && FILES="$FILES $f"; done
python3 -m zipfile -c projectfu.zip $FILES
ls -l projectfu.zip system.json
if [ "$2" = --publish ]; then
  gh release create "v$V" projectfu.zip system.json --repo $REPO --title "v$V" --notes "Fork parallela di Project FU con gli alleati di supporto. Vedi .fork/FORK.md"
else
  mkdir -p "$SRC/dist" && cp projectfu.zip system.json "$SRC/dist/" && echo "copiati in dist/ (senza --publish)"
fi
