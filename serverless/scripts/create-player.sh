#!/usr/bin/env bash
set -euo pipefail
API_BASE="${API_BASE:-http://localhost:3000}"
IMAGE_URL="${1:-}"
IMAGE_DESC="${2:-}"
if [[ -z "${IMAGE_URL}" || -z "${IMAGE_DESC}" ]]; then
  echo "Usage: $0 <image-url> <image-description>" >&2
  exit 1
fi
JSON_PAYLOAD=$(jq -n --arg imageUrl "$IMAGE_URL" --arg imageDescription "$IMAGE_DESC" '{imageUrl: $imageUrl, imageDescription: $imageDescription}')
curl -s -X POST "$API_BASE/players" \
  -H 'Content-Type: application/json' \
  -d "$JSON_PAYLOAD" | jq '.'
