# CANAL 404

![Canal 404: a channel full of games](docs/screenshots/banner.webp)

A fictional game portal inspired by the feel of 2000s cartoon-channel websites. The channel went off the air, but the portal still works: an illustrated, interactive broadcast room, original characters, hidden secrets and nine complete games: **Rua Sem Saída**, **Laboratório de Péssimas Ideias**, **Guerra de Lanche**, **Operação: Recreio**, **Guerra do Pijama**, **Férias Fora do Ar**, **Ladeira Abaixo**, **Madrugada** and **Ao Vivo no 404**.

The code, file names and ids are in English. The portal and every game are in Brazilian Portuguese at `/` and in English at `/en` ([decision 0008](docs/decisions/0008-english-version.md)).

## Screenshots

### The portal

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/portal-home.webp" alt="Broadcast room with the TV, arcade cabinet, radio and the 404 mascot"></td>
    <td width="50%"><img src="docs/screenshots/portal-catalog.webp" alt="Game catalog with category filters and game cards"></td>
  </tr>
  <tr>
    <td align="center">Broadcast room (<code>/</code>)</td>
    <td align="center">Game catalog (<code>/games</code>)</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/portal-characters.webp" alt="Character select with the channel cast"></td>
    <td width="50%"><img src="docs/screenshots/portal-extras.webp" alt="Extras page with posters, soundtracks, achievements, secrets and the board membership card"></td>
  </tr>
  <tr>
    <td align="center">Characters (<code>/characters</code>)</td>
    <td align="center">Extras (<code>/extras</code>)</td>
  </tr>
</table>

### The games

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/dead-end-street.webp" alt="Rua Sem Saída: one sneaker knocks over the gnome and the flamingo for a combo while Déco and Lina cheer"></td>
    <td width="33%"><img src="docs/screenshots/bad-ideas-lab.webp" alt="Laboratório de Péssimas Ideias: the machine works and rings the bell"></td>
    <td width="33%"><img src="docs/screenshots/food-fight.webp" alt="Guerra de Lanche: Déco throws a sandwich, Mila cheers and a rival gets splatted"></td>
  </tr>
  <tr>
    <td align="center"><b>Rua Sem Saída</b></td>
    <td align="center"><b>Laboratório de Péssimas Ideias</b></td>
    <td align="center"><b>Guerra de Lanche</b></td>
  </tr>
  <tr>
    <td width="33%"><img src="docs/screenshots/operation-recess.webp" alt="Operação: Recreio: the Inspetor do Silêncio boss fight begins"></td>
    <td width="33%"><img src="docs/screenshots/pajama-war.webp" alt="Guerra do Pijama: Déco, Bruno and Mila mid pillow fight in the living room arena"></td>
    <td width="33%"><img src="docs/screenshots/off-air-vacation.webp" alt="Férias Fora do Ar: the master remote pauses the sea"></td>
  </tr>
  <tr>
    <td align="center"><b>Operação: Recreio</b></td>
    <td align="center"><b>Guerra do Pijama</b></td>
    <td align="center"><b>Férias Fora do Ar</b></td>
  </tr>
  <tr>
    <td width="33%"><img src="docs/screenshots/downhill-derby.webp" alt="Ladeira Abaixo: Déco in the air past the starting gate on Seu Arlindo's hill, with the landing outline ahead of him and Mila, Bruno and Lina around"></td>
    <td width="33%"><img src="docs/screenshots/past-bedtime.webp" alt="Madrugada: Bruno sneaks past Grandma's flashlight in the kitchen, with Bruno's notebook beside the house"></td>
    <td width="33%"><img src="docs/screenshots/talent-show.webp" alt="Ao Vivo no 404: the band plays the Canal 404 theme on stage, Déco on the bucket in the spotlight, while the jury watches and notes slide toward the circle"></td>
  </tr>
  <tr>
    <td align="center"><b>Ladeira Abaixo</b></td>
    <td align="center"><b>Madrugada</b></td>
    <td align="center"><b>Ao Vivo no 404</b></td>
  </tr>
</table>

## Running

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. For a production build:

```bash
npm run build && npm start
```

There are no sign-ins or required API keys. Progress, high scores, secrets and preferences live in the browser's `localStorage` (key `canal404:progress:v1`, plus one key per game that saves its own state). Saves carry a schema version and are migrated, never silently discarded ([decision 0001](docs/decisions/0001-save-versioning.md)).

The channel's scoreboard ("Placar do canal") is optional. With a PostgreSQL database and a secret configured, players can pick a nickname (no account) and send results that the server checks before ranking them on global boards; without them, the portal says the board is coming soon and everything else works the same. Card holders also get a copy of their progress on the board and a recovery code that takes the card and the progress to another device ([decision 0015](docs/decisions/0015-recovery-code-and-cloud-copy.md)). Setup for Neon, Vercel and local Docker is in [`docs/backend-setup.md`](docs/backend-setup.md); the design is in [decision 0003](docs/decisions/0003-competition-backend.md) and the ranking and validation rules in [decision 0004](docs/decisions/0004-result-validation.md).

Optional settings live in `.env.local` (see `.env.example`):

- `NEXT_PUBLIC_SITE_URL`: the public address used in share previews, the sitemap and canonical links.
- `NEXT_PUBLIC_UMAMI_WEBSITE_ID`: turns on cookieless gameplay analytics with Umami ([decision 0002](docs/decisions/0002-privacy-first-telemetry.md)). Without it, no event leaves the browser.
- `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `COMPETITION_SECRET`, `CRON_SECRET`: turn on the scoreboard (see [`docs/backend-setup.md`](docs/backend-setup.md)).

Public audience numbers (visitors, players, matches) come from the channel's own counter, without identifiers, and are served as aggregates at `/api/metrics`. How they are counted and what they can get wrong is in [`docs/metrics.md`](docs/metrics.md) ([decision 0018](docs/decisions/0018-own-usage-metrics.md)).

The site can be installed on a phone's home screen as a web app, with no store involved: a manifest per language, a service worker that only shows a "Sem sinal" screen when a page can't load, and an install guide reachable from the phone menu ([decision 0019](docs/decisions/0019-installable-app.md)). The service worker registers in production builds only, so test it with `npm run build` and `npm run start`.

Share images live in `public/og/`. After changing a cover, logo or the room, regenerate them with the dev server running:

```bash
npm run og
```

To fill the boards before real players arrive, `npm run seed:boards` adds made-up players below the best real run on every board that already has one, so play each level once first. Seeded runs carry the `seed` flag and never get the replay badge. Each seeded player drives one Ladeira cart and plays one Pijama kid, so their rows show a character like real runs; `npm run seed:boards -- --characters` gives one to seeded runs made before that. `npm run seed:boards -- --remove` deletes them all. It reads `DATABASE_URL` from `.env.local`, refuses a remote database unless `ALLOW_REMOTE_DATABASE=1` is set, and asks for `--yes` before writing anywhere but localhost; `--dry-run` shows what it would add, `--players`, `--play`, `--spread`, `--days` and `--game` shape it, and `--below` keeps every seeded run's main number worse than the value you give (under it for points, over it for times).

```bash
npm run seed:boards -- --dry-run
```

## Testing

```bash
npm test
```

```bash
npm run test:e2e
```

The suite is kept small on purpose ([decision 0007](docs/decisions/0007-essential-tests-only.md)): it only guards what breaks silently and costs a lot. Copy, timings, layout, visuals, balance and game content are checked by playing, not by tests.

`npm test` runs the unit tests with Vitest (about 4 seconds): saving, loading, migrating, backing up and erasing progress and game saves; the server judge for every game (tampered and impossible results, ranking and tie-breaks); signed tickets; nicknames; the client outbox; the mission calendar, goals, selection and a proof that every mission can be completed; and the Laboratório and Rua Sem Saída simulations, which must keep the golden results the server replays.

With Postgres running (`npm run db:up`), `npm run test:db` adds the server tests: idempotent and concurrent submissions, personal bests and board order, hidden players, rate limits, retention, erasure when a player leaves, mission completion and settlement, and the API routes, including how they behave when the database is missing or down.

`npm run test:e2e` runs the end-to-end tests with Playwright in Chrome. Locally it reuses a dev server on port 4404 (or starts one there), so it never runs against another project on the usual port 3000; set `PORT` to test another server. They open every game from its page and start, pause and resume it, open the room and every section from the navigation, check that progress and a Férias adventure survive a reload, play a game and use the menu on a phone, keep a game playable with the board down, and, with the backend, submit a replayed Laboratório run to the board and miss and then complete the day's mission. The backend tests need Postgres (`npm run db:up`): without it they are skipped locally, so a failure there only shows up in CI.

`npm run typecheck` and `npm run lint` complete the checks. GitHub Actions runs all of them on every push to `main` and on pull requests; there the end-to-end tests run against a production build.

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS 4 (color, font and texture tokens in `src/app/globals.css`)
- Phaser 3 for the games, loaded on demand only on the play page (Matter.js physics for Rua Sem Saída and the Laboratório)
- Motion for interface micro-interactions
- Lucide icons (`lucide-react` in the portal, Lucide icon nodes rendered to textures inside the games)
- Hand-made SVG for every illustration
- Web Audio API for sound effects and live-synthesized music
- PostgreSQL with Prisma 7 (driver adapter `@prisma/adapter-pg`) and zod for the optional scoreboard API in Route Handlers
- Vitest for unit tests, Playwright for end-to-end tests

## Routes

| Route | Content |
| --- | --- |
| `/` | Broadcast room: TV whose channels show the games, the mascot's cartoon and the mission bulletin, a shelf of VHS tapes, arcade cabinet that opens the catalog, radio with music, the NO AR sign that tunes the TV to the day's mission, the 404 mascot and objects hiding secrets |
| `/games` | Catalog with category filters and the day's mission |
| `/mission` | Missão 404 do Dia: the day's challenge, a countdown to the next one, the player's report, the day's board and past missions |
| `/games/[slug]` | Game page (playable or "off the air"), with the game's champion when the scoreboard is on |
| `/records` | Record arcade: every board with its rule, the top ten and your place (`?game=` and `?level=` pick the board) |
| `/play/[slug]` | Real loading screen, intro, match, pause and results (`?mission=<day>` plays the day's mission) |
| `/characters` | Character select with reactions |
| `/extras` | Scoreboard membership card, downloadable posters (PNG), music, achievements (including the mission seals) and secrets |
| `/about` | The channel's fictional history |
| `/api/*` | Scoreboard API: `status`, `players`, `players/me`, `runs/tickets`, `runs`, `leaderboards`, `missions/today`, `missions/board`, `missions/history`, `cron/cleanup` |

Every page also exists in English under `/en` (`/en/games`, `/en/play/food-fight`...). Unprefixed URLs are pt-BR, `/pt-BR/...` redirects to them, and the switch in the navigation reloads the same page in the other language.

Game slugs: `dead-end-street` (Rua Sem Saída), `bad-ideas-lab` (Laboratório de Péssimas Ideias), `food-fight` (Guerra de Lanche), `operation-recess` (Operação: Recreio), `pajama-war` (Guerra do Pijama), `off-air-vacation` (Férias Fora do Ar), `downhill-derby` (Ladeira Abaixo), `past-bedtime` (Madrugada) and `talent-show` (Ao Vivo no 404).

## Structure

```
src/
  app/[lang]/            routes (App Router) for pt-BR and en; (sections) groups the pages with the site chrome
  i18n/                  locales, typed bilingual copy, locale-aware Link/router and number/date formatting
  components/
    room/                broadcast room, objects and mascot director
    mascot/              404 mascot (expressions, poses, gaze)
    characters/          characters and the select screen
    catalog/             game cards and catalog
    game-shell/          loading, intro/pause/result panels and the bridge to the game
    extras/              posters, jukebox, achievements and secrets
    art/                 logo, covers, game logos, icons and badges
    layout/              navigation, toasts, sound
    ui/                  visual primitives
  games/
    registry.ts          metadata for every game (catalog)
    loaders.ts           dynamic import for each playable game
    types.ts             contract between the portal and the games
    kit/                 shared Phaser helpers (cartoon text, panels, speech bubble, Lucide icons)
    dead-end-street/     slingshot game (simulation shared with the server, Phaser scenes, waves, sounds)
    bad-ideas-lab/       machine puzzle (levels, geometry, scenes, sounds)
    food-fight/          cafeteria food fight (scenes, rivals, sounds)
    operation-recess/    side-scrolling action platformer (phases, hero, enemies, boss, sounds)
    pajama-war/          three-way pillow fight (arenas, fighters, AI, pillows, sounds)
    downhill-derby/      soapbox race (simulation and judge shared with the server, rival tapes, tracks, garage, sounds)
    past-bedtime/        turn-based stealth puzzle (simulation, solver and judge shared with the server, house, notebook, sounds)
    talent-show/         one-button rhythm game (songs and charts, judge shared with the server, audio clock, stage)
    competition/         nickname form and the scoreboard membership card
    records/             record arcade and the champion strip on game pages
  lib/
    audio/               Web Audio engine, effects and music
    competition/         ranking rules, nickname filter and the browser client for the scoreboard
    physics/             deterministic Matter.js setup and trigonometry shared by the replayed games
    progress/            persistence, secrets and achievements
  server/                scoreboard backend: database, identity, tickets, submissions, boards, limits
prisma/                  schema and versioned migrations
public/assets/<slug>/    SVG art for each game
```

## Adding a game

Games are independent from the portal. Each one exports a `GameModule` with `mount(ctx)` and receives only what it needs from the portal (the page's language, parent element, fonts, audio, current high score and progress/event callbacks).

1. Create `src/games/<slug>/` with an `index.ts` that exports `{ mount }` following `src/games/types.ts`. Every text the player sees or hears, including what the game sends to the shell (result, breakdown, announcements), goes in `copy.ts` in pt-BR and English with `localized`, picked from `ctx.locale` ([decision 0008](docs/decisions/0008-english-version.md)).
2. Register the metadata in `src/games/registry.ts`: structure in `BASE` (category, levels, `status: "available"`) and the text (title, controls, how-to, tips) in both languages in `TEXT`.
3. Add the loader in `src/games/loaders.ts`.
4. Draw the cover in `src/components/art/Covers.tsx` and the logo in `src/components/art/GameLogos.tsx`, with the title in both languages (`GameTitleLogos.tsx`). Labels in the how-to art that copy the game's buttons follow the page's language too.

The portal handles loading with a real progress bar, the intro screen, pause, results, high scores, achievements, screen-reader announcements and the scoreboard. To compete, a game reports integer `stats` in its result and gets a rule in `src/lib/competition/rules.ts` that recomputes its score from them. Games with levels declare `levels` in the registry and return `level` in the result: the portal shows the level picker (each level unlocks the next), saves stars per level and offers "Próxima fase". A game can call its levels arenas or tracks (`levelWord`), list guest characters for the cast section (`guests`), and add one extra result button by returning `alt` in the result and implementing `alt()` (Guerra do Pijama uses it for "Trocar personagem"). Games that save their own progress declare `resumable` (their `localStorage` key): the intro then offers "Continuar aventura" and "Nova aventura" (with a confirmation), `start({ fresh: true })` starts over, and the result can rename its main button with `restartLabel`. A game gets daily missions by adding entries to `src/lib/missions/catalog.ts` with goals over stats its rule already checks, plus a proof in `catalog.test.ts` ([decision 0006](docs/decisions/0006-daily-missions.md)).

## Rua Sem Saída (`dead-end-street`)

A slingshot mounted on a wagon: pull back (mouse or touch) or use the arrow keys to aim and Space to launch. Nine levels in Seu Arlindo's yard, in three acts: aiming practice, chain reactions (dominoes, buckets, a hose, a drawbridge for a bowling ball) and Seu Arlindo's revenge (a leaf blower, a gate that turns after every launch and the Giant Gnome). Each level has an ammo stock and the player picks what to throw: the sneaker stays where it lands, the balloon soaks and shoves, the tire is heavy and the duck bounces. Stars measure how few launches it took; the yard gets messier from level to level and Seu Arlindo angrier.

The levels are data (`phases.ts`) and the physics and rules live in `sim.ts`, outside Phaser, with timers counted in simulation steps. Each result carries the launches (step, angle, power and projectile), and the server replays them with the same simulation before the run enters that level's board ([decision 0009](docs/decisions/0009-street-replay.md), [decision 0011](docs/decisions/0011-street-campaign.md)).

Déco and Lina are drawn from the canonical character library (`src/characters/sprites/deadEndStreet.ts`, exported by `npm run art:characters`), in the yard, in the phone speech cards, on the cover, in the how-to cards and behind the cast fence.

## Laboratório de Péssimas Ideias (`bad-ideas-lab`)

A physics puzzle in Lina's garage. The first level is a quick test: one ramp, a dashed marker showing where it goes and an arrow on the LIGAR button. Then come five silly problems: wake the cat with the bell, press the toaster button, get an orange into the juicer, bring the ball back to the TV remote, and the worst idea of all.

Each level has a box of counted parts (ramps, springs, fans and conveyor belts) and a dashed build area. Parts can be dragged with mouse or finger, or placed with the keyboard: numbers pick, arrows move, R rotates, Enter places, Space runs the machine and H asks for a hint. When a run fails, the ball's path stays on screen, Lina reacts and, on the second failure, gives a hint. Stars depend on how many parts were used.

The physics lives in `sim.ts`, outside Phaser, so the browser and the server run the same simulation: a pinned `matter-js`, fixed 1/60 s steps and deterministic trigonometry (`src/lib/physics/trig.ts`), so a machine ends the same way in every browser. The scene only draws, plays sounds and narrates what the simulation reports. The server replays every machine sent to the board ([decision 0005](docs/decisions/0005-shared-lab-simulation.md)). The levels were calibrated with the same rules (`config.ts`, `levels.ts` and `geometry.ts`): each one has tested solutions (`solutions.ts`), and single-part shortcuts don't work.

## Guerra de Lanche (`food-fight`)

A cafeteria food fight in 75-second rounds. Déco and Mila hide behind their table. Tap a kid from the rival class to throw a snack at them, and hold ABAIXAR when the exclamation mark appears so the pudding flies overhead. While ducked, Mila hands over more snacks. Three puddings use up the napkins; lasting until the bell rings is a win. Pimentinha throws fast, Grandão takes two hits, and the lunch lady, who walks by now and then, must not be hit.

The first match starts with a short practice: a rival waits for the first snack and the first pudding comes slowly, with Mila calling it out. On the keyboard, Space throws at the most dangerous rival, 1 to 5 pick a table and the down arrow ducks.

The round changes as it goes: after about 20 seconds some kids hide behind a lunch tray (wait until they lower it to throw), hitting a kid who is about to throw drops the pudding on his own head for a bonus, and at some point the rival tables start fighting each other for a few seconds (every hit counts double) until the lunch lady's whistle ends it. When that happens, and when the lunch lady and the cook drop by, follows a running order from `config.ts`: players with a high help level always get the opening one, with the brawl at 20 seconds, and everyone else gets one drawn at random that is never the same twice in a row. Incoming puddings have a red ring, and the lunch lady carries a "don't hit" marker.

Hiding is not a plan by itself. After about 3 seconds under the table (4 with a high help level) a rival shades his eyes, asks where they went and lobs a pudding on a napkin parachute: it gets whoever is ducking and misses whoever stands, and the DUCK button turns into STAND UP! while it falls. No ordinary pudding lands within half a second of it (0.8 s with a high help level), the first one ever only stains the tablecloth, Mila says why whenever one lands on Déco, and after two of them without a single throw they keep coming until the player throws something.

A pudding from the back row hits the lunch lady if she is in its way. She drags the culprit off by the ear, the others stop to watch for 1.7 seconds, and her apron stays stained for the rest of the round; after two accidents the rivals near her wait for her to pass. It is worth no points. Each kind of rival also has a habit: the hooded ones throw two puddings in a row (the second is dropped if the first one lands, and Mila warns whoever ducked to stay down for it in the first three rounds it happens), the grinning ones throw fast and may pop up again at another table, the ones with trays hide behind them, and the kid in the orange beanie sometimes eats his pudding instead.

The extra poses are derived from the rivals' and the lunch lady's own drawings by `scripts/character-art/food-fight-cast.ts` (part of `npm run art:characters`) and load after the round screen is up, so they don't hold the first load; until a drawing arrives the game uses the old pose or skips the trick that needs it.

Taking a pudding leaves it on Déco's head until Mila grabs a napkin from the holder and wipes his face; he can keep ducking and throwing meanwhile. For 2 seconds after a hit the rivals only laugh, and nobody starts a new throw.

How slowly puddings fly follows a help level kept in the game's save (`help.ts`, 0 to 1.3, starting at 1, which means 50% slower). It moves a little after every round, never on a single milestone: a win takes away 0.06 to 0.22 depending on the napkins left, a loss gives back 0.16 (early) to 0.06 (near the bell), and restarting on the last napkin counts as a loss. Two or three stars cap it, so players who already showed they can do it only get a little help back, but no round ever takes away more than 0.3. Newcomers mostly spot the pudding only once it is in the air, so flight time is what decides a round; the score rules stay the same, and slower puddings are worth fewer points to a good player, so losing on purpose doesn't pay. Mila explains each trick (trays, peels, the red "!") only in the first three rounds where it comes up.

## Operação: Recreio (`operation-recess`)

A side-scrolling action platformer. The school monitors cancelled recess, and Bruno grabs a cardboard sword to get it back. Arrows or A/D move, Space jumps (hold to jump higher) and J attacks; on touch screens there are left, right, jump and attack buttons. Movement uses coyote time and jump buffering, attacks have a short wind-up, an active slash window, a small lunge and a cooldown, and hits pause the action for a few frames.

Four phases: the forbidden corridor (common monitors, lockers, puddles), the occupied yard (whistle monitors whose sound waves can be jumped or slashed, balls bouncing out of a box, jungle gym platforms), the guarded library and the way to the principal's office (shield monitors that block frontal hits, book carts over gaps, and the final fight). The library mixes gadgets from the other phases: a wobbly shelf over a gap within sight of the lookout, so the jump has to wait for him to go back to his newspaper; the Inspector's spotlight sweeping over a shield monitor; a book cart over a gap with a whistle monitor firing high and low waves; and a mat that bounces Bruno up to a mezzanine with a sticker. Every enemy shows an exclamation mark before attacking. Bruno has five hearts, snacks restore one, and bells work as checkpoints: losing after a bell restarts from it. The 15 stickers are the games the monitors banned, each with its own art; picking one up saves it to a sticker album (`canal404:operation-recess:v1`) shown on the game's page, and stickers already in the album show faded with a check in the level.

Each phase has its own layered set: the corridor (rows of lockers, classroom doors, windows to the yard, authoritarian posters, papers that blow when Bruno runs past), the yard (parallax buildings and trees, the court fence, a snack kiosk, bunting, protest signs), the library (green walls over wood paneling, tall bookcases, the loans desk, reading tables with banker's lamps, a card catalog, a globe, a rolling ladder, dust drifting in the light) and the way to the office (columns, portraits of former principals, busts, banners, warmer light). Lockers, posters, bins and plants react to the sword. The camera zooms in on the action and opens up for the boss fight, with the HUD on its own camera.

The boss, the Inspetor do Silêncio, has three telegraphed attacks: a giant whistle wave to jump over, a charge that ends with him dizzy against the wall, and a clipboard slam that gets stuck. He blocks hits while guarding and can only be hit in those openings. Beating him frees recess and the kids celebrate.

Bruno and his classmates are drawn from the canonical character library (`src/characters/sprites/operationRecess.ts`, exported by `npm run art:characters`). The hero has a separate file for each direction instead of a mirrored sprite, so the cardboard sword stays in his right hand when he runs left.

## Guerra do Pijama (`pajama-war`)

A three-way pillow fight seen from above at a slight angle. The player picks Déco (faster), Bruno (throws faster) or Mila (recovers faster) and fights the other two, who also fight each other. WASD or arrows move, the mouse aims, and a click or Space throws (holding keeps throwing; quick taps are queued so none get lost). On touch screens a joystick appears where the left thumb touches and the right side of the screen throws with automatic aim. Kids are drawn facing front, back and sideways (mirrored for left), with a four-step run cycle, a lean when speeding up or braking, and windup and throw poses that follow the aim, not the movement.

Aim: a short dotted line follows the real flight of the pillow at hand height and turns yellow when the next pillow is ready; an arrow at the player's feet shows the throw direction and a ring around them fills during the cooldown. With the mouse, aiming close to an opponent locks on (yellow ring and arrow on the target) and leads it slightly; without the mouse, Space and the touch button pick the closest opponent in front. Flying pillows have an outline in the thrower's color and a short trail, while floor pillows are muted. Hits show a ring, a word (POF!, PAF!, FLOF!, TUF!), a squashed pillow, a half heart falling off the target and a body reaction; a pillow that passes close shows UFA! (on the player) or QUASE! (on an opponent).

Each kid has five hearts (each hit takes half a heart). Energy comes back after a few seconds without getting hit. After 40 seconds the fight heats up and energy returns more slowly; after 70 seconds nobody recovers, so matches end in about one to one and a half minutes. Opponents pick targets by distance and recent hits, spread out so they don't both chase the player, keep a preferred distance, dodge some pillows and back off when low on energy. Last one standing wins.

Fairness rules for the player: an opponent about to throw at the player shows an orange ! during a longer windup (about 300 ms in the bedroom, 260 ms in the living room, 220 ms in the backyard, 190 ms in the attic); only one opponent attacks the player at a time, with a gap between attacks; after the player is hit there is a one-second break and 850 ms of invulnerability; opponent pillows fly a little slower than the player's; and in the first 15 seconds opponents throw at the player less often and less accurately.

Four arenas unlock in order: the bedroom (open floor, toys that react), the living room (sofa, TV and armchairs block pillows, cushions fall off the sofa, a cat wakes up and runs), the backyard at night (tent, tree and grill as cover, tire swing, lanterns and fireflies) and the attic. In the attic, four blanket forts the kids built (a broom tipi, a cardboard castle, a sheet over two chairs and a tablecloth over a table) block pillows, sag at half strength and cave in after 6 or 7 hits, then stop blocking pillows while their debris, chairs and table still take up the floor. They never rebuild, so the room opens up as the fight heats up. Anyone touching a fort when it caves in trips for 300 ms without losing energy, and can't trip again for 1.5 s. Wins per character are saved locally and shown on the character select.

A fifth arena, the Ceia de Natal (Christmas Dinner), is a seasonal special outside the unlock chain: it is open to everyone all year and highlighted from December 1 to January 6 (decision 0021). Six wrapped gifts stand on the waxed floor of a Brazilian dining room. A pillow that hits a gift sends it sliding in the same direction, with arrows on the floor previewing the path; whoever it runs into loses a whole heart and flies up, gifts push each other, and walls bounce them back so they never pile up at the edges (`gifts.ts` has the physics, `scenes/gifts.ts` the view). Opponents line up gift shots, avoid standing behind a gift, dodge sliding ones, and gang up on a player who stays in one spot for more than 3.5 seconds. Repeated hits tear the wrapping and show what is inside. The room's night light, tree baubles that swing, fall and roll, rattling table, fan, window and the cat in the branches live in `scenes/dining.ts`. Winning plays a short scene that a tap skips: bells outside, a sleigh passes the window, everyone pretends to be asleep, the lights go out and the cookies disappear. The torn wrapping and the scene's poses load after the match starts (`loadSpecialLater`).

## Férias Fora do Ar (`off-air-vacation`)

A top-down exploration adventure in the Canal 404 resort, which kept running after the channel went off the air. Déco explores five areas connected by paths (Recepção, Piscina, Fliperama, Praia and Floresta) plus two hidden rooms (the transmission room behind the waterfall and room 404). Arrows or WASD move, E, Space or Enter talk, examine and pick things up, J opens the journal and M the map. A click or tap walks to a spot (with pathfinding around obstacles) and talks to whoever is there; on touch screens a joystick appears under the left thumb and an action button shows the current verb.

The main quest is a chain of small puzzles, not fetch quests: the receptionist cat points to the lifeguard, the lifeguard's whistle hangs on a flamingo float out of reach (a leaf net from the shed solves it), the arcade machine Tilt only returns the master remote after the player beats its level-404 minigame (catch ten signals, avoid the static), the remote pauses the sea so a bottle with the final order appears in the wet sand, and pausing the waterfall reveals the transmission room. There the twist plays out on the monitors: the residents always knew, and nobody wanted to press the button. The player chooses to end the broadcast or keep it on air. Both endings lead to a pool party, and then the resort stays open for exploring.

Besides the main cast, a few residents make the resort feel lived in without handing out chores: Capivaldo runs the juice stand by the pool (a special juice that "rewinds" the moment, and gossip that follows the current quest step), Clique the frog tourist never gets the photo of the 4:04 wave (the master remote can pause the sea for him), Dr. Cavuca walks in circles in the forest with his map upside down, Chiadinho is a shy bit of TV static that peeks from behind trees and only comes closer when Déco stands still, and Placar, the arcade attendant, keeps the record board (which updates as the player progresses). Residents greet the player with short speech balloons when he gets close, and many objects react when examined: the flamingo float turns its head, the surfboards wobble like dominoes, a crab pops out of the sand castle, the mushrooms light up in sequence, the bridge reflects color bars, and the broken arcade cabinet spells out a clue about the waterfall.

Optional content: five lost Canal 404 posters (one per area), three golden tokens that wake a hidden machine behind the arcade curtain, the key carried by Seu Lento (a tortoise who walks the beach very slowly) that opens room 404, and Seu Lento himself, who only reaches the pool after the ending. Residents have idle animations, react while talking and get new lines as the story moves on. The journal shows the current main mission, side missions, discoveries, the collection and an island map with the player, the next objective and missing posters.

The world is split into areas loaded one at a time with a fade. Déco (about 220 px tall) is the scale reference: doors are around 270–290 px, counters and tables come up to his chest, palms are about 2.5 times his height, and a few props are rasterized at a larger scale in `BootScene` (`ART_SCALE`) so they stay sharp. Collision uses the player's feet against rectangles at the base of each object, circles for trunks and poles, and custom shapes (the sea, the stream, the waterfall pool); depth follows the y position, and tall props fade when the player walks behind them. The camera follows the player and, near a building or a point of interest, keeps its whole frame in view when it fits on screen (`frame()` in `areas.ts`). Exits are marked by paths, doors and doormats; a small arrow only appears when the player is close. Text follows one hierarchy: Luckiest Guy for titles, signs and name tags, and Fredoka (SemiBold for dialogs, Bold for prompts and small labels) everywhere else. The dialog box sizes itself to the text, wraps lines before typing so words never jump, shows the speaker's portrait and name, and tags objects with a short label ("TV", "Malas"). The interaction prompt names the object ("Examinar · TV"), only appears for the closest spot, avoids covering characters and marks the target with a soft ring on the floor.

Small ambient touches reinforce the broadcast theme: the lobby TV catches fragments of old Canal 404 shows, the broken arcade cabinet flashes ERRO 404, the beach kiosk radio picks up interrupted transmissions, the lighthouse blinks in groups of four, the antenna sends out signal waves, and a ghost peeks out of the ghost train arch now and then. Residents blink, the receptionist follows the player with his eyes, crabs run and hide when the player gets close, and fireflies, falling leaves and flickering lanterns keep the forest moving. Progress is saved automatically in `localStorage` (`canal404:off-air-vacation:v1`) on every area change, item and quest step, and every few seconds. A full playthrough was verified with a bot that walks with the game's own pathfinding and collision, plays every quest, secret and both endings, and reloads the page halfway to test "Continuar aventura".

The resort also reacts to Déco just walking around. Plants, hedges, palms, umbrellas and ferns rustle and drop a leaf as he brushes past, suitcases and pinball machines jingle, lounges bounce, signs and lantern posts wobble, and stools and the station chair spin. Residents turn to face him and look up when he gets close; Cavuca and Seu Lento stop walking to let him pass instead of walking through him. A kitten in the lobby tags along for a while, fish in the pool dart away from the edge, gulls on the pier take off when he walks up, frogs by the stream hop into the water, butterflies flutter off and fireflies drift away from him. Two background residents with their own lines, Seu Coaxo on a pool lounge and Seu Siri on the beach, comment when he walks by. The ground answers too: footprints in the sand that the tide erases, ripples at the pool rim and along the stream, dust on the forest trail, wooden steps on the pier and bridge, and the tide pushing him back when a wave comes in. The beachball can be kicked into the pool, where it floats for a while. The arcade cabinets light up as he passes, the station monitors show his live feed, the big red button glows when he's near, and the sleeping mascot in room 404 mumbles if he walks around the bed.

## Ladeira Abaixo (`downhill-derby`)

A side-view soapbox race down three neighborhood hills, each a little harder: Ladeira do Seu Arlindo (ramps, trash cans, a garbage truck backing up and a rooftop shortcut), Dia de Feira (awnings to bounce across in rhythm, rolling fruit, pigeons, a stairway and a handrail) and Morro da Antena at dusk (roadworks with seesaw planks and swinging cement bags, a loop and a manhole that drops into a sewer shortcut). Hold ↓ to crouch and pick up speed downhill, Space jumps (best at the edge of a ramp), and ← → spin in the air until the landing outline turns green; on the ground they start a balanced wheelie. A fresh Space held in the air is a pose that must be let go before landing. Phones get on-screen CROUCH, JUMP and spin buttons.

Before each track the garage picks the cart: Déco's Relâmpago de Madeira (gets up faster after a wipeout), Bruno's Plano B (shows where the jump lands, forgiving landings, slower), Lina's Turbina da Vovó (a fan that pushes uphill, heavy, slow spins; unlocked by finishing ahead of Lina on Dia de Feira) and Mila's Banheira (light, fast spins, speeds up in puddles, picky landings; unlocked by finishing ahead of Mila on Morro da Antena). Racing in a friend's cart leaves their spot to Déco. The three rivals are recorded runs that adapt to the player's pace during the visit, Mila shows the shortcuts, and the garage can turn on the ghost of the visit's best run. Tricks, poses, wheelies, grinds and near misses earn show points with a multiplier up to ×5; the HUD shows split times against the track record.

Places give stars (1st, 2nd and 3rd), and a podium unlocks the next track. The simulation lives in `sim/`, outside Phaser, at a fixed 1/120 s. Each result carries the race's inputs and the server replays them before the time enters that track's board ([decision 0012](docs/decisions/0012-downhill-replay.md)). Track records, unlocked carts, the last cart and the ghost setting are saved in `canal404:downhill-derby:v1`.

The four riders are drawn from the canonical character library (`src/characters/sprites/downhillDerby.ts`, exported by `npm run art:characters`) as paper-doll parts in true profile: a body per pose (seated, tucked, standing, flying, tumbling, paddling), a front layer with the collar and the near arm, and a head per expression, with Mila's long hair on its own layer behind the body. The win is a three-quarter cheer with both arms up. The generated `kidArt.ts` gives every part's frame, neck, hand and hip, so the head, the rope and the paddling leg follow the pose. The same poses draw the cover, the how-to cards and the cast cards.

## Madrugada (`past-bedtime`)

A turn-based stealth puzzle. Bruno sneaks down through the house at three in the morning to tape the Sessão Chiado on the VCR, because Déco bet he wouldn't dare, and then has to get back to bed. Ten parts in four acts: upstairs past Dad's door and the creaky hallway, Grandma awake on the stairs, in the kitchen and in the pantry, Pipoca the dog and Pixel the cat in the laundry, dining, sofa and TV rooms, and the walk back with the tape. Every step or wait is a move, and the house answers each one the same way every time: light cones see Bruno, creaky boards wake whoever is close unless the cuckoo is singing, waiting next to a sleeper stirs them, Grandma follows routines that change from lap to lap, Pipoca runs toward noises and Pixel knocks things over on a timer. Curtains and plants hide Bruno from the light but not from Pipoca's nose.

Arrows or WASD move, Space waits, Z undoes (even after being caught), R restarts, H asks Bruno's notebook for a hint, L opens the rules and V shows the whole house; phones swipe or tap next to Bruno. The notebook shows the goal, the move count and target, the plan so far, and what each resident is about to do. Stars are 3 at the part's target, 2 within three moves of it and 1 after that, and a hint caps the part at 2. The landscape and upright layouts are separate canvases; turning the phone rebuilds the house and replays the moves so far.

The rules live in `sim/`, outside Phaser, and `npm run solve:bedtime` checks that every part is solvable at its target, needs its own strategy and has no dead ends. Each result carries the moves; the server replays them before the part's board ranks fewest moves, then fewer wake-ups, then fewer creaks, and runs with a hint stay off the board ([decision 0013](docs/decisions/0013-bedtime-replay.md)). Stars and best scores per part live in the portal's progress save, like the Laboratório's levels.

## Ao Vivo no 404 (`talent-show`)

A one-button rhythm game. Déco signed the band up for Canal 404's live talent show: Déco on an upside-down bucket, Lina on a toy keyboard, Bruno on a chocolate milk can and Mila on her tape recorder, with 404 hosting and the Silence Inspector, Mr. Arlindo and the lunch lady on the jury. Six songs from the channel's soundtrack in three rounds: the Canal 404 Theme (tap) and Sign-Off (hold) in the qualifier, the Commercial Break Jingle (Mila plays a phrase, the player repeats it, with dashed circles marking each note) and Dead End Street (notes between the beats, rests to leave alone) in the semifinal, and the Static Ballad (the note strip drops into static and the notes fade near the circle) and a medley that changes tempo in the final.

Any key or a tap anywhere plays, and holding sustains long notes. Notes slide along a karaoke-style strip measured in beats, so tempo changes stay smooth. On first play, a short card shows how notes reach the circle; there is no calibration step, since the audio clock already accounts for the delay the device reports. Misses and stray taps empty the crowd, which cuts the show to commercials. In the first song the crowd waits through the warm-up, its first 13 bars, before it can leave. Stars need a finished song at 50%, 80% and 92% accuracy.

Each song is one step grid in `song/`: the voices use the radio tracks' note notation and the chart sits on the same grid, so the music and the notes can't drift apart. The player schedules every sound on the audio clock, and taps are mapped to that clock from the browser event's timestamp. The judge in `sim/judge.ts` is shared with the server, which replays each run's taps and ranks most points, then more bullseye notes, then less noise ([decision 0014](docs/decisions/0014-talent-show-judge.md)). The game's art is generated with `npm run art:talent`; the band is drawn from the canonical character library (`src/characters/sprites/talentShow.ts`) in four layers (body, head, front with the instrument, and Mila's hair) so heads can bob on the beat.

## Accessibility

- Every object in the room is a real button or link, keyboard-reachable, with a visible focus ring.
- Hover hints also appear on focus; important actions don't depend on hover.
- The games accept keyboard, mouse and touch, and announce events through an `aria-live` region.
- `prefers-reduced-motion` is respected and nothing depends only on audio; sound starts only after an interaction and can be turned off.
- The Laboratório is built to be played with a screen reader: it describes each level from its geometry, says where a piece is while it moves, explains every attempt, and has query keys (D describes the level, O goes through the objects, I says where the piece is, L repeats the last result). `e2e/lab-access.spec.ts` solves level 2 from the announcements alone.

### VoiceOver session

On 2026-11-14 the Laboratório was played in production with VoiceOver on (macOS 26.6.2, Chrome 157): from the catalog to the tutorial, then from the home page through level 2 and back, winning both levels on the first try. Page changes, the intro dialog, the stage and its keys, piece placement, each attempt and the victory dialog were all read. One problem showed up: the level opening was announced just before focus moved to the stage, and VoiceOver dropped it. Announcements made right before a focus move are now repeated once focus lands, and a second run confirmed the opening is spoken. [docs/voiceover-session.md](docs/voiceover-session.md) has the transcripts of what VoiceOver said, what worked, the fix and what the session didn't cover.

## License

All rights reserved. The code, art, characters, music and text are public to read, but they may not be copied, modified or redistributed without permission. Third-party dependencies and fonts keep their own licenses. See [LICENSE](LICENSE).
