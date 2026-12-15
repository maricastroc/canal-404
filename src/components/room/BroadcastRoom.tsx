"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { ChevronRightIcon, HeartIcon, Music2Icon, MusicIcon, SolidStarIcon } from "@/components/art/Icons";
import { Mascot404, type MascotExpression } from "@/components/mascot/Mascot404";
import { SpeechBubble } from "@/components/ui/SpeechBubble";
import { useLocale, useLocaleRouter } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import { countOf } from "@/i18n/format";
import { getAudio } from "@/lib/audio/engine";
import { useMusicState, useSound } from "@/lib/audio/hooks";
import { KARAOKE_SONG, TRACKS, trackText } from "@/lib/audio/tracks";
import { useHydrated, useProgress } from "@/lib/progress/hooks";
import { setSetting, unlockAchievement, unlockSecret } from "@/lib/progress/store";
import { PHOTO, SCENE, SPOTS, spotCenter, spotStyle, type Spot, type SpotName } from "./layout";
import { Arcade } from "./objects/Arcade";
import {
  BooksArt,
  CartridgesArt,
  CatArt,
  DrawingArt,
  CeilingLampArt,
  ControllersArt,
  HiddenCartArt,
  LAVA_PALETTES,
  LavaArt,
  LooseTapeArt,
  OnAirSign,
  PizzaArt,
  PlaneArt,
  PosterChaosArt,
  PhotoArt,
  PosterDreamArt,
  RadioArt,
  SkateArt,
  TrophyArt,
  VcrArt,
  VhsArt,
  WindowArt,
  type CatMood,
  type SkyPeriod,
} from "./objects/Decor";
import { Tv, type TvBadge } from "./objects/Tv";
import { channelOrder, CHANNELS, isRegularChannel, MISSION_CHANNEL, type ChannelId } from "./objects/TvChannels";
import { MissionOnAirProvider, type MissionOnAir } from "./MissionOnAir";
import { LAST_HOUR_MINUTES, missionChannelLine, missionGreeting, missionSignLine, newMissionLine, type MissionMoment } from "./missionLines";
import { isTape, TAPES, tapeById, tapeUnlocked, type TapeId } from "./objects/tapes";
import { TapeFlights, type Flight } from "./TapeFlights";
import { TapeShelf } from "./TapeShelf";
import { TvZoom } from "./TvZoom";
import { BroadcastProvider, type Broadcast } from "./tapes/broadcast";
import { useTapePlayback } from "./tapes/useTapePlayback";
import type { TapeCue } from "./tapes/vhs";
import { useSchedule } from "@/components/catalog/useSchedule";
import { missionPlace } from "@/components/missions/parts";
import { useMissionToday } from "@/lib/missions/hooks";
import { missionText } from "@/lib/missions/text";
import { PLAYABLE, type GameMeta, type GameSlug } from "@/games/registry";
import { bestRecord, plays, programOrder, unplayedGames } from "@/lib/schedule";
import { RoomBackdrop } from "./RoomBackdrop";
import { RoomButton, RoomLink } from "./RoomObject";
import { useMascotDirector } from "./useMascotDirector";
import { useLook, useLookStore, type LookStore } from "./lookStore";
import { unlockedTracks } from "@/lib/audio/unlocks";
import { seasonalLevel, seasonalPick } from "@/lib/seasons";
import { homeReady, watchHome } from "@/lib/funnel";
import { adSpotlight } from "./adSpotlight";

const FIRST_VISIT_GAME = "pajama-war";

const JOKE_FACES:("happy" | "wink" | "excited" | "confused" | "surprised")[] = ["happy", "wink", "confused", "excited", "surprised"];

const CART_TAGS = ["dead-end-street", "bad-ideas-lab"];

type TipId = "cartridges" | "tv" | "shelf" | "lamp" | "cat" | "plane" | "radio" | "pizza";

const TIPS: { id: TipId; spots: SpotName[] }[] = [
  { id: "cartridges", spots: ["cartridges"] },
  { id: "tv", spots: ["tv"] },
  { id: "shelf", spots: ["vhs", "vcr", "looseTape"] },
  { id: "lamp", spots: ["lamp"] },
  { id: "cat", spots: ["cat"] },
  { id: "plane", spots: ["plane"] },
  { id: "radio", spots: ["radio"] },
  { id: "pizza", spots: ["pizza"] },
];

const FIRST_TIP_MS = 20000;
const TIP_GAP_MS = 16000;
const TIP_LIMIT = 4;
const KARAOKE_MS = 22000;

const COPY = localized({
  "pt-BR": {
    jokes: [
      "Oi! Eu sou o 404. Igual ao erro, mas eu sei exatamente onde tô.",
      "Minha cabeça pega três canais e meio. O meio é só chiado.",
      "Sabe quando a TV volta a funcionar depois de um tapinha? Nem pense nisso.",
      "Um técnico colou dois olhos numa TV quebrada. Essa TV sou eu.",
      "Tô de fone porque a trilha do canal não para nunca. Nunca.",
    ],
    bookTips: [
      "Página 12: quanto mais você puxa pra trás, mais forte sai o lançamento.",
      "Página 31: o pato de borracha quica. Dá pra usar isso a seu favor.",
      "Página 47: quando estoura, o balão d'água molha e empurra tudo em volta.",
      "Página 88: o pneu é pesado e derruba pilhas inteiras.",
      "Última página: “Se der errado, a culpa é do Déco.” Assinado, Lina.",
    ],
    cartridges: {
      "dead-end-street": "Rua Sem Saída! Esse cartucho tá até gasto de tanto jogar.",
      "bad-ideas-lab": "Laboratório de Péssimas Ideias. A Lina jura que nenhuma máquina explodiu. Eu tenho minhas dúvidas.",
      "food-fight": "Guerra de Lanche! Acho que ainda tem pudim grudado nesse cartucho.",
      "operation-recess": "Operação: Recreio! Tem uma espadinha de papelão desenhada na etiqueta.",
      "pajama-war": "Guerra do Pijama. Depois desse jogo, nunca mais olhei pra um travesseiro do mesmo jeito.",
      "off-air-vacation": "Férias Fora do Ar! Até hoje sai areia desse cartucho.",
      "downhill-derby": "Ladeira Abaixo! Como é que alguém deixa marca de pneu num cartucho?",
      "past-bedtime": "Madrugada. Escreveram NÃO APAGAR na etiqueta, bem miudinho, pra não acordar ninguém.",
      "talent-show": "Ao Vivo no 404! Tem até um ingresso do show colado atrás.",
    } satisfies Record<GameSlug, string>,
    cartridgeUnplayed: (line: string) => `${line} Esse você ainda não jogou!`,
    mysteryWarm: "Esse aqui não tem nome, mas tá quentinho. Será que é porque você jogou todos os jogos?",
    mysteryCold: "Esse aqui não tem nome. Às vezes ele esquenta sozinho.",
    periods: {
      morning: "Bom dia! Aqui dentro parece que é sempre sábado de manhã.",
      afternoon: "Já é de tarde? Perdi a noção do tempo aqui dentro.",
      dusk: "O dia tá acabando lá fora. Por aqui, ainda dá pra jogar.",
      night: "Já é noite? Dá tempo de mais uma partida.",
    } as Record<SkyPeriod, string>,
    greetNew: (games: number, mission: boolean) =>
      `Oi! Eu sou o 404. Quer jogar? Escolhe um dos ${games} jogos no Fliperama ou aperta ${mission ? "JOGAR MISSÃO" : "JOGAR AGORA"} na TV. E fica à vontade pra mexer nas coisas!`,
    greetUnplayed: (title: string) => `Olha quem voltou! Você ainda não jogou ${title}. Coloquei ele na TV pra você!`,
    greetBest: (title: string) => `Você voltou! Seu melhor resultado foi em ${title}. Será que hoje sai recorde novo?`,
    greetBack: "Oi, de novo! Bora jogar?",
    greetChristmas: (track: string) => `Olha quem voltou! Tem especial de Natal na TV: ${track}!`,
    missionOffAir: (number: string) => `Canal ${number}: a Missão 404 tá fora do ar agora.`,
    barsLine: (number: string) => `Canal ${number}. Fora do ar, como sempre.`,
    cartoonLine: (number: string) => `Canal ${number}! Olha, sou eu! Esse episódio ficou bom, né?`,
    newLine: (number: string, title: string, tagline: string) => `Canal ${number}: ${title}! Esse você ainda não jogou. ${tagline}`,
    christmasLine: (number: string, title: string) => `Canal ${number}: ${title}, especial de Natal! Dá pra jogar mesmo sem ter liberado o resto.`,
    rerunLine: (number: string, title: string, tagline: string) => `Canal ${number}: ${title}. ${tagline}`,
    lostChannel: "Peraí... eu não lembro de ter colocado esse canal na programação.",
    typedChannel: "Você digitou 404? Ué... a TV entendeu!",
    launchPlay: "Bora jogar! Pega o controle!",
    launchGo: "Bora lá!",
    coin: "Ficha inserida! Qual vai ser o jogo?",
    trophyRecord: (score: number, title: string) => `Seu recorde: ${countOf(score, ["ponto", "pontos"], "pt-BR")} em ${title}!`,
    trophy: "Melhor Canal de 2004! Bora ver os placares.",
    radioOff: "Pronto. Um pouco de silêncio. Estranho, né?",
    radioOn: (title: string) => `Rádio 404 no ar! Agora tocando: ${title}.`,
    station: (station: string, title: string, locked: number) =>
      `${station}: ${title}.${locked > 0 ? ` Ainda ${locked > 1 ? `faltam ${locked} estações` : "falta 1 estação"} pra liberar.` : ""}`,
    lightsOff: "Ei! Quem apagou a luz? Peraí... tem alguma coisa escrita na parede.",
    wallSpoken: "Na parede, brilhando: “O canal nunca saiu do ar.”",
    lightsOn: "Ah, bem melhor!",
    plane: "Olha só! Ainda voa!",
    catPurr: "Olha só, ele tá ronronando! Normalmente só com atum.",
    catFirst: "Esse é o Pixel. A sala é dele, eu só trabalho aqui.",
    catAgain: "Ele ainda tá decidindo se gosta de você.",
    pizzaOpen: ["NÃO COME ISSO! Essa pizza tá aí desde 2004!", "Continua lá. Eu também tô impressionado.", "Você tá esperando que ela melhore?"],
    pizzaClosed: "Ufa. Obrigado.",
    dizzy: "Calma! Até minha antena tá tonta!",
    hatJoke: "Papai Noel não pensou nos robôs quando inventou esse gorro.",
    windowLabel: "Janela: ver como está o céu lá fora",
    windowHint: "Lá fora é a mesma hora que aí.",
    planeLabel: "Aviãozinho pendurado no teto",
    planeHint: "Um aviãozinho pendurado no teto.",
    chaosLabel: "Pôster: Caos faz parte da programação",
    chaosHint: "O lema oficial do canal. Tá até no contrato.",
    chaosBack: "Pronto. Ninguém vai notar.",
    chaosNote: "Opa! Tem um bilhete aqui atrás: “Pôsteres pra baixar nos Extras.”",
    dreamLabel: "Pôster: Sonhe, jogue, invente, repita",
    dreamHint: "Sonhe. Jogue. Invente. Repita. A ordem é por sua conta.",
    dreamLine: "Sonhe, jogue, invente, repita. A Lina pintou isso com a tinta que sobrou da parede.",
    drawingLabel: "Desenho da Lina colado na parede",
    drawingHint: "Um desenho da Lina, de quando ela tinha 8 anos.",
    drawingLine: "A Lina diz que esse sou eu. Parece uma geladeira feliz, mas eu adoro esse desenho.",
    signDoneLabel: (title: string) => `Placa NO AR: Missão 404 de hoje cumprida, ${title}. Ver na TV`,
    signLabel: (title: string) => `Placa NO AR: ver a Missão 404 de hoje na TV, ${title}`,
    signDoneHint: "Missão de hoje cumprida! Clica pra conferir.",
    signHint: "Clica pra ver a missão de hoje na TV.",
    trophyLabel: "Troféu de 2004: abrir o quadro dos campeões no fliperama de recordes",
    trophyHint: "Melhor Canal de 2004! Clica pra ver o quadro dos campeões.",
    lampOffLabel: "Puxar a cordinha da luminária para apagar a luz",
    lampOnLabel: "Puxar a cordinha da luminária para acender a luz",
    lampOffHint: "Puxa a cordinha pra apagar a luz.",
    lampOnHint: "Puxa a cordinha pra acender a luz.",
    radioOffLabel: "Rádio 404: desligar a música",
    radioOnLabel: "Rádio 404: ligar a música",
    radioOffHint: "Clica pra desligar o rádio.",
    radioOnHint: "Liga o rádio pra ouvir a trilha do canal.",
    stationLabel: "Trocar a estação do rádio",
    stationButton: "Estação",
    lavaLabel: "Lâmpada de lava: trocar de cor",
    lavaHint: "Lâmpada de lava. Clica pra trocar a cor.",
    lavaLines: ["Mudou de cor! Gostei dessa.", "Dá pra ficar olhando pra isso por horas.", "Essa cor combina com o meu chiado."],
    shelfLabel: "Estante de fitas VHS: escolher uma fita",
    shelfPlayingHint: (label: string) => `Agora passando: ${label}. Quer assistir outra?`,
    shelfHint: "Escolhe uma fita pra assistir.",
    vcrEjectLabel: (label: string) => `Videocassete: ejetar a fita ${label}`,
    vcrEmptyLabel: "Videocassete vazio: abrir a estante de fitas",
    vcrEjectHint: "Clica pra ejetar a fita.",
    vcrEmptyHint: "O videocassete tá vazio. Clica pra escolher uma fita.",
    looseTapeLabel: (label: string) => `Fita do Bruno em cima do videocassete, ${label}: colocar pra tocar`,
    looseTapeHint: "A fita que o Bruno gravou de madrugada.",
    mascotLabel: "404, o mascote do canal",
    hiddenLabel: "Cantinho escuro entre a planta e o pufe",
    hiddenLine: "Ué, um cartucho dourado? Tem meu nome nele! Desde quando eu tenho um cartucho?",
    catLabel: "Pixel, o gato do pufe: fazer carinho",
    catHints: {
      sleep: "Shhh. O Pixel tá dormindo. Ou fingindo.",
      awake: "O Pixel acordou. Será que ele deixa fazer carinho?",
      purr: "O Pixel tá ronronando.",
    } as Record<CatMood, string>,
    pizzaCloseLabel: "Fechar a caixa de pizza",
    pizzaOpenLabel: "Abrir a caixa de pizza",
    pizzaHint: "Há quanto tempo essa pizza tá aí?",
    controllersLabel: "Controles de videogame",
    controllersHint: "Dois controles. Um deles tem um botão meio grudento.",
    controllersLines: ["O segundo controle sempre sobra pra visita.", "Esse botão tá grudento desde que derrubaram suco de uva nele."],
    cartridgesLabel: "Cartuchos de jogos: trocar o jogo da TV",
    cartridgesHint: "Clica nos cartuchos pra trocar o jogo da TV.",
    skateLabel: "Skate do Déco",
    skateHint: "O skate do Déco. Tem mais adesivo que rodinha.",
    skateLines: ["Esse skate já desceu a Rua Sem Saída 47 vezes. Subir, que é bom, nenhuma.", "Tá encostado desde que o Déco montou o Relâmpago de Madeira."],
    booksLabel: "Manual de Engenhocas: ler uma dica de Rua Sem Saída",
    booksHint: "Manual de Engenhocas, vol. 3. Tem dicas pra Rua Sem Saída.",
    wall: "O CANAL NUNCA SAIU DO AR",
    tips: {
      cartridges: "Sabia que os cartuchos do tapete trocam o jogo da TV? Experimenta!",
      tv: "O botão redondo da TV troca de canal. Dá uma olhada na programação!",
      shelf: "Já deu uma olhada nas fitas embaixo da TV?",
      lamp: "A cordinha da luminária funciona de verdade, sabia?",
      cat: "O Pixel tá ali no pufe. Ele gosta de carinho, quando tá de bom humor.",
      plane: "Aquele aviãozinho tá pendurado no teto há tanto tempo... será que ainda voa?",
      radio: "Já ouviu a Rádio 404? Fica ali em cima da cômoda.",
      pizza: "Tá vendo aquela caixa de pizza? Eu deixaria fechada.",
    } as Record<TipId, string>,
  },
  en: {
    jokes: [
      "Hi! I'm 404. Like the error, except I know exactly where I am.",
      "My head gets three and a half channels. The half is just static.",
      "You know how a TV starts working again after a little smack? Don't even think about it.",
      "A technician once stuck two eyes on a broken TV. That TV is me.",
      "I wear headphones because the channel's theme never stops. Ever.",
    ],
    bookTips: [
      "Page 12: the farther you pull back, the harder the launch.",
      "Page 31: the rubber duck bounces. Use that to your advantage.",
      "Page 47: when it pops, the water balloon soaks and shoves everything around it.",
      "Page 88: the tire is heavy. It knocks over whole stacks.",
      "Last page: “If it goes wrong, blame Déco.” Signed, Lina.",
    ],
    cartridges: {
      "dead-end-street": "Dead End Street! This cartridge is worn out from all the playing.",
      "bad-ideas-lab": "Bad Ideas Lab. Lina swears no machine ever exploded. I have my doubts.",
      "food-fight": "Food Fight! I think there's still pudding stuck to this one.",
      "operation-recess": "Operation: Recess! There's a little cardboard sword drawn on the label.",
      "pajama-war": "Pajama War. After this game, I never looked at a pillow the same way again.",
      "off-air-vacation": "Off-Air Vacation! Sand still comes out of this cartridge.",
      "downhill-derby": "Downhill Derby! How does anyone leave a tire mark on a cartridge?",
      "past-bedtime": "Past Bedtime. Someone wrote DO NOT ERASE on the label, really tiny, so nobody would wake up.",
      "talent-show": "Live on 404! There's even a ticket from the show taped to the back.",
    },
    cartridgeUnplayed: (line: string) => `${line} You haven't played this one yet!`,
    mysteryWarm: "This one has no name, but it's warm. Could it be because you've played every game?",
    mysteryCold: "This one has no name. Sometimes it warms up on its own.",
    periods: {
      morning: "Good morning! In here it always feels like Saturday morning.",
      afternoon: "Afternoon already? I lose track of time in here.",
      dusk: "The day's ending out there. In here, there's still time to play.",
      night: "Night already? There's time for one more game.",
    },
    greetNew: (games: number, mission: boolean) =>
      `Hi! I'm 404. Want to play? Pick one of the ${games} games in the Arcade, or hit ${mission ? "PLAY MISSION" : "PLAY NOW"} on the TV. And feel free to poke around!`,
    greetUnplayed: (title: string) => `Look who's back! You haven't played ${title} yet. I put it on the TV for you!`,
    greetBest: (title: string) => `You're back! Your best result was in ${title}. Could today be a new record?`,
    greetBack: "Hi again! Want to play?",
    greetChristmas: (track: string) => `Look who's back! There's a Christmas special on TV: ${track}!`,
    missionOffAir: (number: string) => `Channel ${number}: Mission 404 is off the air right now.`,
    barsLine: (number: string) => `Channel ${number}. Off the air, as usual.`,
    cartoonLine: (number: string) => `Channel ${number}! Hey, that's me! Good episode, right?`,
    newLine: (number: string, title: string, tagline: string) => `Channel ${number}: ${title}! You haven't played this one yet. ${tagline}`,
    christmasLine: (number: string, title: string) => `Channel ${number}: ${title}, Christmas special! You can play it even before unlocking the rest.`,
    rerunLine: (number: string, title: string, tagline: string) => `Channel ${number}: ${title}. ${tagline}`,
    lostChannel: "Wait... I don't remember putting this channel on the schedule.",
    typedChannel: "You typed 404? Huh... the TV understood!",
    launchPlay: "Let's play! Grab the controller!",
    launchGo: "Let's go!",
    coin: "Coin in! Which game will it be?",
    trophyRecord: (score: number, title: string) => `Your record: ${countOf(score, ["point", "points"], "en")} in ${title}!`,
    trophy: "Best Channel of 2004! Let's see the boards.",
    radioOff: "There. A little silence. Weird, right?",
    radioOn: (title: string) => `Radio 404 is on! Now playing: ${title}.`,
    station: (station: string, title: string, locked: number) =>
      `${station}: ${title}.${locked > 0 ? ` ${locked > 1 ? `${locked} more stations` : "1 more station"} to unlock.` : ""}`,
    lightsOff: "Hey! Who turned off the lights? Wait... there's something written on the wall.",
    wallSpoken: "Glowing on the wall: “The channel never went off the air.”",
    lightsOn: "Ah, much better!",
    plane: "Look at that! It still flies!",
    catPurr: "Look, he's purring! Usually that takes tuna.",
    catFirst: "This is Pixel. It's his room. I just work here.",
    catAgain: "He's still deciding whether he likes you.",
    pizzaOpen: ["DON'T EAT THAT! That pizza's been there since 2004!", "Still there. I'm impressed too.", "Are you waiting for it to get better?"],
    pizzaClosed: "Phew. Thank you.",
    dizzy: "Easy! Even my antenna's dizzy!",
    hatJoke: "Santa didn't think about robots when he invented this hat.",
    windowLabel: "Window: see what the sky looks like outside",
    windowHint: "It's the same time out there as where you are.",
    planeLabel: "Little plane hanging from the ceiling",
    planeHint: "A little plane hanging from the ceiling.",
    chaosLabel: "Poster: Chaos is part of the programming",
    chaosHint: "The channel's official motto. It's even in the contract.",
    chaosBack: "There. Nobody will notice.",
    chaosNote: "Oh! There's a note back here: “Posters to download in Extras.”",
    dreamLabel: "Poster: Dream, play, invent, repeat",
    dreamHint: "Dream. Play. Invent. Repeat. Any order you like.",
    dreamLine: "Dream, play, invent, repeat. Lina painted it with the paint left over from the wall.",
    drawingLabel: "Lina's drawing taped to the wall",
    drawingHint: "A drawing Lina made when she was 8.",
    drawingLine: "Lina says this is me. It looks like a happy fridge, but I love this drawing.",
    signDoneLabel: (title: string) => `ON AIR sign: today's Mission 404 is complete, ${title}. See it on TV`,
    signLabel: (title: string) => `ON AIR sign: see today's Mission 404 on TV, ${title}`,
    signDoneHint: "Today's mission is done! Click to check it out.",
    signHint: "Click to see today's mission on the TV.",
    trophyLabel: "2004 trophy: open the hall of champions in the Record arcade",
    trophyHint: "Best Channel of 2004! Click to see the hall of champions.",
    lampOffLabel: "Pull the lamp cord to turn off the light",
    lampOnLabel: "Pull the lamp cord to turn on the light",
    lampOffHint: "Pull the cord to turn off the light.",
    lampOnHint: "Pull the cord to turn on the light.",
    radioOffLabel: "Radio 404: turn off the music",
    radioOnLabel: "Radio 404: turn on the music",
    radioOffHint: "Click to turn off the radio.",
    radioOnHint: "Turn on the radio to hear the channel's soundtrack.",
    stationLabel: "Change the radio station",
    stationButton: "Station",
    lavaLabel: "Lava lamp: change color",
    lavaHint: "Lava lamp. Click to change the color.",
    lavaLines: ["New color! I like this one.", "You could stare at this for hours.", "This color matches my static."],
    shelfLabel: "VHS tape shelf: pick a tape",
    shelfPlayingHint: (label: string) => `Now playing: ${label}. Want to watch another one?`,
    shelfHint: "Pick a tape to watch.",
    vcrEjectLabel: (label: string) => `VCR: eject the ${label} tape`,
    vcrEmptyLabel: "Empty VCR: open the tape shelf",
    vcrEjectHint: "Click to eject the tape.",
    vcrEmptyHint: "The VCR is empty. Click to pick a tape.",
    looseTapeLabel: (label: string) => `Bruno's tape on top of the VCR, ${label}: play it`,
    looseTapeHint: "The tape Bruno recorded in the middle of the night.",
    mascotLabel: "404, the channel's mascot",
    hiddenLabel: "Dark corner between the plant and the beanbag",
    hiddenLine: "Huh, a golden cartridge? It has my name on it! Since when do I have a cartridge?",
    catLabel: "Pixel, the beanbag cat: pet him",
    catHints: {
      sleep: "Shhh. Pixel is sleeping. Or pretending.",
      awake: "Pixel's awake. Maybe he'll let you pet him?",
      purr: "Pixel is purring.",
    },
    pizzaCloseLabel: "Close the pizza box",
    pizzaOpenLabel: "Open the pizza box",
    pizzaHint: "How long has that pizza been there?",
    controllersLabel: "Video game controllers",
    controllersHint: "Two controllers. One of them has a slightly sticky button.",
    controllersLines: ["The second controller always ends up with the guest.", "This button's been sticky ever since someone spilled grape juice on it."],
    cartridgesLabel: "Game cartridges: change the game on the TV",
    cartridgesHint: "Click the cartridges to change the game on the TV.",
    skateLabel: "Déco's skateboard",
    skateHint: "Déco's skateboard. More stickers than wheels.",
    skateLines: ["This skateboard has gone down Dead End Street 47 times. Back up? Not once.", "It's been parked ever since Déco built the Wooden Lightning."],
    booksLabel: "Gadget Manual: read a Dead End Street tip",
    booksHint: "Gadget Manual, vol. 3. It has tips for Dead End Street.",
    wall: "THE CHANNEL NEVER WENT OFF THE AIR",
    tips: {
      cartridges: "Did you know the cartridges on the rug change the game on the TV? Try one!",
      tv: "The round knob on the TV changes the channel. Have a look at the lineup!",
      shelf: "Have you checked out the tapes under the TV?",
      lamp: "That lamp cord actually works, you know.",
      cat: "Pixel's over there on the beanbag. He likes being petted, when he's in a good mood.",
      plane: "That little plane's been hanging up there for so long... does it still fly?",
      radio: "Have you heard Radio 404? It's right there on the dresser.",
      pizza: "See that pizza box? I'd leave it closed.",
    },
  },
});

function periodFor(hour: number): SkyPeriod {
  if (hour >= 6 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 19) return "dusk";
  return "night";
}

function WatchingMascot({ store, ...props }: Omit<ComponentProps<typeof Mascot404>, "look"> & { store: LookStore }) {
  return <Mascot404 {...props} look={useLook(store)} />;
}

export function BroadcastRoom() {
  const router = useLocaleRouter();
  const locale = useLocale();
  const copy = COPY[locale];
  const channels = CHANNELS[locale];
  const reduced = useReducedMotion();
  const hydrated = useHydrated();
  const ad = useMemo(() => (hydrated ? adSpotlight(window.location.search) : null), [hydrated]);
  const progress = useProgress();
  const returningVisitor = progress.visits > 1;
  const specialLevel = useCallback(
    (game: GameMeta) => ((ad?.plain && game.slug === ad.game) || (!returningVisitor && game.slug === FIRST_VISIT_GAME) ? -1 : seasonalLevel(game.levels)),
    [ad, returningVisitor],
  );
  const { play, hover } = useSound();
  const music = useMusicState();
  const radioOn = music.playing && music.trackId !== KARAOKE_SONG.id;
  const director = useMascotDirector();
  const dockTarget = hydrated ? document.getElementById("mascot-dock") : null;
  const { say, emote, setHint, poke, skip, quiet } = director;

  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const look = useLookStore();
  const [wiggle, setWiggle] = useState(0);
  const pokes = useRef<number[]>([]);

  const schedule = useSchedule();
  const festive = schedule.hydrated && PLAYABLE.some((game) => seasonalLevel(game.levels) >= 0);
  const missionFeed = useMissionToday();
  const missionData = missionFeed.status === "ready" ? missionFeed.data : null;
  const missionOffset = missionFeed.offset;
  const onAir = useMemo<MissionOnAir | null>(
    () => (missionData ? { view: missionData.mission, state: missionData.you?.state ?? "new", best: missionData.you?.best ?? null, offset: missionOffset } : null),
    [missionData, missionOffset],
  );
  const order = useMemo(() => channelOrder(Boolean(onAir)), [onAir]);
  const momentOf = useCallback((): MissionMoment | null => {
    if (!onAir) return null;
    const left = Date.parse(onAir.view.endsAt) - (Date.now() + onAir.offset);
    return { title: missionText(onAir.view, locale).title, game: missionPlace(onAir.view, locale).game, state: onAir.state, minutesLeft: Math.max(1, Math.ceil(left / 60_000)), position: onAir.best?.position ?? null };
  }, [locale, onAir]);
  const [missionWaitOver, setMissionWaitOver] = useState(false);
  const missionSettled = missionFeed.status !== "loading" || missionWaitOver;
  const greetTimers = useRef<number[]>([]);
  const missionDay = useRef<string | null>(null);
  const [channel, setChannel] = useState<ChannelId>(PLAYABLE[0].slug);
  const [lastRegular, setLastRegular] = useState<ChannelId>(PLAYABLE[0].slug);
  const tuned = useRef(false);
  const [switching, setSwitching] = useState(false);
  const [shelfOpen, setShelfOpen] = useState(false);
  const [shelfOrigin, setShelfOrigin] = useState<DOMRect | null>(null);
  const shelfButton = useRef<HTMLButtonElement>(null);
  const [since, setSince] = useState(0);
  const [take, setTake] = useState(0);
  const [rewinding, setRewinding] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const tvScreen = useRef<HTMLDivElement>(null);
  const zoomButton = useRef<HTMLButtonElement>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const flightId = useRef(0);
  const [vcrBump, setVcrBump] = useState(0);
  const said = useRef(new Set<string>());
  const rotations = useRef(new Map<string, number>());
  const [osd, setOsd] = useState(false);
  const [knobAngle, setKnobAngle] = useState(0);
  const [flash, setFlash] = useState(false);
  const turns = useRef(0);
  const zaps = useRef<number[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const onTv = useRef<ChannelId>(channel);

  useEffect(() => {
    onTv.current = channel;
  }, [channel]);

  const markSeen = useCallback(
    (id: ChannelId) => {
      const slug = channels[id]?.game?.slug;
      if (!slug) return;
      setSeen((list) => (list.includes(slug) ? list : list.length + 1 >= PLAYABLE.length ? [slug] : [...list, slug]));
    },
    [channels],
  );

  const [lightsOn, setLightsOn] = useState(true);
  const [lava, setLava] = useState(0);
  const [flying, setFlying] = useState(false);
  const [catMood, setCatMood] = useState<CatMood>("sleep");
  const catPets = useRef(0);
  const catTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pizzaOpen, setPizzaOpen] = useState(false);
  const [peeled, setPeeled] = useState(false);
  const [shine, setShine] = useState(false);
  const [arcadeActive, setArcadeActive] = useState(false);
  const [rumble, setRumble] = useState(false);
  const [cartsShuffle, setCartsShuffle] = useState(0);
  const [hiddenFound, setHiddenFound] = useState(false);
  const [skating, setSkating] = useState(0);
  const counters = useRef({ joke: 0, book: 0, cart: 0, skate: 0, lava: 0, controllers: 0, pizza: 0 });
  const [period, setPeriod] = useState<SkyPeriod>("afternoon");
  const greeted = useRef(false);

  useEffect(() => {
    const update = () => setPeriod(periodFor(new Date().getHours()));
    update();
    const id = window.setInterval(update, 60000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => watchHome(), []);

  useEffect(() => {
    if (!schedule.hydrated || !(ad || missionSettled)) return;
    homeReady();
    if (tuned.current) return;
    tuned.current = true;
    const returning = progress.visits > 1;
    const best = !onAir && returning && unplayedGames(progress, locale).length === 0 ? bestRecord(progress, locale) : null;
    const featured = returning ? seasonalPick(PLAYABLE, (game, level) => Boolean(progress.games[game.slug]?.levels?.[level])) : PLAYABLE.find((game) => game.slug === FIRST_VISIT_GAME);
    const start = ad?.game ?? featured?.slug ?? (onAir ? MISSION_CHANNEL : (best?.game.slug ?? schedule.next()?.game.slug ?? PLAYABLE[0].slug));
    setChannel(start);
    setLastRegular(start);
    markSeen(start);
  }, [ad, schedule, missionSettled, onAir, markSeen, progress, locale]);

  useEffect(() => {
    const wait = window.setTimeout(() => setMissionWaitOver(true), 2500);
    const timers = greetTimers.current;
    return () => {
      window.clearTimeout(wait);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const lookAtSpot = useCallback((spot: Spot) => {
    const target = spotCenter(spot);
    const origin = spotCenter(SPOTS.mascot);
    const dx = (target.x - origin.x) / 500;
    const dy = (target.y - origin.y) / 360;
    look.set(dx, dy);
  }, [look]);

  useEffect(() => {
    if (!hydrated || greeted.current || !missionSettled) return;
    greeted.current = true;
    const mission = momentOf();
    const returning = progress.visits > 1;
    const unplayed = unplayedGames(progress, locale);
    const best = bestRecord(progress, locale);
    const text = () => {
      const game = channels[onTv.current]?.game;
      const special = game?.levels?.[specialLevel(game)];
      return !returning
        ? copy.greetNew(PLAYABLE.length, onTv.current === MISSION_CHANNEL)
        : game && special
          ? copy.greetChristmas(special.title)
          : unplayed.length > 0 && unplayed.length < PLAYABLE.length
          ? copy.greetUnplayed((schedule.next()?.game ?? unplayed[0]).title)
          : unplayed.length === 0 && best
            ? copy.greetBest(best.game.title)
            : copy.greetBack;
    };
    greetTimers.current.push(
      window.setTimeout(() => {
        if (returning && mission) say({ ...missionGreeting(mission, locale, onTv.current === MISSION_CHANNEL), duration: 9000, announce: false, skippable: true });
        else say({ text: text(), expression: returning ? "happy" : "excited", duration: 9000, announce: false, skippable: true });
        if (!returning) lookAtSpot(SPOTS.arcade);
        poke();
      }, 450),
    );
    if (!returning && mission) greetTimers.current.push(window.setTimeout(() => say({ ...missionGreeting(mission, locale, onTv.current === MISSION_CHANNEL), duration: 7000, announce: false, skippable: true }), 9700));
  }, [channels, copy, hydrated, locale, lookAtSpot, missionSettled, momentOf, progress, schedule, say, specialLevel, poke]);

  useEffect(() => {
    if (!onAir) return;
    const previous = missionDay.current;
    missionDay.current = onAir.view.day;
    if (previous && previous !== onAir.view.day) {
      const moment = momentOf();
      if (moment) say({ ...newMissionLine(moment, locale), duration: 6000 });
    }
  }, [locale, onAir, momentOf, say]);

  useEffect(() => {
    if (!onAir || onAir.state === "completed") return;
    const wait = Date.parse(onAir.view.endsAt) - (Date.now() + onAir.offset) - LAST_HOUR_MINUTES * 60_000;
    if (wait <= 0 || wait > 2 ** 31 - 1) return;
    const id = window.setTimeout(() => {
      const moment = momentOf();
      if (moment && moment.state !== "completed") say({ ...missionGreeting(moment, locale, onTv.current === MISSION_CHANNEL), duration: 7000 });
    }, wait);
    return () => window.clearTimeout(id);
  }, [locale, onAir, momentOf, say]);

  const quietFocus = useRef(false);

  const restoreFocus = useCallback((target: HTMLElement | null) => {
    quietFocus.current = true;
    target?.focus({ preventScroll: true });
    quietFocus.current = false;
  }, []);

  const onHint = useCallback(
    (text: string | null, spot: Spot) => {
      if (text && quietFocus.current) return;
      setHint(text);
      if (text) lookAtSpot(spot);
    },
    [lookAtSpot, setHint],
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const scene = sceneRef.current;
        if (!scene) return;
        const rect = scene.getBoundingClientRect();
        const center = spotCenter(SPOTS.mascot);
        const cx = rect.left + (center.x / SCENE.w) * rect.width;
        const cy = rect.top + (center.y / SCENE.h) * rect.height;
        const dx = (event.clientX - cx) / (rect.width * 0.32);
        const dy = (event.clientY - cy) / (rect.height * 0.4);
        look.set(dx, dy);
      });
      poke();
    };
    const onDown = (event: PointerEvent) => {
      skip();
      onMove(event);
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerdown", onDown);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerdown", onDown);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [look, poke, skip]);

  const tuneTo = useCallback(
    (next: ChannelId, opts: { quiet?: boolean } = {}) => {
      tuned.current = true;
      setSwitching(true);
      setOsd(true);
      if (!opts.quiet) play("static");
      window.setTimeout(() => {
        setChannel(next);
        markSeen(next);
        setSince(performance.now());
        setTake(0);
        setSwitching(false);
      }, reduced ? 0 : 280);
      window.setTimeout(() => setOsd(false), 1800);
    },
    [markSeen, play, reduced],
  );

  const badgeFor = useCallback(
    (id: ChannelId): TvBadge => {
      const game = channels[id]?.game;
      if (!game) return null;
      if (specialLevel(game) >= 0) return "christmas";
      return schedule.state(game) === "unplayed" ? "new" : null;
    },
    [channels, schedule, specialLevel],
  );

  const channelLine = useCallback(
    (id: ChannelId) => {
      const info = channels[id];
      const game = info?.game;
      if (!game) {
        if (id === MISSION_CHANNEL) {
          const moment = momentOf();
          return moment ? missionChannelLine(moment, info.number, locale) : copy.missionOffAir(info.number);
        }
        if (id === "bars") return copy.barsLine(info.number);
        if (id === "cartoon") return copy.cartoonLine(info.number);
        return info?.name ?? "";
      }
      const badge = badgeFor(id);
      if (badge === "new") return copy.newLine(info.number, game.title, game.tagline);
      if (badge === "christmas") return copy.christmasLine(info.number, game.title);
      return copy.rerunLine(info.number, game.title, game.tagline);
    },
    [badgeFor, channels, copy, locale, momentOf],
  );

  const handleKnob = useCallback(() => {
    poke();
    if (isTape(channel)) {
      play("tapeOut");
      if (!reduced) {
        flightId.current += 1;
        const id = flightId.current;
        setFlights((list) => [...list, { id, tape: channel, to: "shelf", delay: 0 }]);
      }
    }
    turns.current += 1;
    setKnobAngle((a) => a + 45);
    const now = Date.now();
    zaps.current = [...zaps.current.filter((t) => now - t < 8000), now];
    if (zaps.current.length >= 5) unlockAchievement("channel-surfer");
    let next: ChannelId;
    if (turns.current % 9 === 8) {
      next = "lost";
    } else {
      const base = isRegularChannel(channel, order) ? channel : lastRegular;
      next = order[(order.indexOf(base) + 1) % order.length];
      setLastRegular(next);
    }
    tuneTo(next);
    if (next === "lost") {
      unlockSecret("lost-channel");
      say({ text: copy.lostChannel, expression: "surprised", duration: 6500 });
    } else {
      say({ text: channelLine(next), expression: next === "bars" ? "confused" : badgeFor(next) === "new" ? "excited" : "happy", duration: 4200 });
    }
  }, [badgeFor, channel, channelLine, copy, lastRegular, order, play, poke, reduced, say, tuneTo]);

  const handleSign = useCallback(() => {
    const moment = momentOf();
    if (!moment) return;
    poke();
    play("tvOn");
    setKnobAngle((a) => a + 45);
    setLastRegular(MISSION_CHANNEL);
    tuneTo(MISSION_CHANNEL);
    say({ ...missionSignLine(moment, locale), duration: 4600 });
  }, [locale, momentOf, play, poke, say, tuneTo]);

  const suggestion = useMemo(() => {
    const current = channel === MISSION_CHANNEL ? onAir?.view.game : channels[channel]?.game?.slug;
    const skip = current ? [current] : [];
    const fresh = schedule.next([...skip, ...seen]);
    return fresh && !skip.includes(fresh.game.slug) && !seen.includes(fresh.game.slug) ? fresh : schedule.next(skip);
  }, [channel, channels, onAir, schedule, seen]);

  const tuneSuggestion = useCallback(() => {
    if (!suggestion) return;
    poke();
    setKnobAngle((a) => a + 45);
    setLastRegular(suggestion.game.slug);
    tuneTo(suggestion.game.slug);
    say({ text: channelLine(suggestion.game.slug), expression: suggestion.reason === "unplayed" ? "excited" : "happy", duration: 4200 });
  }, [channelLine, poke, say, suggestion, tuneTo]);

  const records = useMemo(() => (hydrated ? bestRecord(progress, locale) : null), [hydrated, locale, progress]);
  const playedCarts = useMemo(
    () => (hydrated ? [...CART_TAGS.map((slug) => plays(progress, slug) > 0), unplayedGames(progress, locale).length === 0] : [false, false, false]),
    [hydrated, locale, progress],
  );
  const nextCartridge = useCallback((): { line: string; slug: GameSlug | null } => {
    const games = programOrder(progress, locale);
    let index = counters.current.cart++ % (games.length + 1);
    if (index < games.length && games[index].slug === channel) index = counters.current.cart++ % (games.length + 1);
    if (index === games.length) {
      return { line: playedCarts[2] ? copy.mysteryWarm : copy.mysteryCold, slug: null };
    }
    const slug = games[index].slug as GameSlug;
    const line = copy.cartridges[slug];
    return { line: hydrated && plays(progress, slug) === 0 ? copy.cartridgeUnplayed(line) : line, slug };
  }, [channel, copy, hydrated, locale, playedCarts, progress]);

  useEffect(() => {
    let buffer = "";
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (!/^[0-9]$/.test(event.key)) return;
      buffer = (buffer + event.key).slice(-3);
      if (buffer === "404") {
        buffer = "";
        tuneTo("lost");
        unlockSecret("lost-channel");
        say({ text: copy.typedChannel, expression: "surprised", duration: 6000 });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [copy, say, tuneTo]);

  const launch = useCallback(
    (href: string, isPlay: boolean) => {
      play(isPlay ? "tvOn" : "confirm");
      if (reduced) {
        router.push(href);
        return;
      }
      setFlash(true);
      say({ text: isPlay ? copy.launchPlay : copy.launchGo, expression: "excited", duration: 2000, announce: false });
      window.setTimeout(() => router.push(href), 320);
    },
    [copy, play, reduced, router, say],
  );

  const handleArcade = useCallback(() => {
    play("coin");
    setArcadeActive(true);
    say({ text: copy.coin, expression: "excited", duration: 2000, announce: false });
    window.setTimeout(() => router.push("/games"), reduced ? 0 : 480);
  }, [copy, play, reduced, router, say]);

  const handleTrophy = useCallback(() => {
    play("achievement");
    setShine(true);
    say({
      text: records ? copy.trophyRecord(records.score, records.game.title) : copy.trophy,
      expression: "excited",
      duration: 2000,
      announce: false,
    });
    window.setTimeout(() => router.push("/records"), reduced ? 0 : 520);
  }, [copy, play, reduced, records, router, say]);

  const tracks = useMemo(() => unlockedTracks(progress), [progress]);

  const rouseCat = useCallback((ms: number | null) => {
    if (catTimer.current) clearTimeout(catTimer.current);
    catTimer.current = null;
    setCatMood((mood) => (mood === "purr" ? mood : "awake"));
    if (ms !== null) catTimer.current = setTimeout(() => setCatMood("sleep"), ms);
  }, []);

  const toggleRadio = useCallback(() => {
    poke();
    const engine = getAudio();
    if (radioOn) {
      engine.stopMusic();
      play("toggleOff");
      say({ text: copy.radioOff, expression: "neutral", duration: 4200 });
      return;
    }
    const id = tracks.some((t) => t.id === progress.settings.track) ? progress.settings.track : "theme";
    play("toggleOn");
    engine.startMusic(id);
    rouseCat(2600);
    unlockAchievement("radio-on");
    const track = TRACKS.find((t) => t.id === id);
    say({ text: copy.radioOn(track ? trackText(track.id, locale).title : ""), expression: "happy", duration: 4200 });
  }, [copy, locale, radioOn, play, poke, progress.settings.track, rouseCat, say, tracks]);

  const nextStation = useCallback(() => {
    poke();
    const index = tracks.findIndex((t) => t.id === music.trackId);
    const next = tracks[(index + 1) % tracks.length];
    play("static", { volume: 0.6 });
    getAudio().startMusic(next.id);
    setSetting("track", next.id);
    const locked = TRACKS.length - tracks.length;
    say({
      text: copy.station(next.station, trackText(next.id, locale).title, locked),
      expression: "wink",
      duration: 4200,
    });
  }, [copy, locale, music.trackId, play, poke, say, tracks]);

  const handleLamp = useCallback(() => {
    poke();
    play("chain");
    const next = !lightsOn;
    setLightsOn(next);
    rouseCat(next ? 1600 : null);
    if (!next) {
      unlockSecret("blackout");
      say({ text: copy.lightsOff, spoken: `${copy.lightsOff} ${copy.wallSpoken}`, expression: "surprised", duration: 6200 });
    } else {
      say({ text: copy.lightsOn, expression: "happy", duration: 2600 });
    }
  }, [copy, lightsOn, play, poke, rouseCat, say]);

  const handlePlane = useCallback(() => {
    poke();
    if (flying) return;
    play("engine");
    setFlying(true);
    unlockSecret("plane");
    say({ text: copy.plane, expression: "excited", duration: 4000 });
    window.setTimeout(() => setFlying(false), reduced ? 400 : 3200);
  }, [copy, flying, play, poke, reduced, say]);

  const handleCat = useCallback(() => {
    poke();
    if (catTimer.current) clearTimeout(catTimer.current);
    catPets.current += 1;
    if (catPets.current >= 3) {
      setCatMood("purr");
      play("purr");
      unlockSecret("cat");
      say({ text: copy.catPurr, expression: "love", duration: 5000 });
      catPets.current = 0;
    } else {
      setCatMood("awake");
      play("meow");
      say({
        text: catPets.current === 1 ? copy.catFirst : copy.catAgain,
        expression: "wink",
        duration: 3800,
      });
    }
    catTimer.current = setTimeout(() => setCatMood("sleep"), 6500);
  }, [copy, play, poke, say]);

  const handlePizza = useCallback(() => {
    poke();
    const next = !pizzaOpen;
    setPizzaOpen(next);
    play(next ? "lidCreak" : "thud");
    if (next) {
      window.setTimeout(() => play("fly"), 300);
      unlockSecret("pizza");
      say({ text: copy.pizzaOpen[counters.current.pizza++ % copy.pizzaOpen.length], expression: "sad", duration: 5000 });
    } else {
      say({ text: copy.pizzaClosed, expression: "happy", duration: 2400 });
    }
  }, [copy, pizzaOpen, play, poke, say]);

  const handleMascot = useCallback(() => {
    const now = Date.now();
    pokes.current = [...pokes.current.filter((t) => now - t < 4000), now];
    setWiggle((w) => w + 1);
    if (pokes.current.length >= 7) {
      pokes.current = [];
      play("dizzy");
      unlockSecret("poke");
      say({ text: copy.dizzy, expression: "dizzy", duration: 4800 });
      poke();
      return;
    }
    play("boing", { pitch: 1 + pokes.current.length * 0.08 });
    const jokes = copy.jokes.map((text, i) => ({ text, expression: JOKE_FACES[i] }));
    if (festive) jokes.splice(1, 0, { text: copy.hatJoke, expression: "wink" });
    const joke = jokes[counters.current.joke % jokes.length];
    counters.current.joke += 1;
    say({ text: joke.text, expression: joke.expression, duration: 4600 });
    poke();
  }, [copy, festive, play, poke, say]);

  const playing = isTape(channel) ? channel : null;

  const sayOnce = useCallback(
    (key: string, text: string, expression: MascotExpression, duration = 4600) => {
      if (said.current.has(key)) {
        emote(expression);
        return;
      }
      said.current.add(key);
      say({ text, expression, duration });
    },
    [emote, say],
  );

  const touched = useRef(new Set<string>());
  const tipped = useRef(new Set<TipId>());
  const tipTimer = useRef(0);
  const tipBlocked = useRef(false);
  const giveTip = useRef(() => {});

  useEffect(() => {
    tipBlocked.current = shelfOpen || zoomed || Boolean(playing);
  }, [shelfOpen, zoomed, playing]);

  const scheduleTip = useCallback((wait: number) => {
    window.clearTimeout(tipTimer.current);
    tipTimer.current = window.setTimeout(() => giveTip.current(), wait);
  }, []);

  useEffect(() => {
    giveTip.current = () => {
      if (tipped.current.size >= TIP_LIMIT) return;
      if (tipBlocked.current || !quiet()) {
        scheduleTip(6000);
        return;
      }
      const tip = TIPS.find((t) => !tipped.current.has(t.id) && !t.spots.some((spot) => touched.current.has(spot)));
      if (!tip) return;
      tipped.current.add(tip.id);
      lookAtSpot(SPOTS[tip.spots[0]]);
      say({ text: copy.tips[tip.id], expression: "wink", duration: 6500, skippable: true });
      scheduleTip(TIP_GAP_MS);
    };
  }, [copy, lookAtSpot, quiet, say, scheduleTip]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onClick = (event: MouseEvent) => {
      const name = (event.target as Element | null)?.closest?.("[data-spot]")?.getAttribute("data-spot");
      if (name) touched.current.add(name);
      scheduleTip(TIP_GAP_MS);
    };
    stage.addEventListener("click", onClick, true);
    scheduleTip(FIRST_TIP_MS);
    return () => {
      stage.removeEventListener("click", onClick, true);
      window.clearTimeout(tipTimer.current);
    };
  }, [scheduleTip]);

  const flyTape = useCallback((tape: TapeId, to: Flight["to"], delay = 0) => {
    flightId.current += 1;
    const flight = { id: flightId.current, tape, to, delay };
    setFlights((list) => [...list.filter((f) => f.tape !== tape), flight]);
  }, []);

  const startTape = useCallback(
    (id: TapeId) => {
      play("tapeIn");
      setVcrBump((n) => n + 1);
      tuneTo(id, { quiet: true });
      if (id === "tape-karaoke") rouseCat(KARAOKE_MS);
      const tape = tapeById(id, locale);
      const mood: MascotExpression = id === "tape" ? "surprised" : id === "tape-resort" ? "confused" : id === "tape-karaoke" ? "wink" : "excited";
      sayOnce(`insert:${id}`, tape.insertLine, mood, 5200);
    },
    [locale, play, rouseCat, sayOnce, tuneTo],
  );

  const landTape = useCallback(
    (flight: Flight) => {
      setFlights((list) => list.filter((f) => f.id !== flight.id));
      if (flight.to === "vcr") startTape(flight.tape);
    },
    [startTape],
  );

  const openShelf = useCallback(() => {
    tuned.current = true;
    poke();
    play("whoosh", { volume: 0.35 });
    setShelfOrigin(shelfButton.current?.getBoundingClientRect() ?? null);
    setShelfOpen(true);
  }, [play, poke]);

  const closeShelf = useCallback(() => {
    setShelfOpen(false);
    window.setTimeout(() => restoreFocus(shelfButton.current), 0);
  }, [restoreFocus]);

  const dismissShelf = useCallback(() => {
    play("whoosh", { volume: 0.22, pitch: 0.8 });
    closeShelf();
  }, [closeShelf, play]);

  const insertTape = useCallback(
    (id: TapeId) => {
      tuned.current = true;
      closeShelf();
      poke();
      play("pop", { volume: 0.5 });
      if (reduced) {
        startTape(id);
        return;
      }
      if (playing) {
        play("tapeOut");
        flyTape(playing, "shelf");
      }
      flyTape(id, "vcr", playing ? 0.22 : 0.12);
    },
    [closeShelf, flyTape, play, playing, poke, reduced, startTape],
  );

  const ejectTape = useCallback(
    (auto = false) => {
      if (!playing) return;
      poke();
      play("tapeOut");
      if (!reduced) flyTape(playing, "shelf");
      setVcrBump((n) => n + 1);
      tuneTo(lastRegular, { quiet: true });
      if (!auto) sayOnce(`eject:${playing}`, tapeById(playing, locale).ejectLine, "wink", 3400);
    },
    [flyTape, lastRegular, locale, play, playing, poke, reduced, sayOnce, tuneTo],
  );

  const replay = useCallback(() => {
    poke();
    play("static", { volume: 0.4 });
    setRewinding(true);
    window.setTimeout(() => {
      setSince(performance.now());
      setTake((n) => n + 1);
      setRewinding(false);
    }, reduced ? 0 : 520);
  }, [play, poke, reduced]);

  const onCue = useCallback(
    (cue: TapeCue, tape: TapeId) => {
      if (cue.sound) play(cue.sound, { volume: 0.5 });
      if (cue.mascot) {
        const { expression } = cue.mascot;
        const line = cue.mascot.line?.[locale];
        const key = `cue:${tape}:${cue.at}`;
        if (Array.isArray(line)) {
          const turn = rotations.current.get(key) ?? 0;
          rotations.current.set(key, turn + 1);
          say({ text: line[turn % line.length], expression, duration: 4200 });
        } else if (line) {
          sayOnce(key, line, expression, 4600);
        } else {
          emote(expression);
        }
      }
      if (cue.eject && tape === "tape") unlockSecret("tape");
      if (cue.eject) ejectTape(true);
    },
    [ejectTape, emote, locale, play, say, sayOnce],
  );

  useTapePlayback(playing, since, take, onCue);

  const openZoom = useCallback(() => {
    tuned.current = true;
    poke();
    play("whoosh", { volume: 0.3, pitch: 1.15 });
    setZoomed(true);
  }, [play, poke]);

  const closeZoom = useCallback(() => {
    setZoomed(false);
    window.setTimeout(() => restoreFocus(zoomButton.current), 0);
  }, [restoreFocus]);

  const tvOrigin = useCallback(() => tvScreen.current?.getBoundingClientRect() ?? null, []);

  const broadcast = useMemo<Broadcast>(() => ({ since, take, zoomed, replay }), [since, take, zoomed, replay]);
  const away = useMemo(() => flights.map((f) => f.tape), [flights]);
  const vcrTape = playing && !flights.some((f) => f.tape === playing && f.to === "shelf") ? playing : null;
  const shelfTapes = useMemo(() => TAPES[locale].filter((tape) => tapeUnlocked(tape.id, progress)), [locale, progress]);
  const looseTape = hydrated ? (shelfTapes.find((tape) => tape.loose && tape.id !== playing && !away.includes(tape.id)) ?? null) : null;

  const say2 = useCallback(
    (text: string, expression: Parameters<typeof say>[0]["expression"] = "happy", sound: Parameters<typeof play>[0] = "click") => {
      poke();
      play(sound);
      say({ text, expression, duration: 4600 });
    },
    [play, poke, say],
  );

  const bubbleText = director.hint ?? director.line?.text ?? null;
  const expression = director.hint && !director.line ? "neutral" : director.expression;

  const [sceneSize, setSceneSize] = useState({ w: 1600, h: 900, bleed: 0 });

  useEffect(() => {
    if (lightsOn) return;
    const measure = () => {
      const rect = sceneRef.current?.getBoundingClientRect();
      const bleed = window.matchMedia("(min-width: 80rem)").matches ? 2400 : 0;
      if (rect) setSceneSize({ w: rect.width, h: rect.height, bleed });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [lightsOn]);

  const BLEED = sceneSize.bleed;
  const lightsMask = useMemo(() => {
    const sx = sceneSize.w / SCENE.w;
    const sy = sceneSize.h / SCENE.h;
    const holes = [
      [SPOTS.tv.x + 200, SPOTS.tv.y + 180, 300],
      [SPOTS.arcade.x + 140, SPOTS.arcade.y + 170, 230],
      [SPOTS.lava.x + 28, SPOTS.lava.y + 80, 150],
      [SPOTS.cat.x + 96, SPOTS.cat.y + 66, 70],
      [SPOTS.radio.x + 120, SPOTS.radio.y + 60, radioOn ? 130 : 0],
      [SPOTS.onAir.x + 75, SPOTS.onAir.y + 36, radioOn ? 110 : 0],
    ].filter(([, , r]) => r > 0);
    return holes
      .map(
        ([x, y, r]) =>
          `radial-gradient(ellipse ${Math.round(r * sx)}px ${Math.round(r * sy)}px at ${Math.round(BLEED + x * sx)}px ${Math.round(BLEED + y * sy)}px, transparent 25%, black 100%)`,
      )
      .join(", ");
  }, [radioOn, sceneSize, BLEED]);

  return (
    <BroadcastProvider value={broadcast}>
    <MissionOnAirProvider value={onAir}>
    <div ref={stageRef} className="on-dark relative isolate h-full w-full">
      <div ref={sceneRef} className="room-scene relative mx-auto">
        <RoomBackdrop className="pointer-events-none absolute inset-0 h-full w-full" />
        <TapeFlights flights={flights} onLand={landTape} />

        <RoomButton
          spot={SPOTS.window}
          label={copy.windowLabel}
          hint={copy.windowHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={() => say2(copy.periods[period], "happy", "page")}
          z={5}
        >
          <WindowArt period={period} />
        </RoomButton>

        <RoomButton
          spot={SPOTS.posterChaos}
          label={copy.chaosLabel}
          hint={copy.chaosHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={() => {
            setPeeled((p) => !p);
            say2(peeled ? copy.chaosBack : copy.chaosNote, "wink", "page");
          }}
          z={6}
        >
          <PosterChaosArt peeled={peeled} />
        </RoomButton>

        <RoomButton
          spot={SPOTS.plane}
          label={copy.planeLabel}
          hint={copy.planeHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={handlePlane}
          className={flying ? "[animation:plane-loop_3.2s_ease-in-out_both]" : ""}
          z={flying ? 45 : 14}
        >
          <PlaneArt flying={flying} />
        </RoomButton>

        <RoomButton
          spot={SPOTS.lamp}
          label={lightsOn ? copy.lampOffLabel : copy.lampOnLabel}
          pressed={!lightsOn}
          hint={lightsOn ? copy.lampOffHint : copy.lampOnHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={handleLamp}
          z={30}
        >
          <CeilingLampArt on={lightsOn} />
        </RoomButton>

        <RoomButton
          spot={SPOTS.radio}
          label={radioOn ? copy.radioOffLabel : copy.radioOnLabel}
          pressed={radioOn}
          hint={radioOn ? copy.radioOffHint : copy.radioOnHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={toggleRadio}
          z={16}
        >
          <RadioArt on={radioOn} />
        </RoomButton>

        {radioOn && (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute z-[17] flex items-end gap-[6%] overflow-hidden rounded-[3px] px-[2%]"
              style={{
                left: `${((SPOTS.radio.x + 88) / SCENE.w) * 100}%`,
                top: `${((SPOTS.radio.y + 48) / SCENE.h) * 100}%`,
                width: `${(60 / SCENE.w) * 100}%`,
                height: `${(22 / SCENE.h) * 100}%`,
              }}
            >
              {[0.1, 0.5, 0.25, 0.7, 0.35, 0.6].map((d) => (
                <span
                  key={d}
                  className="h-full flex-1 origin-bottom bg-ink"
                  style={{ animation: `eq 0.7s ease-in-out ${-d}s infinite` }}
                />
              ))}
            </div>
            <div aria-hidden className="pointer-events-none absolute z-[17]" style={spotStyle({ x: SPOTS.radio.x + 20, y: SPOTS.radio.y - 30, w: 60, h: 60 })}>
              {[MusicIcon, Music2Icon, MusicIcon].map((Note, i) => (
                <span
                  key={i}
                  className="absolute bottom-0 text-sun"
                  style={{ left: `${i * 30}%`, animation: `note-float 2.4s ease-out ${i * 0.8}s infinite` }}
                >
                  <Note className="size-[clamp(14px,1.6vw,26px)] drop-shadow-[2px_2px_0_#1d1830]" />
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={nextStation}
              onPointerEnter={(e) => e.pointerType === "mouse" && hover()}
              aria-label={copy.stationLabel}
              className="press absolute z-[18] flex -rotate-6 items-center gap-[0.2em] whitespace-nowrap rounded-lg border-[3px] border-ink bg-sun px-[0.6em] py-[0.2em] font-display text-[clamp(10px,0.85vw,14px)] leading-tight text-ink shadow-[var(--shadow-ink-sm)]"
              style={{
                left: `${((SPOTS.radio.x - 6) / SCENE.w) * 100}%`,
                top: `${((SPOTS.radio.y - 4) / SCENE.h) * 100}%`,
              }}
            >
              {copy.stationButton}
              <ChevronRightIcon className="size-[1.1em]" />
            </button>
          </>
        )}

        <RoomButton
          spot={SPOTS.lava}
          label={copy.lavaLabel}
          hint={copy.lavaHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={() => {
            setLava((v) => v + 1);
            say2(copy.lavaLines[counters.current.lava++ % copy.lavaLines.length], "happy", "pop");
          }}
          z={15}
          className={lightsOn ? "" : "drop-shadow-[0_0_24px_var(--lava-glow)]"}
        >
          <span className="block h-full w-full" style={{ ["--lava-glow" as string]: LAVA_PALETTES[lava % LAVA_PALETTES.length].glow }}>
            <LavaArt palette={lava} />
          </span>
        </RoomButton>

        <RoomButton
          spot={SPOTS.hiddenCart}
          label={copy.hiddenLabel}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={() => {
            setHiddenFound(true);
            unlockSecret("cartridge");
            say2(copy.hiddenLine, "excited", "coin");
          }}
          z={17}
          className={hiddenFound ? "[&_svg]:-translate-y-2" : ""}
        >
          <HiddenCartArt />
        </RoomButton>

        <RoomButton
          spot={SPOTS.cat}
          label={copy.catLabel}
          hint={copy.catHints[catMood]}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={handleCat}
          z={18}
        >
          <CatArt mood={catMood} />
        </RoomButton>

        {catMood === "sleep" && (
          <div aria-hidden className="pointer-events-none absolute z-[19]" style={spotStyle({ x: SPOTS.cat.x + 150, y: SPOTS.cat.y - 10, w: 60, h: 60 })}>
            {["z", "Z", "z"].map((z, i) => (
              <span
                key={i}
                className="absolute font-display text-[clamp(12px,1.3vw,22px)] text-cream"
                style={{ left: `${i * 22}%`, bottom: `${i * 12}%`, animation: `zzz 3s ease-out ${i}s infinite`, textShadow: "2px 2px 0 #1d1830" }}
              >
                {z}
              </span>
            ))}
          </div>
        )}

        {catMood === "purr" && (
          <div aria-hidden className="pointer-events-none absolute z-[19]" style={spotStyle({ x: SPOTS.cat.x + 70, y: SPOTS.cat.y - 30, w: 80, h: 60 })}>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="absolute bottom-0 text-tomato"
                style={{ left: `${i * 34}%`, animation: `heart-up 1.6s ease-out ${i * 0.4}s infinite` }}
              >
                <HeartIcon className="size-[clamp(12px,1.4vw,24px)] drop-shadow-[2px_2px_0_#1d1830]" />
              </span>
            ))}
          </div>
        )}

        <RoomButton
          spot={SPOTS.mascot}
          label={copy.mascotLabel}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={handleMascot}
          z={20}
          hit="box"
          className="[&>span]:!translate-y-0 [&>span]:!drop-shadow-none"
        >
          <span className="block h-full w-full" style={{ animation: "peek-bob 5s ease-in-out infinite", transformOrigin: "50% 91%" }}>
            <WatchingMascot store={look} pose="peek" expression={expression} wiggle={wiggle} hat={festive} className="h-full w-full" />
          </span>
        </RoomButton>

        <Tv
          screenRef={tvScreen}
          zoomButtonRef={zoomButton}
          zoomed={zoomed}
          onZoom={openZoom}
          rewinding={rewinding}
          channel={channel}
          badge={badgeFor(channel)}
          next={
            !playing && suggestion && channels[suggestion.game.slug] && (channels[channel]?.game || channel === MISSION_CHANNEL)
              ? { number: channels[suggestion.game.slug].number, name: channels[suggestion.game.slug].name, onTune: tuneSuggestion }
              : null
          }
          switching={switching}
          osd={osd}
          knobAngle={knobAngle}
          flash={flash}
          onKnob={handleKnob}
          onLaunch={launch}
          onHint={onHint}
          onHoverSound={hover}
        />

        <RoomButton
          spot={SPOTS.vcr}
          label={playing ? copy.vcrEjectLabel(tapeById(playing, locale).label) : copy.vcrEmptyLabel}
          hasPopup={playing ? undefined : "dialog"}
          hint={playing ? copy.vcrEjectHint : copy.vcrEmptyHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={playing ? () => ejectTape() : openShelf}
          hit="box"
          z={11}
        >
          <span key={vcrBump} className="block h-full w-full" style={vcrBump ? { animation: "vcr-clunk 0.26s ease-out" } : undefined}>
            <VcrArt playing={vcrTape} />
          </span>
        </RoomButton>

        {looseTape && (
          <RoomButton
            spot={SPOTS.looseTape}
            label={copy.looseTapeLabel(looseTape.label)}
            hint={copy.looseTapeHint}
            onHint={onHint}
            onHoverSound={hover}
            onActivate={() => insertTape(looseTape.id)}
            z={12}
          >
            <LooseTapeArt tape={looseTape} />
          </RoomButton>
        )}

        <RoomButton
          ref={shelfButton}
          spot={SPOTS.vhs}
          label={copy.shelfLabel}
          hasPopup="dialog"
          hint={playing ? copy.shelfPlayingHint(tapeById(playing, locale).label) : copy.shelfHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={openShelf}
          z={13}
        >
          <VhsArt missing={[...(playing ? [playing] : []), ...away]} />
        </RoomButton>

        <RoomButton
          spot={SPOTS.pizza}
          label={pizzaOpen ? copy.pizzaCloseLabel : copy.pizzaOpenLabel}
          pressed={pizzaOpen}
          hint={copy.pizzaHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={handlePizza}
          z={19}
        >
          <PizzaArt open={pizzaOpen} />
        </RoomButton>

        <RoomButton
          spot={SPOTS.controllers}
          label={copy.controllersLabel}
          hint={copy.controllersHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={() => {
            setRumble(true);
            window.setTimeout(() => setRumble(false), 500);
            say2(copy.controllersLines[counters.current.controllers++ % copy.controllersLines.length], "wink", "rumble");
          }}
          z={19}
          className={rumble ? "[&>span]:[animation:shake_0.25s_linear_2]" : ""}
        >
          <ControllersArt />
        </RoomButton>

        <RoomButton
          spot={SPOTS.cartridges}
          label={copy.cartridgesLabel}
          hint={copy.cartridgesHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={() => {
            setCartsShuffle((n) => n + 1);
            const cart = nextCartridge();
            say2(cart.line, "happy", "click");
            if (cart.slug && !playing) {
              setKnobAngle((a) => a + 45);
              setLastRegular(cart.slug);
              tuneTo(cart.slug);
            }
          }}
          z={19}
        >
          <span key={cartsShuffle} className="block h-full w-full" style={{ animation: cartsShuffle ? "hop 0.4s ease-out" : undefined }}>
            <CartridgesArt lit={playedCarts} />
          </span>
        </RoomButton>

        <RoomButton
          spot={SPOTS.books}
          label={copy.booksLabel}
          hint={copy.booksHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={() => say2(copy.bookTips[counters.current.book++ % copy.bookTips.length], "happy", "page")}
          z={18}
        >
          <BooksArt />
        </RoomButton>

        {onAir ? (
          <RoomButton
            spot={SPOTS.onAir}
            label={onAir.state === "completed" ? copy.signDoneLabel(missionText(onAir.view, locale).title) : copy.signLabel(missionText(onAir.view, locale).title)}
            hint={onAir.state === "completed" ? copy.signDoneHint : copy.signHint}
            onHint={onHint}
            onHoverSound={hover}
            onActivate={handleSign}
            z={7}
          >
            <OnAirSign lit={radioOn || onAir.state !== "completed"} mission={onAir.state === "completed" ? "done" : "live"} />
          </RoomButton>
        ) : (
          <div aria-hidden className="pointer-events-none absolute z-[6]" style={spotStyle(SPOTS.onAir)}>
            <OnAirSign lit={radioOn} />
          </div>
        )}

        <RoomLink
          spot={SPOTS.trophy}
          href="/records"
          label={copy.trophyLabel}
          hint={copy.trophyHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={handleTrophy}
          z={7}
        >
          <TrophyArt shine={shine} record={Boolean(records)} />
        </RoomLink>

        <Arcade active={arcadeActive} onActivate={handleArcade} onHint={onHint} onHoverSound={hover} />

        <RoomButton
          spot={SPOTS.posterDream}
          label={copy.dreamLabel}
          hint={copy.dreamHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={() => say2(copy.dreamLine, "happy", "page")}
          z={6}
        >
          <PosterDreamArt />
        </RoomButton>

        <RoomButton
          spot={SPOTS.drawing}
          label={copy.drawingLabel}
          hint={copy.drawingHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={() => say2(copy.drawingLine, "love", "page")}
          z={6}
        >
          <DrawingArt />
        </RoomButton>
        <div aria-hidden className="pointer-events-none absolute z-[7]" style={spotStyle(PHOTO)}>
          <PhotoArt />
        </div>

        <RoomButton
          spot={SPOTS.skate}
          label={copy.skateLabel}
          hint={copy.skateHint}
          onHint={onHint}
          onHoverSound={hover}
          onActivate={() => {
            setSkating((n) => n + 1);
            say2(copy.skateLines[counters.current.skate++ % copy.skateLines.length], "wink", "whoosh");
          }}
          z={21}
        >
          <span key={skating} className="block h-full w-full" style={{ animation: skating ? "skate-roll 0.9s cubic-bezier(.3,.7,.4,1)" : undefined }}>
            <SkateArt />
          </span>
        </RoomButton>

        <div
          aria-hidden
          className="pointer-events-none absolute z-[60] transition-opacity duration-500"
          style={{
            inset: -BLEED,
            bottom: BLEED ? -BLEED : "min(0px, calc(var(--scene-h) - 100cqh))",
            opacity: lightsOn ? 0 : 1,
            background: "rgba(14, 10, 32, 0.8)",
            WebkitMaskImage: lightsOn ? undefined : lightsMask,
            maskImage: lightsOn ? undefined : lightsMask,
            WebkitMaskComposite: "source-in",
            maskComposite: "intersect",
          }}
        />
        {!lightsOn && (
          <div aria-hidden className="pointer-events-none absolute inset-0 z-[61]">
            <p
              className="absolute -rotate-3 text-center font-display leading-tight text-[#b7ff8a]"
              style={{
                left: `${(330 / SCENE.w) * 100}%`,
                top: `${(36 / SCENE.h) * 100}%`,
                width: `${(380 / SCENE.w) * 100}%`,
                fontSize: "clamp(12px, 1.5vw, 26px)",
                textShadow: "0 0 10px rgba(183,255,138,.9), 0 0 24px rgba(183,255,138,.6)",
                animation: "glow-pulse 2.4s ease-in-out infinite",
              }}
            >
              {copy.wall}
            </p>
            {[
              [480, 70],
              [1060, 140],
              [210, 470],
              [1500, 420],
              [700, 30],
              [1350, 30],
            ].map(([x, y]) => (
              <span
                key={`${x}-${y}`}
                className="absolute text-[#b7ff8a]"
                style={{ left: `${(x / SCENE.w) * 100}%`, top: `${(y / SCENE.h) * 100}%` }}
              >
                <SolidStarIcon className="size-[clamp(10px,1.2vw,20px)] drop-shadow-[0_0_8px_rgba(183,255,138,.9)]" />
              </span>
            ))}
          </div>
        )}

        <AnimatePresence>
          {bubbleText && (
            <motion.div
              key={director.hint ? "hint" : `line-${director.lineKey}`}
              initial={{ opacity: 0, scale: 0.7, x: -16 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ type: "spring", stiffness: 500, damping: 28 }}
              className="pointer-events-none absolute z-[70] hidden origin-left flat:block xl:block"
              style={{
                left: `${((SPOTS.mascot.x + SPOTS.mascot.w + 6) / SCENE.w) * 100}%`,
                top: `${((SPOTS.mascot.y + 4) / SCENE.h) * 100}%`,
                width: "clamp(200px, 19%, 330px)",
              }}
              aria-hidden
            >
              <SpeechBubble tail="left" className="font-hand text-[clamp(15px,1.1vw,21px)] leading-snug">
                {bubbleText}
              </SpeechBubble>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {dockTarget &&
        createPortal(
          <div className="pointer-events-none flex items-end gap-2.5" aria-hidden>
            <div className="-ml-1 -mr-2 shrink-0 overflow-hidden pl-1 pr-2 pt-3">
              <motion.div
                initial={false}
                animate={{ y: bubbleText ? "0%" : "112%" }}
                transition={reduced ? { duration: 0 } : bubbleText ? { type: "spring", stiffness: 520, damping: 22 } : { duration: 0.22, ease: "easeIn" }}
                className="w-16 drop-shadow-[2px_3px_0_#1d1830]"
              >
                <WatchingMascot store={look} pose="peek" expression={expression} wiggle={wiggle} hat={festive} className="w-full" />
              </motion.div>
            </div>
            <AnimatePresence mode="wait">
              {bubbleText && (
                <motion.div
                  key={director.hint ? "hint" : `line-${director.lineKey}`}
                  initial={{ opacity: 0, y: 10, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30, delay: 0.06 }}
                  className="mb-6 min-w-0 max-w-[20rem] flex-1 origin-bottom-left"
                >
                  <SpeechBubble tail="left" className="font-hand text-[16px] leading-snug">
                    {bubbleText}
                  </SpeechBubble>
                </motion.div>
              )}
            </AnimatePresence>
          </div>,
          dockTarget,
        )}

      <TapeShelf
        open={shelfOpen}
        tapes={shelfTapes.filter((tape) => !tape.loose)}
        inserted={playing}
        away={away}
        origin={shelfOrigin}
        onPick={insertTape}
        onEject={() => {
          closeShelf();
          ejectTape();
        }}
        onClose={dismissShelf}
        onHoverSound={hover}
      />

      {zoomed && (
        <TvZoom
          channel={channel}
          badge={badgeFor(channel)}
          switching={switching}
          osd={osd}
          flash={flash}
          rewinding={rewinding}
          onLaunch={launch}
          onHoverSound={hover}
          knobAngle={knobAngle}
          onKnob={handleKnob}
          getOrigin={tvOrigin}
          onClose={closeZoom}
        />
      )}

      <p className="sr-only" aria-live="polite">
        {director.announcement}
      </p>
    </div>
    </MissionOnAirProvider>
    </BroadcastProvider>
  );
}
