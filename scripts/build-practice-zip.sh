#!/usr/bin/env bash
# Crée assets/downloads/java-interview-practice.zip à partir de practice-project/.
# Usage : bash scripts/build-practice-zip.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUTPUT="$ROOT/assets/downloads/java-interview-practice.zip"
STAGING="$(mktemp -d)"
trap 'rm -rf "$STAGING"' EXIT

mkdir -p "$(dirname "$OUTPUT")"
cp -R "$ROOT/practice-project" "$STAGING/java-interview-practice"
rm -rf "$STAGING/java-interview-practice/target"

rm -f "$OUTPUT"
(cd "$STAGING" && zip -qr "$OUTPUT" java-interview-practice)
echo "Archive créée : $OUTPUT"
