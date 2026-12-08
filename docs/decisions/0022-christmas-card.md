# 0022: Christmas achievement and shareable card

## Context

The Rua Enfeitada launch needed a reason to finish the track and something worth keeping or sending, without a new ranking, identity or backend. Most players race two or three times, so the reward has to come from finishing, not from beating a crowd. The track already has a replayed board (`downhill-derby/christmas/v1`), the anonymous membership card, the progress copy behind the recovery code, and a PNG export used by the Extras posters.

## Decision

- **Achievement for finishing.** `downhill-christmas` ("Trenó Sem Freio") is granted by the race result whenever the Rua Enfeitada is finished, in any place. Quitting or restarting gives nothing. Like every other achievement it is local and travels with the progress copy. Players who finished the track before this change get it through the backfill. The result panel celebrates it, so the shell unlocks it without the generic toast.
- **One card, one race.** The Ladeira save keeps `christmasCard: { time, place, cart, at }`, a single finished race. A new finish replaces it when its place is better, or when the place is the same and the time is lower; otherwise the card stays. Everything printed on the card comes from that race: the present (1st "Presentão!", 2nd and 3rd "Lembrancinha!", 4th "Meia de novo!"), the place, the time and the cart. The place is `RaceFinish.place`, the same `placeOf` the result panel and the server judge use. The name is the board nickname when there is one, else "você!".
- **Place before time.** Rivals follow the player's recent pace (Lina aims about 1.2 s under it), so a new time record often comes 2nd. Following the best time would take a "Presentão" away right when the player improved. The board keeps the best time; the card keeps the best place.
- **Made on the device.** The card is React + SVG (`ChristmasCardArt`), drawn with the game's own racers and track art. `lib/art/exportPng.ts` (shared with the posters) inlines fonts and images, draws a 1080 × 1920 PNG and nothing is uploaded. The dialog and the exporter load only when a card is opened.
- **Saving and sharing.** Touch screens: "Compartilhar" opens the system share sheet with the file when `navigator.canShare` accepts files, and "Salvar imagem" downloads it; an almost transparent copy of the PNG sits over the live card so press-and-hold saving works in in-app browsers. Computers: "Baixar imagem" and, where the clipboard takes images, "Copiar imagem". The shared text links to the game page with `utm_source=card`.
- **Board skin.** The result board and the record arcade dress the special track's board as "Placar de Natal" (lights, baubles for the top three, the card under "Seu lugar"). The board itself, its rules and the server are unchanged.

## Consequences

- No migration, API route, table or environment variable. Saves stay at version 1; the new field is optional.
- A card proves a local finish, not a server-checked one: anyone can draw any image. The board stays the only checked ranking.
- Cards from before this change don't exist: those players see "Termine mais uma descida" until their next finish.
- A PNG already saved never changes; opening the card again redraws it from the stored race.
