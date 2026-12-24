# CANAL 404

![Canal 404: a channel full of games](docs/screenshots/banner.webp)

A fictional 2000s cartoon channel went off the air, but its website still works. It has an illustrated broadcast room, an original cast, hidden secrets and nine complete browser games, in Brazilian Portuguese and in English.

**Play it:** [canal-404.marianacastro.dev](https://canal-404.marianacastro.dev) · [in English](https://canal-404.marianacastro.dev/en) · [live audience numbers](https://canal-404.marianacastro.dev/audience)

> This repository is a showcase, and the source code is private. If you would like to see the code, for example during a hiring process, [get in touch](#contact).

## Screenshots

### The portal

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/portal-home.webp" alt="Broadcast room with the TV, arcade cabinet, radio and the 404 mascot"></td>
    <td width="50%"><img src="docs/screenshots/portal-catalog.webp" alt="Game catalog with category filters and game cards"></td>
  </tr>
  <tr>
    <td align="center">Broadcast room</td>
    <td align="center">Game catalog</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/portal-characters.webp" alt="Character select with the channel cast"></td>
    <td width="50%"><img src="docs/screenshots/portal-extras.webp" alt="Extras page with posters, soundtracks, achievements, secrets and the board membership card"></td>
  </tr>
  <tr>
    <td align="center">Characters</td>
    <td align="center">Extras</td>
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

## The nine games

| Game | What it is |
| --- | --- |
| **Rua Sem Saída** | A slingshot physics puzzle in a grumpy neighbor's yard: nine levels in three acts. |
| **Laboratório de Péssimas Ideias** | Build silly machines out of ramps, springs, fans and conveyor belts. It is built to be played with a screen reader too. |
| **Guerra de Lanche** | A cafeteria food fight in 75-second rounds: throw, duck, and don't hit the lunch lady. |
| **Operação: Recreio** | A side-scrolling action platformer across four parts of the school, ending in a boss fight. |
| **Guerra do Pijama** | A three-way pillow fight in five arenas, against the computer or online with up to two friends. |
| **Férias Fora do Ar** | A top-down exploration adventure in a resort that kept running after the channel went off the air. It has two endings. |
| **Ladeira Abaixo** | Soapbox racing down neighborhood hills, with tricks, four carts and rivals that race recorded runs. |
| **Madrugada** | A turn-based stealth puzzle: sneak through the house at 3 a.m. without waking anyone. A solver proves that every part can be solved. |
| **Ao Vivo no 404** | A one-button rhythm game with six songs from the channel's own soundtrack, synthesized live. |

## How it's built

- Next.js (App Router), React and TypeScript
- Tailwind CSS 4
- Phaser 3 for the games, with Matter.js physics where a game needs it
- Hand-made SVG for every illustration
- Web Audio API for sound effects and live-synthesized music
- PostgreSQL with Prisma and zod for the scoreboard API
- A Node.js WebSocket server for online rooms
- Vitest and Playwright for tests

```mermaid
flowchart LR
  browser["Browser<br/>Next.js portal + Phaser games"]
  api["Scoreboard and metrics API<br/>Next.js route handlers"]
  db[("PostgreSQL")]
  rooms["Match server<br/>Node.js + WebSocket"]
  analytics["Cookieless analytics"]
  browser -->|"results, missions, daily counts"| api
  api --> db
  browser -->|"online rooms"| rooms
  browser -->|"anonymous events"| analytics
```

### Highlights

- **Games as modules.** Each game is a Phaser module that loads only on its play page. The portal mounts it through a small typed contract and handles everything around the match: the loading bar, intro, pause, results, saves, achievements, daily missions and the scoreboard.
- **Scoreboards without accounts.** Players pick a nickname, and the server checks every result before it reaches a board. A match counts only with a ticket the server signs when it starts. Several games run their rules as fixed-step, deterministic simulations outside Phaser. The browser and the server share these simulations, so the server can replay a run's inputs and get the same result.
- **Online rooms.** Guerra do Pijama has rooms for up to three friends. The match server runs the same game core as the browser, so it acts as the referee. Players who get knocked out stay on as the crowd, and per-address caps stop one machine from filling every room.
- **No audio files.** All sound effects and music are synthesized live with the Web Audio API. The rhythm game schedules every note on the audio clock and maps each tap to it from the event's timestamp, so players never have to calibrate.
- **Hand-drawn SVG, one cast.** Every illustration is hand-made SVG. Each character has one canonical drawing, and build scripts export it into every game's sprites, covers, how-to cards and share images. The cast looks the same everywhere.
- **Two languages.** Every page and game exists in Brazilian Portuguese at `/` and in English at `/en`. The copy is typed, and that includes the text drawn inside the art.
- **Privacy first.** Analytics are cookieless and send no personal identifiers. The public audience numbers come from the channel's own counter, which stores only daily totals. [How it counts, and what it can get wrong](docs/metrics.md).
- **Accessible.** Every object in the room is a real button or link. The games take keyboard, mouse and touch, and the site respects reduced motion. The Laboratório is built to be played with a screen reader and was tested in a VoiceOver session.
- **Installable.** The site can be installed on a phone's home screen as a web app. When a page can't load, it shows a "no signal" screen.
- **Saves that survive.** Progress stays on the device. Saves carry a version and are migrated, never silently thrown away. Scoreboard members also get a copy in the cloud and a recovery code that moves their progress to another phone.

### Testing

The test suite is small on purpose. It guards what breaks silently and costs a lot:

- saving and migrating progress;
- the server's result checks, including tampered and impossible results, ranking and tie-breaks;
- signed tickets and the daily mission calendar;
- concurrent submissions against a real PostgreSQL.

Playwright opens every game and starts, pauses and resumes it. It also plays a game on a phone and sends a run all the way to the board. Copy, timing, layout and balance are checked by playing, often by bots that play the games in a real browser. GitHub Actions runs the suite on every pull request.

## Contact

Canal 404 is made by Mariana Castro.

[GitHub](https://github.com/maricastroc) · [LinkedIn](https://www.linkedin.com/in/marianacastrorc/) · [marianacastro.dev](https://marianacastro.dev)

## License

All rights reserved. The art, characters, names, music and text shown here may not be copied, modified or redistributed without permission. See [LICENSE](LICENSE).
