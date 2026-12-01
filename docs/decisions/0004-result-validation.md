# 0004: How results are ranked and validated

> Since [decision 0009](0009-street-replay.md), Rua Sem Saída is replayed on the server like the Laboratório, and its plausibility checks below were replaced by the replay.
>
> Since [decision 0016](0016-vacation-finishers-list.md), the Férias Fora do Ar board is a list of who finished, latest first, not a ranking.

## Context

A public board invites cheating, and the browser can send anything. The games are very different: one deterministic physics puzzle, one physics toy with wall-clock timers, three real-time action games with unseeded randomness, and one multi-session adventure. A single "highest score wins" board would be unfair for some games and meaningless for others, and calling plausibility checks "anti-cheat" would be dishonest.

## Decision

### The server is the authority

Each game reports structured stats in `GameResult.stats` (and the Laboratório also sends the placed parts in `GameResult.replay`). The server never ranks by the score it receives: `src/lib/competition/rules.ts` recomputes the score, the stars and the ranking keys from the stats with the same constants the games use, and rejects the result if any of them differs from what the browser claimed.

### Ranking rules

| Game | Board | Order | Who enters |
| --- | --- | --- | --- |
| Rua Sem Saída | whole game | score, then fewer launches | finished matches with points |
| Laboratório | per level | fewer parts, then fewer simulation steps to the goal | solved levels except the practice level |
| Guerra de Lanche | whole game | score, then fewer puddings taken, then the best streak | finished rounds with points |
| Operação: Recreio | per level | highest score, then fewer hits, then the fastest clear | cleared levels not resumed from a bell |
| Guerra do Pijama | per arena | more energy left, then the fastest win | wins |
| Férias Fora do Ar | whole game | no ranking: who finished, latest first ([0016](0016-vacation-finishers-list.md)) | finished adventures |

The remaining tie goes to whoever got there first. The Laboratório first-try bonus stays in the local score but not in the ranking, because the server can't know how many times the machine was switched on.

### Validation levels

- **Checked** (every game except the Laboratório): the stats are complete integers inside the game's limits; the score, stars and win flag match; and the numbers are possible together. Examples: Rua Sem Saída target points must be a sum of real targets from the rounds reached, and ammo must add up; Guerra de Lanche can't end before the bell or score more than its throws allow; Operação: Recreio kill points must be reachable with the level's monitors and the clear can't be faster than Bruno can run; Guerra do Pijama can't throw faster than the chosen kid's cooldown; a Laboratório machine must be buildable in that level (grid, inventory, build area, overlaps, using the game's own `geometry.ts`).
- **Ticket timing** (every game except Férias Fora do Ar): the time since the ticket was issued must cover the time the match claims to have lasted (the simulated time for the Laboratório), with a small margin. Férias is played across sessions, so it only needs a valid ticket.
- **Stage 3.4** tightened the checks of three games with relations that hold in every real run (checked against bot runs of the games):
  - Rua Sem Saída: combos only in finished rounds and never above the launches; a win needs one launch per round and the time of the round and reload timers.
  - Operação: Recreio: hearts against bumps and the level's snacks, 0 hearts on a loss, waves only in levels with a whistle, a ball, the lookout or the boss. The lookout's big wave can be hit back since 2026-11-15, but the judge only learned that on 2026-12-01, so until then a corridor run that returned it was rejected. A monitor may count twice only in a run resumed from a bell, where the game brings some monitors back. Since 2026-11-25 the run also sends its timeline (`recess-trace`: which monitor fell and when, which item was picked up and when, each bump, each bell and the moment Bruno entered the Inspector's room). The judge checks that it matches the stats (kill points come from the actual monitors, hearts are replayed bump by bump and snack by snack, nothing happens after Bruno is caught), that nothing happens before Bruno could run there, that a win rang every bell, and that the Inspector didn't fall less than 5 s after Bruno entered his room. Runs resumed from a bell only get the format checks.
  - Guerra do Pijama: energy against pillows taken, knockouts against the final place, the throw rhythm with the windup, and the time the safety after each pillow takes.
  - None of this changes a score or a ranking key, so the rule versions and the boards stay the same.
- **Stage 2.2** tightened Guerra de Lanche the same way, with limits derived from the game's own constants (`config.ts`) and checked against 100 bot rounds (57 wins, 43 losses from 23 s on), all accepted:
  - Napkins: puddings taken are exactly the lives lost, plus the one napkin Mila may find after the brawl (only from its end on).
  - Throws: at most the six starting snacks plus one per reload while ducked, over the countdown and the round.
  - Knockouts: at most one per rival the round could raise, counting each phase's shortest gap, plus what the throw rhythm allows during the brawl.
  - Points: before the Grandão's first phase there is no first hit worth 50, and each knockout is worth at most what the rivals of the phases reached pay; the brawl's double points only for knockouts the brawl could fit.
  - Streak points: no more than the best streak allows, repeating that streak as often as the knockouts permit. Since 2026-11-30 the streak bonus stops growing at the 8th hit in a row, and the judge uses the same cap.
  - The lunch lady can't be hit before her first visit.
- **Replayed** (Laboratório, since Stage 2.2): the server runs the submitted machine in the shared simulation ([0005](0005-shared-lab-simulation.md)) and only accepts it if the ball reaches the goal. The ranking and the minimum time use the steps the server counted; a different count from the browser is flagged, not trusted.

### What this does not prevent

"Checked" means the result is consistent and physically possible, not that it was played by a person. A modified client that sends invented but consistent stats after waiting long enough will pass the checks for Rua Sem Saída, Guerra de Lanche, Operação: Recreio, Guerra do Pijama and Férias Fora do Ar. Closing that gap needs replays (fixed-step timers, seeded randomness and an input log per game), which is planned for Rua Sem Saída and evaluated game by game. Until then the record arcade marks only replayed results as "máquina testada pelo canal", explains under each board how it is checked, moderation can hide players, and repeated rejections pause a player.

## Consequences

- Adding a stat or changing a scoring constant in a game must be mirrored in its rule, and the rule tests (`rules.test.ts`) cover every game with valid, tampered and impossible results.
- Bounds are deliberately loose where the game allows wide variation; they catch impossible numbers, not good players. The bot rounds stay at well under half of each Guerra de Lanche limit: at most 48 knockouts and 106 throws in 75 s.
- Operação: Recreio rules version 2 (2026-11-25): tripping on the schoolyard jump rope now costs a heart and counts as a hit, so the schoolyard starts an empty version 2 board. The corridor, library and office play as before (the mat's higher bounce changes no hits or times there), so the migration `20261125190000_recess_v2_carry_over` copies each player's version 1 best onto the version 2 board of those levels, as [0011](0011-street-campaign.md) asks for bumps that change only some levels.
- Operação: Recreio rules version 3 (2026-11-26): the library gains book towers that knock out the monitors they fall on, the STOP-sign monitors included, so it takes fewer hits and less time and the library starts an empty version 3 board. The corridor, schoolyard and office play as before, so the migration `20261126200000_recess_v3_carry_over` copies each player's version 2 best onto the version 3 board of those levels.
- Operação: Recreio rules version 4 (2026-11-26): the STOP-sign monitors in Caminho da direção now give stop orders (stand still until the sign turns green, or they charge), which changes hits and times on that level, so the office starts an empty version 4 board. The corridor, schoolyard and library play as in version 3, so the migration `20261126210000_recess_v4_carry_over` copies each player's version 3 best onto the version 4 board of those levels.
- Guerra do Pijama rules version 2 (2026-11-27): a throw made by holding the button aims at where the target is, not where it is heading (a fresh press, click or tap still leads the target); a giant-pillow hit leaves the victim dizzy and drops their pillow; the bots stop to cheer after some hits; and energy stops coming back at 55 s instead of 70 s, with the heat at 30 s instead of 40 s. That changes hits, energy and times in all four arenas, so every arena starts an empty version 2 board and there is nothing to carry over.
- Guerra de Lanche rules version 3 (2026-11-27): the just-in-time bonus only counts when the hit lands while the rival's "!" is red (the last third of the windup) and it is worth 200 instead of 100. An earlier hit still knocks the pudding onto the rival's head, without the bonus. That changes interrupts and scores, so the game starts an empty version 3 board and there is nothing to carry over. The judge's checks are the same, read from the game's constants.
- Guerra de Lanche changes of 2026-11-30, still rules version 3: the streak bonus stops growing at the 8th hit in a row (Space, which now only throws at a kid whose "!" is up, plus long streaks had made one key worth more than aiming), the "Roupa limpinha" bonus needs at least 20 hits (holding DUCK all round earned it), Mila finds one napkin after the brawl if one was lost (the optional `napkins` stat, 0 or 1), and the third star moves from 11,500 to 12,500 points so it still separates good play from average play (the second star follows later that day, from 7,500 to 9,500, for the same reason). A later round the same day, also on version 3, adds a dish of the day: the snack mix changes by mission day and the lunch lady's and the cook's visits move by up to 2 s either way, so the judge's "lady can't be hit before her first visit" check uses the earliest possible first visit. Later still, Space stops throwing altogether (it only reminds the player of the 1 to 5 keys): a mid-skill bot that only pressed Space at each "!" still reached three stars in about 9 rounds out of 10, against about 1 in 10 with the mouse, because no key should aim for the player. The games are not public yet, so the version 3 board is kept instead of starting a new one; older entries may have scores the new cap no longer allows.
- Operação: Recreio ranking of 2026-12-01, still rules version 6: the board ranks by score first, then fewer hits, then the fastest clear (it was fewer hits, then time, then score). Rushing past the monitors without a bump was the fastest way to the top, so fighting them never paid off on the board. The score already counts each monitor knocked out, each sticker and each heart left, so it rewards clean play and fighting at once. The same day, a hit right after a dodged lunge knocks a common monitor out at once; that changes no stat the judge reads, only how quickly a run can get the points. The games are not public yet, so the boards are kept: the migration `20261201150000_recess_rank_score_first` reorders the ranking keys of every Recreio run and personal best, and swaps a personal best for the same player's eligible run on that board when it ranks higher under the new order.
