#!/usr/bin/env bash
# Lie quizago/exampleSite/themes/quizago → racine du thème (comme fromago).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
THEMES="$ROOT/exampleSite/themes"
mkdir -p "$THEMES"
TARGET="$THEMES/quizago"
if [[ -L "$TARGET" ]]; then
  exit 0
fi
if [[ -e "$TARGET" ]]; then
  echo "Refus : $TARGET existe et n'est pas un symlink." >&2
  exit 1
fi
ln -sf ../.. "$TARGET"
echo "OK: exampleSite/themes/quizago → $ROOT"