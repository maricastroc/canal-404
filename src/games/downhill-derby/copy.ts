import type { GoalHint } from "@/games/types";
import { localized } from "@/i18n/copy";
import { CART_NAMES } from "./cartNames";
import type { SignKey } from "./sim/track";
import type { CourseId } from "./sim/course";
import type { FeatId } from "./save";
import type { CartId } from "./sim/carts";
import type { CrashReason, TrickKind } from "./sim/sim";

export type GhostState = "on" | "off" | "later";

export type VoiceMoment = "pass" | "passed" | "crash" | "tease";

export type FinaleCourse = Extract<CourseId, "arraia" | "christmas">;

export type RaceCopy = {
  you: string;
  time: string;
  best: string;
  noBest: string;
  hint: string;
  hintTouch: string;
  hintSteps: readonly string[];
  tiers: readonly [string, string, string, string];
  kmh: string;
  passed: Record<CartId, string>;
  bark: string;
  startled: string;
  holdIt: string;
  cluck: string;
  zones: Record<"street" | "market" | "works" | "final", string>;
  shop: { fruit: string; pastel: string; sale: string; detour: string; works: string; slow: string; cheer: string; go: string };
  passedBy: Record<CartId, string>;
  go: string;
  perfect: string;
  gain: string;
  ok: string;
  nearMiss: string;
  crash: string;
  crashSaved: string;
  crashReason: Record<CrashReason, string>;
  grazed: Record<"barrier" | "truck" | "fence", string>;
  poseDrop: string;
  wheelieDrop: string;
  lip: string;
  flip: (count: number) => string;
  shortcut: string;
  hitCone: string;
  hitCrate: string;
  hitLine: string;
  hitPothole: string;
  hitBin: string;
  hitGnome: string;
  hitHose: string;
  hitMelon: string;
  hitOrange: string;
  hitStand: string;
  helmet: string;
  bounce: (combo: number) => string;
  bounceMiss: string;
  bounceFlop: string;
  flock: { clean: string; scared: string };
  stairs: string;
  cidinha: string;
  vendorCalls: readonly string[];
  feira: { fair: string; fruit: string; greens: string; pastel: string; flowers: string; plaza: string; sale: string; ahead: string; soon: string };
  loopDone: string;
  loopSign: string;
  fieldSign: string;
  finishSigns: Record<CourseId, string>;
  finishCalls: Record<CourseId, { win: string; lose: string }>;
  finale: Record<FinaleCourse, { host: Record<CartId, string>; flawless: string; close: string; kid: Record<CartId, string> }>;
  manhole: string;
  jet: string;
  dusty: string;
  hitBag: string;
  mila: string;
  voices: Record<CartId, Record<VoiceMoment, string>>;
  croak: string;
  residents: { startle: string; filming: string; jump: string };
  live: string;
  secret: string;
  chalk: { hold: string; jump: string };
  coach: { hold: string; ready: string; jump: string; spin: string; space: string };
  beep: string;
  courses: Record<CourseId, string>;
  sections: Record<CourseId, Record<string, string>>;
  sectionsShort: Record<CourseId, Record<string, string>>;
  arraia: { hits: { crate: string; bin: string; line: string; hose: string }; bale: string; duck: string; gate: string; school: string; stalls: Record<"pescaria" | "pipoca" | "milho" | "maca" | "correio" | "argola", string> };
  christmas: { hits: { crate: string; cone: string; line: string; hose: string; melon: string; orange: string }; gift: string; duck: string; contest: string; float: string; shop: string; foam: string; puddle: { slow: string; boost: string } };
  split: string;
  cobbles: string;
  paddle: string;
  tips: { align: string; alignTouch: string; alignPad: string; barrier: string; duck: string; hit: string; awnings: string; awningsTouch: string; awningsPad: string; loop: string; loopTouch: string; loopPad: string; jumpLine: string; jumpLineTouch: string; jumpLinePad: string; flip: string; flipTouch: string; flipPad: string };
  signs: Record<SignKey, string>;
  start: string;
  finish: string;
  show: {
    label: string;
    tricks: Record<Exclude<TrickKind, "flip" | "pose">, string>;
    poses: readonly [string, string, string];
    bank: (mult: string) => string;
    drop: string;
  };
  results: {
    place: (ordinal: string) => string;
    arrival: (ordinal: string) => string;
    show: string;
    headline: { win: string; close: string; second: string; third: string; fourth: string };
    time: (time: string) => string;
    record: (time: string) => string;
    newRecord: string;
    again: string;
    alt: string;
    unlocked: (cart: string) => string;
    wonBy: Record<CartId, (seconds: string) => string>;
    behind: Record<CartId, (seconds: string) => string>;
    firstRun: string;
    facts: { perfect: string; crashes: string; combo: string; hits: string };
    goals: Record<FeatId, { label: string; how: GoalHint }>;
    almostClean: string;
    allCarts: string;
    allCartsHow: Record<"lina" | "mila" | "free", string>;
    master: { text: string; hint: string };
  };
  mastery: { title: string; count: (won: number, total: number) => string; todo: string; done: string };
  garage: {
    title: string;
    track: (n: number, name: string) => string;
    special: (name: string) => string;
    go: string;
    traits: Record<CartId, string>;
    bars: readonly [string, string, string, string];
    barsSpoken: (values: readonly [number, number, number, number]) => string;
    locked: Record<"lina" | "mila", string>;
    ghost: (state: GhostState) => string;
    ghostTitle: string;
    ghostLead: string;
    ghostLater: string;
    keys: string;
    pad: string;
    touch: string;
    fresh: { tag: string; announce: (cart: string, rider: string, trait: string) => string };
  };
  touch: { crouch: string; jump: string; spin: string };
  rivalNames: Record<CartId, string>;
  carts: Record<CartId, string>;
  youAre: (name: string) => string;
  puddle: { slow: string; boost: string };
  potholeBounce: string;
  challenge: { done: string; awnings: (n: number, total: number) => string; allAwnings: string; stands: (n: number, total: number) => string; standsLost: (n: number, total: number) => string; allStands: string; cleanSoFar: string; pigeonSign: string };
  ghost: string;
};

export const RACE_COPY = localized<RaceCopy>({
  "pt-BR": {
    you: "Você",
    time: "Tempo",
    best: "Melhor",
    noBest: "Sem tempo ainda",
    hint: "↓ embala e carrega o pulo · ESPAÇO pula · ← → giram no ar",
    hintTouch: "Segure AGACHAR para embalar · toque em PULAR sem soltar · as setas giram no ar",
    hintSteps: ["Segure AGACHAR para embalar", "Sem soltar, toque em PULAR: o pulo sai mais alto", "No ar, as setas giram o carrinho"],
    tiers: ["Rolando", "Embalado", "Voando baixo", "Sem freio"],
    kmh: "km/h",
    passed: { deco: "Você passou o Déco!", lina: "Você passou a Lina!", bruno: "Você passou o Bruno!", mila: "Você passou a Mila!" },
    bark: "AU! AU!",
    startled: "Ô, MENINO!",
    holdIt: "MINHAS LARANJAS!",
    cluck: "CÓ CÓ!",
    zones: { street: "RUA DAS PITANGUEIRAS", market: "FEIRA DA ESQUINA", works: "LADEIRA EM OBRAS", final: "DESCIDA FINAL" },
    shop: { fruit: "FRUTAS", pastel: "PASTEL", sale: "PROMOÇÃO!", detour: "DESVIO →", works: "OBRA", slow: "DEVAGAR", cheer: "VAI, DÉCO!", go: "LADEIRA ABAIXO" },
    passedBy: { deco: "O Déco passou você!", lina: "A Lina passou você!", bruno: "O Bruno passou você!", mila: "A Mila passou você!" },
    go: "JÁ!",
    perfect: "POUSO PERFEITO!",
    gain: "+ embalo",
    ok: "Pousou torto",
    nearMiss: "Quase capotou!",
    crash: "CAPOTOU!",
    crashSaved: "O Plano B segurou o embalo!",
    grazed: { barrier: "Bateu de leve na barreira!", truck: "Bateu de leve no caminhão!", fence: "Bateu de leve na cerca!" },
    poseDrop: "Pousou na pose: perdeu o show",
    wheelieDrop: "Empinou demais!",
    crashReason: {
      upside: "Pousou de cabeça pra baixo",
      tilted: "O carrinho estava torto demais",
      barrier: "Bateu na barreira",
      truck: "Bateu no caminhão de lixo",
      fence: "Pulo fraco: pegou na cerca",
      loop: "Sem embalo: caiu do looping",
      pose: "Pousou fazendo pose: solte antes de tocar o chão",
      wheelie: "Empinou demais e virou",
    },
    lip: "Pulo no ponto!",
    flip: (count) => (count > 1 ? `Mortal ×${count}!` : "Mortal!"),
    shortcut: "ATALHO!",
    hitCone: "Pof! Cone",
    hitCrate: "Caixote!",
    hitLine: "Pegou no varal!",
    hitPothole: "Tum! Buraco",
    hitBin: "Lixeira!",
    hitGnome: "O ANÃO NÃO!",
    hitHose: "Molhou!",
    hitMelon: "Ploft! Melancia",
    hitOrange: "Laranjada!",
    hitStand: "Derrubou a banca!",
    helmet: "Capacete de melancia!",
    bounce: (combo) => (combo > 1 ? `Quique ×${combo}!` : "Quique!"),
    bounceMiss: "Perdeu o ritmo",
    bounceFlop: "Caiu torto no toldo",
    flock: { clean: "PASSOU LISO PELOS POMBOS!", scared: "Assustou os pombos!" },
    stairs: "Escadaria: agache para chacoalhar menos",
    cidinha: "MEU CARRINHO!",
    vendorCalls: ["OLHA A LARANJA!", "PASTEL QUENTINHO!", "FREGUESA!", "É DA HORTA!"],
    feira: { fair: "FEIRA LIVRE", fruit: "FRUTAS", greens: "VERDURAS", pastel: "PASTEL", flowers: "FLORES", plaza: "PRAÇA DA MATRIZ", sale: "HORA DA XEPA", ahead: "A FEIRA É LÁ EMBAIXO!", soon: "JÁ VAI TER XEPA!" },
    loopDone: "LOOPING!",
    loopSign: "VELOCIDADE MÍNIMA: VOANDO BAIXO",
    fieldSign: "CAMPINHO DO MORRO",
    finishSigns: { arlindo: "VAI, MOLECADA!", feira: "CHEGA MAIS, FREGUÊS!", antena: "TORCIDA DO MORRO", arraia: "ARRAIÁ DO 404", christmas: "FELIZ NATAL!" },
    finishCalls: {
      arlindo: { win: "O PÃO É POR CONTA DA CASA!", lose: "FICA PRA PRÓXIMA FORNADA!" },
      feira: { win: "LEVOU A FEIRA INTEIRA!", lose: "FICOU PRA XEPA!" },
      antena: { win: "GOLAÇO!", lose: "NA TRAVE!" },
      arraia: { win: "ANARRIÊ!", lose: "OLHA A CHUVA!" },
      christmas: { win: "PRESENTÃO!", lose: "GANHOU MEIA DE NOVO!" },
    },
    finale: {
      arraia: {
        host: { deco: "E o Rei do Milho é…\no Déco!", bruno: "E o Rei do Milho é…\no Bruno!", lina: "E a Rainha do Milho é…\na Lina!", mila: "E a Rainha do Milho é…\na Mila!" },
        flawless: "Nem encostei\nnuma bandeirinha!",
        close: "Ganhei por um\ngrão de milho!",
        kid: { deco: "Coroa? Eu vim\npela pamonha.", lina: "A turbina também\nquer coroa.", bruno: "Conforme o plano.\nAté a coroa.", mila: "Eu sabia que a banheira\nera aerodinâmica." },
      },
      christmas: {
        host: { deco: "E a estrela da rua\né… o Déco!", bruno: "E a estrela da rua\né… o Bruno!", lina: "E a estrela da rua\né… a Lina!", mila: "E a estrela da rua\né… a Mila!" },
        flawless: "Nem encostei\nnum presente!",
        close: "Ganhei por um\nfio de pisca-pisca!",
        kid: { deco: "Esse é o presente\nque eu pedi!", lina: "A turbina também\nmerece presente.", bruno: "Tava na cartinha\npro Noel. Com gráfico.", mila: "A banheira foi\nbem-comportada." },
      },
    },
    manhole: "Bueiro!",
    jet: "CANO ESTOURADO!",
    dusty: "Branco de cimento!",
    hitBag: "Saco de cimento!",
    mila: "POR AQUI!",
    voices: {
      lina: { pass: "Turbina ligada!", passed: "Ei! Volta aqui!", crash: "É um recurso!", tease: "Quer fita adesiva?" },
      bruno: { pass: "Conforme o plano.", passed: "Isso não estava nos cálculos.", crash: "Tô bem! Tô bem!", tease: "Eu avisei." },
      mila: { pass: "Com licença.", passed: "Interessante.", crash: "Foi de propósito.", tease: "Anotado." },
      deco: { pass: "Sai da frente!", passed: "Ô! Espera!", crash: "De novo não!", tease: "Essa doeu!" },
    },
    croak: "CROAC!",
    residents: { startle: "EITA!", filming: "VAI VIRALIZAR!", jump: "QUE PULO!" },
    live: "AO VIVO",
    secret: "ANÃO DOURADO!",
    chalk: { hold: "SEGURA ↓", jump: "PULA!" },
    coach: { hold: "SEGURE", ready: "PREPARE…", jump: "PULE!", spin: "GIRE", space: "ESPAÇO" },
    beep: "BIP! BIP!",
    courses: { arlindo: "Ladeira do Seu Arlindo", feira: "Dia de Feira", antena: "Morro da Antena", arraia: "Noite de Arraiá", christmas: "Rua Enfeitada" },
    sections: {
      arlindo: { start: "Largada", descent: "Descida", crests: "Lombadas", obstacles: "Obstáculos", arlindo: "Casa do Seu Arlindo", truck: "Caminhão do lixo", clothes: "Varal", final: "Descida final" },
      feira: { start: "Largada", descent: "Descida", fruit: "Frutas rolando", market: "Feira", descent2: "Segunda descida", stairs: "Escadaria", plaza: "Praça" },
      antena: { start: "Largada", descent: "Descida", works: "Obra", loop: "Looping", manhole: "Bueiro", final: "Escadarias", plaza: "Campinho" },
      arraia: { start: "Largada", gate: "Portão", stands: "Arquibancada", stalls: "Barracas", bonfire: "Fogueira", final: "Quadra" },
      christmas: { start: "Largada", lights: "Pisca-pisca", gifts: "Presentes", santa: "Papai Noel", baubles: "Bolas de Natal", foam: "Neve de espuma", float: "Carreta", garland: "Cordão de luz", final: "Praça" },
    },
    sectionsShort: {
      arlindo: { arlindo: "Seu Arlindo", truck: "Caminhão" },
      feira: { fruit: "Frutas", descent2: "2ª descida" },
      antena: {},
      arraia: {},
      christmas: { foam: "Espuma", garland: "Cordão" },
    },
    christmas: {
      hits: { crate: "Caixa de presente!", cone: "Presentinho!", line: "Enroscou no pisca-pisca!", hose: "Abraço do Papai Noel!", melon: "Bolona de Natal!", orange: "Bolinha de Natal!" },
      gift: "Presente aberto",
      duck: "Pisca-pisca: agache para passar por baixo",
      contest: "CONCURSO RUA MAIS ENFEITADA",
      float: "CARRETA DO PAPAI NOEL",
      shop: "BAZAR DA ESQUINA",
      foam: "NEVE!",
      puddle: { slow: "Espuma! Perdeu embalo", boost: "Espuma! A banheira deslizou" },
    },
    arraia: {
      hits: { crate: "Fardo de feno!", bin: "Barril!", line: "Pegou nas bandeirinhas!", hose: "Trombou na quadrilha!" },
      bale: "Fardo desmanchado",
      duck: "Bandeirinhas: agache para passar por baixo",
      gate: "ARRAIÁ DO 404",
      school: "ESCOLA 404",
      stalls: { pescaria: "PESCARIA", pipoca: "PIPOCA", milho: "MILHO VERDE", maca: "MAÇÃ DO AMOR", correio: "CORREIO ELEGANTE", argola: "ARGOLA" },
    },
    split: "Parcial",
    cobbles: "Paralelepípedo: agache para chacoalhar menos",
    paddle: "remando…",
    tips: {
      align: "No ar, gire com ← → até a silhueta do pouso ficar verde",
      alignTouch: "No ar, use os botões de girar até a silhueta do pouso ficar verde",
      alignPad: "No ar, gire com o direcional até a silhueta do pouso ficar verde",
      barrier: "Barreira: agache antes e pule alto",
      duck: "Varal: agache para passar por baixo",
      hit: "Pule por cima para não perder embalo",
      awnings: "Aperte ESPAÇO bem quando o carrinho tocar o toldo",
      awningsTouch: "Toque PULAR bem quando o carrinho tocar o toldo",
      awningsPad: "Aperte A bem quando o carrinho tocar o toldo",
      loop: "Segure ↓ na descida para chegar embalado no looping",
      loopTouch: "Segure AGACHAR na descida para chegar embalado no looping",
      loopPad: "Segure B na descida para chegar embalado no looping",
      jumpLine: "Plano B: segure ↓ e a linha pontilhada mostra onde o pulo cai",
      jumpLineTouch: "Plano B: segure AGACHAR e a linha pontilhada mostra onde o pulo cai",
      jumpLinePad: "Plano B: segure B para agachar e a linha pontilhada mostra onde o pulo cai",
      flip: "O cano vai estourar! Segure ← até dar um mortal",
      flipTouch: "O cano vai estourar! Segure GIRAR até dar um mortal",
      flipPad: "O cano vai estourar! Segure ← até dar um mortal",
    },
    signs: {
      crouch: "AGACHE NA DESCIDA",
      rollers: "PULE NA CRISTA",
      crest: "CRISTA À FRENTE",
      ramp: "RAMPA: PULE NA BEIRA",
      land: "GIRE E POUSE NA DESCIDA",
      cones: "CONES: PULE",
      crates: "CAIXOTE: PULE",
      duck: "VARAL: AGACHE",
      jump: "BARREIRA: PULE ALTO",
      shortcut: "ATALHO ↑ PULE NA BEIRA",
      cobbles: "PARALELEPÍPEDO",
      finish: "RETA FINAL",
      pothole: "BURACO: PULE",
      bins: "LIXEIRAS: PULE",
      hose: "MANGUEIRA: PULE A ÁGUA",
      truck: "CAMINHÃO DE RÉ: PULE NA RAMPA",
      yard: "ATALHO ↑ PELO QUINTAL",
      fence: "CERCA: PULE NO PONTO",
      fruit: "FRUTA ROLANDO: PULE",
      awnings: "TOLDOS ↑ PULE NA RAMPA",
      stairs: "ESCADARIA: AGACHE",
      rail: "CORRIMÃO ↑ PULE NO TOPO",
      pigeons: "POMBOS: PASSE POR CIMA",
      trolley: "RAMPA ↑ VOLTE AOS TOLDOS",
      loop: "LOOPING: AGACHE NA DESCIDA",
      bag: "SACO BALANÇANDO: PULE",
      seesaw: "GANGORRA: PULE NA PONTA",
      works: "OBRA: CUIDADO",
      manhole: "ATALHO ↓ AGACHE NO BUEIRO",
      flags: "BANDEIRINHAS: AGACHE",
      lights: "PISCA-PISCA: AGACHE",
      roofs: "TELHADOS ↑ CARREGUE O PULO NA RAMPA",
      quadrilha: "QUADRILHA: ESPERE OU PULE",
      bonfire: "FOGUEIRA: SALTOS GRANDES",
      gifts: "PRESENTES: PULE",
      santa: "PAPAI NOEL INFLÁVEL: ESPERE OU PULE",
      foam: "ESPUMA: PULE POR CIMA",
      float: "CARRETA ↑ PULE NA RAMPA",
      baubles: "BOLAS ROLANDO: PULE",
    },
    start: "LARGADA",
    finish: "CHEGADA",
    show: {
      label: "Show",
      tricks: { lip: "Pulo no ponto", perfect: "Pouso perfeito", rail: "Deslizando", wheelie: "Empinada", nearMiss: "Passou raspando!", crate: "Caixote quebrado" },
      poses: ["Sem mão!", "De pé!", "Voando!"],
      bank: (mult) => `Sequência ×${mult}`,
      drop: "Perdeu a sequência",
    },
    results: {
      place: (ordinal) => `${ordinal} lugar`,
      arrival: (ordinal) => `Chegada em ${ordinal} lugar`,
      show: "Pontos da corrida",
      headline: { win: "Ninguém conseguiu acompanhar você!", close: "Foi por muito pouco! A vitória estava logo ali.", second: "Mandou bem! Agora só falta o topo do pódio.", third: "Lugar garantido no pódio!", fourth: "Não foi desta vez. Bora pra próxima corrida?" },
      time: (time) => `Tempo de corrida: ${time}`,
      record: (time) => `Melhor tempo: ${time}`,
      facts: { perfect: "Pousos perfeitos", crashes: "Capotadas", combo: "Melhor combo", hits: "Trombadas" },
      goals: {
        gnome: { label: "Pegar o anão dourado do quintal", how: "Pule na rampa da placa ATALHO e encoste nele. Nos vermelhos, não!" },
        clean: { label: "Chegar sem trombar em nada", how: "Não vale encostar em obstáculo, passar em buraco nem capotar." },
        awnings: {
          label: "Quicar nos 9 toldos seguidos",
          how: {
            keys: "Aperte ESPAÇO a cada toldo, quando o anel ficar verde.",
            touch: "Toque em PULAR a cada toldo, quando o anel ficar verde.",
            pad: "Aperte A a cada toldo, quando o anel ficar verde.",
          },
        },
        pigeons: { label: "Saltar por cima de todos os pombos", how: "Agache na escadaria, pule antes do primeiro e pouse depois do último." },
        jetFlip: {
          label: "Dar um mortal no jato do bueiro",
          how: {
            keys: "Segure ↓ no bueiro. Quando a água subir, segure ← até dar a volta.",
            touch: "Segure AGACHAR no bueiro. Quando a água subir, segure GIRAR até dar a volta.",
            pad: "Segure B no bueiro. Quando a água subir, segure ← até dar a volta.",
          },
        },
        stands: { label: "Passar pela arquibancada sem pousar torto", how: "São 13 rampas seguidas. No ar, gire até a silhueta ficar verde." },
        float: {
          label: "Subir na carreta do Papai Noel",
          how: {
            keys: "Desça segurando ↓ até a rampa de presentes e aperte ESPAÇO bem na ponta.",
            touch: "Desça segurando AGACHAR até a rampa de presentes e toque em PULAR bem na ponta.",
            pad: "Desça segurando B até a rampa de presentes e aperte A bem na ponta.",
          },
        },
      },
      almostClean: "Faltou pouco: foi só 1 trombada!",
      allCarts: "Chegar em 1º com os 4 carrinhos",
      allCartsHow: { lina: "Termine à frente da Lina em Dia de Feira para liberar o carrinho dela.", mila: "Termine à frente da Mila em Morro da Antena para liberar o carrinho dela.", free: "Troque de carrinho na garagem e vença de novo com cada um." },
      master: { text: "Você conquistou o título de Mestre das Ladeiras!", hint: "A flâmula dourada vai acompanhar você em todas as corridas!" },
      newRecord: "Novo recorde!",
      again: "Correr de novo",
      alt: "Trocar carrinho",
      unlocked: (cart) => `Novo carrinho desbloqueado: ${cart}! Ele já está na garagem.`,
      wonBy: { deco: (s) => `Você terminou ${s} s à frente do Déco!`, lina: (s) => `Você terminou ${s} s à frente da Lina!`, bruno: (s) => `Você terminou ${s} s à frente do Bruno!`, mila: (s) => `Você terminou ${s} s à frente da Mila!` },
      behind: { deco: (s) => `Faltaram ${s} s para alcançar o Déco.`, lina: (s) => `Faltaram ${s} s para alcançar a Lina.`, bruno: (s) => `Faltaram ${s} s para alcançar o Bruno.`, mila: (s) => `Faltaram ${s} s para alcançar a Mila.` },
      firstRun: "A primeira descida é para conhecer a pista. A partir da próxima, seus rivais se adaptam ao seu desempenho.",
    },
    garage: {
      title: "Garagem",
      track: (n, name) => `Pista ${n}: ${name}`,
      special: (name) => `Especial de Natal · ${name}`,
      go: "Correr!",
      traits: {
        deco: "É o mais rápido nas descidas longas, mas demora mais para dar mortais.",
        bruno: "Facilita os pousos e segura o embalo mesmo quando você esquece de agachar, mas demora para embalar.",
        lina: "Ganha velocidade rápido e perde menos embalo nas batidas, mas fica para trás nas descidas longas.",
        mila: "Pula mais alto e dá mortais mais rápidos, mas exige cuidado nos pousos e perde mais velocidade nas batidas.",
      },
      bars: ["VELOCIDADE", "ACELERAÇÃO", "ACROBACIA", "CONTROLE"],
      barsSpoken: ([speed, accel, tricks, control]) => `Velocidade ${speed} de 5, aceleração ${accel} de 5, acrobacia ${tricks} de 5, controle ${control} de 5.`,
      locked: { lina: "Termine à frente da Lina em Dia de Feira para desbloquear.", mila: "Termine à frente da Mila em Morro da Antena para desbloquear." },
      ghost: (state) => `Fantasma da melhor corrida: ${state === "on" ? "ligado" : state === "off" ? "desligado" : "disponível após sua primeira corrida"}`,
      ghostTitle: "Fantasma da melhor corrida",
      ghostLead: "Dispute contra seu recorde",
      ghostLater: "Disponível após sua primeira corrida",
      keys: "← → Trocar de carrinho · Enter ou Espaço: correr · G: mostrar/ocultar fantasma",
      pad: "Direcional: trocar de carrinho · A: correr · Y: mostrar/ocultar fantasma",
      touch: "Toque num carrinho e depois em CORRER!",
      fresh: { tag: "NOVO!", announce: (cart, rider, trait) => `Carrinho novo na garagem: ${cart}, da ${rider}. ${trait}` },
    },
    touch: { crouch: "AGACHAR", jump: "PULAR", spin: "GIRAR" },
    rivalNames: { deco: "Déco", lina: "Lina", bruno: "Bruno", mila: "Mila" },
    carts: { deco: "Relâmpago de Madeira", lina: "Turbina da Vovó", bruno: "Plano B", mila: "Banheira" },
    mastery: { title: "Mestre das Ladeiras", count: (won, total) => `${won} de ${total}`, todo: "Vença as 3 primeiras pistas com os 4 carrinhos para ganhar a flâmula dourada.", done: "Você venceu as 3 primeiras pistas com os 4 carrinhos e desbloqueou a flâmula dourada! Agora ela acompanha seu carrinho em todas as corridas." },
    youAre: (name) => `${name} (você)`,
    puddle: { slow: "Poça! Perdeu embalo", boost: "Splash! A banheira deslizou" },
    potholeBounce: "Boing! Pegou no buraco",
    challenge: {
      done: "Desafio cumprido!",
      awnings: (n, total) => `Toldo ${n} de ${total}!`,
      allAwnings: "OS 9 TOLDOS!",
      stands: (n, total) => `Rampa ${n} de ${total}`,
      standsLost: (n, total) => `Pousou torto: ${n} de ${total}`,
      allStands: "ARQUIBANCADA PERFEITA!",
      cleanSoFar: "SEM TROMBAR ATÉ AQUI!",
      pigeonSign: "POMBOS LÁ EMBAIXO: PULE ANTES DELES",
    },
    ghost: "Seu melhor",
  },
  en: {
    you: "You",
    time: "Time",
    best: "Best",
    noBest: "No time yet",
    hint: "↓ builds speed and charges the jump · SPACE jumps · ← → spin in the air",
    hintTouch: "Hold CROUCH to build speed · tap JUMP without letting go · the arrows spin in the air",
    hintSteps: ["Hold CROUCH to build speed", "Keep holding and tap JUMP: you jump higher", "In the air, the arrows spin the cart"],
    tiers: ["Rolling", "Picking up", "Flying low", "No brakes"],
    kmh: "km/h",
    passed: { deco: "You passed Déco!", lina: "You passed Lina!", bruno: "You passed Bruno!", mila: "You passed Mila!" },
    bark: "WOOF! WOOF!",
    startled: "HEY, KID!",
    holdIt: "MY ORANGES!",
    cluck: "BAWK!",
    zones: { street: "PITANGA STREET", market: "CORNER MARKET", works: "ROADWORKS HILL", final: "FINAL DESCENT" },
    shop: { fruit: "FRUIT", pastel: "PASTRIES", sale: "SALE!", detour: "DETOUR →", works: "WORKS", slow: "SLOW", cheer: "GO, DÉCO!", go: "DOWNHILL DERBY" },
    passedBy: { deco: "Déco passed you!", lina: "Lina passed you!", bruno: "Bruno passed you!", mila: "Mila passed you!" },
    go: "GO!",
    perfect: "PERFECT LANDING!",
    gain: "+ speed",
    ok: "Wobbly landing",
    nearMiss: "Almost wiped out!",
    crash: "WIPEOUT!",
    crashSaved: "Plan B kept your speed!",
    grazed: { barrier: "Scraped the barrier!", truck: "Scraped the truck!", fence: "Scraped the fence!" },
    poseDrop: "Landed mid-pose: show lost",
    wheelieDrop: "Wheelie too high!",
    crashReason: {
      upside: "Landed upside down",
      tilted: "The cart was tilted too far",
      barrier: "Hit the barrier",
      truck: "Hit the garbage truck",
      fence: "Weak jump: caught the fence",
      loop: "Not enough speed: fell off the loop",
      pose: "Landed mid-pose: let go before touching down",
      wheelie: "Wheelie went too far and flipped",
    },
    lip: "Right on the edge!",
    flip: (count) => (count > 1 ? `Flip ×${count}!` : "Flip!"),
    shortcut: "SHORTCUT!",
    hitCone: "Bonk! Cone",
    hitCrate: "Crate!",
    hitLine: "Caught the clothesline!",
    hitPothole: "Thud! Pothole",
    hitBin: "Trash bin!",
    hitGnome: "NOT THE GNOME!",
    hitHose: "Splash!",
    hitMelon: "Splat! Watermelon",
    hitOrange: "Orange crush!",
    hitStand: "Knocked over a stand!",
    helmet: "Watermelon helmet!",
    bounce: (combo) => (combo > 1 ? `Bounce ×${combo}!` : "Bounce!"),
    bounceMiss: "Lost the rhythm",
    bounceFlop: "Landed crooked on the awning",
    flock: { clean: "SLIPPED PAST THE PIGEONS!", scared: "Scared the pigeons!" },
    stairs: "Stairs: crouch to rattle less",
    cidinha: "MY TROLLEY!",
    vendorCalls: ["FRESH ORANGES!", "HOT PASTRIES!", "OVER HERE!", "FRESH FROM THE FARM!"],
    feira: { fair: "STREET MARKET", fruit: "FRUIT", greens: "VEGGIES", pastel: "PASTRIES", flowers: "FLOWERS", plaza: "MAIN SQUARE", sale: "LAST-CALL DEALS", ahead: "MARKET'S DOWN THE HILL!", soon: "LAST CALL'S COMING!" },
    loopDone: "LOOP!",
    loopSign: "MINIMUM SPEED: FLYING LOW",
    fieldSign: "HILLTOP PITCH",
    finishSigns: { arlindo: "GO, KIDS!", feira: "COME ON DOWN!", antena: "HILLTOP FANS", arraia: "404 JUNE FESTIVAL", christmas: "MERRY CHRISTMAS!" },
    finishCalls: {
      arlindo: { win: "BREAD'S ON THE HOUSE!", lose: "NEXT BATCH IS YOURS!" },
      feira: { win: "YOU TOOK THE WHOLE MARKET!", lose: "JUST IN TIME FOR LAST CALL!" },
      antena: { win: "WHAT A GOAL!", lose: "OFF THE POST!" },
      arraia: { win: "SWING YOUR PARTNER!", lose: "HERE COMES THE RAIN!" },
      christmas: { win: "BEST GIFT EVER!", lose: "SOCKS AGAIN!" },
    },
    finale: {
      arraia: {
        host: { deco: "And the Corn King is…\nDéco!", bruno: "And the Corn King is…\nBruno!", lina: "And the Corn Queen is…\nLina!", mila: "And the Corn Queen is…\nMila!" },
        flawless: "Didn't even brush\na paper flag!",
        close: "Won by a\ncorn kernel!",
        kid: { deco: "A crown? I came\nfor the corn cake.", lina: "The turbine wants\na crown too.", bruno: "Right on plan.\nCrown included.", mila: "I knew the bathtub\nwas aerodynamic." },
      },
      christmas: {
        host: { deco: "And the star of the street\nis… Déco!", bruno: "And the star of the street\nis… Bruno!", lina: "And the star of the street\nis… Lina!", mila: "And the star of the street\nis… Mila!" },
        flawless: "Didn't touch\na single gift!",
        close: "Won by one\nstring of lights!",
        kid: { deco: "That's the gift\nI asked for!", lina: "The turbine deserves\na gift too.", bruno: "It was in my letter\nto Santa. With charts.", mila: "The bathtub was\nvery well-behaved." },
      },
    },
    manhole: "Manhole!",
    jet: "BURST PIPE!",
    dusty: "Covered in cement!",
    hitBag: "Cement bag!",
    mila: "THIS WAY!",
    voices: {
      lina: { pass: "Turbo on!", passed: "Hey! Get back here!", crash: "It's a feature!", tease: "Need some tape?" },
      bruno: { pass: "Right on plan.", passed: "That wasn't in my notes.", crash: "I'm fine! I'm fine!", tease: "I did warn you." },
      mila: { pass: "Excuse me.", passed: "Interesting.", crash: "Meant to do that.", tease: "Noted." },
      deco: { pass: "Coming through!", passed: "Hey! Wait up!", crash: "Not again!", tease: "That one hurt!" },
    },
    croak: "RIBBIT!",
    residents: { startle: "WHOA!", filming: "GOING VIRAL!", jump: "WHAT A JUMP!" },
    live: "LIVE",
    secret: "GOLDEN GNOME!",
    chalk: { hold: "HOLD ↓", jump: "JUMP!" },
    coach: { hold: "HOLD", ready: "GET READY…", jump: "JUMP!", spin: "SPIN", space: "SPACE" },
    beep: "BEEP! BEEP!",
    courses: { arlindo: "Mr. Arlindo's Hill", feira: "Market Day", antena: "Antenna Hill", arraia: "June Festival Night", christmas: "Twinkle Street" },
    sections: {
      arlindo: { start: "Start", descent: "Descent", crests: "Bumps", obstacles: "Obstacles", arlindo: "Mr. Arlindo's house", truck: "Garbage truck", clothes: "Clothesline", final: "Final descent" },
      feira: { start: "Start", descent: "Descent", fruit: "Rolling fruit", market: "Market", descent2: "Second descent", stairs: "Stairway", plaza: "Square" },
      antena: { start: "Start", descent: "Descent", works: "Roadworks", loop: "Loop", manhole: "Manhole", final: "Stairways", plaza: "Pitch" },
      arraia: { start: "Start", gate: "Gate", stands: "Bleachers", stalls: "Stalls", bonfire: "Bonfire", final: "Court" },
      christmas: { start: "Start", lights: "Lights", gifts: "Gifts", santa: "Santa", baubles: "Baubles", foam: "Foam snow", float: "Float", garland: "Light string", final: "Square" },
    },
    sectionsShort: {
      arlindo: { arlindo: "Arlindo's", truck: "Truck" },
      feira: { descent2: "Descent 2" },
      antena: {},
      arraia: {},
      christmas: { foam: "Foam", garland: "Lights" },
    },
    christmas: {
      hits: { crate: "Gift box!", cone: "Little gift!", line: "Tangled in the lights!", hose: "Santa hug!", melon: "Giant bauble!", orange: "Little bauble!" },
      gift: "Gift unwrapped",
      duck: "String lights: crouch to go under",
      contest: "BEST-DECORATED STREET CONTEST",
      float: "SANTA'S PARADE FLOAT",
      shop: "CORNER BAZAAR",
      foam: "SNOW!",
      puddle: { slow: "Foam! Lost speed", boost: "Foam! The tub slid" },
    },
    arraia: {
      hits: { crate: "Hay bale!", bin: "Barrel!", line: "Caught the bunting!", hose: "Bumped the square dance!" },
      bale: "Busted hay bale",
      duck: "Bunting: crouch to go under",
      gate: "404 JUNE FESTIVAL",
      school: "SCHOOL 404",
      stalls: { pescaria: "FISHING GAME", pipoca: "POPCORN", milho: "CORN ON THE COB", maca: "CANDY APPLES", correio: "LOVE NOTES", argola: "RING TOSS" },
    },
    split: "Split",
    cobbles: "Cobblestones: crouch to rattle less",
    paddle: "paddling…",
    tips: {
      align: "In the air, spin with ← → until the landing outline turns green",
      alignTouch: "In the air, use the spin buttons until the landing outline turns green",
      alignPad: "In the air, spin with the d-pad until the landing outline turns green",
      barrier: "Barrier: crouch first, then jump high",
      duck: "Clothesline: crouch to pass under it",
      hit: "Jump over it to keep your speed",
      awnings: "Press SPACE right as the cart touches the awning",
      awningsTouch: "Tap JUMP right as the cart touches the awning",
      awningsPad: "Press A right as the cart touches the awning",
      loop: "Hold ↓ on the way down to hit the loop at full speed",
      loopTouch: "Hold CROUCH on the way down to hit the loop at full speed",
      loopPad: "Hold B on the way down to hit the loop at full speed",
      jumpLine: "Plan B: hold ↓ and the dotted line shows where the jump lands",
      jumpLineTouch: "Plan B: hold CROUCH and the dotted line shows where the jump lands",
      jumpLinePad: "Plan B: hold B to crouch and the dotted line shows where the jump lands",
      flip: "The pipe is about to burst! Hold ← until you flip",
      flipTouch: "The pipe is about to burst! Hold SPIN until you flip",
      flipPad: "The pipe is about to burst! Hold ← until you flip",
    },
    signs: {
      crouch: "CROUCH ON THE WAY DOWN",
      rollers: "JUMP AT THE TOP",
      crest: "CREST AHEAD",
      ramp: "RAMP: JUMP AT THE EDGE",
      land: "SPIN AND LAND ON THE SLOPE",
      cones: "CONES: JUMP",
      crates: "CRATE: JUMP",
      duck: "CLOTHESLINE: CROUCH",
      jump: "BARRIER: JUMP HIGH",
      shortcut: "SHORTCUT ↑ JUMP AT THE EDGE",
      cobbles: "COBBLESTONES",
      finish: "HOME STRETCH",
      pothole: "POTHOLE: JUMP",
      bins: "TRASH BINS: JUMP",
      hose: "HOSE: JUMP THE WATER",
      truck: "TRUCK BACKING UP: JUMP THE RAMP",
      yard: "SHORTCUT ↑ THROUGH THE YARD",
      fence: "FENCE: JUMP AT THE EDGE",
      fruit: "ROLLING FRUIT: JUMP",
      awnings: "AWNINGS ↑ JUMP THE RAMP",
      stairs: "STAIRS: CROUCH",
      rail: "HANDRAIL ↑ JUMP AT THE TOP",
      pigeons: "PIGEONS: GO OVER THEM",
      trolley: "RAMP ↑ BACK TO THE AWNINGS",
      loop: "LOOP: CROUCH ON THE WAY DOWN",
      bag: "SWINGING BAG: JUMP",
      seesaw: "SEESAW: JUMP AT THE TIP",
      works: "WORK ZONE: CAREFUL",
      manhole: "SHORTCUT ↓ CROUCH INTO THE MANHOLE",
      flags: "BUNTING: CROUCH",
      lights: "LIGHTS: CROUCH",
      roofs: "ROOFS ↑ CHARGE THE JUMP ON THE RAMP",
      quadrilha: "SQUARE DANCE: WAIT OR JUMP",
      bonfire: "BONFIRE: BIG JUMPS",
      gifts: "GIFTS: JUMP",
      santa: "INFLATABLE SANTA: WAIT OR JUMP",
      foam: "FOAM: JUMP OVER IT",
      float: "FLOAT ↑ JUMP THE RAMP",
      baubles: "ROLLING BAUBLES: JUMP",
    },
    start: "START",
    finish: "FINISH",
    show: {
      label: "Show",
      tricks: { lip: "Popped on the mark", perfect: "Perfect landing", rail: "Grinding", wheelie: "Wheelie", nearMiss: "Close call!", crate: "Busted crate" },
      poses: ["No hands!", "Standing!", "Flying!"],
      bank: (mult) => `Combo ×${mult}`,
      drop: "Combo lost",
    },
    results: {
      place: (ordinal) => `${ordinal} place`,
      arrival: (ordinal) => `Finished ${ordinal}`,
      show: "Race points",
      headline: { win: "Nobody could keep up with you!", close: "That was close! The win was right there.", second: "Nice run! Only the top step is left.", third: "You made the podium!", fourth: "Not this time. Ready for another race?" },
      time: (time) => `Race time: ${time}`,
      record: (time) => `Best time: ${time}`,
      newRecord: "New record!",
      facts: { perfect: "Perfect landings", crashes: "Crashes", combo: "Best combo", hits: "Bumps" },
      goals: {
        gnome: { label: "Grab the golden gnome in the yard", how: "Jump off the ramp at the SHORTCUT sign and touch it. Not the red ones!" },
        clean: { label: "Finish without hitting anything", how: "No touching obstacles, no potholes and no wiping out." },
        awnings: {
          label: "Bounce on all 9 awnings in a row",
          how: {
            keys: "Press SPACE on every awning, when the ring turns green.",
            touch: "Tap JUMP on every awning, when the ring turns green.",
            pad: "Press A on every awning, when the ring turns green.",
          },
        },
        pigeons: { label: "Jump over all the pigeons", how: "Crouch down the stairs, jump before the first one and land after the last." },
        jetFlip: {
          label: "Do a flip on the manhole jet",
          how: {
            keys: "Hold ↓ at the manhole. When the water shoots up, hold ← for a full spin.",
            touch: "Hold CROUCH at the manhole. When the water shoots up, hold SPIN all the way around.",
            pad: "Hold B at the manhole. When the water shoots up, hold ← for a full spin.",
          },
        },
        stands: { label: "Pass the bleachers with no crooked landings", how: "It's 13 ramps in a row. In the air, spin until the outline turns green." },
        float: {
          label: "Hop onto Santa's parade float",
          how: {
            keys: "Hold ↓ all the way to the gift ramp and press SPACE right at its tip.",
            touch: "Hold CROUCH all the way to the gift ramp and tap JUMP right at its tip.",
            pad: "Hold B all the way to the gift ramp and press A right at its tip.",
          },
        },
      },
      almostClean: "So close: just 1 bump!",
      allCarts: "Finish 1st with all 4 carts",
      allCartsHow: { lina: "Finish ahead of Lina on Market Day to unlock her cart.", mila: "Finish ahead of Mila on Antenna Hill to unlock her cart.", free: "Switch carts in the garage and win again with each one." },
      master: { text: "You've earned the title of Hill Master!", hint: "The golden pennant will ride with you in every race!" },
      again: "Race again",
      alt: "Change cart",
      unlocked: (cart) => `New cart unlocked: ${cart}! It's waiting in the garage.`,
      wonBy: { deco: (s) => `You finished ${s} s ahead of Déco!`, lina: (s) => `You finished ${s} s ahead of Lina!`, bruno: (s) => `You finished ${s} s ahead of Bruno!`, mila: (s) => `You finished ${s} s ahead of Mila!` },
      behind: { deco: (s) => `${s} s short of catching Déco.`, lina: (s) => `${s} s short of catching Lina.`, bruno: (s) => `${s} s short of catching Bruno.`, mila: (s) => `${s} s short of catching Mila.` },
      firstRun: "The first run is for learning the track. From the next one on, your rivals adapt to how you race.",
    },
    garage: {
      title: "Garage",
      track: (n, name) => `Track ${n}: ${name}`,
      special: (name) => `Christmas special · ${name}`,
      go: "Race!",
      traits: {
        deco: "The fastest on long slopes, but slower to pull off flips.",
        bruno: "Makes landings easier and keeps its speed even when you forget to crouch, but takes a while to get going.",
        lina: "Picks up speed fast and loses less momentum in bumps, but falls behind on long slopes.",
        mila: "Jumps higher and flips faster, but needs careful landings and loses more speed in bumps.",
      },
      bars: ["SPEED", "ACCELERATION", "TRICKS", "CONTROL"],
      barsSpoken: ([speed, accel, tricks, control]) => `Speed ${speed} out of 5, acceleration ${accel} out of 5, tricks ${tricks} out of 5, control ${control} out of 5.`,
      locked: { lina: "Finish ahead of Lina on Market Day to unlock.", mila: "Finish ahead of Mila on Antenna Hill to unlock." },
      ghost: (state) => `Best run ghost: ${state === "on" ? "on" : state === "off" ? "off" : "available after your first race"}`,
      ghostTitle: "Best run ghost",
      ghostLead: "Race against your record",
      ghostLater: "Available after your first race",
      keys: "← → Switch cart · Enter or Space: race · G: show/hide ghost",
      pad: "D-pad: switch cart · A: race · Y: show/hide ghost",
      touch: "Tap a cart, then RACE!",
      fresh: { tag: "NEW!", announce: (cart, rider, trait) => `New cart in the garage: ${cart}, ${rider}'s ride. ${trait}` },
    },
    touch: { crouch: "CROUCH", jump: "JUMP", spin: "SPIN" },
    rivalNames: { deco: "Déco", lina: "Lina", bruno: "Bruno", mila: "Mila" },
    carts: { deco: "Wooden Lightning", lina: "Grandma's Turbo", bruno: "Plan B", mila: "The Tub" },
    mastery: { title: "Hill Master", count: (won, total) => `${won} of ${total}`, todo: "Win the first 3 tracks with all 4 carts to earn the golden pennant.", done: "You won the first 3 tracks with all 4 carts and unlocked the golden pennant! Now it rides with your cart in every race." },
    youAre: (name) => `${name} (you)`,
    puddle: { slow: "Puddle! Lost speed", boost: "Splash! The tub slid" },
    potholeBounce: "Boing! Hit the pothole",
    challenge: {
      done: "Challenge complete!",
      awnings: (n, total) => `Awning ${n} of ${total}!`,
      allAwnings: "ALL 9 AWNINGS!",
      stands: (n, total) => `Ramp ${n} of ${total}`,
      standsLost: (n, total) => `Crooked landing: ${n} of ${total}`,
      allStands: "PERFECT BLEACHERS!",
      cleanSoFar: "NOT A SINGLE BUMP SO FAR!",
      pigeonSign: "PIGEONS BELOW: JUMP BEFORE THEM",
    },
    ghost: "Your best",
  },
});
