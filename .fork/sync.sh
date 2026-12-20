#!/bin/sh
# Uso: .fork/sync.sh [riferimento upstream, default upstream/main]. Da lanciare sul ramo allies.
set -e
cd "$(dirname "$0")/.."
REF=${1:-upstream/main}
[ "$(git rev-parse --abbrev-ref HEAD)" = allies ] || { echo "serve il ramo allies" >&2; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "working tree non pulito" >&2; exit 1; }
git remote get-url upstream >/dev/null 2>&1 || git remote add upstream https://github.com/League-of-Fabulous-Developers/FoundryVTT-Fabula-Ultima.git
git fetch -q upstream --tags
echo "upstream: $(git rev-list --count HEAD..$REF) commit nuovi in $REF"
[ "$(git rev-list --count HEAD..$REF)" -gt 0 ] || { echo "niente da unire"; exit 0; }
git merge --no-edit -m "Merge $REF into allies" "$REF" || { echo "CONFLITTI: risolvi, poi 'git commit' e rilancia i test" >&2; exit 1; }
npx vitest run 2>&1 | grep -E "Test Files|Tests " ; npx eslint module tests | tail -3
echo "fatto: controlla, poi push del ramo allies e .fork/release.sh <versione>"
