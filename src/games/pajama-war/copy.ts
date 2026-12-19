import type { ResultGoal, ResultMark } from "@/games/types";
import { localized } from "@/i18n/copy";
import { formatNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/locales";
import { NEED, type Challenge, type FeatId } from "./challenges";
import { KID_INFO, KIDS, type KidId } from "./config";

export type ResultContext = {
  arena: number;
  total: number;
  special: boolean;
  won: boolean;
  place: number;
  kid: KidId;
  winner: KidId | null;
  beatenBefore: boolean[];
};

export const COPY = localized({
  "pt-BR": {
    result: {
      firstWin: ["O quarto é seu! A próxima batalha acontece na sala.", "Você conquistou a sala! Agora a guerra vai pro quintal.", "O quintal é seu! Falta só a batalha no sótão.", "Do quarto ao sótão, ninguém ficou de pé contra você!"],
      replayNextOpen: ["Mais uma vitória no quarto! A próxima batalha é na sala.", "A sala é sua de novo! O próximo desafio está no quintal.", "Mais uma vitória no quintal! Falta conquistar o sótão."],
      replayDone: ["Ninguém conseguiu tirar você do quarto!", "Nem o sofá, nem as poltronas salvaram seus adversários!", "Mais uma batalha vencida ao ar livre!", "Nem as cabaninhas salvaram seus adversários!"],
      arenaShout: ["O quarto é seu!", "A sala é sua!", "O quintal é seu!", "O sótão é seu!", "A ceia é sua!"],
      specialWin: "A ceia é sua! E o Papai Noel passou por aqui sem desconfiar de nada.",
      specialAgain: "A ceia é sua de novo! Os presentes é que já não são os mesmos.",
      lastStanding: "Último de pé!",
      lastStandingAgain: "Último de pé! Mais uma partida?",
      champion: (kid: KidId): string => (kid === "mila" ? "Campeã da Guerra do Pijama!" : "Campeão da Guerra do Pijama!"),
      won: "Você venceu!",
      almost: "Quase lá!",
      second: (kid: KidId) => `Desta vez, ${kid === "mila" ? "a" : "o"} ${KID_INFO[kid].name} venceu a batalha. Bora pra revanche?`,
      out: "Fora da batalha!",
      firstOut: "Você caiu primeiro desta vez. Que tal mais uma partida?",
    },
    score: {
      hits: (n: number) => `Acertos (${n})`,
      kos: (n: number) => `Nocautes (${n})`,
      win: "Último de pé",
      hp: (n: number) => `Corações restantes (${formatNumber(n / 2, "pt-BR")})`,
      second: "2º lugar",
    },
    arena: {
      hitWords: ["POF!", "PAF!", "FLOF!", "TUF!"],
      taunts: { deco: ["PEGA EU!", "TÔ AQUI!", "MUITO LENTO!", "ZUUUM!"], bruno: ["NEM PERTO!", "ERROU!", "PREVISÍVEL!", "CALCULADO!"], mila: ["BOCEJO.", "EU TE VI.", "EU NÃO DURMO.", "QUE FOFO."] } as Record<KidId, string[]>,
      hints: {
        ricochet: { title: "RICOCHETE!", body: "Jogue nos móveis com mola." },
        special: { title: "TRAVESSEIRO ESPECIAL!", body: "Pegue antes dos outros!\nQuem leva fica tonto." },
        fort: { title: "CABANINHAS!", body: "Elas seguram travesseiradas,\nmas desabam depois de muitos acertos!" },
        gift: { title: "PRESENTES!", body: "Acerte um presente: ele desliza\ne derruba quem estiver na frente!" },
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
      giftHit: "ENTREGUE!",
      giftCount: (n: number, need: number) => `ENTREGUE ${n}/${need}!`,
      youOut: "Você foi nocauteado!",
      kidOut: (name: string) => `${name} está fora!`,
      adult: [
        ["Crianças, menos bagunça!", "Já pra cama, hein!", "Que barulheira é essa?"],
        ["Cuidado com o sofá!", "Olha o abajur!", "Quem derrubou a almofada?"],
        ["Pra dentro, já!", "Cuidado com a churrasqueira!", "Olha a hora!"],
        ["Que barulho é esse aí em cima?", "Não mexam nas caixas da vó!", "Vou subir aí, hein!"],
        ["Assim o Papai Noel não vem!", "Larguem esses presentes!", "Quem mexeu na rabanada?"],
      ],
      adultSay: (line: string) => `Uma voz de adulto: “${line}”`,
      finale: {
        adult: "Que silêncio é esse aí em cima?",
        flawless: "NEM UMA PENA\nFORA DO LUGAR!",
        lastHeart: "GANHEI POR UMA PENA!",
        caveIn: "AS CABANINHAS?\nCAÍRAM SOZINHAS!",
        kid: { deco: "NADA NÃO!\nSÓ GANHEI DE TODO MUNDO!", bruno: "OS OUTROS\nJÁ DORMIRAM!", mila: "EU? DORMINDO,\nCLARO." } as Record<KidId, string>,
      },
      santa: {
        seen: "Guizos lá fora! O Papai Noel passou voando na janela.",
        kid: { deco: "É ELE!\nFINGE QUE TÁ DORMINDO!", bruno: "É ELE! TODO MUNDO\nDORMINDO EM 3, 2, 1…", mila: "É ELE. DEITA\nE NÃO RESPIRA." } as Record<KidId, string>,
        munch: "NHAC!",
        gulp: "GLUP!",
        voice: "Ho, ho, ho! Durmam bem!",
        done: "As luzes apagaram e voltaram. Os biscoitos sumiram! Ho, ho, ho! Durmam bem!",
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
      watch: "Agora é torcer!",
      watchFight: (names: string[]) => names.join(" x "),
      watchSay: (names: string[]) => `Agora é torcer: ${names.join(" x ")}.`,
      summary: (time: string, throws: number, hits: number, extra: string | null) => `Tempo: ${time} · Arremessos: ${throws} · Acertos: ${hits}${extra === null ? "" : ` · ${extra}`}`,
      mechanicCount: { ricochet: (n: number) => `Acertos de ricochete: ${n}`, special: (n: number) => `Travesseirões pegos: ${n}`, fort: (n: number) => `Cabaninhas de pé: ${n}`, gift: (n: number) => `Presentes entregues: ${n}` },
      starHint: (stars: number): string => (stars === 1 ? "Termine a batalha com pelo menos 2 corações para conquistar 2 estrelas ou 3 corações e meio para conquistar 3." : "Termine a batalha com pelo menos 3 corações e meio para conquistar 3 estrelas."),
      alt: "Trocar personagem",
    },
    select: {
      title: "ESCOLHA SEU PERSONAGEM!",
      arena: (n: number, title: string) => `ARENA ${n}: ${title.toUpperCase()}`,
      special: (title: string) => `ESPECIAL: ${title.toUpperCase()}`,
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
        gifts: `Acertar ${NEED.gifts} rivais com presentes`,
        giftKo: "Nocaute com um presente",
      } satisfies Record<FeatId, string>,
      trio: "Vencer com os três",
    },
  },
  en: {
    result: {
      firstWin: ["The bedroom is yours! The next battle is in the living room.", "The living room is yours! Now the war moves to the backyard.", "The backyard is yours! Only the attic battle is left.", "From the bedroom to the attic, nobody could stand up to you!"],
      replayNextOpen: ["Another win in the bedroom! The next battle is in the living room.", "The living room is yours again! The next challenge is in the backyard.", "Another win in the backyard! The attic is still up for grabs."],
      replayDone: ["Nobody could kick you out of the bedroom!", "Not the sofa, not the armchairs: nothing saved them!", "Another battle won in the great outdoors!", "Not even the forts could save them!"],
      arenaShout: ["The bedroom is yours!", "The living room is yours!", "The backyard is yours!", "The attic is yours!", "Dinner is yours!"],
      specialWin: "Dinner is yours! And Santa came by without suspecting a thing.",
      specialAgain: "Dinner is yours again! The gifts have seen better days, though.",
      lastStanding: "Last one standing!",
      lastStandingAgain: "Last one standing! Another round?",
      champion: () => "Pajama War champion!",
      won: "You win!",
      almost: "So close!",
      second: (kid: KidId) => `${KID_INFO[kid].name} won the battle this time. Rematch?`,
      out: "Knocked out!",
      firstOut: "You went down first this time. Another round?",
    },
    score: {
      hits: (n: number) => `Hits (${n})`,
      kos: (n: number) => `Knockouts (${n})`,
      win: "Last one standing",
      hp: (n: number) => `Hearts left (${formatNumber(n / 2, "en")})`,
      second: "2nd place",
    },
    arena: {
      hitWords: ["POW!", "WHAP!", "FLUMP!", "WHUMP!"],
      taunts: { deco: ["CATCH ME!", "OVER HERE!", "TOO SLOW!", "ZOOOM!"], bruno: ["NOT EVEN CLOSE!", "MISSED!", "PREDICTABLE!", "CALCULATED!"], mila: ["YAWN.", "I SAW YOU.", "I DON'T SLEEP.", "HOW CUTE."] } as Record<KidId, string[]>,
      hints: {
        ricochet: { title: "BOUNCE!", body: "Throw at the furniture with springs." },
        special: { title: "SPECIAL PILLOW!", body: "Grab it before the others!\nWhoever gets hit gets dizzy." },
        fort: { title: "BLANKET FORTS!", body: "They stop pillows,\nbut they cave in after too many hits!" },
        gift: { title: "GIFTS!", body: "Hit a gift: it slides\nand bowls over whoever's in the way!" },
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
      giftHit: "DELIVERED!",
      giftCount: (n: number, need: number) => `DELIVERED ${n}/${need}!`,
      youOut: "You got knocked out!",
      kidOut: (name: string) => `${name} is out!`,
      adult: [
        ["Kids, less mess!", "Bedtime, you hear me?", "What's all that racket?"],
        ["Careful with the sofa!", "Watch the lamp!", "Who knocked the cushion off?"],
        ["Inside, now!", "Careful with the grill!", "Look at the time!"],
        ["What's all that noise up there?", "Don't touch Grandma's boxes!", "I'm coming up there, okay?"],
        ["Santa skips noisy houses!", "Leave those gifts alone!", "Who touched the dessert?"],
      ],
      adultSay: (line: string) => `An adult calls out: “${line}”`,
      finale: {
        adult: "Why is it so quiet up there?",
        flawless: "NOT ONE FEATHER\nOUT OF PLACE!",
        lastHeart: "WON BY A FEATHER!",
        caveIn: "THE FORTS?\nTHEY FELL ON THEIR OWN!",
        kid: { deco: "NOTHING!\nI JUST BEAT EVERYONE!", bruno: "THE OTHERS\nFELL ASLEEP!", mila: "ME? FAST ASLEEP,\nOF COURSE." } as Record<KidId, string>,
      },
      santa: {
        seen: "Sleigh bells outside! Santa just flew past the window.",
        kid: { deco: "IT'S HIM!\nPRETEND YOU'RE ASLEEP!", bruno: "IT'S HIM! EVERYONE\nASLEEP IN 3, 2, 1…", mila: "IT'S HIM. LIE DOWN\nAND DON'T BREATHE." } as Record<KidId, string>,
        munch: "CRUNCH!",
        gulp: "GULP!",
        voice: "Ho, ho, ho! Sleep tight!",
        done: "The lights went out and came back. The cookies are gone! Ho, ho, ho! Sleep tight!",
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
      watch: "Now cheer them on!",
      watchFight: (names: string[]) => names.join(" vs "),
      watchSay: (names: string[]) => `Now cheer them on: ${names.join(" vs ")}.`,
      summary: (time: string, throws: number, hits: number, extra: string | null) => `Time: ${time} · Throws: ${throws} · Hits: ${hits}${extra === null ? "" : ` · ${extra}`}`,
      mechanicCount: { ricochet: (n: number) => `Bounce-shot hits: ${n}`, special: (n: number) => `Giant pillows grabbed: ${n}`, fort: (n: number) => `Forts standing: ${n}`, gift: (n: number) => `Gifts delivered: ${n}` },
      starHint: (stars: number) => (stars === 1 ? "Finish the battle with at least 2 hearts to earn 2 stars, or 3½ hearts to earn 3." : "Finish the battle with at least 3½ hearts to earn 3 stars."),
      alt: "Change character",
    },
    select: {
      title: "PICK YOUR CHARACTER!",
      arena: (n: number, title: string) => `ARENA ${n}: ${title.toUpperCase()}`,
      special: (title: string) => `SPECIAL: ${title.toUpperCase()}`,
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
        gifts: `Hit ${NEED.gifts} rivals with gifts`,
        giftKo: "Gift knockout",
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
  if (c.won && c.special) return { title: t.won, text: c.beatenBefore[c.arena] ? t.specialAgain : t.specialWin };
  if (c.won) {
    const first = !c.beatenBefore[c.arena];
    const nextOpen = !last && !c.beatenBefore[c.arena + 1];
    let text: string;
    if (first) text = t.firstWin[c.arena] ?? t.lastStandingAgain;
    else if (nextOpen) text = t.replayNextOpen[c.arena] ?? t.lastStandingAgain;
    else text = t.replayDone[c.arena] ?? t.lastStandingAgain;
    return { title: first && last ? t.champion(c.kid) : t.won, text };
  }
  if (c.place === 2 && c.winner) return { title: t.almost, text: t.second(c.winner) };
  return { title: t.out, text: t.firstOut };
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
