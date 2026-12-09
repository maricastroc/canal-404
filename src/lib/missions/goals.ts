import { countOf, formatNumber } from "@/i18n/format";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { CART_IDS, isCart, type CartId } from "@/games/downhill-derby/sim/carts";
import { KID_INFO, KIDS, kidOf, type KidId } from "@/games/pajama-war/config";
import { LEVELS, starsFor } from "@/games/bad-ideas-lab/levels";
import type { GameSlug } from "@/lib/competition/boards";
import { machineSeconds, raceSeconds } from "@/lib/competition/format";
import { measureNote, type Measure } from "./measure";

export type GoalStat =
  | "parts"
  | "untouched"
  | "steps"
  | "won"
  | "score"
  | "bestStreak"
  | "hitsTaken"
  | "lunchLadyHits"
  | "interrupts"
  | "launches"
  | "combos"
  | "mess"
  | "gadgets"
  | "bumps"
  | "resumed"
  | "stickersLeft"
  | "monitorsLeft"
  | "damageTaken"
  | "kos"
  | "hp"
  | "kid"
  | "raceMs"
  | "crashes"
  | "knocks"
  | "crooked"
  | "cart"
  | "gnome"
  | "pigeons"
  | "loops"
  | "show"
  | "timeMs"
  | "misses"
  | "perfect"
  | "missedNotes"
  | "dropped"
  | "noise"
  | "turns"
  | "wakes"
  | "creaks"
  | "hints";

export type Condition = { stat: GoalStat; op: "min" | "max"; value: number };

export type Evidence = Partial<Record<GoalStat, number>>;

export type GoalCheck = { passed: true } | { passed: false; condition: Condition; actual: number | null };

export const GOAL_STATS: readonly GoalStat[] = [
  "parts",
  "untouched",
  "steps",
  "won",
  "score",
  "bestStreak",
  "hitsTaken",
  "lunchLadyHits",
  "interrupts",
  "launches",
  "combos",
  "mess",
  "gadgets",
  "bumps",
  "resumed",
  "stickersLeft",
  "monitorsLeft",
  "damageTaken",
  "kos",
  "hp",
  "kid",
  "raceMs",
  "crashes",
  "knocks",
  "crooked",
  "cart",
  "gnome",
  "pigeons",
  "loops",
  "show",
  "timeMs",
  "misses",
  "perfect",
  "missedNotes",
  "dropped",
  "noise",
  "turns",
  "wakes",
  "creaks",
  "hints",
];

export function isCondition(value: unknown): value is Condition {
  if (!value || typeof value !== "object") return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.stat === "string" &&
    (GOAL_STATS as readonly string[]).includes(c.stat) &&
    (c.op === "min" || c.op === "max") &&
    typeof c.value === "number" &&
    Number.isInteger(c.value) &&
    c.value >= 0
  );
}

export function checkGoal(goal: readonly Condition[], evidence: Evidence): GoalCheck {
  for (const condition of goal) {
    const actual = evidence[condition.stat];
    if (typeof actual !== "number") return { passed: false, condition, actual: null };
    const ok = condition.op === "min" ? actual >= condition.value : actual <= condition.value;
    if (!ok) return { passed: false, condition, actual };
  }
  return { passed: true };
}

function plural(n: number, one: string, many: string, locale: Locale) {
  return countOf(n, [one, many], locale);
}

export { machineSeconds };

const KID_ARTICLE: Record<KidId, string> = { deco: "o", bruno: "o", mila: "a" };

const KID_TEXT = localized<{ name: (kid: KidId) => string; other: string }>({
  "pt-BR": { name: (kid) => `${KID_ARTICLE[kid]} ${KID_INFO[kid].name}`, other: "outra criança" },
  en: { name: (kid) => KID_INFO[kid].name, other: "another kid" },
});

function kidName(index: number, locale: Locale) {
  const kid = KIDS[index];
  return kid ? KID_TEXT[locale].name(kid) : KID_TEXT[locale].other;
}

const CART_TEXT = localized<{ carts: Record<CartId, { name: string; rider: string }>; other: string }>({
  "pt-BR": {
    carts: {
      deco: { name: "o Relâmpago de Madeira", rider: "o Relâmpago de Madeira, do Déco" },
      bruno: { name: "o Plano B", rider: "o Plano B, do Bruno" },
      lina: { name: "a Turbina da Vovó", rider: "a Turbina da Vovó, da Lina" },
      mila: { name: "a Banheira", rider: "a Banheira, da Mila" },
    },
    other: "outro carrinho",
  },
  en: {
    carts: {
      deco: { name: "the Wooden Lightning", rider: "Déco's Wooden Lightning" },
      bruno: { name: "Plan B", rider: "Bruno's Plan B" },
      lina: { name: "Grandma's Turbo", rider: "Lina's Grandma's Turbo" },
      mila: { name: "The Tub", rider: "Mila's Tub" },
    },
    other: "another cart",
  },
});

function cartName(index: number, locale: Locale) {
  const cart = CART_IDS[index];
  return cart ? CART_TEXT[locale].carts[cart].name : CART_TEXT[locale].other;
}

const LOST = localized<{ games: Partial<Record<GameSlug, string>>; other: string }>({
  "pt-BR": {
    games: {
      "dead-end-street": "a munição acabou antes de completar a fase",
      "food-fight": "os guardanapos acabaram antes do sinal",
      "operation-recess": "os corações do Bruno acabaram antes do fim da fase",
      "pajama-war": "sua energia acabou antes do fim da guerra",
      "talent-show": "a música terminou sem nenhuma estrela",
    },
    other: "a partida não terminou",
  },
  en: {
    games: {
      "dead-end-street": "you ran out of ammo before clearing the level",
      "food-fight": "you ran out of napkins before the bell",
      "operation-recess": "Bruno ran out of hearts before the end of the level",
      "pajama-war": "you ran out of energy before the end of the war",
      "talent-show": "the song ended without a single star",
    },
    other: "the run didn't finish",
  },
});

const pt = (n: number, one: string, many: string) => plural(n, one, many, "pt-BR");
const en = (n: number, one: string, many: string) => plural(n, one, many, "en");

function bound(op: Condition["op"], value: number, one: string, many: string, none = "nenhum") {
  if (op === "max" && value === 0) return none;
  return `${op === "min" ? "pelo menos" : "no máximo"} ${pt(value, one, many)}`;
}

function boundEn(op: Condition["op"], value: number, one: string, many: string) {
  if (op === "max" && value === 0) return `no ${many}`;
  return `${op === "min" ? "at least" : "at most"} ${en(value, one, many)}`;
}

const ACTUAL = localized<(stat: GoalStat, actual: number, game: GameSlug) => string>({
  "pt-BR": (stat, actual, game) => {
    switch (stat) {
      case "parts":
        return `a máquina usou ${pt(actual, "peça", "peças")}`;
      case "untouched":
        return actual === 1 ? "a bolinha não passou por 1 peça" : `a bolinha não passou por ${actual} peças`;
      case "steps":
        return `a bolinha levou ${machineSeconds(actual, "pt-BR")}`;
      case "won":
        return LOST["pt-BR"].games[game] ?? LOST["pt-BR"].other;
      case "score":
        return `você fez ${pt(actual, "ponto", "pontos")}`;
      case "bestStreak":
        return `sua melhor sequência foi de ${pt(actual, "acerto", "acertos")}`;
      case "hitsTaken":
        return `você levou ${pt(actual, "pudim", "pudins")}`;
      case "lunchLadyHits":
        return actual === 1 ? "a tia levou 1 lanche" : `a tia levou ${actual} lanches`;
      case "interrupts":
        return `você acertou ${pt(actual, "vez", "vezes")} na hora H`;
      case "launches":
        return `você usou ${pt(actual, "lançamento", "lançamentos")}`;
      case "combos":
        return actual === 0 ? "nenhum lançamento derrubou dois alvos de uma vez" : `você derrubou dois alvos de uma vez ${pt(actual, "vez", "vezes")}`;
      case "mess":
        return actual === 1 ? "só 1 coisa do quintal saiu do lugar" : `só ${actual} coisas do quintal saíram do lugar`;
      case "gadgets":
        return actual === 0 ? "nenhuma engenhoca disparou" : `você disparou ${pt(actual, "engenhoca", "engenhocas")}`;
      case "bumps":
        return `o Bruno perdeu ${pt(actual, "coração", "corações")}`;
      case "resumed":
        return "a partida continuou do sino, e a missão vale só para a fase inteira";
      case "stickersLeft":
        return actual === 1 ? "faltou 1 figurinha" : `faltaram ${actual} figurinhas`;
      case "monitorsLeft":
        return actual === 1 ? "faltou derrubar 1 monitor" : `faltou derrubar ${actual} monitores`;
      case "damageTaken":
        return actual === 1 ? "você levou 1 travesseirada" : `você levou ${actual} travesseiradas`;
      case "kos":
        return actual === 0 ? "você não nocauteou ninguém" : `você nocauteou ${pt(actual, "criança", "crianças")}`;
      case "hp":
        return `você terminou com ${pt(actual, "ponto", "pontos")} de energia`;
      case "kid":
        return `você jogou com ${kidName(actual, "pt-BR")}`;
      case "raceMs":
        return `você desceu em ${raceSeconds(actual, "pt-BR")}`;
      case "crashes":
        return `você capotou ${pt(actual, "vez", "vezes")}`;
      case "knocks":
        return `você trombou em ${pt(actual, "coisa", "coisas")}`;
      case "crooked":
        return `você pousou torto ${pt(actual, "vez", "vezes")}`;
      case "cart":
        return `você correu com ${cartName(actual, "pt-BR")}`;
      case "gnome":
        return "o anão dourado ficou para trás";
      case "pigeons":
        return "você não passou voando por cima dos pombos";
      case "loops":
        return "você não fechou o looping";
      case "show":
        return `você fez ${pt(actual, "ponto", "pontos")} de show`;
      case "timeMs":
        return `você levou ${raceSeconds(actual, "pt-BR")}`;
      case "misses":
        return `você errou ${pt(actual, "arremesso", "arremessos")}`;
      case "perfect":
        return `você acertou ${pt(actual, "nota", "notas")} na mosca`;
      case "missedNotes":
        return `você perdeu ${pt(actual, "nota", "notas")}`;
      case "dropped":
        return actual === 1 ? "você soltou 1 nota comprida antes da hora" : `você soltou ${actual} notas compridas antes da hora`;
      case "noise":
        return `você tocou ${pt(actual, "vez", "vezes")} fora de hora`;
      case "turns":
        return `você usou ${pt(actual, "jogada", "jogadas")}`;
      case "wakes":
        return actual === 1 ? "alguém acordou 1 vez" : `alguém acordou ${actual} vezes`;
      case "creaks":
        return actual === 1 ? "uma tábua rangeu fora do cuco" : `as tábuas rangeram ${actual} vezes fora do cuco`;
      case "hints":
        return "você pediu dica nesta partida";
    }
  },
  en: (stat, actual, game) => {
    switch (stat) {
      case "parts":
        return `the machine used ${en(actual, "part", "parts")}`;
      case "untouched":
        return actual === 1 ? "the ball skipped 1 part" : `the ball skipped ${actual} parts`;
      case "steps":
        return `the ball took ${machineSeconds(actual, "en")}`;
      case "won":
        return LOST.en.games[game] ?? LOST.en.other;
      case "score":
        return `you scored ${en(actual, "point", "points")}`;
      case "bestStreak":
        return `your best streak was ${en(actual, "hit", "hits")}`;
      case "hitsTaken":
        return `you got hit by ${en(actual, "pudding", "puddings")}`;
      case "lunchLadyHits":
        return actual === 1 ? "the lunch lady got hit by 1 snack" : `the lunch lady got hit by ${actual} snacks`;
      case "interrupts":
        return `you landed ${en(actual, "just-in-time hit", "just-in-time hits")}`;
      case "launches":
        return `you used ${en(actual, "launch", "launches")}`;
      case "combos":
        return actual === 0 ? "no launch knocked down two targets at once" : `you knocked down two targets at once ${en(actual, "time", "times")}`;
      case "mess":
        return actual === 1 ? "only 1 thing in the yard got moved" : `only ${actual} things in the yard got moved`;
      case "gadgets":
        return actual === 0 ? "no gadget went off" : `you set off ${en(actual, "gadget", "gadgets")}`;
      case "bumps":
        return `Bruno took ${en(actual, "hit", "hits")}`;
      case "resumed":
        return "the run continued from a bell, and the mission only counts the whole level";
      case "stickersLeft":
        return actual === 1 ? "1 sticker was missing" : `${actual} stickers were missing`;
      case "monitorsLeft":
        return actual === 1 ? "1 monitor was still standing" : `${actual} monitors were still standing`;
      case "damageTaken":
        return actual === 1 ? "you took 1 pillow hit" : `you took ${actual} pillow hits`;
      case "kos":
        return actual === 0 ? "you didn't knock anyone out" : `you knocked out ${en(actual, "kid", "kids")}`;
      case "hp":
        return `you finished with ${en(actual, "energy point", "energy points")}`;
      case "kid":
        return `you played as ${kidName(actual, "en")}`;
      case "raceMs":
        return `you got down in ${raceSeconds(actual, "en")}`;
      case "crashes":
        return `you crashed ${en(actual, "time", "times")}`;
      case "knocks":
        return `you bumped into ${en(actual, "thing", "things")}`;
      case "crooked":
        return `you landed crooked ${en(actual, "time", "times")}`;
      case "cart":
        return `you raced with ${cartName(actual, "en")}`;
      case "gnome":
        return "the golden gnome was left behind";
      case "pigeons":
        return "you didn't fly over the pigeons";
      case "loops":
        return "you didn't make it round the loop";
      case "show":
        return `you scored ${en(actual, "show point", "show points")}`;
      case "timeMs":
        return `you took ${raceSeconds(actual, "en")}`;
      case "misses":
        return `you missed ${en(actual, "throw", "throws")}`;
      case "perfect":
        return `you hit ${en(actual, "bullseye note", "bullseye notes")}`;
      case "missedNotes":
        return `you missed ${en(actual, "note", "notes")}`;
      case "dropped":
        return `you let go of ${en(actual, "long note", "long notes")} too early`;
      case "noise":
        return `you played ${en(actual, "stray tap", "stray taps")}`;
      case "turns":
        return `you used ${en(actual, "move", "moves")}`;
      case "wakes":
        return `someone woke up ${en(actual, "time", "times")}`;
      case "creaks":
        return `the floor creaked ${en(actual, "time", "times")} outside the cuckoo`;
      case "hints":
        return "you asked for a hint in this run";
    }
  },
});

const TARGET = localized<(condition: Condition) => string | null>({
  "pt-BR": ({ stat, op, value }) => {
    switch (stat) {
      case "parts":
        return `a missão pede ${bound(op, value, "peça", "peças", "nenhuma")}`;
      case "untouched":
        return value === 0 ? "a missão pede que ela passe por todas" : null;
      case "steps":
        return op === "max" ? `a missão pede até ${machineSeconds(value, "pt-BR")}` : null;
      case "score":
        return `a missão pede ${bound(op, value, "ponto", "pontos")}`;
      case "bestStreak":
        return op === "min" ? `a missão pede ${pt(value, "acerto seguido", "acertos seguidos")}` : null;
      case "hitsTaken":
        return op === "max" && value === 0 ? "na missão não pode levar nenhum" : `a missão aceita ${bound(op, value, "pudim", "pudins")}`;
      case "lunchLadyHits":
        return op === "max" && value === 0 ? "na missão a tia não pode levar nenhum" : null;
      case "interrupts":
        return op === "min" ? `a missão pede ${pt(value, "vez", "vezes")}` : null;
      case "launches":
        return `a missão pede ${bound(op, value, "lançamento", "lançamentos")}`;
      case "combos":
        return op === "min" && value > 1 ? `a missão pede ${pt(value, "vez", "vezes")}` : null;
      case "mess":
        return op === "min" ? `a missão pede ${value}` : null;
      case "gadgets":
        return op === "min" ? `a missão pede ${pt(value, "engenhoca", "engenhocas")}` : null;
      case "bumps":
        return op === "max" && value === 0 ? "a missão não aceita perder nenhum coração" : `a missão aceita perder ${bound(op, value, "coração", "corações")}`;
      case "damageTaken":
        return `a missão aceita ${bound(op, value, "travesseirada", "travesseiradas", "nenhuma")}`;
      case "kos":
        return op === "min" ? `a missão pede ${pt(value, "nocaute", "nocautes")}` : null;
      case "hp":
        return op === "min" ? `a missão pede ${pt(value, "ponto", "pontos")}` : null;
      case "kid":
        return `a missão pede ${kidName(value, "pt-BR")}`;
      case "raceMs":
        return op === "max" ? `a missão pede até ${raceSeconds(value, "pt-BR")}` : null;
      case "crashes":
        return op === "max" && value === 0 ? "na missão não pode capotar nenhuma vez" : `a missão aceita ${bound(op, value, "capotada", "capotadas", "nenhuma")}`;
      case "knocks":
        return op === "max" && value === 0 ? "na missão não pode trombar em nada" : `a missão aceita ${bound(op, value, "trombada", "trombadas", "nenhuma")}`;
      case "crooked":
        return op === "max" && value === 0 ? "na missão não pode pousar torto nenhuma vez" : `a missão aceita ${bound(op, value, "pouso torto", "pousos tortos")}`;
      case "cart":
        return `a missão pede ${cartName(value, "pt-BR")}`;
      case "show":
        return op === "min" ? `a missão pede ${pt(value, "ponto", "pontos")}` : null;
      case "timeMs":
        return op === "max" ? `a missão pede até ${raceSeconds(value, "pt-BR")}` : null;
      case "misses":
        return op === "max" ? `a missão aceita errar ${bound(op, value, "arremesso", "arremessos")}` : null;
      case "perfect":
        return op === "min" ? `a missão pede ${pt(value, "nota", "notas")} na mosca` : null;
      case "missedNotes":
        return op === "max" ? `a missão aceita perder ${bound(op, value, "nota", "notas", "nenhuma")}` : null;
      case "dropped":
        return op === "max" ? `a missão aceita soltar antes da hora ${bound(op, value, "nota", "notas", "nenhuma")}` : null;
      case "noise":
        return op === "max" && value === 0 ? "na missão não pode tocar fora de hora nenhuma vez" : null;
      case "turns":
        return op === "max" ? `a missão pede até ${pt(value, "jogada", "jogadas")}` : null;
      case "wakes":
        return op === "max" && value === 0 ? "na missão ninguém pode acordar" : null;
      case "creaks":
        return op === "max" && value === 0 ? "na missão nenhuma tábua pode ranger fora do cuco" : null;
      case "hints":
        return op === "max" && value === 0 ? "na missão a partida só vale sem pedir dica" : null;
      default:
        return null;
    }
  },
  en: ({ stat, op, value }) => {
    switch (stat) {
      case "parts":
        return `the mission asks for ${boundEn(op, value, "part", "parts")}`;
      case "untouched":
        return value === 0 ? "the mission needs it to go through all of them" : null;
      case "steps":
        return op === "max" ? `the mission asks for ${machineSeconds(value, "en")} or less` : null;
      case "score":
        return `the mission asks for ${boundEn(op, value, "point", "points")}`;
      case "bestStreak":
        return op === "min" ? `the mission asks for ${en(value, "hit in a row", "hits in a row")}` : null;
      case "hitsTaken":
        return op === "max" && value === 0 ? "the mission doesn't allow any" : `the mission allows ${boundEn(op, value, "pudding", "puddings")}`;
      case "lunchLadyHits":
        return op === "max" && value === 0 ? "in the mission she can't take a single one" : null;
      case "interrupts":
        return op === "min" ? `the mission asks for ${formatNumber(value, "en")}` : null;
      case "launches":
        return `the mission asks for ${boundEn(op, value, "launch", "launches")}`;
      case "combos":
        return op === "min" && value > 1 ? `the mission asks for ${en(value, "time", "times")}` : null;
      case "mess":
        return op === "min" ? `the mission asks for ${value}` : null;
      case "gadgets":
        return op === "min" ? `the mission asks for ${en(value, "gadget", "gadgets")}` : null;
      case "bumps":
        return `the mission allows ${boundEn(op, value, "hit", "hits")}`;
      case "damageTaken":
        return `the mission allows ${boundEn(op, value, "pillow hit", "pillow hits")}`;
      case "kos":
        return op === "min" ? `the mission asks for ${en(value, "knockout", "knockouts")}` : null;
      case "hp":
        return op === "min" ? `the mission asks for ${en(value, "point", "points")}` : null;
      case "kid":
        return `the mission asks for ${kidName(value, "en")}`;
      case "raceMs":
        return op === "max" ? `the mission asks for ${raceSeconds(value, "en")} or less` : null;
      case "crashes":
        return op === "max" && value === 0 ? "the mission doesn't allow a single crash" : `the mission allows ${boundEn(op, value, "crash", "crashes")}`;
      case "knocks":
        return op === "max" && value === 0 ? "the mission doesn't allow bumping into anything" : `the mission allows ${boundEn(op, value, "bump", "bumps")}`;
      case "crooked":
        return `the mission allows ${boundEn(op, value, "crooked landing", "crooked landings")}`;
      case "cart":
        return `the mission asks for ${cartName(value, "en")}`;
      case "show":
        return op === "min" ? `the mission asks for ${en(value, "point", "points")}` : null;
      case "timeMs":
        return op === "max" ? `the mission asks for ${raceSeconds(value, "en")} or less` : null;
      case "misses":
        return op === "max" ? `the mission allows ${boundEn(op, value, "missed throw", "missed throws")}` : null;
      case "perfect":
        return op === "min" ? `the mission asks for ${en(value, "bullseye note", "bullseye notes")}` : null;
      case "missedNotes":
        return op === "max" ? `the mission allows ${boundEn(op, value, "missed note", "missed notes")}` : null;
      case "dropped":
        return op === "max" ? `the mission allows ${boundEn(op, value, "early release", "early releases")}` : null;
      case "noise":
        return op === "max" && value === 0 ? "the mission doesn't allow a single stray tap" : null;
      case "turns":
        return op === "max" ? `the mission asks for ${en(value, "move", "moves")} or fewer` : null;
      case "wakes":
        return op === "max" && value === 0 ? "in the mission nobody can wake up" : null;
      case "creaks":
        return op === "max" && value === 0 ? "in the mission no board can creak outside the cuckoo" : null;
      case "hints":
        return op === "max" && value === 0 ? "the mission only counts runs without hints" : null;
      default:
        return null;
    }
  },
});

export function describeActual(stat: GoalStat, actual: number, game: GameSlug, locale: Locale) {
  return ACTUAL[locale](stat, actual, game);
}

export function describeTarget(condition: Condition, locale: Locale): string | null {
  return TARGET[locale](condition);
}

function sentence(text: string) {
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}

const SHORTFALL = localized({
  "pt-BR": { unknown: "Essa partida não mostrou o que a missão pede.", join: (actual: string, target: string) => `${actual}, e ${target}` },
  en: { unknown: "This run didn't show what the mission asks for.", join: (actual: string, target: string) => `${actual}, and ${target}` },
});

export function describeShortfall(check: Extract<GoalCheck, { passed: false }>, game: GameSlug, locale: Locale) {
  if (check.actual === null) return SHORTFALL[locale].unknown;
  const actual = describeActual(check.condition.stat, check.actual, game, locale);
  const target = check.condition.stat === "won" || (check.condition.stat === "combos" && check.actual === 0) ? null : describeTarget(check.condition, locale);
  return sentence(target ? SHORTFALL[locale].join(actual, target) : actual);
}

export function missionOverridesStars(mission: { game: GameSlug; level?: string | null; goal: readonly Condition[] }) {
  const parts = mission.game === "bad-ideas-lab" ? mission.goal.find((c) => c.stat === "parts" && c.op === "min") : undefined;
  const level = LEVELS.find((l) => l.id === mission.level);
  return Boolean(parts && level && starsFor(parts.value, level.par) < 3);
}

const NOTES = localized({
  "pt-BR": {
    parts: (parts: number, stars: number) =>
      `Esta missão pede ${pt(parts, "peça", "peças")}, então a fase rende no máximo ${pt(stars, "estrela", "estrelas")}. Tudo bem: para a missão, o que conta é concluir o desafio.`,
    recess: "Na missão, toda tentativa começa do início da fase. Os sinos tocam, mas não salvam o progresso.",
    derby: "Na missão, a posição na corrida não conta: vale só a meta. Use o carrinho que quiser.",
    derbyCart: (name: string) => `Na missão, a posição na corrida não conta: vale só a meta. Você corre com ${name}. Seu carrinho favorito continua o mesmo fora dela.`,
    kid: (name: string) => `Nesta missão, você joga com ${name}. Sua criança favorita continua a mesma fora dela.`,
    bedtime: "Na missão, a partida só vale sem pedir dica. Desfazer jogadas pode.",
  },
  en: {
    parts: (parts: number, stars: number) =>
      `This mission asks for ${en(parts, "part", "parts")}, so the level gives ${en(stars, "star", "stars")} at most. That's fine: for the mission, what counts is beating the challenge.`,
    recess: "In the mission, every attempt starts from the beginning of the level. The bells ring, but they don't save your progress.",
    derby: "In the mission, your place in the race doesn't count: only the goal does. Pick any cart you like.",
    derbyCart: (name: string) => `In the mission, your place in the race doesn't count: only the goal does. You race with ${name}. Your favorite cart stays the same outside of it.`,
    kid: (name: string) => `In this mission, you play as ${name}. Your favorite kid stays the same outside of it.`,
    bedtime: "In the mission, a run only counts without hints. Undoing moves is fine.",
  },
});

export function missionNotes(mission: { game: GameSlug; level?: string | null; goal: readonly Condition[]; measure?: Measure; setup?: { character?: string } }, locale: Locale) {
  const notes: string[] = [];
  const text = NOTES[locale];
  const parts = mission.game === "bad-ideas-lab" ? mission.goal.find((c) => c.stat === "parts" && c.op === "min") : undefined;
  const level = LEVELS.find((l) => l.id === mission.level);
  if (parts && level) {
    const stars = starsFor(parts.value, level.par);
    if (stars < 3) notes.push(text.parts(parts.value, stars));
  }
  if (mission.game === "operation-recess") notes.push(text.recess);
  if (mission.game === "past-bedtime") notes.push(text.bedtime);
  const kid = mission.setup?.character;
  if (mission.game === "downhill-derby") notes.push(isCart(kid) ? text.derbyCart(CART_TEXT[locale].carts[kid].rider) : text.derby);
  if (mission.game === "pajama-war" && kid) {
    const forced = kidOf(kid);
    const index = forced ? KIDS.indexOf(forced) : -1;
    if (index >= 0) notes.push(text.kid(kidName(index, locale)));
  }
  if (mission.measure) notes.push(measureNote(mission.measure, locale));
  return notes;
}
