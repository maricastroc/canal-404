# 0002: Privacy-first gameplay telemetry

> Public usage numbers are counted by the channel itself since [decision 0018](0018-own-usage-metrics.md); Umami keeps answering behaviour questions.

## Context

The portal had no analytics and no error reporting. Game errors were swallowed by the shell, and there was no way to know which games are started, finished or abandoned, or where players give up. The project is a hobby portal for all ages, so collecting personal data is not acceptable, and the setup has to stay cheap to maintain.

## Decision

- All events go through one module, `src/lib/telemetry.ts`, with a closed list of typed events: `game_start`, `game_finish`, `game_abandon`, `result_leave`, `game_load_error`, `return_visit`, `app_install`, `room_arcade`, `author_link`, `board_submit`, `board_join` and `client_error`.
- `return_visit` fires once, on the first visit of a new calendar day from a device that came before. It carries only the whole days since that device's first visit (capped at 365) and whether the device had already started a game. Both come from the progress already saved on the device, so no identifier is created or sent. It answers "how many players come back on another day", which Umami sessions cannot, since they reset every month and whenever the IP changes.
- `app_install` follows the install flow of [decision 0019](0019-installable-app.md): the invite was shown (`invite`), the instructions were opened (`guide`), the browser's own prompt was accepted or dismissed, the app was installed, or, inside the installed app, the player chose to recover progress (`restore`) or to start fresh (`fresh`). It carries only that step, the platform (`ios`, `android` or `other`), whether the page was inside another app's browser, and which entry point was used (`menu` or `invite`). The installed app opens on `?utm_source=app`, so launches from the home screen show up as their own channel without a new event.
- `result_leave` fires once per result card, when the player leaves it: next level (`next`), play again (`restart`), the result's alternative action (`alt`), level select (`levels`), another page of the site (`away`) or closing the page (`close`). It carries the game, the level id, whether the run was won, its stars and the seconds spent on the card, to tell why players stop after a level instead of guessing.
- `game_finish` may also say how the run went, when the game reports it: what cost the most hearts (`cause`, a fixed word from the game's own list, such as `watcher` or `bossCharge`) and how many (`cause_hits`), how far into the level the run got (`reach`, 0 to 100), the boss's health left (`boss_hp`) and whether the run restarted from a checkpoint (`bell`). Operação: Recreio reports them, to tell where and why players give up instead of guessing from bot runs.
- `author_link` fires when someone opens the author's LinkedIn or portfolio from the about page or the footer. It carries only which link (`linkedin` or `portfolio`) and where it was (`about` or `footer`), to tell whether the portal sends people to the author and not only the other way round.
- `board_submit` with `not_joined` also says which invite the result card showed: the compact button near the top on an upright phone (`top`), only the nickname form further down (`form`), or none, because the run wouldn't count for the board (`none`). `board_join` fires when a nickname is picked on the result card and says where the tap started (`top` or `form`), to tell whether the invite near the top brings people in.
- Events sent before the Umami script has loaded wait up to 10 seconds for it and are then dropped.
- Events carry only the game, the level id, the attempt number in the session, the outcome, the score, the stars, a rounded duration, for `game_finish` the optional run details above and, for `board_submit`, what the board did with the result (`record`, `accepted`, `queued` and so on). No identifiers, no free text from players, no query strings, with one exception below. Error messages are truncated to 120 characters and each page reports at most 8 distinct errors, counting `game_load_error` and `client_error` together.
- The shell (`GameShell.tsx`) is the only place that emits gameplay events, so games stay independent of analytics.
- The destination is Umami, which is cookieless, honors Do Not Track and is open source. Its script only loads when `NEXT_PUBLIC_UMAMI_WEBSITE_ID` is set; without it, nothing leaves the browser.
- The one exception to "no query strings" is the channel tag. Links in social bios carry `?utm_source=tiktok` (and so on), and the share button on the result screen adds `?utm_source=share`, so we can tell which channel brings visitors who play. A `data-before-send` hook in the root layout rewrites the page URL and the referrer of every Umami payload: it keeps `utm_source` only when the value is a short lowercase slug (`^[a-z0-9-]{1,24}$`) and drops every other parameter. A channel slug names a place, not a person, so it is not personal data. Everything else in the query string is still dropped before it leaves the browser.
- Route errors render a "Sinal perdido" screen (`app/error.tsx`, `app/global-error.tsx`), and a failed game download after a deploy reloads the page instead of retrying a stale chunk.

## Consequences

- Questions like "how many people finish Laboratório level 3" or "which game is abandoned the most" can be answered from aggregated events, which is enough to guide balancing.
- This is not a full error tracker: there are no stack traces or session context. If error volume grows, Sentry (or similar) can be added behind the same `reportError` function.
- New events must be added to the `TelemetryEvent` type, which keeps the list short and reviewable.
