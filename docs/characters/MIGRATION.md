# Character migration plan

Companion to `docs/characters/README.md`.

**Status (2026-12-03):** all four models merged (Bruno #357, Déco #358, Mila #359, Lina #360). Guerra do Pijama, Ao Vivo no 404, Guerra de Lanche, Laboratório, Operação: Recreio, Rua Sem Saída, Ladeira Abaixo and Madrugada are adopted. In Pijama the in-game sprites, HUD faces, cover, how-to cards, cast cards and room TV come from the library. In Ao Vivo it is the band on stage, the cover, the how-to and cast cards, and the share image. In Lanche it is Déco and Mila in the cafeteria, the cover, the how-to and cast cards, and the share image. In Laboratório it is Lina in the lab and in the phone HUD, Bruno's cameo, the cover, the how-to and cast cards, and the share image. In Recreio it is the hero Bruno with his own left-facing frames, his HUD marker, the classmates at the exit door, at the rope and in the arena, the epilogue on the trampoline, the cover, the how-to and cast cards, and the share image. In Rua Sem Saída it is Déco and Lina beside the wagon and in the phone speech cards, the cover, the how-to and cast cards, the share image and the README shot. In Ladeira Abaixo it is the four riders in every cart, pose and HUD head, the cover (recomposed so the four carts stand apart and lead, over a quieter street), the how-to and cast cards, the share image and the README shot. In Madrugada it is Bruno on the board in every view and face with his own left-facing frames, the story portrait, the two ending panels, the cover, the how-to and cast cards, the share image and the README shot. Next adoptions follow the table below, one game at a time.

## Principles

1. **New art first.** Covers, how-to cards, cast cards, posters and new games use the library from day one.
2. **No big-bang swap.** An existing sprite is replaced only when its game is being changed anyway, or when the sprite has a known visual problem.
3. **A sprite swap is a gameplay change.** Re-check hitboxes, per-pose offsets, effect anchors (slash, pillow, instruments) and run the game's smoke/bot check. Rules and boards stay as they are.
4. **Same keys.** Replacement textures keep today's texture keys and file names; left-facing ones are added with a `-l` suffix, and each file's frame and origin come from the generated manifest.
5. **Approval per character.** Model sheet, expressions, the comparison with today's sprites and two real scenes, approved before any game is touched.

## Inventory

Sprite files under `public/assets/<game>/` (from the audit, 2026-12-02):

| Character | Lab | Rua | Ladeira | Lanche | Férias | Recreio | Pijama | Madrugada | Ao Vivo | Total |
|---|---|---|---|---|---|---|---|---|---|---|
| Bruno | 2 | – | 15 | – | – | 15 | 28 | 22 | 5 | 87 |
| Déco | – | 3 | 15 | 4 | 38 | 2 | 28 | – | 5 | 95 |
| Mila | – | – | 15 | 3 | – | 2 | 28 | – | 5 | 53 |
| Lina | 9 | 3 | 15 | – | – | 2 | – | – | 5 | 34 |

React art and known inconsistencies:

| Character | React sources | Inconsistencies found |
|---|---|---|
| Bruno | `Heads.tsx` BrunoHead, `PajamaKids.tsx` BrunoPajamaHead, `BrunoFigure.tsx`, `PajamaWarCover.tsx` rig pose | Front head copied in 4 places (and a 5th in `scripts/past-bedtime-art`); Lab head ≈46% of the height; Pijama sprites have a boxy torso and short legs; `BrunoFigure` hands use Mila's skin and body lines thicker than the head's; the Recreio hero's head is ≈44% and the sword changes hands when the sprite flips |
| Déco | `Heads.tsx` DecoHead (front, a three-quarter labelled "side", back), `PajamaKids.tsx` DecoPajamaHead (true profile), `DecoFigure.tsx` (Férias), `FoodFightArt.tsx` body | Two bandage designs and two freckle layouts; head between 44% and 48% depending on the game |
| Mila | `Heads.tsx` MilaHead (front only, always drawn with hair and shirt), `PajamaKids.tsx` MilaPajamaHead | Two hair lengths, two eyelid colours, two "happy" faces; skin `#f6dcc4` is not in the palette |
| Lina | `Heads.tsx` LinaHead (front only) | No React profile, three-quarter or back view; hair colour is a literal |
| 404 | `Mascot404.tsx` only | Already single-source; the game copies are exports of it. Needs a catalog entry, not a migration |

Adults (Seu Arlindo, Inspetor, lunch lady, cook) and crowds are out of scope: they are byte-identical copies shared between games. Making them shared assets is a separate cleanup, not part of the character system.

## Order

1. **Déco (done).** References chosen by majority: the `Heads.tsx` bandage and freckles, the Férias outfit (yellow long-sleeve tee with a red band, blue shorts, red sneakers), the Pijama pajamas. Found while modelling: every current profile sprite shows the bandage on his right cheek, while the front shows it on his left; current sprites have a bigger head (≈46%) and shorter legs than the shared kid body.
2. **Mila (done).** Decided with the user: long hair is official (the Pijama and Ladeira bob changes when those games are migrated); her "happy" is the heavy-lidded smile, and closed arc eyes are kept for "celebrating". Decided by the rules: eyelids in her skin colour, skin added to the palette (`skinFair`), the eye clip on her left side in every view (the current Ladeira profile shows it on the wrong side), the everyday outfit from Ao Vivo, Lanche and Recreio (dark top with two mint stripes, dark trousers, mint sneakers) and the Pijama pajamas.
3. **Lina (done).** References by majority: the Rua and Lab outfit (orange long-sleeve tee, mint pinafore with sun buttons, bare legs, purple sneakers), the Lab coat as a second outfit, the portal head (four puffs, goggles on the forehead, freckles). Her pencil sits behind her left ear in every view; the current Ladeira profile shows it on the wrong side. Covering the goggles with both hands (the Lab "cover" sprite) is out of reach with the model's arms; the library uses hands on cheeks instead.

## Work package per character (≈ 1–1.5 sessions each)

1. Agree with the user on the reference versions (which head, outfit and details win).
2. Move the existing head paths into `src/characters/<id>/heads.tsx` and draw the missing views in the same 200-unit box.
3. Write `model.ts`: only the differences from the shared kid body (height, widths, outfits).
4. Pose the poses its games use. Bruno's pose data is the template; the angles mostly carry over.
5. Catalog: comparison with today's sprites, plus two real scenes using the existing art slots.
6. Extend `characters.test.ts` to loop over every model.
7. User approval.

## Shared tooling (≈ 1 session, before the first game adoption)

- A model registry (`CHARACTERS`) and a character switcher in the catalog.
- An exporter script (`npm run art:characters`, `scripts/character-art/`). It reads a game's sprite set from `src/characters/sprites/` and writes the SVGs. Each file gets a tight frame around the figure, and left-facing frames are their own files (`-l`) instead of `flipX`, so side details stay on the right side. A generated manifest (`kidArt.ts` for Pijama) gives every key its frame (the ground point is the origin) plus the hand and held-object anchors, so games and React art place props from the pose instead of hand-tuned offsets. Done for Pijama.
- A `layers` option on `Figure`, to export single parts (head, arm, body) for games that assemble paper dolls (Ladeira, Ao Vivo).

## Adoption per game (only when the game is touched)

| Game | What changes | Risk | Checks |
|---|---|---|---|
| Madrugada | **Done.** `art:bedtime` now draws Bruno from `sprites/pastBedtime.ts` through `scripts/character-art/past-bedtime.tsx`: front, true profile and back in the canonical pajamas, eight faces each, four front blinks and the back. Every file keeps its name, the 142×244 frame and the ground point at (75, 210), at 1.05 frame units per model unit, so the figure is as tall as before and nothing on the board moves. The profile got its own `-l` files (`BrunoView` picks the key instead of `setFlipX`), and the notebook stays in his left hand in every view: in front of the belly from the front, held out in front of the chest by the far hand when he faces right and by the near hand when he faces left. The faces map to the shared set: calm → neutral, tense → worried (added for Rua), scared → scared, caught → grimace, happy → celebrating, and three new shared expressions: `sneaky` (eyes to the side, low brows, tight mouth), `holdingBreath` (squeezed eyes, pressed lips with puffed cheeks, blush) and `relieved` (closed eyes, small "phew" with a puff of air, blush, sweat). `Figure` takes `blink` to close the eyes over any expression (Bruno's heads). The ending panels use two new front sprites where his free hand holds the tape; the hand point comes from the generated `BRUNO_TAPE_HANDS`, and the tape is drawn behind the hand. The hand-copied front, back and profile heads (`scripts/past-bedtime-art/source`) are gone. The cover shows him tiptoeing with a short step at the edge of Grandma's beam (leaning in slightly, both hands on the notebook, worried face); the how-to and cast cards render the game poses with `Figure` in the same spots. Rules, timings, boards, replays and the save are untouched | – | e2e smokes, played all ten stages with the solver's plans on desktop and phone (same turns, moods and facings as before), a caught run, the ending, hand zooms, cover/how-to/cast review |
| Operação: Recreio | **Done.** `art:characters` exports the twelve hero poses from `sprites/operationRecess.ts` in true profile, each with its own `-l` file from `turnAround`, so the cardboard sword stays in Bruno's right hand (`player.ts` picks the key instead of `setFlipX`). The win cheer is front view, so both files are the same pose. Every hero file keeps the old 300×214 frame with the ground point at (150, 206) and 0.955 frame units per model unit, so the physics body, the sole offset, `top` for the camera and the slash position are unchanged; the slash still lands on the new swing. The HUD marker uses its own `hero-face` (head and collar, no sword). The classmates (`kid-*`) are front view at 1 unit per pixel in a 150×224 frame (Déco's spikes needed 12 more units on top) with the ground point where it was; the rope turners got their own `kid-lina-rope-*` and `kid-mila-rope-*` (no more `flipX` on Mila). The generated `kidArt.ts` gives the frame and the rope, scorecard and kite hands, which land exactly on the old constants. Cover, how-to and cast cards use the same poses; `BrunoFigure` is deleted | – | e2e smoke, played the four levels, the rope, the exit door, the boss, the arena celebration and the epilogue on desktop and phone, hand zooms, cover/how-to review |
| Laboratório | **Done.** `art:characters` exports Lina's eight moods (all in front view, so swapping moods never jumps) and Bruno's cameo from `sprites/badIdeasLab.ts`. Each kid has one shared frame in `kidArt.ts` with the ground point as origin, plus the eye centres for the pupils the game draws while Lina watches the marble (new `watching` expression with blank eyes) and the HUD face crop. 1 unit = 1 px keeps her head top where it was, so bubbles, the bulb and the "…" cue keep their offsets. New shared `grimace` expression (squeezed eyes, clenched `grit` teeth) from the old Lab sprites. Cover bust, how-to cards and cast card (kids behind the bench, hands on the top) use the same library | – | e2e smoke, played levels 1, 6 and 10 on desktop, phone HUD, cover/how-to review |
| Guerra do Pijama | **Done.** 24 poses per kid in three views plus left-facing files, 4 HUD faces; cover, how-to, cast cards and the room TV moved off `PajamaWarRig`/`PajamaKids` (both deleted). Pillow anchors are generated from the hands | – | e2e smoke, full match, cover/how-to review |
| Ladeira Abaixo | **Done.** `art:characters` exports the riders from `sprites/downhillDerby.ts` as paper-doll parts in true profile, at `RIDER_UNIT` (0.42 / the profile head scale), so the heads keep the old size and file frame (`10 0 186 190`) and the HUD, garage, result and board avatars are unchanged. Each kid has seven bodies (seated, arms open for "Sem mão!", paddling without the near leg, tucked, standing for "De pé!", flying for "Voando!", tumbling in a crash) with the far arm and both legs behind the torso, eleven front layers (collar and near arm per body), eight heads and a paddling leg; Mila also gets front-only heads and her long hair as its own layer, drawn behind the body and turned with the head. The win is a three-quarter cheer with both arms up, because a profile arm can't rise above the canonical head. The generated `kidArt.ts` gives each part's frame plus the neck (and head turn) per body, the rope hand per front layer and the hip, so `CartView` swaps parts instead of squashing the rider; the crouch keeps its lean spring but drops the 22% squash. Seats in the walled carts sit 13 px higher because the canonical torso is shorter, so heads stay where they were; Bruno sits right on his open deck. New shared expression `smug` (half lids, cocky brows, closed smile, blush). Cover, how-to and cast cards render the same poses with `Figure`; the lose card uses the shared dazed floor pose. The cover was recomposed at the user's request: bigger carts on two staggered lanes with space between them, single-storey houses and garden walls from the street kit instead of the taller buildings (no shop, pole or wires) under a light sky haze, the 404 tower behind the roofs, a lighter cart for Lina (a simpler mesh, her hands on the top rail and the fan bolted to the frame with two taped struts), Bruno's soapbox without the strap that crossed his arm, caught in a small hop with its shadow on the asphalt, and only Déco's jump trail and one dust puff behind Lina for motion; the top-left corner stays free for the catalog's "Inédito!" badge. Physics, timings, show points, rivals, tapes and boards are untouched | – | e2e smokes, raced the three tracks with several carts on desktop and phone (both layouts), hand zooms, cover/how-to/cast review |
| Ao Vivo no 404 | **Done.** `art:talent` draws the band from `sprites/talentShow.ts` in four layers (`hair`, `body`, `head`, `front`) so the head bobs between body and collar. New props: bucket drum, spoons, keyboard, shaker, recorder. Frames come from `ART_FILES` (ground point origin), and the old portal busts and `band.ts` are deleted | – | e2e smoke, played song 1 on desktop and phone, cover/how-to review |
| Rua Sem Saída | **Done.** `art:characters` exports Déco and Lina from `sprites/deadEndStreet.ts` in front view (idle with a raised fist and with the wrench, cheer, worried), one shared frame per kid in the generated `kidArt.ts` with the ground point as origin, so swapping moods never jumps. 1 unit = 1 px keeps them as tall as the old sprites, so the speech bubbles keep their spots; the phone speech cards crop the face from `KID_FACES`. The kids are only scenery, so physics, aim, launches, scoring and boards are untouched. New shared `worried` expression (wide eyes, worried brows, wavy mouth, sweat; `scared` shakes and gasps) and a `slingshot` fist-grip prop. The cover and how-to wagon and the cast fence follow the Lab cast: the kids stand behind the edge with their hands resting on it at 70 units, the body clipped behind it and the arms drawn again on top; the old tube arms, mittens and portal heads are gone | – | e2e smoke, played levels 1, 5, 7 and the level-9 finale on desktop and phone, hand zooms, cover/how-to/cast review |
| Guerra de Lanche | **Done.** `art:characters` exports Déco (idle on guard with a sandwich and a raised fist, throw with the other arm open for balance plus its own `-l` file for left throws on phones, splat with a pudding on his head, cheer) and Mila (peek, shout, cheer) from `sprites/foodFight.ts` with tight frames in `kidArt.ts`. The heads sit exactly where the old sprites put them (`KID_UNIT` 124/76, the old head box at scale 1), so the pudding target and the snack's release point are unchanged; the table now cuts Déco at the top of his shorts. New props: sandwich (a fist-grip prop, so the fingers wrap its bottom bun and the bun sits above the hand), pudding on the head, tray shield. Free hands stay clear of the food on the table, so no hand looks like it holds the next snack. Cover, how-to and cast cards use the same poses; hands gripping the table edge are canonical hands drawn over the edge | – | e2e smoke, desktop and phone match captures, hand zooms, cover/how-to review |
| Férias Fora do Ar | Déco walk and bike in three views (38 files) | High: largest set, bike prop and seated poses | Last |

Suggested adoption order for the rest: Férias, when it is touched.

## Effort (rough, in work sessions)

| Item | Sessions |
|---|---|
| Shared tooling | 1 |
| Déco / Mila / Lina models | 1.5 / 1 (+ decision) / 1.5 |
| Madrugada / Recreio / Lab | 0.5 / 1 / 0.5 |
| Pijama / Ladeira / Ao Vivo | 1.5 / 1 / 1 |
| Rua / Lanche / Férias | 0.5 / 0.5 / 2 |

## Done means

- Model sheet in four views, eight expressions, the poses its games use, its outfits.
- Comparison with today's sprites reviewed.
- Two real scenes approved by the user.
- Validator and export tests green.
- For a game adoption: same texture keys, effects re-anchored, smoke/bot run, no rule or board change.
