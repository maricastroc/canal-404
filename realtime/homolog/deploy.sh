#!/usr/bin/env bash
set -euo pipefail
host="${1:?usage: ./deploy.sh host domain}"
domain="${2:?usage: ./deploy.sh host domain}"
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"
origin="https://$domain"
stage="$here/.stage"
rm -rf "$stage"
mkdir -p "$stage/server" "$stage/portal/app/.next-homolog"
(cd "$root/realtime/server" && node build.mjs)
cp -R "$root/realtime/server/dist" "$root/realtime/server/package.json" "$root/realtime/server/package-lock.json" "$root/realtime/server/Dockerfile" "$stage/server/"
(cd "$root" && env -i PATH="$PATH" HOME="$HOME" CANAL404_TARGET=homolog NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_SITE_URL="$origin" NEXT_PUBLIC_ONLINE_WS_URL="wss://$domain/ws" NEXT_PUBLIC_UMAMI_WEBSITE_ID= npm run build)
cp -R "$root/.next-homolog/standalone/." "$stage/portal/app/"
cp -R "$root/.next-homolog/static" "$stage/portal/app/.next-homolog/static"
cp -R "$root/public" "$stage/portal/app/public"
cp "$here/portal.Dockerfile" "$stage/portal/Dockerfile"
cp "$here/compose.yaml" "$stage/"
ssh "$host" 'sudo docker network inspect edge >/dev/null 2>&1 || sudo docker network create edge; if test -f homolog/compose.yaml; then (cd homolog && sudo docker compose down); fi'
rsync -az --delete --exclude .env "$stage/" "$host:homolog/"
ssh "$host" "cd homolog && printf 'ORIGIN=%s\nREGION=%s\n' '$origin' '${REGION:-sao-paulo-lightsail}' > .env && sudo docker compose up -d --build && sudo docker image prune -f >/dev/null && sudo docker builder prune -f --keep-storage 1gb >/dev/null"
echo "$origin/play/pajama-war/online"
