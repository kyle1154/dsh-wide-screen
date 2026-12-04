#!/bin/sh
# Install Wide screen with the DSH CLI.
# Usage: sh scripts/install.sh <profile>
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)

if [ "$#" -lt 1 ]; then
  printf '%s\n' "Usage: sh scripts/install.sh <profile>"
  printf '%s\n' "  DSH Desktop: desktop"
  printf '%s\n' "  dsh web:     web"
  printf '%s\n' "Or use DeepSeek Harness -> Plugins -> Install third-party plugin."
  exit 2
fi

PROFILE=$1

if ! command -v dsh >/dev/null 2>&1; then
  printf '%s\n' "dsh CLI was not found on PATH."
  printf '%s\n' "Open DeepSeek Harness -> Plugins -> Install third-party plugin and paste:"
  printf '  %s\n' "$ROOT"
  exit 1
fi

printf '%s\n' "Installing $ROOT into profile '$PROFILE'..."
exec dsh plugin --profile "$PROFILE" add "$ROOT"
