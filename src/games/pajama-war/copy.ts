import type { ResultGoal, ResultMark } from "@/games/types";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { NEED, type Challenge, type FeatId } from "./challenges";
import { KID_INFO, KIDS, type KidId } from "./config";

export type ResultContext = {
  arena: number;
  total: number;
  won: boolean;
  place: number;
  kid: KidId;
  winner: KidId | null;
  beatenBefore: boolean[];
};

export const COPY = localized({
  "pt-BR": {
    result: {
      firstWin: ["O quarto ficou pequeno pra você! A guerra continua na sala.", "Nem o sofá segurou essa vitória! Próxima parada: quintal.", "O quintal é seu! A guerra sobe pro sótão.", "Você dominou a guerra de travesseiros!"],
      replayNextOpen: ["O quarto é seu de novo. A sala ainda está esperando.", "A sala é sua outra vez. O quintal ainda está esperando.", "O quintal é seu outra vez. O sótão ainda está esperando."],
      replayDone: ["O quarto continua sendo seu. Que tal uma revanche no sótão?", "Nem o sofá, nem as poltronas. A sala é sua de novo!", "O quintal continua sendo seu. Que tal uma revanche no sótão?", "Nenhuma cabaninha te segurou. O sótão é seu de novo!"],
      arenaShout: ["O quarto é seu!", "A sala é sua!", "O quintal é seu!", "O sótão é seu!"],
      losePlace: ["ficou com o quarto", "ficou com a sala", "ficou com o quintal", "ficou com o sótão"],
      loseFallback: "ficou de pé no final",
      lastStanding: "Último de pé!",
      lastStandingAgain: "Último de pé! Mais uma partida?",
      champion: (kid: KidId): string => (kid === "mila" ? "Campeã do pijama!" : "Campeão do pijama!"),
      won: "Você ganhou!",
      almost: "Quase!",
      second: (name: string, place: string) => `${name} ${place}. Revanche?`,
      out: "Fora da guerra!",
      firstOut: (kid: KidId) => `Você foi ${kid === "mila" ? "a primeira" : "o primeiro"} a cair. Mais uma partida?`,
    },
    score: {
      hits: (n: number) => `Acertos (${n})`,
      kos: (n: number) => `Nocautes (${n})`,
      win: "Último de pé",
      hp: (n: number) => `Energia que sobrou (${n})`,
      second: "2º lugar",
    },
    arena: {
      hitWords: ["POF!", "PAF!", "FLOF!", "TUF!"],
      taunts: { deco: ["PEGA EU!", "TÔ AQUI!", "MUITO LENTO!", "ZUUUM!"], bruno: ["NEM PERTO!", "ERROU!", "PREVISÍVEL!", "CALCULADO!"], mila: ["BOCEJO.", "EU TE VI.", "EU NÃO DURMO.", "QUE FOFO."] } as Record<KidId, string[]>,
      hints: {
        ricochet: { title: "RICOCHETE!", body: "Jogue nos móveis com mola." },
        special: { title: "TRAVESSEIRO ESPECIAL!", body: "Pegue antes dos outros!\nQuem leva fica tonto." },
        fort: { title: "CABANINHAS!", body: "Elas seguram travesseiradas,\nmas desabam depois de muitos acertos!" },
        breath: { title: "FÔLEGO!", body: "Pare de jogar um pouco\npara recuperar energia." },
      },
      controlsTouch: "Arraste o polegar na esquerda para andar. Toque na direita para jogar.",
      controlsKeys: "WASD ou setas: andar. Mouse: mirar. Clique ou espaço: jogar.",
      hearts: (hp: number) => {
        const whole = Math.floor(hp / 2);
        const half = hp % 2 === 1;
        if (whole === 0) return "Resta meio coração";
        const hearts = `${whole} ${whole === 1 ? "coração" : "corações"}`;
        return `${whole === 1 ? "Resta" : "Restam"} ${hearts}${half ? " e meio" : ""}`;
      },
      ready: "PRONTOS?",
      readySub: "Último de pé vence!",
      intro: (arena: string, kid: KidId) => `${arena}. Você é ${kid === "mila" ? "a" : "o"} ${KID_INFO[kid].name}. Acerte os outros dois. Último de pé vence!`,
      go: "JÁ!",
      you: "VOCÊ",
      giant: "TRAVESSEIRÃO!",
      giantDropped: "Um travesseirão caiu no quintal! Quem pegar joga um travesseiro gigante.",
      yours: "É SEU!",
      grabbed: "PEGOU!",
      youGrabbed: "Você pegou o travesseirão! O próximo travesseiro é gigante.",
      kidGrabbed: (name: string) => `${name} pegou o travesseirão!`,
      shoved: "UÉ!",
      caveIn: "DESABOU!",
      tripped: "OPA!",
      fortDown: "Uma cabaninha desabou!",
      youTripped: "A cabaninha desabou em cima de você!",
      hiding: ["ESCONDIDO?", "VEM BRINCAR!"],
      truce: "Trégua! Os outros dois vão atrás de você. Acerte alguém para desfazer.",
      phew: "UFA!",
      close: "QUASE!",
      incoming: (name: string) => `${name} vai jogar em você!`,
      hit: (hearts: string) => `Acertaram você! ${hearts}.`,
      thump: "TUM!",
      knockout: "NOCAUTE!",
      bankHit: "RICOCHETE!",
      bankCount: (n: number, need: number) => `RICOCHETE ${n}/${need}!`,
      youOut: "Você foi nocauteado!",
      kidOut: (name: string) => `${name} está fora!`,
      adult: [
        ["Crianças, menos bagunça!", "Já pra cama, hein!", "Que barulheira é essa?"],
        ["Cuidado com o sofá!", "Olha o abajur!", "Quem derrubou a almofada?"],
        ["Pra dentro, já!", "Cuidado com a churrasqueira!", "Olha a hora!"],
        ["Que barulho é esse aí em cima?", "Não mexam nas caixas da vó!", "Vou subir aí, hein!"],
      ],
      adultSay: (line: string) => `Uma voz de adulto: “${line}”`,
      finale: {
        adult: "Que silêncio é esse aí em cima?",
        flawless: "NEM UMA PENA\nFORA DO LUGAR!",
        lastHeart: "GANHEI POR UMA PENA!",
        caveIn: "AS CABANINHAS?\nCAÍRAM SOZINHAS!",
        kid: { deco: "NADA NÃO!\nSÓ GANHEI DE TODO MUNDO!", bruno: "OS OUTROS\nJÁ DORMIRAM!", mila: "EU? DORMINDO,\nCLARO." } as Record<KidId, string>,
      },
      heat: "ESQUENTOU!",
      heatSub: "A energia volta mais devagar.",
      heatSay: "A guerra esquentou! A energia volta mais devagar.",
      final: "SEM DESCANSO!",
      finalSub: "Ninguém recupera mais energia.",
      finalSay: "Sem descanso! Ninguém recupera mais energia.",
      youWin: "VOCÊ VENCEU!",
      kidWins: (name: string) => `${name.toUpperCase()} VENCEU!`,
      again: "Mais uma partida?",
      lost: "Você saiu da guerra.",
      summary: (time: string, throws: number, hits: number, extra: string | null) => `Tempo ${time} · Travesseiros ${throws} · Acertos ${hits}${extra === null ? "" : ` · ${extra}`}`,
      mechanicCount: { ricochet: (n: number) => `Ricochetes ${n}`, special: (n: number) => `Travesseirões ${n}`, fort: (n: number) => `Cabaninhas de pé ${n}` },
      starHint: (stars: number): string => (stars === 1 ? "Termine com 4 de energia ou mais para 2 estrelas, e com 7 para 3." : "Termine com 7 de energia ou mais para 3 estrelas."),
      alt: "Trocar personagem",
    },
    select: {
      title: "ESCOLHA SEU PERSONAGEM!",
      arena: (n: number, title: string) => `ARENA ${n}: ${title.toUpperCase()}`,
      bars: ["VELOCIDADE", "ATAQUE", "RECUPERAÇÃO"],
      touchHint: "Toque num personagem",
      swipeHint: "Deslize ou toque para trocar",
      keysHint: "Setas para escolher. Enter para começar.",
      start: "COMEÇAR",
      intro: "Escolha seu personagem: Déco, o veloz. Bruno, o atirador. Mila, a incansável. Use as setas e aperte Enter.",
      picked: (name: string, role: string) => `${name}, ${role.toLowerCase()}.`,
      wonHere: "VENCEU AQUI",
      wonHereSay: "Já venceu nesta arena.",
    },
    hud: {
      you: "VOCÊ",
      out: "FORA",
      throw: "JOGAR",
      move: "ANDAR",
      moveHelp: "ARRASTE PARA ANDAR",
      walkHelp: "TOQUE NO CHÃO PARA ANDAR",
      stickHelp: "OU ARRASTE AQUI",
      throwHelp: "TOQUE PARA JOGAR",
      aimHelp: "ARRASTE PARA MIRAR",
    },
    tv: {
      onAir: "NO AR",
      cartoon: "FOGUETE 404",
      forecast: "PREVISÃO",
    },
    challenges: {
      title: "Desafios da arena",
      feats: {
        dodges: `${NEED.dodges} desvios seguidos`,
        streak: `${NEED.streak} acertos seguidos`,
        bank: `Acertar ${NEED.banks} ricochetes`,
        bankKo: "Nocaute de ricochete",
        grabs: `Pegar ${NEED.grabs} travesseirões`,
        giantKo: "Nocaute com o travesseirão",
        caveIn: "Derrubar cabaninha em alguém",
        standing: `Vencer com as ${NEED.forts} cabaninhas de pé`,
      } satisfies Record<FeatId, string>,
      trio: "Vencer com os três",
    },
  },
  en: {
    result: {
      firstWin: ["The bedroom got too small for you! The war moves to the living room.", "Not even the sofa could stop you! Next stop: the backyard.", "The backyard is yours! The war moves up to the attic.", "You ruled the pillow war!"],
      replayNextOpen: ["The bedroom is yours again. The living room is still waiting.", "The living room is yours again. The backyard is still waiting.", "The backyard is yours again. The attic is still waiting."],
      replayDone: ["The bedroom is still yours. How about a rematch in the attic?", "Not the sofa, not the armchairs. The living room is yours again!", "The backyard is still yours. How about a rematch in the attic?", "No fort could stop you. The attic is yours again!"],
      arenaShout: ["The bedroom is yours!", "The living room is yours!", "The backyard is yours!", "The attic is yours!"],
      losePlace: ["took the bedroom", "took the living room", "took the backyard", "took the attic"],
      loseFallback: "was the last one standing",
      lastStanding: "Last one standing!",
      lastStandingAgain: "Last one standing! Another round?",
      champion: () => "Pajama champion!",
      won: "You won!",
      almost: "So close!",
      second: (name: string, place: string) => `${name} ${place}. Rematch?`,
      out: "Knocked out!",
      firstOut: () => "You were the first one out. Another round?",
    },
    score: {
      hits: (n: number) => `Hits (${n})`,
      kos: (n: number) => `Knockouts (${n})`,
      win: "Last one standing",
      hp: (n: number) => `Energy left (${n})`,
      second: "2nd place",
    },
    arena: {
      hitWords: ["POW!", "WHAP!", "FLUMP!", "WHUMP!"],
      taunts: { deco: ["CATCH ME!", "OVER HERE!", "TOO SLOW!", "ZOOOM!"], bruno: ["NOT EVEN CLOSE!", "MISSED!", "PREDICTABLE!", "CALCULATED!"], mila: ["YAWN.", "I SAW YOU.", "I DON'T SLEEP.", "HOW CUTE."] } as Record<KidId, string[]>,
      hints: {
        ricochet: { title: "BOUNCE!", body: "Throw at the furniture with springs." },
        special: { title: "SPECIAL PILLOW!", body: "Grab it before the others!\nWhoever gets hit gets dizzy." },
        fort: { title: "BLANKET FORTS!", body: "They stop pillows,\nbut they cave in after too many hits!" },
        breath: { title: "CATCH YOUR BREATH!", body: "Stop throwing for a moment\nto get your energy back." },
      },
      controlsTouch: "Drag your left thumb to move. Tap on the right to throw.",
      controlsKeys: "WASD or arrows: move. Mouse: aim. Click or space: throw.",
      hearts: (hp: number) => {
        const whole = Math.floor(hp / 2);
        const half = hp % 2 === 1;
        if (whole === 0) return "Half a heart left";
        if (half) return `${whole} and a half hearts left`;
        return `${whole} ${whole === 1 ? "heart" : "hearts"} left`;
      },
      ready: "READY?",
      readySub: "Last one standing wins!",
      intro: (arena: string, kid: KidId) => `${arena}. You are ${KID_INFO[kid].name}. Hit the other two. Last one standing wins!`,
      go: "GO!",
      you: "YOU",
      giant: "GIANT PILLOW!",
      giantDropped: "A giant pillow fell in the backyard! Whoever grabs it gets a giant throw.",
      yours: "IT'S YOURS!",
      grabbed: "GOT IT!",
      youGrabbed: "You grabbed the giant pillow! Your next throw is giant.",
      kidGrabbed: (name: string) => `${name} grabbed the giant pillow!`,
      shoved: "WHOA!",
      caveIn: "CAVED IN!",
      tripped: "OOPS!",
      fortDown: "A blanket fort caved in!",
      youTripped: "The blanket fort caved in on you!",
      hiding: ["HIDING?", "COME PLAY!"],
      truce: "Truce! The other two are coming for you. Hit someone to break it.",
      phew: "PHEW!",
      close: "CLOSE!",
      incoming: (name: string) => `${name} is about to throw at you!`,
      hit: (hearts: string) => `You got hit! ${hearts}.`,
      thump: "BOOM!",
      knockout: "KNOCKOUT!",
      bankHit: "BOUNCE SHOT!",
      bankCount: (n: number, need: number) => `BOUNCE SHOT ${n}/${need}!`,
      youOut: "You got knocked out!",
      kidOut: (name: string) => `${name} is out!`,
      adult: [
        ["Kids, less mess!", "Bedtime, you hear me?", "What's all that racket?"],
        ["Careful with the sofa!", "Watch the lamp!", "Who knocked the cushion off?"],
        ["Inside, now!", "Careful with the grill!", "Look at the time!"],
        ["What's all that noise up there?", "Don't touch Grandma's boxes!", "I'm coming up there, okay?"],
      ],
      adultSay: (line: string) => `An adult calls out: “${line}”`,
      finale: {
        adult: "Why is it so quiet up there?",
        flawless: "NOT ONE FEATHER\nOUT OF PLACE!",
        lastHeart: "WON BY A FEATHER!",
        caveIn: "THE FORTS?\nTHEY FELL ON THEIR OWN!",
        kid: { deco: "NOTHING!\nI JUST BEAT EVERYONE!", bruno: "THE OTHERS\nFELL ASLEEP!", mila: "ME? FAST ASLEEP,\nOF COURSE." } as Record<KidId, string>,
      },
      heat: "HEATING UP!",
      heatSub: "Energy comes back slower.",
      heatSay: "The war is heating up! Energy comes back slower.",
      final: "NO REST!",
      finalSub: "Nobody gets energy back now.",
      finalSay: "No rest! Nobody gets energy back now.",
      youWin: "YOU WIN!",
      kidWins: (name: string) => `${name.toUpperCase()} WINS!`,
      again: "Another round?",
      lost: "You're out of the war.",
      summary: (time: string, throws: number, hits: number, extra: string | null) => `Time ${time} · Pillows ${throws} · Hits ${hits}${extra === null ? "" : ` · ${extra}`}`,
      mechanicCount: { ricochet: (n: number) => `Bounce shots ${n}`, special: (n: number) => `Giant pillows ${n}`, fort: (n: number) => `Forts standing ${n}` },
      starHint: (stars: number) => (stars === 1 ? "Finish with 4 or more energy for 2 stars, and 7 for 3." : "Finish with 7 or more energy for 3 stars."),
      alt: "Change character",
    },
    select: {
      title: "PICK YOUR CHARACTER!",
      arena: (n: number, title: string) => `ARENA ${n}: ${title.toUpperCase()}`,
      bars: ["SPEED", "ATTACK", "RECOVERY"],
      touchHint: "Tap a character",
      swipeHint: "Swipe or tap to switch",
      keysHint: "Arrows to pick. Enter to start.",
      start: "START",
      intro: "Pick your character: Déco, the fast one. Bruno, the thrower. Mila, the tireless one. Use the arrows and press Enter.",
      picked: (name: string, role: string) => `${name}, ${role.toLowerCase()}.`,
      wonHere: "WON HERE",
      wonHereSay: "Already won in this arena.",
    },
    hud: {
      you: "YOU",
      out: "OUT",
      throw: "THROW",
      move: "MOVE",
      moveHelp: "DRAG TO MOVE",
      walkHelp: "TAP THE FLOOR TO MOVE",
      stickHelp: "OR DRAG HERE",
      throwHelp: "TAP TO THROW",
      aimHelp: "DRAG TO AIM",
    },
    tv: {
      onAir: "ON AIR",
      cartoon: "ROCKET 404",
      forecast: "FORECAST",
    },
    challenges: {
      title: "Arena challenges",
      feats: {
        dodges: `${NEED.dodges} dodges in a row`,
        streak: `${NEED.streak} hits in a row`,
        bank: `Land ${NEED.banks} bounce shots`,
        bankKo: "Bounce-shot knockout",
        grabs: `Grab ${NEED.grabs} giant pillows`,
        giantKo: "Giant-pillow knockout",
        caveIn: "Cave a fort in on someone",
        standing: `Win with all ${NEED.forts} forts standing`,
      } satisfies Record<FeatId, string>,
      trio: "Win with all three",
    },
  },
});

export type PajamaCopy = (typeof COPY)[Locale];

export function winShout(arena: number, locale: Locale) {
  const t = COPY[locale].result;
  return t.arenaShout[arena] ?? t.lastStanding;
}

export function resultCopy(c: ResultContext, locale: Locale) {
  const t = COPY[locale].result;
  const last = c.arena >= c.total - 1;
  if (c.won) {
    const first = !c.beatenBefore[c.arena];
    const nextOpen = !last && !c.beatenBefore[c.arena + 1];
    let text: string;
    if (first) text = t.firstWin[c.arena] ?? t.lastStandingAgain;
    else if (nextOpen) text = t.replayNextOpen[c.arena] ?? t.lastStandingAgain;
    else text = t.replayDone[c.arena] ?? t.lastStandingAgain;
    return { title: first && last ? t.champion(c.kid) : t.won, text };
  }
  if (c.place === 2 && c.winner) {
    const name = KID_INFO[c.winner].name;
    return { title: t.almost, text: t.second(name, t.losePlace[c.arena] ?? t.loseFallback) };
  }
  return { title: t.out, text: t.firstOut(c.kid) };
}

function kidMark(kid: KidId, c: Challenge): ResultMark {
  const won = c.kids.includes(kid);
  return { label: KID_INFO[kid].name, avatar: `/assets/pajama-war/face-${kid}-${won ? "happy" : "normal"}.svg`, color: KID_INFO[kid].css, done: won, fresh: c.newKid === kid };
}

export function challengeGoals(list: Challenge[], locale: Locale): { goalsTitle: string; goals: ResultGoal[] } {
  const t = COPY[locale].challenges;
  return {
    goalsTitle: t.title,
    goals: list.map((c) => ({
      label: c.feat ? t.feats[c.feat] : t.trio,
      done: c.done,
      fresh: c.fresh,
      ...(c.feat ? {} : { marks: KIDS.map((kid) => kidMark(kid, c)) }),
    })),
  };
}
