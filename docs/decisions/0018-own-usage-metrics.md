# 0018: Usage numbers counted by the channel itself

## Context

Umami ([0002](0002-privacy-first-telemetry.md)) answers behaviour questions, but it can't back a public claim like "how many people played":

- its sessions reset every month and whenever the address changes, so one person can become several;
- the free plan has no API and keeps data for six months;
- it can't delete single sessions, so the owner's own tests (nearly 90% of all match starts by early December 2026) stay mixed with real players.

The channel needs numbers that it counts itself, that leave out the owner and automated traffic, and that anyone can read as aggregates.

## Decision

- **No identifier.** The browser never creates or sends an id. Uniqueness comes from the progress already saved on the device, the same way `return_visit` works:
  - a visit is sent once per day (Fortaleza time, as missions use). It says `first` when the device had never visited before (`firstVisitAt` was empty);
  - a match start says whether it is the device's first match ever (`first`), its first in that game (`firstInGame`) and its first match of the day (`firstToday`);
  - a match finish carries only the game.

  Summing those flags gives unique visitors, unique players, players per game and daily active people, without anything that links two events to one person.
- **Only daily totals are stored.** `metric_days` keeps one row per day, metric and game: `visitors`, `new_visitors`, `players`, `new_players`, `new_game_players`, `starts`, `finishes`. Events themselves are not kept, so there is nothing to delete later and nothing personal to leak.
- **Sending.** `src/lib/metrics/client.ts` batches events for 1.5 s (at most 10 per batch) and sends them to `POST /api/metrics` with a random batch id; when the page is hidden it sends with `sendBeacon`. A failed send is dropped, never retried. Browsers with Do Not Track or Global Privacy Control send nothing.
- **What the server leaves out**, always answering `202` so a sender can't tell:
  - requests from preview deployments (`VERCEL_ENV` other than `production`);
  - user agents that are missing or look automated (bots, crawlers, link previews, headless browsers, Playwright, Puppeteer, scripts);
  - the owner's network (below);
  - a batch id seen before (24 hours);
  - an address over 900 events per hour, or over 60 "first" flags per day (a school shares one address, so the caps are generous).
- **The owner opts out by link.** Opening any page with `#dono=<METRICS_OWNER_KEY>` stores the key in that browser (`canal404-owner`, outside the saves and the board copy) and removes it from the address bar. Fragments are never sent in requests or logs. From then on:
  - that browser sends nothing;
  - once per session it shows the key to `POST /api/metrics/owner`, which keeps the HMAC of its network address in `metric_exclusions` for 30 days. Other browsers on that network, including private windows, are left out too.

  A wrong key answers `401` and is forgotten; tries are limited to 10 per hour per address. The daily cleanup deletes expired exclusions.
- **Same rules as the board.** The routes reuse `competitionRoute`, the same-origin and JSON checks, the address HMAC (`addressKey`) and the `rate_limits` table, whose `consume` now takes an amount.

## Consequences

- Clearing site data, "Apagar meu progresso" or another browser makes the same person count again as a new visitor and player, as with any cookieless counter. The numbers are estimates and must be published as such.
- A private window on a network the owner's browser hasn't visited in 30 days (mobile data, a café) is counted. Testing there should use a preview deployment.
- People sharing the owner's home network are left out while the exclusion lasts.
- Anyone can forge events with a script; the caps above bound how much one address can add, they don't prevent it.
- Before this decision, history lives only in Umami. The public numbers join the two at a fixed day: Umami before it (filtered the way the methodology describes), the channel's own totals from it on. A device that visited before that day is never "first" again, so it isn't counted twice.
