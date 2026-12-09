# Steam preparation plan

Status: preparation started 2026-12-09, no release date. Phase 0 (proof of concept) is done, see [poc-report.md](poc-report.md). Phase 1 (foundation) was approved on 2026-12-09 and its decisions are in [0023](../decisions/0023-desktop-app.md). Every later phase needs the owner's go-ahead. No payment is made without explicit authorization.

## Principles

- The whole portal ships as one desktop app (room, nine games, missions, collectibles, boards). No game is split out.
- The web version never waits for the desktop one. Polishing continues on `main` and reaches desktop builds automatically.
- Each phase ends at a gate with objective checks, not a date.
- The launch bar is written and frozen before the Coming Soon page. After that, a new idea goes to the post-launch list unless it fixes a failing launch check.
- Development happens on a MacBook Air M4. A platform without guaranteed access is never a gate on its own.

## Platforms

| Platform | Role | Why |
| --- | --- | --- |
| Windows x64 | Launch platform | Largest Steam audience; Electron build is produced from the Mac and, from Phase 1, on a Windows CI runner. |
| macOS arm64 | Evaluate | The POC runs on the M4 (ad-hoc signature). Distribution needs Developer ID signing and notarization, a paid Apple membership: decide later. |
| Steam Deck | Evaluate | Windows build through Proton when a device or tester is available. Starts as "Unknown" on Steam; Valve rates Deck compatibility after release. |

Access to Windows without owning a PC: GitHub Actions `windows-latest` builds the package and runs the automated smoke (functional only, software GPU); a borrowed PC or an external tester gives real performance numbers; a Windows on ARM VM on the M4 can run the x64 build under emulation for functional checks only.

## Architecture (validated in Phase 0)

- Electron, static export of the same Next.js app (`CANAL404_TARGET=desktop`), served from a privileged `app://canal404` scheme.
- The renderer has no network access (`webRequest` cancels every http/https/ws request; CSP `connect-src 'self' blob: data:`). Every `/api/*` call goes to the main process.
- The main process forwards only allow-listed method + path pairs (`desktop/src/api-rules.ts`) with allowed query keys, value pattern and body limits, to one configured origin. The player cookie lives in the main process, encrypted with `safeStorage`; the page never sees it.
- IPC: three invoke channels (`app:info`, `app:quit`, `app:toggle-fullscreen`), each checked for main frame, `app://canal404` origin, owning window and zero arguments.
- Hardening: `contextIsolation`, `sandbox`, no `nodeIntegration`, permission handler allows only fullscreen, navigation and new windows leave the app only as https in the system browser, Electron fuses (no RunAsNode, no NODE_OPTIONS, no inspect arguments, asar integrity, load only from asar, cookie encryption).

## Client and backend compatibility

The server judges runs with the games' own code: it imports simulation, judge, tape, level and config modules from `src/games` (Laboratório, Rua, Ladeira, Madrugada, Ao Vivo, Recreio, plus configs of the other games). A desktop build that lags behind a web deploy can therefore produce runs that the current judge rejects as `rejected`, not `outdated`, and the client today marks `outdated` globally for every game.

Strategy, so web and Steam never need to ship at the same time:

1. **Judge fingerprint per game** (done in Phase 1). A build script hashes the transitive source of the modules the server imports for each game and writes a generated table. Client and server both embed it. The desktop client sends its fingerprint with the ticket request; the web sends none.
2. **Per-game decision on the ticket.** Same fingerprint: judge normally. A fingerprint listed as compatible for that game (a change proven not to alter judging, by replaying stored bot runs): judge normally. Anything else: answer `outdated` for that game only. The client plays on, saves progress locally and shows "atualize o app para entrar no placar desta pista"; other games stay ranked.
3. **Additive API.** Never remove or rename request or response fields. Old request shapes stay accepted, like save migrations. From the first external build on, each shipped desktop build records its request fixtures and CI replays them against the current schemas (API security and judging are in the essential-tests list).
4. **Supported range** (before the first external build). `/api/status` returns the minimum and latest desktop versions. Below the minimum the app keeps playing unranked and shows an update notice; Steam updates the app on its next start.
5. **Release habit, not obligation.** CI uploads a Steam beta build on every merge that changes a fingerprint, which shortens the unranked window. Keeping old judges alive on the server is possible for a single game when a change is large, but it is not the default.

## Phases

| Phase | Content | Can start | Gate |
| --- | --- | --- | --- |
| 0. Proof of concept | Electron + export + restricted proxy + security + Ladeira controller | Done | Owner approves the report |
| 1. Foundation | Permanent route exclusion (`route.web.ts`); Windows CI build and smoke; judge fingerprints and per-game `outdated`; platform module; decision record; merge to `main` with the web build unchanged | In progress | Web build identical, desktop smoke green on Windows CI, compatibility checks in place |
| 2. Controller | Kit action map and glyph system; games not under polish first; shell spatial navigation; text entry for nickname and recovery code | In progress (round 1 done) | Each game: playable start to finish with a controller only, no keyboard glyph while the controller is active |
| 3. Steam integration | Steamworks account, app fee, `steamworks.js`, overlay on Windows, the 37 achievements, Steam keyboard, private beta branch uploaded by CI | Needs payment authorization | Private beta build installs and runs through Steam on Windows |
| 4. Store materials | Texts PT/EN, tags, privacy policy, content survey now; capsules, screenshots and trailer when the identity gate is met | Texts now | Assets taken from the current Windows build |
| 5. External beta | Testers on Windows with Steam keys or Playtest; soak and performance runs on the reference machine | After Phases 1–3 | Launch bar met |

Phase 2 and the text part of Phase 4 do not depend on the current polishing. Visual store material depends only on the identity gate below, not on every art polish being finished.

## Phase 2 progress

Round 1 (2026-12-09), on `feat/gamepad`:

- Shared layer: `src/lib/input-device.ts` tracks the last device (keys, touch or pad) for the canvas and the site; `src/games/kit/gamepad.ts` has the poller, the face-button labels and colours (A green, B red, X blue, Y yellow) and `stageFocused`, so a controller only reaches a game while its stage has focus, like the keyboard.
- Ladeira Abaixo, Madrugada and Operação: Recreio are playable with a controller, and their prompts switch to controller buttons while it is the last device: Ladeira keycap, coach, tips, garage footer; Madrugada notebook buttons, wait tip, view chip, ending; Recreio teaching chips. The how-to shows controller controls first when the controller was used last.
- Not touched: Férias Fora do Ar (in a polish round), the other five games, and the site panels (pause, result, nickname, recovery code). The pause panel closes with Start or B through a synthetic Escape.

Round 2 (2026-12-09), on `feat/pad-navigation`: `src/lib/pad-nav.ts` drives the whole site with a controller whenever the game stage does not have focus. The d-pad moves focus to the nearest focusable element in that direction inside the top-most open dialog (or the page), with hold-to-repeat; A clicks, B and Start send Escape (close, resume from pause), the right stick scrolls the panel. `html[data-pad]` shows the focus ring after programmatic focus. The game stage is marked `data-pad-stage`, so the navigator and the games never act on the same press, and the synthetic Escape the three games used in the pause is gone. Checked with a simulated controller only: home menu, catalog, intro panel and how-to, garage, race, pause, result and the next track, with no mouse or keyboard. Still missing: text entry (nickname, recovery code), which waits for the Steam floating keyboard in Phase 3 or an in-app picker.

Recalibrated estimate for the rest, in work days: Rua Sem Saída 1, Ao Vivo no 404 1–1.5 (timing), Férias 1.5–2, Guerra de Lanche 2–3, Guerra do Pijama 2–3, Laboratório 2–3, text entry 2–3, real-controller QA 3–5. Total 15–22 days after round 2, down from 22–35 for everything.

## Coming Soon page

Publish it when all of these are true:

1. Phase 1 is merged and a Windows build plays every game start to finish with keyboard and mouse, checked by the CI smoke and by one manual pass on a real Windows PC.
2. The identity is consolidated: logo, channel palette, character canon and the nine game covers have no planned redesign. Scenery and level polish may continue.
3. Capsules use the canonical art, the screenshots (at least five) and the trailer come from the current desktop build. Steam lets the assets be replaced later, so art polish keeps flowing.
4. Valve raised no objection to the two questions (server-dependent free app; account and data notice), the Steamworks account is active and the fee is paid with the owner's authorization.
5. The controller architecture is validated (done) and the remaining controller work has a recalibrated estimate.
6. The launch bar below is written and frozen, and a launch window of 8 to 12 weeks is declared.

The compatibility policy must be live before any external build, so it gates the beta, not the Coming Soon page.

## Launch bar (reproducible checks)

All measurements use scripts kept in `desktop/` and are repeated three times; the median counts.

- **Content.** Every game is playable start to finish in the packaged Windows app with keyboard and mouse, and with a controller if the launch bar keeps full controller support (decided when it is frozen).
- **Performance, relative.** On the same machine and build, a 60-second scripted scenario per game in the packaged app has a p95 frame time no worse than 1.1 times the same scenario in Chromium, and no more than one extra frame above 50 ms per minute. Measured on a 60 Hz display.
- **Performance, absolute.** On the declared Windows reference machine (to be chosen when one is available), p95 frame time at or under 33.3 ms in every scenario. On the M4, at or under 20 ms.
- **Stability.** A 30-minute soak per game in the packaged app logs no `renderer-gone` or `child-gone` event, and renderer memory grows at most 20% between minute 5 and minute 30. In the beta, any reproducible crash or progress loss blocks the launch.
- **Startup.** Packaged app on the reference machine: window shown within 3 s and the room interactive within 6 s, median of five cold starts, from the app log marks.
- **Backend.** The scripted end-to-end suite (join, ticket, judged run, recovery code on a second profile, cloud copy, blocked endpoints, offline) passes against a local database on every build. Production is checked only with a dedicated test player and never deletes rows.
- **Errors.** Once the beta has at least 50 desktop sessions, the desktop `client_error` rate per session is at or under the web rate of the same week.
- **Web intact.** Web build routes, redirects and rewrites unchanged; unit and e2e suites green.
- **Store.** All materials in PT and EN; privacy policy covers the app (Umami, nickname, recovery code).

## Post-launch on purpose

Steam Cloud, linking to the Steam account, native Linux build, achievements beyond the existing 37, Steam Deck Verified, macOS distribution, and any polish that does not fail a launch check.
