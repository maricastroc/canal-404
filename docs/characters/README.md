# Canonical characters

Status: **Bruno, Déco, Mila, Lina, the Vó and the Dad are canonical. Guerra do Pijama, Ao Vivo no 404, Guerra de Lanche, Laboratório de Péssimas Ideias, Operação: Recreio, Rua Sem Saída, Ladeira Abaixo, Madrugada and Férias Fora do Ar are drawn from the library.** This document is the contract for any new illustration, how-to card, cover or game sprite of a recurring character.

## Where things live

| Path | What |
|---|---|
| `src/characters/canon/` | Shared system: units, the shared kid body (`body.ts`), shared poses (`poses.ts`), skeleton (lengths + joints), limb and torso shapes, hands, face features, props, the patrol bike (`bike.tsx`), renderer (`Figure`), SVG export, mirroring (`mirror.ts`), validator |
| `src/characters/bruno/` | Bruno: model and outfits (`model.ts`), head art per view (`heads.tsx`), his own poses with the sword and notebook (`poses.ts`) |
| `src/characters/deco/` | Déco: model and outfits, head art per view, his own poses (arriving with suitcase and map) |
| `src/characters/mila/` | Mila: model and outfits, head art per view with long hair in two layers, her lying variant |
| `src/characters/lina/` | Lina: model with the everyday pinafore and the Lab coat, head art per view, her wrench and hands-on-cheeks poses |
| `src/characters/grandma/` | The Vó, the first adult: her own body (about 1.24× a kid, head about a third), head art per view with curls, bun, glasses on a chain and pearls, the nightgown, and her rounds, alert and fright poses with the flashlight |
| `src/characters/dad/` | The Dad, the second adult: his own stockier body (272 u), head art per view with spiky hair, sideburns and mustache, the striped blue pajama, and his bed and sofa poses for Madrugada |
| `src/characters/index.ts` | `CHARACTERS`: the registry the catalog and the tests loop over |
| `src/characters/sprites/` | Per-game sprite sets: which pose, expression and held object each texture key uses (`pajamaWar.ts`, `talentShow.ts`, `foodFight.ts`, `badIdeasLab.ts`, `operationRecess.ts`, `deadEndStreet.ts`, `downhillDerby.ts`, `pastBedtime.ts`, `offAirVacation.ts`) |
| `scripts/character-art/` | `npm run art:characters`: writes the game SVGs (own left-facing files, tight frames) and a generated manifest with frames, hand points and held-object anchors. Ao Vivo (`art:talent`) and Madrugada (`art:bedtime`) import their files from here inside their own art builds |
| `src/characters/catalog/` | Internal catalog (model sheet, expressions, poses, real scenes, validation) |
| `/dev/characters` | The catalog page. Development only: it returns 404 in production and is disallowed in robots. Sections: real scenes, Recreio how-to cards, Phaser demo, comparison with today's sprites, mirroring, model sheet, expressions, validation, poses |
| `src/characters/characters.test.ts` | Automated checks (validator + SVG export) |

Before drawing a recurring character anywhere, open `/dev/characters` and start from an existing pose. Never copy head or body paths into another file.

## Architecture

- **Head: drawn art, one per view** (`front`, `threeQuarter`, `profile`, `back`), in the original 200-unit head box. The head carries the identity, so it is drawn by hand once and only placed by the system. Profile and three-quarter are drawn facing right and mirrored for left.
- **Long hair has two layers.** `drawBack` (the hair that falls behind the shoulders) renders in the `hairBack` layer, behind the torso and arms; the fringe and front locks stay in the head. It is skipped when the body lies down, and a long-haired back view hides the collar (`coversCollar`).
- **Partial rendering.** `Figure` takes `only` (a list of layers), so a scene can draw the body behind a table and the arms after it (Mila's Lanche card).
- **Garments.** Besides shirt and trousers, an outfit can have a `gown` (a long A-line skirt from the waist with an optional dot pattern and a trim band at the hem), `pants.length: "shorts" | "bare"`, a `pinafore` (bib, straps and a skirt that follows the thighs), a `coat` (open front panels and tails; sleeves take the coat colour) and a `backPrint` (Déco's "404" on the back of his everyday tee, drawn only in back view). A shirt can carry vertical `stripes` that follow the torso (the Dad's pajama).
- **Face: generated features.** An expression is data (`eyes`, `brows`, `mouth`, `blush`, `sweat`), rendered from per-view anchors, so the same expression works in every view. Profile has its own feature shapes.
- **Body: rig with fixed lengths.** A pose is joint angles (or a reach target solved with two-bone IK). Segment lengths come from the model, so arms and legs cannot shrink or stretch; hands always come out of the sleeve; shoes always sit at the ankle.
- **Contacts place the body.** A `ground` pose is lowered until the support sole touches the floor; a `seat` pose puts the hip on the seat height. Nothing floats by accident.
- **Outfits are data.** Every kid shares one body (`KID_BODY`); Bruno's `school` and `pajama`, Déco's `everyday` (shorts, striped tee) and `pajama` only change colours and details. Shorts show skin from the thigh down; a shirt band follows the torso when it bends.
- **One source, two outputs.** React renders `Figure` inline (covers, how-to cards, cast cards). `figureSvg()` serializes the same tree to a standalone SVG string for Phaser textures or static files.

Trade-offs: the rig makes poses cheap and consistent, but very expressive acting (a throw with a twisting torso, squash and stretch) may still need a custom shape on top. Heads are not articulated, so a new view means drawing a new head once. Static export keeps game performance identical to today's SVG sprites.

## Units and scale

- **Model unit (u):** the kid is 200 u from sole to the top of the hair mass (the cowlick goes above).
- **Origin:** `(0, 0)` is the ground point under the pelvis; y grows downward, so the body lives in negative y.
- **Head:** 76 u (38% of the height). Eye line −157, chin −124, neck base −113.
- **Torso:** pelvis −62 to neck base −113 (51 u). Shirt hem 3 u above the pelvis, belt 5 u.
- **Arm:** upper 23 u, forearm 21 u, hand ×1.15. A hanging hand ends at crotch level.
- **Leg:** thigh 30 u, shin 25 u, ankle 7 u. Knee at −32.
- **Line:** outline 3 u everywhere (head strokes are 5 at head scale 0.613, which gives the same 3 u), inner details 2.4 u, fine details 1.5 u.
- **Frames:** `tall` and `tallBust` for adults (`tall` also holds a kid seated on the bike); `standard` (−110, −222, 220×232), `wide` for poses with the sword, `low` for lying, `bust` for portraits. Every frame of one animation uses the same frame so the origin never jumps.
- **Scale in a scene:** pass `height` in scene units. Match the head size of the other kids in the same scene: never visibly bigger or smaller.
- **Furniture:** a seat at 28 u keeps feet flat on the floor; anything higher leaves the feet hanging (allowed, reported by the validator).

## Views, sides and mirroring

- `facing: 1` looks to screen right. In profile and three-quarter, the **near** side is the character's right when facing right, and the left when facing left.
- Asymmetric details are defined by **body side**, not screen side. Bruno's pocket with pens is on his **left** chest: visible in front view (screen right), on the far half in three-quarter right, near half in three-quarter left, hidden in profile right and in back view.
- Heads may be mirrored, but asymmetric face details are placed by body side too: head art receives `facing` and draws them on the right cheek. Déco's bandage is on his **left** cheek: front view screen right; three-quarter right on the far cheek; three-quarter left on the near cheek; profile only when he looks left.
- Bodies are never mirrored with a transform: set `facing` and let the renderer place the side details. To turn a pose around, use `turnAround(pose)` (`canon/mirror.ts`):
  - a pose that **holds a prop** swaps near and far, so the prop stays in the same hand (Bruno's sword and Déco's pillow stay in the right hand);
  - a pose **without props**, or one that **touches the scene** (`reach` targets, `items` such as a suitcase standing on the floor), is mirrored geometrically: the arm in front stays in front.
- Games load the left-facing frames as their own textures instead of `flipX`.
- Shading: one flat shade tone on the far side (front view: screen right; profile: back edge). Mirroring flips it with the character.

## Depth order

Defaults per view (`DEFAULT_LAYERS` in `Figure.tsx`):

- front: legs, torso, head, collar, arms
- profile and three-quarter: far arm, far leg, near leg, torso, head, collar, near arm
- back: legs, arms, torso, head, collar

Arms are always drawn over the head, so a raised arm never disappears into the hair. A pose may override `layers` (for example the far arm in front of the torso when it holds the sword); say why in the pose.

## Holding objects

Props (`canon/props.tsx`) have a grip anchor at their origin and a `grip` kind:

- `fist` (sword, flashlight): hand palm, then the prop, then the fingers on top. The handle shows on both sides of the fist. The handle must cross the palm at 50°–130° to the forearm.
- `edge` (notebook, pillow, VHS tape): the prop first, then a big hand sitting on its edge.

A prop held by the hand moves with the hand. Never place a prop next to a hand and call it held.

The patrol bike (`canon/bike.tsx`) is a vehicle, not a held prop: it is drawn in parts (`back`, `mid`, `front` per view) that the exporter interleaves with the figure's layers, and the rider is posed from its geometry (`BIKE`): hip on the saddle, feet on the pedals by leg IK from the crank angle, hands reaching the grips. See `sprites/offAirVacation.ts` and `scripts/character-art/off-air-vacation.tsx`.

## Adding things

- **A pose:** shared poses go in `canon/poses.ts`; character poses go in `<id>/poses.ts`. Angles are in degrees (0 = straight down, +90 = forward, 180 = up); add a `contact` and a `frame`, list it in the character's pose array, open the catalog and run the tests. The tests check every pose in both facings. `head` can set its own `view`, a `tilt`, and `back: true` to look over the shoulder (the head faces the other way while the body keeps walking, as Bruno does on the Madrugada cover).
- **An object resting in the scene:** put it in `items` with its position, and make the hand `reach` its grip point (Déco's suitcase stands on the floor and his hand reaches the handle).
- **An expression:** the shared set is neutral, happy, angry, scared, sad, tired, surprised, celebrating, hurt, dizzy, defiant, grimace, watching, worried, smug, sneaky, holdingBreath, relieved, curious, puzzled, suspicious (half-closed eyes to the side, angry brows, flat mouth), satisfied (smiling closed eyes, small smile, blush, sweat), asleep (closed eyes, calm brows, small round mouth) and yawning (squeezed eyes, low brows, wide open mouth). `Figure` also takes `blink`, which closes the eyes over any expression (Bruno's heads support it), and `look`, a pupil offset that points the gaze in any direction over the expression (the Dad's startled and suspicious looks up, down, left and right). A face layout can set `browColor` (the Vó's brows match her white hair). Add one to `EXPRESSIONS` in `canon/face.tsx` using the existing eye, brow and mouth shapes. Add a new shape only when none fits, and draw it for front, three-quarter (via `sx`) and profile.
- **An outfit:** add it to the model's `outfits`; reuse palette colours from `src/lib/palette.ts`.
- **A character's look:** per-character expression tweaks live next to its head art (Déco's neutral face is his gap-toothed grin with cocky brows; `toothGap` and `browWidth` are face-layout options; the Dad sleeps with a closed mouth and gasps when startled, because a small open mouth under his mustache reads as a goatee).
- **A new character:** copy the head art from its current canonical head, draw the missing views in the same 200-unit box, reuse `KID_BODY` unless the character is meant to differ, add it to `CHARACTERS`, and add its comparison items and real scenes to the catalog. Déco took about one session this way.

## Validation

Automated (`npx vitest run src/characters`, also on the catalog page):

- segment lengths equal the model; foreshortening below 60% is flagged
- elbows and knees bend the natural way
- the support foot touches the ground; nothing goes through the floor; seated hips sit on the seat; the head never goes below the floor (the skull circle, or the real hair outline when the head art lists a `hull`, as Mila's profile does)
- held props use the right hand shape and grip angle
- every pose fits its frame
- a hand in front of the face is flagged (warning)
- all of the above in both facings
- every pose × outfit × expression exports an SVG that parses, with the frame's viewBox and no NaN or broken references

Visual (catalog toggles): guide lines and ruler, joint overlay, solid silhouette (does the pose read without detail?), face mask (is it still Bruno?), x-ray in the bed scene (do the hidden legs continue under the quilt?).

## Spotting a violation

An illustration breaks the contract when:

- the head is a copy-pasted path instead of `Figure`/the head art, or its size differs from 38% of the figure
- outlines on the body are thicker or thinner than on the head
- a limb is shorter or longer than its pair without a foreshortening reason
- a hand is a separate circle not attached to a sleeve, or uses another character's skin colour
- an object touches a hand without the fingers wrapping or sitting on it
- feet don't reach the floor or seat, or a body part is hidden only to avoid drawing it
- side details (pocket, emblem) jump sides when the character turns

## Migration

See `docs/characters/MIGRATION.md`: inventory, order (Déco, Mila, Lina), work package per character, the exporter, and adoption per game. Existing sprites stay until their game is touched.
