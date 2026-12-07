# How Canal 404 counts its audience

`GET https://canal-404.marianacastro.dev/api/metrics` publishes how many people visit and play the channel. This page explains where each number comes from and what it can get wrong.

The numbers are **estimates**. The counter is built to avoid overcounting: when it has to choose, it loses an event rather than counting one twice. It doesn't promise exact numbers.

## What is published

| Field | Meaning |
|---|---|
| `totals.visitors` | estimated unique visitors: devices that opened the site for the first time |
| `totals.players` | estimated unique players: devices that started their first match |
| `totals.starts`, `totals.finishes` | matches started and finished |
| `totals.conversion` | `players / visitors` |
| `games[]` | per game: estimated unique players, matches started and finished |
| `daily[]` | per day (Fortaleza time): devices that visited (`visitors`), new visitors, devices that played (`players`), new players, starts and finishes, and the `source` of that day |

Daily rows are never added up into unique counts: someone who visits on five days is five daily visitors and one unique visitor.

## Two sources, joined at one day

| Days | Source |
|---|---|
| 2026-11-15 to 2026-12-06 | Umami, filtered once into `src/lib/metrics/umami-baseline.json` |
| from 2026-12-07 | the channel's own counter, live |

No day takes numbers from both sources.

### Before 2026-12-07: Umami

[`scripts/umami-baseline.js`](../scripts/umami-baseline.js) runs in the Umami dashboard and produces the baseline file. It applies three rules.

- **The owner's test devices are removed.** They are recognised by operating system, screen size and browser language:
  - a Mac at 1440×932 in `en-US`;
  - a Mac at 1440×900 in `en-GB`;
  - an iPhone at 393×852 in `en-GB`.

  That removed nearly 90% of all match starts.
- **Sessions are joined into people.** Umami starts a new session every month and whenever the address changes. Sessions with the same city, device type, system, browser, screen and language count as one person. This was done once, over aggregated Umami data, to clean up history; the live counter does nothing like it.
- **Bots** were already filtered by Umami.

### From 2026-12-07: the channel's own counter

The browser sends a visit once a day and every match start and finish. It sends no identifier for the person. Uniqueness comes from the progress the game already saves on the device:

- a device that never visited before is a new visitor;
- a device that never started a match is a new player;
- a device that never played a given game is a new player of that game.

A device that visited before 2026-12-07 is never "new" again, so it isn't counted in both sources.

- **Matches need a signed ticket.** A match counts only with the ticket the server signs when the match starts, and each ticket counts once.
- **Only daily totals are stored.** Repeated deliveries are recognised by random batch and ticket ids kept for two days.
- **Left out:**
  - preview deployments;
  - automated browsers and bots;
  - browsers that send Do Not Track or Global Privacy Control;
  - the owner's browsers, and her home network when she marks it;
  - traffic above per-address caps.

[Decision 0018](decisions/0018-own-usage-metrics.md) has the details.

## What can still be wrong

**Too low:**
- events lost when a connection fails twice;
- matches started while the scoreboard server was offline;
- people with Do Not Track or Global Privacy Control on;
- people sharing the owner's home network while it is excluded;
- in the Umami period, two different people with identical city, device, browser, screen and language, merged into one.

**Too high:**
- one person on several browsers or devices, or someone who cleared the site's data, counts again;
- two tabs opened in the same instant can count one extra daily visit;
- the owner's private windows outside her home network count;
- someone could script fake events, bounded by tickets and caps;
- in the Umami period, one person whose city changed with the connection (common on mobile data) can count twice.

## Checking the numbers

- The live endpoint is `GET /api/metrics`. It is cached for up to 10 minutes and readable from any site.
- The baseline file, the script that made it and the counting code are all in this repository.
- Anyone with access to the channel's Umami can run `scripts/umami-baseline.js` in the dashboard console and compare.
