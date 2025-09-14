#!/usr/bin/env bash
set -euo pipefail
API_BASE="${API_BASE:-http://localhost:3000}"
IMAGE_URL="${1:-}"
if [[ -z "${IMAGE_URL}" ]]; then
  echo "Usage: $0 <public-image-url>" >&2
  exit 1
fi
JSON_PAYLOAD=$(jq -n --arg url "$IMAGE_URL" '{url: $url}')
curl -s -X POST "$API_BASE/images/describe" \
  -H 'Content-Type: application/json' \
  -d "$JSON_PAYLOAD" | jq '.'
