# Backend setup

The games work without any of this. Until the variables below exist, the portal shows the board as "Em breve" and keeps every result in the browser. This guide lists what has to be configured outside the repository; nothing here has been set up yet for production.

## Environment variables

| Variable | Used by | Where | Value |
| --- | --- | --- | --- |
| `DATABASE_URL` | the app at runtime | Vercel (Production and Preview), `.env.local` | Neon **pooled** connection string (host contains `-pooler`), with `sslmode=require` |
| `DATABASE_URL_UNPOOLED` | `prisma migrate` only | your machine or the CI job that migrates | Neon **direct** connection string. The Neon integration for Vercel creates it with this name. Falls back to `DATABASE_URL` when missing. |
| `COMPETITION_SECRET` | signs run tickets and hashes addresses | Vercel (different values for Production and Preview), `.env.local` | at least 32 characters, e.g. `openssl rand -base64 48`. Changing it invalidates tickets of matches in progress, nothing else. |
| `CRON_SECRET` | protects `/api/cron/cleanup` | Vercel (Production) | at least 16 characters, e.g. `openssl rand -hex 32`. Vercel sends it to the cron job automatically. |
| `METRICS_OWNER_KEY` | leaves the owner's browsers (and, when asked, the home network) out of the usage numbers ([0018](decisions/0018-own-usage-metrics.md)) | Vercel (Production) | at least 24 characters, e.g. `openssl rand -base64 32`. Type it on `/dono` in each of your browsers; keep it in a password manager. Changing it signs every browser out of the opt-out. |
| `ALLOW_REMOTE_DATABASE` | lets code running outside Vercel reach a database that is not on this machine | your machine, only while you mean it | `1`. Without it, `DATABASE_URL` must point to `localhost`: the board answers `unconfigured` and scripts such as `seed:boards` stop. Tests refuse a remote database even with it. |

Never prefix these with `NEXT_PUBLIC_`; none of them may reach the browser.

## Production (Vercel + Neon)

1. Create a Neon project. Pick the region closest to the Vercel functions region of the project (or move both to São Paulo: Neon `aws-sa-east-1`, Vercel `gru1`), because every submission is a few round trips to the database.
2. Connect it to the Vercel project through the Neon integration, or add `DATABASE_URL` by hand. For Preview deployments, use a separate Neon branch so tests never touch real players.
3. Add `COMPETITION_SECRET` and `CRON_SECRET` in Vercel → Settings → Environment Variables.
4. In GitHub → Settings → Environments, create a `production` environment with the secret `DATABASE_URL_UNPOOLED` (the Neon **direct** connection string of the production branch). The `Migrate production` workflow (`.github/workflows/migrate.yml`) applies new migrations whenever a merge to `main` touches `prisma/migrations`, and it can be started by hand from the Actions tab. To apply them from a trusted machine instead:

   ```bash
   DATABASE_URL_UNPOOLED="<direct connection string>" npm run db:deploy
   ```

   Migrations are not run during the Vercel build on purpose: a Preview build must never change the production schema. The workflow runs alongside the Vercel deploy, so a migration must keep working with the code that is already live: add columns as nullable or with a default, and drop them only in a later release.
5. Redeploy, then open `/api/status`. It should answer `{"status":"online"}`. `unconfigured` means a variable is missing or the secret is too short; `offline` means the database is unreachable.
6. The daily cleanup runs from `vercel.json` at 07:00 UTC (04:00 in São Paulo). Check Vercel → Cron Jobs after the first deploy.

## Local development

```bash
npm run db:up
```

Starts Postgres 17 in Docker on port 54404 (`compose.yaml`). Then create `.env.local`:

```bash
DATABASE_URL=postgresql://canal404:canal404@localhost:54404/canal404
COMPETITION_SECRET=<output of: openssl rand -base64 48>
```

```bash
npm run db:migrate
```

Applies the migrations (and creates new ones after a schema change). Run `npm run dev` as usual.

## Tests

```bash
npm run test:db
```

Runs the server and database tests against `canal404_test` on the local container (the database is created and migrated automatically; the name must contain `test`). `npm test` runs everything and skips the database tests when `TEST_DATABASE_URL` is not set. CI runs them against a Postgres service and fails if they are skipped. The browser tests for the board run when `/api/status` is online, and CI requires them with `E2E_REQUIRE_DB`.

## Moderation

Hide a player from every board (they still see their own place):

```sql
UPDATE players SET status = 'hidden' WHERE nickname_key = 'patoveloz' AND tag = '0427';
```

Refuse every request from a player: `status = 'banned'`. Undo with `status = 'active'`.

Recent rejected results and why:

```sql
SELECT r.created_at, p.nickname, p.tag, r.game, r.level, r.flags
FROM runs r JOIN players p ON p.id = r.player_id
WHERE r.verification = 'rejected'
ORDER BY r.created_at DESC
LIMIT 50;
```

Results by browser, to see whether rejections cluster on one engine. `client` is a coarse label such as `webkit-26-mobile` (engine family, major version, phone or computer); runs from before it existed have none:

```sql
SELECT client, game, count(*) AS runs, count(*) FILTER (WHERE verification = 'rejected') AS rejected
FROM runs WHERE client IS NOT NULL
GROUP BY client, game ORDER BY rejected DESC, runs DESC LIMIT 50;
```

## Daily missions

The mission of a day is stored in `daily_challenges` the first time someone asks for it. To see the last days and how many people completed them:

```sql
SELECT c.id, c.key, count(e.completed_at) AS completed, count(e.player_id) AS played
FROM daily_challenges c LEFT JOIN challenge_entries e ON e.challenge_id = c.id
GROUP BY c.id ORDER BY c.id DESC LIMIT 14;
```

Days are settled (final places and Campeão do Dia) by the first request after 01:00 of the next day. To see who won and whether a day was settled:

```sql
SELECT c.id, c.settled_at, p.nickname, p.tag
FROM daily_challenges c
LEFT JOIN challenge_entries e ON e.challenge_id = c.id AND e.final_position = 1
LEFT JOIN players p ON p.id = e.player_id
ORDER BY c.id DESC LIMIT 14;
```

Never edit a stored day: players were judged against that snapshot. To change a mission, edit its entry in `src/lib/missions/catalog.ts` and bump its `version`; the change applies from the next day that is created. See [decision 0006](decisions/0006-daily-missions.md).

The games that take turns come from `ROTATIONS` in the same file. To change them, append a rotation whose `from` day is still in the future at deploy time and never edit one that already started. The five-game rotation starts on 2026-11-16. If it is deployed later than that, move its `from` to a day still in the future: days already served by the old code stay as they were stored, and a switch in the past could put the same game on two days in a row. Stage 3.4 needs no migration and no new environment variable: the forced kid of a Guerra do Pijama mission lives in the stored snapshot (`variant.setup`), and Grade Completa is a new row in `player_achievements`.

To see which games each player has completed missions in:

```sql
SELECT p.nickname, p.tag, array_agg(DISTINCT c.game) AS games
FROM challenge_entries e JOIN daily_challenges c ON c.id = e.challenge_id JOIN players p ON p.id = e.player_id
WHERE e.completed_at IS NOT NULL GROUP BY p.id ORDER BY count(DISTINCT c.game) DESC LIMIT 20;
```

## Data kept

See [decision 0003](decisions/0003-competition-backend.md#decision): nickname, tag, a hash of the device key, runs and records, and on each run a coarse browser label (engine family, major version, phone or computer). Since [decision 0015](decisions/0015-recovery-code-and-cloud-copy.md), also a copy of each card holder's saved progress and the date they last created a recovery code (never the code itself). No raw user agent, email, name, address or raw address. Rejected runs are deleted after 30 days, old runs that are not records after 90 days, inactive players after two years, and everything about a player immediately when they choose "Sair do placar".
