#!/usr/bin/env bash
set -euo pipefail
host="${1:?usage: ./deploy.sh host domain origins}"
domain="${2:?usage: ./deploy.sh host domain origins}"
origins="${3:?usage: ./deploy.sh host domain origins}"
region="${REGION:-br}"
node build.mjs
ssh "$host" 'test -f poc/compose.yaml && cd poc && sudo docker compose down || true'
rsync -az --delete --exclude node_modules --exclude .env --include 'dist/***' --include package.json --include package-lock.json --include Dockerfile --include .dockerignore --include compose.yaml --include Caddyfile --exclude '*' ./ "$host:realtime/"
ssh "$host" "cd realtime && printf 'DOMAIN=%s\nALLOWED_ORIGINS=%s\nREGION=%s\n' '$domain' '$origins' '$region' > .env && sudo docker compose up -d --build"
echo "wss://$domain/ws"
