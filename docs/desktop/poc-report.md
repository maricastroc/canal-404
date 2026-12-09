# Desktop proof of concept report

Branch `feat/desktop-poc`, cut from `origin/main` at d552e621 on 2026-12-09. Tested on a MacBook Air M4 against a throwaway local Postgres; production was never contacted. Nothing was merged or paid.

## Result

The whole portal runs as an Electron app built from the same code. All nine games load and start, the backend works through a restricted proxy without any server change, and the packaged macOS build runs with the security fuses on. The Windows package is produced from the Mac but has not been executed on Windows.

## What was built

| Piece | Where | Size |
| --- | --- | --- |
| Main process, proxy, allow-list, cookie jar, static server, IPC, preload | `desktop/src/*.ts` | ~460 lines |
| Static export build and staging | `desktop/scripts/*.ts`, `next.config.ts` | ~75 lines |
| Packaging and fuses | `desktop/electron-builder.json` | config |
| Platform detection | `src/lib/platform.ts`, used by `install.ts` and `AppProviders.tsx` | ~25 lines |
| Gamepad poller | `src/games/kit/gamepad.ts` | ~85 lines |
| Ladeira controller wiring and keycap glyph | `downhill-derby/index.ts`, `input.ts`, `RaceScene.ts` | ~60 lines changed |

The web build is unchanged: the export, `trailingSlash` and a separate `distDir` apply only with `CANAL404_TARGET=desktop`; `redirects` and `rewrites` stay for the web; `next build` still lists every API route; typecheck, lint and the 307 unit tests pass.

Commands: `npm run desktop:web` (export), `npm run desktop:main` (compile), `CANAL404_API_ORIGIN=<origin> npm run desktop:stage`, `npm run desktop:dev` (run unpackaged), `npm run desktop:pack -- --mac` or `--win`.

## Checks run (all scripted)

Electron harness against the local API, 27 of 27 passed:

- Home loads over `app://canal404/pt-BR/`; the unprefixed pt-BR routes resolve like the web rewrite; `/en/` loads.
- The preload exposes only `platform`, `os`, `info`, `quit`, `toggleFullscreen`; `require` and `process` are undefined in the page.
- A direct `fetch("https://example.com")` from the page is blocked (CSP and network filter).
- Proxy allows status, join, me, ticket, run, recovery, cloud copy; blocks `/api/metrics/owner` and `/api/cron/cleanup` (403), wrong method (405), unknown or malformed query (400), oversized body (413), path traversal (403); every block is logged. A malformed JSON body passes the proxy and is refused by the server (400).
- Joining works; `document.cookie` stays empty; the session survives an app restart; `player.bin` holds no readable token.
- A forged run is still rejected by the server judge.
- A recovery code created in one profile restores the same player in a second profile.
- With the API unreachable, calls degrade to `503 unavailable`.

Games: the nine `/play/<slug>/` pages load and start with zero console errors.

Controller (simulated standard gamepad): in Ladeira the d-pad moves the garage selection, A starts the race, holding A charges and jumps, Start opens and closes the pause panel. The charge keycap shows "A" when the last input came from the controller.

Performance, Ladeira race, 10 s, same machine and build: Electron 60.1 fps, p95 17.0 ms, no frame above 50 ms; Chromium 60.1 fps, p95 17.1 ms, none above 50 ms. The display is 60 Hz, so this shows parity, not headroom.

Packaged macOS app: starts, reads its packaged config, and reaches the API through the proxy about 1.7 s after the main process starts (status, player, mission, metrics in the log). Playwright cannot attach to it (inspect arguments disabled by the fuses).

## Problems found and fixed

1. **CSP blocked Phaser's `blob:` loads**, so Ladeira failed to boot ("Tentar de novo"). `connect-src` now allows `'self' blob: data:` and still no other host.
2. **electron-builder bundled the project's `node_modules`** (Next, Prisma, pg, sharp): a 370 MB asar. Excluding `node_modules` and disabling native rebuilds brought it to 45 MB.
3. **The fused macOS app was killed at launch** ("Code Signature Invalid"): flipping fuses invalidates Electron's signature on Apple Silicon. `resetAdHocDarwinSignature` re-signs ad hoc.

## Not verified

- The Windows build (`Canal 404-0.1.0-win.zip`, 160 MB) was never executed. Its exe keeps the default Electron icon and metadata, because editing it from macOS needs Wine; Phase 1 moves the Windows build to a Windows CI runner.
- No real controller, no Steam Deck, no Steam overlay, no Steamworks.
- `keepalive` requests through the custom scheme were not tested in Phase 0; the Phase 1 e2e sends one through the proxy.
- A real ranked run submitted from gameplay; only the ticket and the judge's rejection of a forged run were exercised through the proxy.
- Ladeira prompts outside the charge keycap (coach arrows, garage footer, tips, how-to) still show keyboard glyphs; the shell panels have no controller navigation (pause resumes through a synthetic Escape).

## Temporary choices (resolved in Phase 1)

- `desktop/scripts/build-web.ts` renamed `src/app/api`, `robots.ts` and `sitemap.ts` during the export. Phase 1 replaced this with `route.web.ts` handlers and static metadata files ([0023](../decisions/0023-desktop-app.md)).
- `CANAL404_USER_DATA` is a development hook, ignored in packaged builds.
- The packaged config pointed at the local API used in the test. Builds now have no API unless `CANAL404_API_ORIGIN` is set when staging.

## Controller estimate, recalibrated

The Ladeira wiring confirmed the architecture: a shared poller with stick hysteresis and trigger thresholds, plus one more input source in the game's existing input state, took well under a day. The input part of the per-game estimates holds or shrinks; glyphs and the shell do not.

| Part | Before | Now | Reason |
| --- | --- | --- | --- |
| Shared kit layer | 2–4 d | 1–2 d | Poller done; action map and last-device helper remain |
| Nine games, input only | 13–18 d | 9–14 d | Ladeira took hours; Lanche, Pijama and Laboratório still need new interactions |
| Glyphs and prompts | 3–5 d | 4–6 d | Ladeira alone has keyboard glyphs in the keycap, coach beats, tips, garage footer and how-to |
| Shell navigation and text entry | 5–8 d | 5–8 d | Untouched |
| Real-controller QA | 3–5 d | 3–5 d | Needs hardware |
| **Total** | **26–40 d** | **22–35 d** | One data point, simulated gamepad |

## Recommendation

Approve Phase 1 (foundation and Windows CI), with Phase 2 controller work in parallel on games that are not being polished. Steamworks, the app fee and any Apple membership stay out until authorized.
