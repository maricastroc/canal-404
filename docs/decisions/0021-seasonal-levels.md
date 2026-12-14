# 0021: Seasonal levels open to everyone

## Context

Ladeira Abaixo unlocks its tracks in a chain: a podium on one track opens the next. Most players race two or three times, so a fifth track at the end of the chain would be seen by very few. A Christmas track only makes sense if every visitor can reach it in December, without changing how the four regular tracks unlock.

## Decision

- **A level can have a season.** The registry's `seasons` map gives a level a `from` and `until` day (`MM-DD`, inclusive, read in the Fortaleza time zone like the daily missions; a window may cross New Year). The level keeps its place in `levelIds`, so tickets, boards and the server rules treat it like any other level.
- **Special levels sit outside the chain.** `computeLevelProgress` never locks a seasonal level, never counts its stars to unlock the next one and never suggests it. The level stays in the picker all year (changed on 2026-12-08, see below). Star totals on the picker, the game card and the game page count only regular levels, so "12 of 12 stars" stays reachable all year.
- **Results name the special.** A game marks its result `level.special`; the shell then shows "Pista especial · <title>" instead of "Pista 5 de 4", offers no next level and writes no "level unlocked" note.
- **The season is a highlight window.** While a game has a level in season, its channel wears an "Especial de Natal" badge (instead of "Inédito") and 404 announces the special. Outside the window nothing else changes: the track is still listed and playable.
- **Ladeira's Rua Enfeitada.** Course id `christmas`, season `12-01` to `01-06`. It is a ranked track with its own board and rival tapes (`RACE_COURSES`), but it stays out of the campaign lists: the Tríplice Coroa and Mestre das Ladeiras use the three originals (`MASTER_COURSES`), "Da Padaria ao Arraiá" uses the four campaign tracks (`CAMPAIGN_COURSES`), and there are no daily missions or track feats on it.

- **Guerra do Pijama's Ceia de Natal (2026-12-14).** Arena id `christmas`, same season. It has its own board, arena challenges and achievement (`pajama-christmas`), and like Ladeira's it has no daily missions. Adding a level does not change how existing runs are judged, so the rules version stays at 2 and the previous judge fingerprint is listed as compatible.
- **Two specials share the home TV.** `seasonalPick` shows returning visitors a special they have not played yet; with none or both played it alternates by day. First-time visitors still open on Guerra do Pijama's bedroom, without the badge, because it is the easiest first match. The Christmas arena is offered on their result panel.

## Consequences

- On 2026-12-08 the track became permanent: it was hidden from the picker outside the window, and now it is listed all year. The window `12-01` to `01-06` only drives the room highlight. The garage and the record arcade name it "Especial de Natal · Rua Enfeitada" instead of "Pista 5".
- The server accepts runs on the track all year; nothing in the shell starts one out of season.
- With a second game in season, the room's Christmas lines no longer mention a track.
- The "Especial de Natal" labels live in the shell copy. A second, non-Christmas season would need its label to come from the registry.
