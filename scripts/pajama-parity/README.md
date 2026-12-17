# Pijama parity tools

Checks that a refactor of Guerra do Pijama changes nothing a player can see or feel. None of this runs in `npm test` or CI. Run everything from the repository root against `next start` servers (production builds). Output goes to `scripts/pajama-parity/out/`, which is gitignored.

Start a server for a worktree:

```sh
env DATABASE_URL= COMPETITION_SECRET= NEXT_PUBLIC_UMAMI_WEBSITE_ID= npx next start -p 7821
```

## record.mts

Plays tapes in headless Chromium with seeded randomness, a virtual clock and scripted input, and stores per-frame rule and visual hashes.

- 30 keyboard tapes: 5 arenas x 6 recipes, named `<arena>-<kid>-<policy>-<seed>`.
- 20 input tapes, named `input-<kind>-<arena>-<kid>-<seed>`, each with its own viewport:
  - `input-walk-*` (portrait phone): tap the floor to walk, drag a held finger, tap and hold JOGAR.
  - `input-pick-*` (portrait phone): tap an opponent to pick the target, tap the floor to approach, some JOGAR.
  - `input-stick-*` (landscape phone): thumb stick plus JOGAR taps, holds and drag-to-aim.
  - `input-mouse-*` (desktop): arrow keys to move, mouse to aim, click and hold to throw.

Input tapes run only when an `--only` part starts with `input`, so commands without it record the same 30 keyboard tapes as before. `--viewport` applies to keyboard tapes only. Touch and mouse input is sent as real DOM events (pointer, touch, mouse) on the game canvas at screen points computed from the arena camera, so the game's own input code handles them. Each input recording also stores counters showing which input paths were used (floor taps, picks, stick frames, manual shots, mouse aim frames, player hits), printed after each tape.

Options: `--url` (default `http://localhost:7801`), `--out` (folder name, default `baseline`), `--only a,b` (substring match), `--workers 3`, `--viewport desktop|wide|portrait|landscape`, `--shots` (PNGs at fixed frames in `out/<name>/shots/<tape>/`), `--render`, `--rule-rng`, `--verbose`.

```sh
node scripts/pajama-parity/record.mts --url http://localhost:7801 --out baseline
node scripts/pajama-parity/record.mts --url http://localhost:7821 --out candidate --only bedroom
node scripts/pajama-parity/record.mts --url http://localhost:7801 --out input-baseline --only input
node scripts/pajama-parity/record.mts --url http://localhost:7801 --out stick --only input-stick
node scripts/pajama-parity/record.mts --url http://localhost:7801 --out phone-shots --viewport portrait --shots --only aggressive-11
```

## compare.mts

Compares two recordings in `out/`. Rules, events and result must match; `--visual` also requires identical visual hashes; `--subset` ignores tapes missing on one side. Exits 1 on any difference.

```sh
node scripts/pajama-parity/compare.mts baseline candidate --visual
```

## shots-compare.mts

Compares two `--shots` folders image by image. A pixel counts as changed when any channel differs by more than `--tolerance` (default 6). Each image is `identical`, `minor` (below `--threshold`, default 0.3% changed pixels) or `differs`. Writes one sheet per tape (left, right, diff with changed pixels in magenta) plus `summary.txt` and `summary.json` to `out/shots-<left>-vs-<right>/` (or `--out <name>`). Arguments are recording names in `out/` or paths. `--ignore <regex>` marks matching image names as ignored. Exits 1 if any other image differs or is missing.

The `*-end.png` shots are taken 1.5 s after the result panel opens, in real time, so its counters and toasts can be mid-animation; use `--ignore end` to leave them out.

```sh
node scripts/pajama-parity/shots-compare.mts baseline-shots candidate-shots --tolerance 6 --threshold 0.3 --ignore end
```

## perf.mts

For two servers, plays one tape with rendering on under 4x CPU throttling (`Emulation.setCPUThrottlingRate`) and times every `g.step` for 60 s of match (p50, p95, max, mean). One step runs per animation frame so the GPU keeps up and the numbers measure main-thread work; `--no-pace` runs steps back to back. Then it finishes that match with rendering stubbed and no throttling, plays more matches in the same page and reads the JS heap after each one with forced garbage collection (`HeapProfiler.collectGarbage`, `Runtime.getHeapUsage`); `--heap-render` keeps rendering on for those matches (much slower). The servers run one after the other. `--runs n` alternates the order and reports medians. Writes `out/perf/<name>.txt|json` with `--out`.

Options: `--tape` (default `bedroom-bruno-kiter-23`), `--seconds 60`, `--cpu 4`, `--matches 3`, `--runs 1`, `--gpu hardware|swiftshader` (default `hardware`, the Mac GPU through Metal; `swiftshader` matches the recorder but its frames are slow), `--viewport` (keyboard tapes only), `--verbose`.

```sh
node scripts/pajama-parity/perf.mts http://localhost:7801 http://localhost:7821 --out core-step1
```

## bundle.mts

For two worktrees with `.next` builds, starts `next start` for each (ports from `--ports`, default `7822,7823`, without database or analytics variables; it refuses to start a worktree that has `.env` files), loads `/play/<slug>` (and presses the start button) and `/games/<slug>` for every game in each worktree's `src/games/loaders.ts`, and records every JS file the page loads, with raw and gzip sizes. Next router prefetches of other routes are blocked so the lists do not depend on timing; `--prefetch` allows them. Prints a per-route delta table and the chunks present on only one side. `--sentinel` flags any loaded chunk containing that text (repeat or comma-separate); the tool exits 1 if one is found. `--left-url`/`--right-url` use servers that are already running instead (the worktree paths, default this repository, then only provide the game list). `--list` prints every chunk; the full listing is always written to `out/bundle/<out>.txt` (default name `bundle`).

```sh
node scripts/pajama-parity/bundle.mts --left ../pajama-baseline --right . --sentinel c404-online,ABCDEFGHJKLMNPQRSTUVWXYZ23456789 --out core
node scripts/pajama-parity/bundle.mts --left-url http://localhost:7801 --right-url http://localhost:7821 --sentinel c404-online --out running
```

## isolation.mts

Against one server, opens `/play/<slug>` for Pijama and every other game, presses start and waits (`--play-ms`, default 6000). Fails a page if it opens a WebSocket, makes a request matching `--forbid` (regular expression, default `online`), or, for games other than Pijama, loads a JS chunk containing a `--sentinel` (default `aim-reticle-ink`, a texture key only the Pijama arena uses). `--game` sets which slug is the home game, `--games a,b` limits the list. Exits 1 on any failure.

```sh
node scripts/pajama-parity/isolation.mts --url http://localhost:7821 --forbid "online|socket" --sentinel aim-reticle-ink,c404-online
```

## online-bots.mts

Starts the built match server (`realtime/server/dist/server.mjs`) on a local port, seats two bot players over real sockets and plays full rounds: picks alone do not start, the host starts, snapshots and events, the end with places, the rematch once both tap Play again (one is not enough), a drop and reconnect with the same seat, away/back, and with `--rounds 2` a third round started by the host without waiting, where one player leaves (the game plays that kid) and then the other (the empty room returns to the lobby). `--lag` and `--jitter` add an ordered delay to every message in both directions. Prints snapshot spacing, unacked inputs, bandwidth and event counts. Never touches the VM.

```
npm --prefix realtime/server run build
node scripts/pajama-parity/online-bots.mts --rounds 2
node scripts/pajama-parity/online-bots.mts --rounds 2 --lag 90 --jitter 40 --port 8792
```

## Files

- `driver.js`: injected into the page; captures the Phaser game, seeds randomness, fakes `Date.now`, steps frames, records hashes, and holds the keyboard, touch and mouse policies.
- `tapes.mts`: tape list, viewports and helpers shared by the scripts.
