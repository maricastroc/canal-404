# Pijama online servers

One Lightsail VM (`canal404-spike`, static IP 18.230.167.60, São Paulo) runs three Docker Compose projects on a shared `edge` network:

| Folder on the VM | Source | What it runs |
| --- | --- | --- |
| `~/edge` | `realtime/edge` | Caddy on ports 80 and 443 for both hostnames, with certificates kept in the `poc_caddy_data` volume |
| `~/rooms` | `realtime/server` | The official match server, reached by Caddy as `rooms:8080` at `rooms.marianacastro.dev` (`/ws` and `/health` only) |
| `~/homolog` | `realtime/homolog` | A homolog match server and a standalone copy of the portal, at `18-230-167-60.sslip.io` |

Each project restarts on its own, so a homolog deploy never touches the official match server. Container logs are capped at 3 files of 10 MB each, and the deploy scripts remove unused images after each build. A new log cap takes effect the next time that project is deployed.

## Deploy

Run from the repository root on a machine with SSH access to the VM.

```sh
realtime/server/deploy.sh canal404-spike https://canal-404.marianacastro.dev
realtime/homolog/deploy.sh canal404-spike 18-230-167-60.sslip.io
realtime/edge/deploy.sh canal404-spike rooms.marianacastro.dev 18-230-167-60.sslip.io
```

- `server/deploy.sh` builds the match server and starts it with `ALLOWED_ORIGINS` set to the production site.
- `homolog/deploy.sh` builds the portal with `CANAL404_TARGET=homolog` and no database, secrets or analytics, then restarts only the homolog containers.
- `edge/deploy.sh` copies the Caddyfile and reloads Caddy.

Deploying `server` or `edge` drops the rooms in progress, so do it when `/health` shows no sockets.

The portal shows online play only when `NEXT_PUBLIC_ONLINE_WS_URL` is set at build time (`wss://rooms.marianacastro.dev/ws` in production). Without it, the friends button is hidden and `/play/pajama-war/online` returns 404.

## Limits

The match server caps what one IP address can hold at a time: 8 open connections (`MAX_SOCKETS_PER_IP`) and 6 rooms it created that are still alive (`MAX_ROOMS_PER_IP`). Past either cap the player sees the server-busy message, the same one shown when the whole server is full (`MAX_SOCKETS`, 600, and `MAX_ROOMS`, 200). Rooms are also limited to 20 joins or creations per IP per minute (`JOINS_PER_MINUTE`). Each value can be changed with its environment variable in the project's `compose.yaml`.
