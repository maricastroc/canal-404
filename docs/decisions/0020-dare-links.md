# 0020: Dare links judged by the channel

## Context

Players reach the channel mostly because the owner posts about it. The result panel already had a share button, but it sent a generic link to the game page: a friend who opened it found no dare and became one more visitor. A dare link has to carry the mark to beat, show it in the link preview (WhatsApp shows the image, not the text), and open the game at the level of the dare.

Only players who joined the board with a nickname have their runs stored on the server, so dares can't depend on stored runs, or almost nobody could dare anyone.

## Decision

- **A dare is a judged match.** When a match ends, the shell sends the match's ticket and result to `POST /api/dares`, the same body as a board submission. The server judges it with the board rules ([0004](0004-result-validation.md)); only a match that would count on the board becomes a dare (not practice levels, assisted or hinted runs, rushed tickets or the Férias finishers list). The mark is the board's main metric for that game and level, so a dare and the board always use the same rule.
- **No nickname needed.** Tickets are issued to anonymous players too. The dare stores the player only when there is one, and shows the nickname only while that player is active, so renames, hiding and bans apply to old links. There is no free text anywhere in a dare.
- **One dare per ticket.** `dares.ticket_id` is unique; sending the same match again returns the same dare. Ids are 8 characters from a 31-letter alphabet without look-alikes.
- **Created before the tap.** The shell asks for the dare as soon as the result panel opens, so the share button already holds the link when tapped. Safari only allows `navigator.share` and the clipboard right after a tap, and a network call in between would lose that.
- **Link and preview.** The link is `/dare/<id>` (`/en/dare/<id>` in English): a short page with the mark and a "take the dare" button that opens `/play/<game>?dare=<id>`. The game intro shows the dare and starts its level even if that level is still locked for the visitor. The preview image comes from `GET /api/dares/image?id=<id>`: a per-game background rendered by `npm run og` (`public/og/dare/`) plus the mark lettered from the display font's outlines (`src/lib/dares/glyphs.json`, a subset of the sign-art font), composed with `ImageResponse`.
- **The result answers the dare.** A match started from a dare, on the dare's level, shows the mark next to the player's own on the result panel. Both come from the server's judgement (the player's dare is created for the share button anyway), and the full rank decides, as on the board: higher wins, a tie does not beat the mark. A match that the server refuses keeps the mark standing. Beating the mark turns the share button into "Devolver o desafio", with the old mark in the message and a link to the player's new dare.
- **Players call it a duel.** The code says "dare", but players see "Duelo" / "Duel": "desafio" already names the per-level feats ("Desafios da pista") and appears all over the daily mission, and a first reader linked the new feature to the mission.
- **A card at the moments worth sharing.** The share action is a small link at the bottom of the result panel, often below the fold on phones. When a match is a personal record, a first clear of a level, a 3-star result or a beaten duel, and its dare exists, the panel shows a sun-colored duel card right under the result with the mark and a full button ("Chamar pra um duelo" or "Devolver o duelo"), and the small link is hidden. Other matches keep only the link. There is no pop-up: it would get in the way of "play again" on every match. The `dare` share event records whether the card or the link was used.
- **Static API paths.** Dare routes take the id as a query parameter: the locale rewrite in `next.config.ts` would send a dynamic segment under `/api` to `/pt-BR/api/...`.
- **Ladeira races the challenger's ghost.** For Ladeira Abaixo the dare also stores the run's input tape, and `GET /api/dares` returns it. A dare run passes it to the game (`StartOptions.dare`), which replays it through the same simulation as the rival tapes and draws the challenger's cart as a ghost labelled with their nickname (or "Desafio"). It replaces the player's own best-run ghost for that race and gets an edge tag with the gap when it leaves the screen, like the rivals.
- **Limits.** 240 dares and 1,200 reads per hour per address. Dares are not cleaned up.

## Consequences

- A dare made under old rules keeps its mark after a rule version changes the board.
- The share link uses the production address, so on a preview deployment the shared link and its image point to production; open `/dare/<id>` on the preview address to test there.
- The image route reads files from `public/og/dare/`; `outputFileTracingIncludes` in `next.config.ts` keeps them in the function bundle.
