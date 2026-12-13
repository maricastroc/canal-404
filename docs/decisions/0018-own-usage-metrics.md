# 0018: Usage numbers counted by the channel itself

## Context

Umami ([0002](0002-privacy-first-telemetry.md)) answers behaviour questions, but it can't back a public claim like "how many people played":

- its sessions reset every month and whenever the address changes, so one person can become several;
- the free plan has no API and keeps data for six months;
- it can't delete single sessions, so the owner's own tests (84% of all match starts up to 2026-12-06) stay mixed with real players.

The channel needs its own numbers that leave out the owner and automated traffic and that anyone can read as aggregates. They are estimates: the goal is to **avoid overcounting**, not to promise exact numbers. When a choice has to be made, the counter loses an event rather than counting one twice.

## Decision

### What is counted

Each indicator is a separate row per day (Fortaleza time, as missions use) in `metric_days`:

| Metric | Meaning | Source |
|---|---|---|
| `daily_visitors` | devices that opened the site that day | the first visit of the day, from a day mark in the browser |
| `new_visitors` | devices visiting for the first time | the progress had no `firstVisitAt` |
| `daily_players` | devices that started a match that day | the first match of the day, from a second day mark |
| `new_players` | devices starting their first match ever | no game in the progress had a play |
| `new_game_players` | the same, per game | that game had no play |
| `starts`, `finishes` | matches, per game | one per ticket |

Summing `new_visitors` and `new_players` gives the estimated unique visitors and players. The daily rows are never summed into unique counts.

### No identifier

The browser never creates or sends an id for a person. The flags above come from the progress already saved on the device, as `return_visit` does. The day marks (`canal404-metrics:v1`, outside the saves and the board copy) hold only the last day counted. Only daily totals are stored, never events.

### Matches need a signed ticket

Every match already asks the server for a ticket ([0003](0003-competition-backend.md)); players without a nickname get one too. A start or finish event carries that ticket. The server:

- checks its signature and age (12 hours), and takes the game from the ticket, not from the browser;
- counts each ticket once as a start and once as a finish.

A match whose ticket never arrived (the board offline or unconfigured) isn't counted. The game itself never waits for any of this.

### Sending, and resending once

- `src/lib/metrics/client.ts` batches events for 1.5 s (at most 10) under a random batch id.
- A batch that fails on the network or with a 5xx is sent once more, after 4 s, with the same id. When the page is hidden, waiting events and that one retry go out with `sendBeacon`.
- Nothing is stored for later: no persistent queue.
- Browsers with Do Not Track or Global Privacy Control send nothing.
- A visit is registered only once the page is on screen (`src/lib/seen.ts`): not prerendering and visible, or touched. In-app browsers can load a page in the background and discard it unseen. The Umami script waits for the same moment.

### Idempotent and atomic

`metric_receipts` records each batch id and each ticket already counted (`b:`, `s:`, `f:` + id) for two days. The receipts and the totals are written in **one transaction**:

- a repeated batch, or a ticket already counted, adds nothing, even when two copies arrive at the same time;
- if the database fails halfway, nothing is kept, so the resend is counted normally.

The receipts are random ids with no link to a person, and the daily cleanup deletes them.

### What the server leaves out

The server always answers `202`, so a sender can't tell what happened. It leaves out:

- preview deployments (`VERCEL_ENV` other than `production`);
- missing or automated user agents (bots, crawlers, link previews, headless browsers, Playwright, Puppeteer, scripts);
- the owner (below);
- an address over 900 events per hour, or over 60 "first" flags per day. A school shares one address, so the caps are generous.

### The owner opts out on `/dono`

The owner types `METRICS_OWNER_KEY` on `/dono` (not indexed, not linked). The key never goes into a URL or into the browser's storage:

- **Browser cookie.** The server answers with `c404_owner`: `HttpOnly`, `SameSite=Strict`, `Secure`, path `/api/metrics`, 400 days. It holds an expiry and an HMAC over that expiry and a hash of the key, so changing the key signs every browser out. Events from that browser are dropped.
- **Network, only when asked.** A checkbox also leaves out the current network: the address HMAC goes into `metric_exclusions` for 30 days, which covers private windows at home. The page warns against using it on 4G or 5G, where the carrier shares one address with many people. It shows the end date, and can be renewed or undone there.
- **Guessing.** Wrong keys get `401`, and tries are limited to 10 per hour per address. The key is compared through SHA-256 digests in constant time.

### Production database guard

Outside Vercel (`VERCEL` unset), the server refuses a `DATABASE_URL` that isn't `localhost`, `127.0.0.1`, `::1` or `*.localhost`:

- the board answers `unconfigured`;
- `getDb` throws, which also stops scripts.

`ALLOW_REMOTE_DATABASE=1` lifts this for a deliberate session. Under Vitest or `NODE_ENV=test` a remote database is always refused, and the test setup refuses a remote `TEST_DATABASE_URL`.

## Consequences

The numbers can still be **too low**:

- a batch that fails twice, a match without a ticket, a finish more than 12 hours after the ticket and a closed tab before `sendBeacon` are lost;
- the day marks are set when an event is queued, so a lost visit or first match isn't sent again that day;
- visitors with Do Not Track or Global Privacy Control are never counted;
- people on the owner's excluded home network are left out while the exclusion lasts.

The numbers can still be **too high**:

- clearing site data, "Apagar meu progresso", another browser or another device makes the same person new again, as with any counter without identifiers;
- two tabs opened in the same instant can both count the day's visit. There is no lock between tabs on purpose; tabs opened one after another share the day mark;
- the owner's private windows away from an excluded network count. Testing there should use a preview deployment;
- anyone can script events. Tickets, receipts and the caps bound how much one address adds; they don't make it impossible.

**History.** Before this decision, history lives only in Umami. The public numbers join the two at 2026-12-07, Fortaleza time:

- before that day they come from `src/lib/metrics/umami-baseline.json`, made once by `scripts/umami-baseline.js` with the filters in [the methodology](../metrics.md);
- from it on they come from `metric_days`;
- rows the counter wrote on 2026-12-06, the day it went live, are ignored.

A device that visited before the cutover is never "first" again, so it isn't counted twice. `GET /api/metrics` serves only aggregates, with `s-maxage=540, stale-while-revalidate=60` (at most 10 minutes old), `Access-Control-Allow-Origin: *` and a cap of 120 uncached reads per hour per address.
