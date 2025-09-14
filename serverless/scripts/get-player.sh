#!/usr/bin/env bash
set -euo pipefail
API_BASE="${API_BASE:-http://localhost:3000}"
PLAYER_ID="${1:-}"
if [[ -z "${PLAYER_ID}" ]]; then
  echo "Usage: $0 <player-id>" >&2
  exit 1
fi
curl -s "$API_BASE/players/$PLAYER_ID" | jq '.'
