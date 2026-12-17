#!/usr/bin/env bash
set -euo pipefail
host="${1:?usage: ./deploy.sh host origins}"
origins="${2:?usage: ./deploy.sh host origins}"
region="${REGION:-br}"
cd "$(dirname "$0")"
node build.mjs
ssh "$host" 'sudo docker network inspect edge >/dev/null 2>&1 || sudo docker network create edge'
rsync -az --delete --exclude node_modules --exclude .env --include 'dist/***' --include package.json --include package-lock.json --include Dockerfile --include .dockerignore --include compose.yaml --exclude '*' ./ "$host:rooms/"
ssh "$host" "cd rooms && printf 'ALLOWED_ORIGINS=%s\nREGION=%s\n' '$origins' '$region' > .env && sudo docker compose up -d --build && sudo docker image prune -f >/dev/null"
