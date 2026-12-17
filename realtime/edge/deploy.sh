#!/usr/bin/env bash
set -euo pipefail
host="${1:?usage: ./deploy.sh host rooms-domain homolog-domain}"
rooms="${2:?usage: ./deploy.sh host rooms-domain homolog-domain}"
homolog="${3:?usage: ./deploy.sh host rooms-domain homolog-domain}"
here="$(cd "$(dirname "$0")" && pwd)"
ssh "$host" 'sudo docker network inspect edge >/dev/null 2>&1 || sudo docker network create edge'
rsync -az "$here/compose.yaml" "$here/Caddyfile" "$host:edge/"
ssh "$host" "cd edge && printf 'ROOMS_DOMAIN=%s\nHOMOLOG_DOMAIN=%s\n' '$rooms' '$homolog' > .env && sudo docker compose up -d && sudo docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile"
echo "https://$rooms/health"
