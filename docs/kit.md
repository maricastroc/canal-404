# Game UI kit

The shared look of the Phaser canvases lives in `src/games/kit`. The React shell around the games (header, intro, pause, how-to, result) is already shared in `src/components/game-shell`; this document covers what is drawn inside the canvas. All nine games read their colors from the kit and draw their balloons with it, the eight HUD games draw their plates with it (Madrugada keeps its notebook), and floating words, headlines and buttons come from it wherever a game has them. Each game keeps its own skin on top (see the last section).

## Where things live

| File | What |
|---|---|
| `colors.ts` | `HEX` (numbers for Phaser) and `CSS` (strings) built from `src/lib/palette.ts` |
| `lines.ts` | `LINE`, `kidLine`, `outlineCap`: the shared line weights for game art |
| `ui.ts` | `plate`, `plateScale`, `cartoonText`, `fitText`, `fitLine`, `glyphOffset`, `centerGlyphs`, `speechBalloon`, `thoughtBalloon`, `Bubble` |
| `shapes.ts` | `fillRound`, a rounded rectangle fill made of plain triangles |
| `fx.ts` | `PopWords`, `popMotion`, `Headline` |
| `button.ts` | `roundButton`, `rectButton`, `centerIconLabel`, `bindPress` |
| `dialog.ts` | `Typewriter`, `portraitDisc`, `ruledLines`, `bobMore` for dialog and story boxes |
| `deck.ts` | `deckBand`, `deckDots`, `deckDotsScale`, `rockerKey`, `roundPad`, `deckLabel` for phone control decks |
| `press.ts` | `pressed`, which runs an action and plays the click sound when the action played none |
| `touch.ts` | `coarsePointer`, `isTouchPointer` |
| `coach.ts` | `attentionRing`, `attentionPulse`, `attentionAlpha` for tutorial rings around controls |
| `frame.ts`, `insets.ts` | Responsive frame helpers and safe-area insets |
| `icons.ts`, `keyArrows.ts` | Lucide icons as textures, `iconOrigin` (centers an icon on its visible pixels), arrow glyphs inside key hints |
| `sting.ts` | Short end tunes |

## Colors

Read every portal color from `HEX` or `CSS`. Never declare `INK`, `CREAM` or a copy of a palette value inside a game. Colors that exist only in a game's scene art (wood, sky, a jersey) stay as literals in that art.

`cream` (`#f7ecd4`) and `paper` (`#fbf5e6`) are different colors: plates, cards and balloons use `paper`.

## Plates

`plate(g, x, y, w, h, opts)` draws every panel, card, pill and chip: an ink shadow, the face and an ink outline. It comes in three weights:

| Tier | Outline | Shadow (x × y) | Default radius | Use for |
|---|---|---|---|---|
| `card` | 6 | 8 × 10 | 28 | Dialog and story boxes, the show card |
| `plate` | 5 | 6 × 7 | 22 | HUD panels, floating cards, banners, toasts |
| `chip` | 4 | 4 × 5 | 15 | Pills, tags, keycaps, readouts, rows, slots, and anything sitting inside a panel |

Choosing the weight:

- Small readouts, rows, pills and tags are `chip`. Panels and cards that float over the game are `plate`. Boxes that hold a conversation are `card`.
- The same element uses the same weight on desktop and phone.
- Inside a panel, use `chip`. Never put a heavier plate inside a lighter one.

Options (`PlateOpts`):

| Option | Meaning |
|---|---|
| `tier` | `card`, `plate` (default) or `chip` |
| `k` | Scale for outline, shadow and default radius |
| `radius` | Corner radius in canvas px; defaults to the tier radius × `k` |
| `fill` | Face color; defaults to `HEX.paper` |
| `alpha` | Face alpha only |
| `flat` | No shadow (wells, flat buttons inside a plate) |
| `fade` | Multiplies the alpha of shadow, face and outline together, for plates that fade inside a shared Graphics |
| `outline` | Outline color when it marks a state (a selected choice, a heard note); defaults to ink |

Do not add more options. A shape that needs another one is not a plate: draw it in the game.

Conventions:

- The dark plate is `fill: HEX.plum800, alpha: 0.94`.
- A plate drawn in desktop canvas px uses `k = 1`. A phone HUD drawn in canvas px per CSS px uses `k: plateScale(unit)` (0.6 × the frame unit), which keeps the desktop proportions. A HUD scaled as a whole by its container (Pijama, Lanche) or laid out in fixed canvas px per layout (Ao Vivo) keeps `k = 1`.
- Per-game helpers such as `chip(...)` or `readout(...)` may wrap `plate` to fix a tier and a scale, but they must not draw shapes of their own.

### Rounded fills

Phaser re-triangulates every `fillRoundedRect`, `fillPoints`, `fillCircle` and `fillEllipse` on every frame, even on a Graphics that never changes. `plate` fills with `fillRound` from `shapes.ts` instead. Use `fillRound` for any rounded rectangle that is redrawn often or always on screen (bars, tracks, flashes). On Ladeira's Dia de Feira this took the desktop main thread from about 71% to 23% busy (#303).

## Text

- `cartoonText` is the canvas title style: display font, ink outline (`stroke` is a fraction of the size) and an ink drop shadow (`shadow: false` turns it off). Use it for titles, labels and words; do not outline text by hand.
- `fitText(text, maxWidth, baseSize, minSize)` shrinks the text to fit. `fitLine(text, full, maxWidth, baseSize, minSize)` shrinks it and then cuts it with an ellipsis.
- `glyphOffset` and `centerGlyphs` center the visible glyphs vertically, ignoring the font's ascent and descent.

## Floating words and headlines

- `PopWords` (`word`, `score`) shows words such as "Na mosca!" and "+100". It keeps at most two words close together and moves older ones out of the way.
- `popMotion(scene, target, reduced)` gives any object the same pop, hold (460 ms) and fade (360 ms). It keeps the target's own scale.
- `Headline` is the big centered title with an optional subtitle on an ink plate. Use `tone: "alert"` for level starts, checkpoints, bosses and events, and `tone: "headline"` for pass, lose and final. `exit` is `"fade"` or `"burst"`. In games with a UI camera, create it where the HUD objects are routed to that camera (Pijama, Lab).
- A game keeps its own word logic only when gameplay timing owns it. Ladeira's callouts run on the race clock with a priority queue, and Rua places its labels so they never overlap. Both use `cartoonText` and honor reduced motion.

## Buttons

- `roundButton(g, r, fill, down)` and `rectButton(g, w, h, fill, down, radius)` draw the button face: 6 outline, 5 × 7 shadow, and a 5 px drop while pressed. They return the press offset to move the label with the face.
- `bindPress(target, redraw, action, enabled)` redraws the face on pointer down and fires on release through `pressed`, so every canvas button clicks the same way. Releasing outside cancels.
- `centerIconLabel(icon, label, gap)` centers an icon and its label as one group.
- On selection screens, the main action is `HEX.sun` with an ink label. In-game action buttons keep their game's color (the Lab's LIGAR, Rua's LANÇAR).

## Dialog and story boxes

`dialog.ts` has the parts of a portrait dialog box; each game keeps its layout, skin, choices and placement (Férias' `DialogBox`, Madrugada's `StoryBox`).

- Draw the box with `plate` (`card` tier) and the name tag with a `chip`.
- `portraitDisc(g, mask, cx, cy, r, fill, k)` draws the round portrait (shadow, colored disc, ink ring) and shapes the mask for the face inside.
- `ruledLines` draws the paper lines under the text.
- `Typewriter` types a line at 48 characters per second by the clock (not by frames), can play a blip every 3 characters, shows the whole line at once under reduced motion, and `finish()` completes it when the player taps.
- `bobMore` shows the "more" arrow with a gentle bob (still under reduced motion).
- Announce each line to screen readers as `Speaker: line`.

## Phone control decks

`deck.ts` draws the console under (or beside) a phone game; each game keeps its own layout and touch mapping.

- `deckBand(g, x, y, w, h, edge, unit, lip, color)`: the ink band with a themed lip on the edge that faces the game (`top`, or `left`/`right` for sideways layouts), its sheen, shade and seams. Tile `deckDots(scene)` over it with `setTileScale(deckDotsScale(unit))`.
- `rockerKey` (paper, sun while held) and `roundPad` (the game's color, lighter and with a glow while held) draw the faces with a 4-unit press drop and return the drop so icons move with the face. Center icons with `iconOrigin`.
- `deckLabel` makes the label under a control (paper, 74% opacity, 64 px base scaled by the game).
- Ladeira Abaixo and Operação: Recreio use these. Pijama's stick and throw button, Férias' stick deck, the Lab and Rua docks and Madrugada's D-pad are still their own.

## Balloons

`speechBalloon` and `thoughtBalloon` draw every balloon as one outline with its tail. Scale them with `k = fontSize / BALLOON_FONT` (32) and aim the tail at the speaker's point. `Bubble` wraps them with text, placement and timing.

## Attention rings

When a tutorial points at a control, draw the ring with `attentionRing(g, shape, k, alpha)` (ink under yellow, around a circle or a rounded rectangle) and pulse it with `attentionPulse(scene, ring, reduced)` (560 ms, down to 30% alpha). A ring redrawn every frame uses `attentionAlpha(ms, reduced)` for the same curve. Both stay still under reduced motion. Recreio, Rua and Ladeira use them; Madrugada's pencil marker and the Lab's slot highlight are part of their skins.

## Motion and accessibility

- Every kit helper that moves takes `reduced` (from `ctx.reducedMotion`). `Bubble` reads it from the `ctx` in the scene registry. With reduced motion, things appear and leave in place: no pop, rise, tilt, wiggle, typewriter or bob. Fades are fine.
- Important moments go to screen readers through `ctx.onEvent({ type: "announce", message })`: level goals, story lines, tips, being caught, round starts. Pass `transient: true` for chatter that a newer message may replace.
- Touch layouts check `coarsePointer()` from `touch.ts`, not their own media queries.
- The header "N PTS" pill appears only for games that set `headerScore` in the registry (games whose canvas shows no score).

## Line weights

The line standard comes from Operação: Recreio and lives in `lines.ts`. Widths are on-screen px on the 1920×1080 desktop canvas: an SVG stroke of `w` units shows as `w` × texture px per unit × sprite scale × camera zoom.

| Token | Value | Use |
|---|---|---|
| `kidLine(height)` | 1.5% of the kid's on-screen height, between 2.8 and 4.2 px | Kid outlines. This is the canon's 3 u line, held at 2.8 px for small kids and at 4.2 px for close-ups |
| `LINE.cast` | 4 to 5.5 px | Adults, monitors, villains and animals that act |
| `LINE.fine` | 1.5 to 2 px | Faces and texture details |
| `outlineCap(height)` | 4.5 px below 130 px, 6.2 px up to 320 px, 7.5 px above | Outline of props, furniture and buildings by on-screen height |
| `LINE.backdrop` | 0.7 × the cap | Anything behind the play plane |
| `LINE.inner` | 0.6 × the outline | Lines inside scenery: drawers, planks, window bars, folds |
| `LINE.coverage` | 9.5% | Most of the play area that ink lines may cover |

Rules:

- Kids stay thinner than the scenery around them. They stand out through color and face detail, never through a heavier line.
- A kid drawn bigger in one shot gets a lighter export instead of a thicker line: `weighInk` with the game's factor (`STREET_LINE`, `LUNCH_LINE`, `LEAD_LINE` for Ao Vivo's featured kid, who swaps to the `-lead` layers).
- Small things never borrow the big pen, and walls, panels and floors use a darker shade of their own color instead of ink.

`npm run art:lines` applies `scripts/line-standard/rules.ts`, which gives each file an outline cap in SVG units, the inner ratio or both. Caps make it safe to run again, and `art:signs`, `art:bedtime` and `art:talent` run it after they write. For new art, divide the table values by the asset's on-screen px per unit to get stroke widths, and add a rule only when a file needs one.

### Start panel illustrations

The illustration at the top of the start panel (`GAME_CAST` with `mood="intro"`) draws in a 300×210 viewBox and shows at 288 px on desktop and 224 px on small tablets. Operação: Recreio is the reference, and `src/components/art/castLines.ts` holds the shared values:

| Value | Use |
|---|---|
| `CAST_FIGURE_LINE` (2 u, about 1.9 px at 288 px) | Visible outline of the lead characters. A canon kid gets it at 134 u tall (3 u × height ÷ 200); kids drawn smaller, like the Ladeira riders, reach it through `weighInk` |
| `CAST_LINE` (2.4 u) | Floors, roads, rugs and bursts |

- The leads stand 120 to 150 u tall, and seated leads keep heads about 32 u wide or more, so faces read at 224 px.
- Characters behind the leads stay at 1.5 u or less, and feathers, paper and speed lines at about 1.3 u. When the back of a scene is busy, fade it toward the paper color instead of adding effects (Ladeira's riders behind the leads fade 30%).
- One idea per scene: two leads up front, anyone else smaller or partly hidden behind them.
- Everything stays inside x 8 to 292 and y 14 to 206, so nothing spills past the panel padding.

## What stays per game

The kit stops at the frame. These are each game's skin and are not drawn with the kit:

- Madrugada: the school notebook (ruled paper, red margin, post-it, pencil ink, rounded font), its buttons and D-pad.
- Férias Fora do Ar: the leather journal, VHS overlay and arcade cabinet.
- Ao Vivo no 404: the stage, lane and notes, jury, lights, bumpers and the commercial break's TV frame.
- Ladeira Abaixo: the garage, start lights, countdown and track art.
- Guerra de Lanche: the chalkboard menu and the keyboard table tag.
- Character select screens are still drawn per game, and so are the phone controls listed under Phone control decks.

## Adding a game

1. Colors from `HEX`/`CSS` only.
2. Panels, pills and cards with `plate`, choosing the tier by the rules above; phone HUDs with `plateScale(unit)`.
3. Titles and words with `cartoonText`, `PopWords` and `Headline`; buttons with `rectButton`/`roundButton` and `bindPress`.
4. `reduced` passed to every moving helper, and `announce` events for the moments a player must not miss.
5. Rounded shapes redrawn every frame with `fillRound`.
6. Art lines inside the bands of `lines.ts`: kids at `kidLine`, scenery under `outlineCap`, inner lines at most 0.6 of the outline.
