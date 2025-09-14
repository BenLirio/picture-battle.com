#!/usr/bin/env bash
set -euo pipefail
API_BASE="${API_BASE:-http://localhost:3000}"
FILE_PATH="${1:-test_data/image.png}"
CONTENT_TYPE="${CONTENT_TYPE:-image/png}"
if base64 --help 2>&1 | grep -q -- "wrap"; then
  B64=$(base64 -w 0 "$FILE_PATH")
else
  B64=$(base64 < "$FILE_PATH" | tr -d '\n')
fi
JSON_PAYLOAD=$(jq -n \
  --arg contentType "$CONTENT_TYPE" \
  --arg data "$B64" \
  '{contentType: $contentType, data: $data}')
curl -s -X POST "$API_BASE/images" \
  -H 'Content-Type: application/json' \
  -d "$JSON_PAYLOAD" | jq '.'
