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

- **The owner's test devices are removed.** They are recognised by operating system, browser, screen size and browser language:
  - Chrome on a Mac at 1440×932 in `en-US`;
  - Chrome on a Mac at 1440×900 in `en-GB`;
  - an iPhone at 393×852 in `en-GB`, in any browser.
- **Sessions are joined into people.** Umami starts a new session every month and whenever the address changes. Sessions with the same city, device type, system, browser, screen and language count as one person. This was done once, over aggregated Umami data, to clean up history; the live counter does nothing like it.
- **Bots** were already filtered by Umami.

#### Effect of each step

The script records these numbers in the baseline file (`funnel`):

| Step | Visitors | Players | Matches started |
|---|---|---|---|
| Umami sessions | 663 | 175 | 1786 |
| Without the owner's devices | 547 | 91 | 278 |
| Sessions joined into people (published) | **369** | **84** | 278 |

**The owner's devices.** The three rules removed 116 sessions and 1508 match starts, 84% of all starts. Every session they removed was checked:

- every match the rules removed came from the two places where the owner's devices appear;
- every session they removed used a browser she uses;
- one Safari session on a Mac, arriving from LinkedIn from another city, matched an earlier version of the second rule. It wasn't the owner, so that rule now requires Chrome, and that visitor is counted;
- the only matches left that the owner can't confirm are four iPhone sessions opened inside the Instagram and LinkedIn apps, none of which started a match. If they weren't hers, the published visitors are at most 4 low and the players are exact.

**Joining sessions.** 178 sessions were joined into others:

- **112 overlapped in time** with another session of the same profile. In almost all of them one side has a single event, with the same landing page and source: one phone switching addresses in the middle of a visit. These are duplicates, not different people.
- **66 came at another time.** They may be the same person returning, or a different person with the same phone, city and language. Only 7 of them involve a second session that played.

Counting every one of those 66 as a different person gives an upper bound:

| | Published | Possible range |
|---|---|---|
| Unique visitors | 369 | 369 to about 435 |
| Unique players | 84 | 84 to 91 |

The published numbers are the low end, in line with the goal of not overestimating.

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
  - pages that were loaded but never shown, since 2026-12-13. Instagram and Facebook can load a link in the background before anyone opens it. Until then those loads counted as visitors, so visitor numbers from 2026-12-07 to 2026-12-13 are somewhat high. Players and matches were not affected;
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

- The live endpoint is `GET /api/metrics`, readable from any site. The CDN keeps each answer for 9 minutes and may serve it for 1 more while it fetches a new one, so the numbers are at most 10 minutes old; `updatedAt` says when they were computed. Events reach the counter within seconds of happening.
- The audience page (`/audience`) asks again every 10 minutes while it stays open, and when you come back to its tab.
- The baseline file, the script that made it and the counting code are all in this repository.
- Anyone with access to the channel's Umami can run `scripts/umami-baseline.js` in the dashboard console and compare. The current baseline was generated on 2026-12-07 at 02:30, Fortaleza time.
