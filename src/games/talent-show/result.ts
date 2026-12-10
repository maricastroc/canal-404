import type { GameResult } from "@/games/types";
import { localized } from "@/i18n/copy";
import { formatNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/locales";
import { TALENT_COPY, type JuryId } from "./copy";
import { JURY_ORDER, plateBase, plateGrades } from "./scenes/jury";
import type { RunReport } from "./scenes/StageScene";
import { CROWD, POINTS, runScore, runStats, SCORE_PER_POINT, type Mark } from "./sim/judge";
import type { SongId } from "./song/notation";
import { SONG_ORDER, SONGS } from "./song/songs";

export const REPLAY_KIND = "talent-taps";

type Tier = 0 | 1 | 2 | 3;
type Remark = { judge: JuryId; line: string };
type CutCause = "idle" | "noise" | "miss" | "dropped";

const ON_TIME_MS = 20;
const DRIFT_MS = 40;
const DRIFT_MIN_HITS = 16;
type Remarks = Record<SongId, Record<Tier, readonly Remark[]>>;

const remark = (judge: JuryId, line: string): Remark => ({ judge, line });

const COPY = localized({
  "pt-BR": {
    again: "Tocar de novo",
    timing: "Tempo médio",
    onTime: "no tempo",
    off: (ms: number, late: boolean) => `${ms} ms ${late ? "atrasado" : "adiantado"}`,
    titles: { 3: "Que show!", 2: "Bela apresentação!", 1: "Você passou!", 0: "Quase lá!" } as Record<Tier, string>,
    champions: "Campeões do 404!",
    radio: "A gravação do seu show já está tocando no rádio da sala!",
    judges: { inspector: "Inspetor", arlindo: "Seu\u00a0Arlindo", lunch: "Tia" } satisfies Record<JuryId, string>,
    jury: (grades: string) => `Notas do júri: ${grades}`,
    onStage: (seconds: number) => `Tempo no palco: ${seconds} ${seconds === 1 ? "segundo" : "segundos"}`,
    remarks: {
      theme: {
        3: [remark("lunch", "Dez! Quem toca balde desse jeito ganha repeteco na merenda."), remark("arlindo", "Até eu bati o pé. Não conta pra ninguém.")],
        2: [remark("arlindo", "Esse balde não é o que sumiu do meu quintal? Bom, pelo menos soou bem."), remark("lunch", "Tá quase no ponto, que nem o arroz de quarta.")],
        1: [remark("inspector", "Ritmo aceitável. Volume, nem tanto."), remark("lunch", "Faltou tempero, mas a panela é boa.")],
        0: [remark("inspector", "Batidas fora do tempo: muitas. Nova tentativa: obrigatória."), remark("arlindo", "Parecia obra no meu quintal. Tenta de novo, e no ritmo dessa vez.")],
      },
      signoff: {
        3: [remark("lunch", "Que coisa mais linda. Chorei no avental."), remark("inspector", "Silêncio entre as notas, na hora certa. Raro.")],
        2: [remark("arlindo", "Me lembrou o fim da programação de antigamente. Quase dormi. No bom sentido."), remark("lunch", "Deu até vontade de um chazinho e cama.")],
        1: [remark("inspector", "Música calma, mãos apressadas. Segure cada nota até o fim."), remark("arlindo", "Segurou umas notas. Outras fugiram.")],
        0: [remark("arlindo", "Tá soltando a tecla cedo demais. Segura até o fim, ora essa!"), remark("lunch", "Calma, querida. Nota comprida é pra segurar até o fim.")],
      },
      recess: {
        3: [remark("lunch", "Igualzinho, do começo ao fim! Vou pedir bis."), remark("arlindo", "Certinho. Parecia fita gravada. Não que eu tenha gostado.")],
        2: [remark("inspector", "Escutou antes de tocar. Gostei. É raro."), remark("lunch", "A Mila chamou e vocês vieram. Gosto de criança que escuta.")],
        1: [remark("inspector", "O gravador estava ótimo. O eco, nem tanto."), remark("arlindo", "Calma! Deixa a menina terminar antes de responder.")],
        0: [remark("arlindo", "A Mila tocou uma música e vocês responderam outra."), remark("lunch", "Primeiro escuta, depois toca. Que nem fila do lanche.")],
      },
      street: {
        3: [remark("lunch", "Chacoalhou tanto que eu sacudi a concha de sopa junto!"), remark("inspector", "Rápido e no tempo. Vou ter que anotar um elogio.")],
        2: [remark("arlindo", "Essa música me lembra a bagunça no meu quintal. Mas tá, tocaram bem."), remark("lunch", "Meus pés foram sozinhos pro meio da cantina!")],
        1: [remark("inspector", "Notas entre as batidas exigem atenção. Faltou atenção."), remark("arlindo", "Chacoalha menos e escuta mais.")],
        0: [remark("arlindo", "Sem saída mesmo: o ritmo se perdeu no meio da rua."), remark("inspector", "Barulho demais para uma rua tão pequena.")],
      },
      static: {
        3: [remark("inspector", "A imagem sumiu e o ritmo ficou. Aprovado."), remark("arlindo", "Nem a minha antena pega tão bem.")],
        2: [remark("lunch", "Caiu o sinal e vocês nem piscaram. Orgulho da cantina!"), remark("inspector", "Seguiram o ritmo no escuro. Aceitável. Muito aceitável.")],
        1: [remark("arlindo", "Lá em casa, quando o sinal cai, eu dou um tapa na TV. Funciona melhor."), remark("lunch", "Quando a imagem some, conta na cabeça: um, dois, três, quatro.")],
        0: [remark("inspector", "Sem sinal, o ritmo sumiu junto. Conte as batidas e tente de novo."), remark("arlindo", "Chuvisco eu tenho em casa. De graça.")],
      },
      medley: {
        3: [remark("lunch", "Nota dez, repeteco e sobremesa pra banda toda!"), remark("inspector", "Registro na prancheta: quase nota máxima. Não se acostumem.")],
        2: [remark("arlindo", "Tá bom, tá bom. Eu admito: vocês são campeões."), remark("lunch", "Tudo junto e misturado, que nem a sopa de segunda!")],
        1: [remark("inspector", "Campeões. Barulhentos, mas campeões."), remark("arlindo", "Ganharam. Agora devolvam o meu balde.")],
        0: [remark("arlindo", "Quase levaram o show. Quase."), remark("lunch", "Respira, toma uma água e tenta de novo. A final espera.")],
      },
      encore: {
        3: [remark("lunch", "Bis com nota dez! Vou pendurar a foto na cantina."), remark("inspector", "Bis aprovado. Excepcionalmente.")],
        2: [remark("arlindo", "Até o bis foi bom. Que coisa."), remark("lunch", "Pode tocar no meu aniversário!")],
        1: [remark("inspector", "Bis concedido. O volume, não."), remark("arlindo", "Bis é bis. Mas podia ser melhor.")],
        0: [remark("arlindo", "Nem todo bis dá certo, criança."), remark("lunch", "Respira e toca de novo. A plateia espera.")],
      },
    } satisfies Remarks,
    hints: {
      0: "Alcance pelo menos 45% de precisão para conquistar a primeira estrela.",
      1: "Alcance pelo menos 80% de precisão para conquistar a segunda estrela.",
      2: "Alcance pelo menos 92% de precisão para conquistar a terceira estrela.",
    } as Record<0 | 1 | 2, string>,
    cutHints: {
      idle: "Ninguém tocou, e a plateia foi embora. Toque quando cada nota chegar ao círculo. Chegue ao fim da música para conquistar estrelas.",
      noise: "Toques sem nota espantaram a plateia. Toque só quando a nota chegar ao círculo. Chegue ao fim da música para conquistar estrelas.",
      miss: "Muitas notas escaparam. Toque quando cada nota chegar ao círculo. Chegue ao fim da música para conquistar estrelas.",
      dropped: "Muitas notas compridas foram soltas antes da hora. Segure até o fim do rastro chegar ao centro do círculo. Chegue ao fim da música para conquistar estrelas.",
    } satisfies Record<CutCause, string>,
    lateHint: "Seus toques estão um pouco atrasados. Toque assim que a nota chegar ao círculo, sem esperar o som.",
    earlyHint: "Seus toques estão um pouco adiantados. Espere a nota chegar ao círculo para tocar.",
  },
  en: {
    again: "Play again",
    timing: "Average timing",
    onTime: "on time",
    off: (ms: number, late: boolean) => `${ms} ms ${late ? "late" : "early"}`,
    titles: { 3: "What a show!", 2: "Great performance!", 1: "You made it!", 0: "So close!" } as Record<Tier, string>,
    champions: "404 champions!",
    radio: "Your show's recording is now playing on the radio in the room!",
    judges: { inspector: "Inspector", arlindo: "Mr.\u00a0Arlindo", lunch: "Lunch\u00a0lady" } satisfies Record<JuryId, string>,
    jury: (grades: string) => `Jury scores: ${grades}`,
    onStage: (seconds: number) => `Time on stage: ${seconds} ${seconds === 1 ? "second" : "seconds"}`,
    remarks: {
      theme: {
        3: [remark("lunch", "Ten out of ten! Anyone who drums a bucket like that gets seconds at lunch."), remark("arlindo", "Even I tapped my foot. Don't tell anyone.")],
        2: [remark("arlindo", "Isn't that the bucket that went missing from my yard? Well, at least it sounded good."), remark("lunch", "Almost ready, like Wednesday's rice.")],
        1: [remark("inspector", "Acceptable rhythm. The volume, less so."), remark("lunch", "Needs a pinch more seasoning, but the pot is good.")],
        0: [remark("inspector", "Beats off time: many. Another attempt: mandatory."), remark("arlindo", "Sounded like construction in my yard. Try again, on the beat this time.")],
      },
      signoff: {
        3: [remark("lunch", "So beautiful. I cried into my apron."), remark("inspector", "Silence between the notes, right on time. Rare.")],
        2: [remark("arlindo", "Reminded me of the old sign-offs. I almost fell asleep. In a good way."), remark("lunch", "Made me want a cup of tea and bed.")],
        1: [remark("inspector", "Calm song, hurried hands. Hold every note to the end."), remark("arlindo", "You held some notes. Others ran away.")],
        0: [remark("arlindo", "You're letting go of the keys too soon. Hold on to the end, for goodness' sake!"), remark("lunch", "Easy, sweetie. A long note is held all the way to the end.")],
      },
      recess: {
        3: [remark("lunch", "Spot on, start to finish! I'm asking for an encore."), remark("arlindo", "Spot on. Sounded like a tape. Not that I enjoyed it.")],
        2: [remark("inspector", "You listened before you played. I like that. It's rare."), remark("lunch", "Mila called and you answered. I like kids who listen.")],
        1: [remark("inspector", "The tape recorder was great. The echo, not so much."), remark("arlindo", "Hold your horses! Let the girl finish before you answer.")],
        0: [remark("arlindo", "Mila played one song and you answered with another."), remark("lunch", "Listen first, then play. Just like the lunch line.")],
      },
      street: {
        3: [remark("lunch", "So much shaking, I shook my soup ladle along!"), remark("inspector", "Fast and on time. I'll have to write down a compliment.")],
        2: [remark("arlindo", "This song reminds me of the mess in my backyard. But fine, you played it well."), remark("lunch", "My feet danced across the cafeteria on their own!")],
        1: [remark("inspector", "Notes between the beats require attention. Attention was lacking."), remark("arlindo", "Shake less, listen more.")],
        0: [remark("arlindo", "A dead end, all right: the beat got lost halfway down the street."), remark("inspector", "Too much noise for such a small street.")],
      },
      static: {
        3: [remark("inspector", "The picture vanished and the rhythm stayed. Approved."), remark("arlindo", "Not even my antenna gets reception like that.")],
        2: [remark("lunch", "The signal dropped and you didn't even blink. The cafeteria is proud!"), remark("inspector", "You kept the beat in the dark. Acceptable. Very acceptable.")],
        1: [remark("arlindo", "At home, when the signal drops, I smack the TV. Works better."), remark("lunch", "When the picture goes, count in your head: one, two, three, four.")],
        0: [remark("inspector", "No signal, and the rhythm went with it. Count the beats and try again."), remark("arlindo", "I've got static at home. For free.")],
      },
      medley: {
        3: [remark("lunch", "Ten out of ten, seconds and dessert for the whole band!"), remark("inspector", "For the record: almost top marks. Don't get used to it.")],
        2: [remark("arlindo", "Fine, fine. I admit it: you're champions."), remark("lunch", "All mixed together, like Monday's soup!")],
        1: [remark("inspector", "Champions. Noisy, but champions."), remark("arlindo", "You won. Now give me back my bucket.")],
        0: [remark("arlindo", "You almost stole the show. Almost."), remark("lunch", "Take a breath, drink some water and try again. The final will wait.")],
      },
      encore: {
        3: [remark("lunch", "A ten-out-of-ten encore! I'm framing the photo in the cafeteria."), remark("inspector", "Encore approved. As an exception.")],
        2: [remark("arlindo", "Even the encore was good. Who knew."), remark("lunch", "You can play at my birthday!")],
        1: [remark("inspector", "Encore granted. The volume, not."), remark("arlindo", "An encore is an encore. Could be better, though.")],
        0: [remark("arlindo", "Not every encore works out, kid."), remark("lunch", "Take a breath and play again. The crowd is waiting.")],
      },
    } satisfies Remarks,
    hints: {
      0: "Reach at least 45% accuracy to earn the first star.",
      1: "Reach at least 80% accuracy to earn the second star.",
      2: "Reach at least 92% accuracy to earn the third star.",
    } as Record<0 | 1 | 2, string>,
    cutHints: {
      idle: "Nobody played, so the crowd left. Tap when each note reaches the circle. Make it to the end of the song to earn stars.",
      noise: "Taps with no note scared the crowd away. Only tap when a note reaches the circle. Make it to the end of the song to earn stars.",
      miss: "Too many notes got away. Tap when each note reaches the circle. Make it to the end of the song to earn stars.",
      dropped: "Too many long notes were let go too early. Hold until the end of the trail reaches the middle of the circle. Make it to the end of the song to earn stars.",
    } satisfies Record<CutCause, string>,
    lateHint: "Your taps are a little late. Tap as soon as the note reaches the circle, without waiting for the sound.",
    earlyHint: "Your taps are a little early. Wait for the note to reach the circle before you tap.",
  },
});

function cutCause(report: RunReport): CutCause {
  const { noise, miss, dropped } = report.verdict.counts;
  if (report.log.taps.length === 0) return "idle";
  const loss: [CutCause, number][] = [
    ["noise", noise * -CROWD.noise],
    ["miss", miss * -CROWD.miss],
    ["dropped", dropped * -CROWD.dropped],
  ];
  return loss.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
}

export function songResult(report: RunReport, locale: Locale): GameResult {
  const copy = COPY[locale];
  const game = TALENT_COPY[locale];
  const v = report.verdict;
  const index = SONG_ORDER.indexOf(report.song);
  const pct = formatNumber(v.precision / 10000, locale, { style: "percent", maximumFractionDigits: 1 });
  const holds = v.counts.held + v.counts.dropped > 0;
  const parts: Mark[] = holds ? ["perfect", "good", "near", "held"] : ["perfect", "good", "near"];
  const breakdown = parts.map((mark) => ({ label: game.markNames[mark], value: v.counts[mark] * POINTS[mark] * SCORE_PER_POINT }));
  if (v.counts.noise > 0) breakdown.push({ label: game.markNames.noise, value: v.counts.noise * POINTS.noise * SCORE_PER_POINT });
  const late = v.timing.mean > 0;
  const drift = Math.abs(v.timing.mean);
  const cut = v.cutAt !== null;
  const timing = cut ? "—" : drift < ON_TIME_MS ? copy.onTime : copy.off(Math.round(drift), late);
  const driftHint = v.timing.hits >= DRIFT_MIN_HITS && drift >= DRIFT_MS ? (late ? copy.lateHint : copy.earlyHint) : undefined;
  const facts = [
    { label: game.precision, value: pct },
    { label: game.bestStreak, value: String(v.bestStreak) },
    { label: copy.timing, value: timing },
  ];
  const achievements: string[] = [];
  if (v.stars > 0) achievements.push("talent-first");
  if (v.stars === 3) achievements.push("talent-perfect");
  const tier = v.stars as Tier;
  const finale = report.song === "medley" && v.stars > 0;
  const options = copy.remarks[report.song][tier];
  const said = options[Math.floor(Math.random() * options.length)];
  const quote = `${game.jury[said.judge]}: “${said.line}”`;
  const grades = plateGrades(plateBase(v.points, v.maxPoints));
  const text = cut ? { title: game.cutTitle, text: game.cutText } : { title: finale ? copy.champions : copy.titles[tier], text: finale ? `${quote} ${copy.radio}` : quote };
  return {
    won: v.stars > 0,
    score: runScore(v),
    stars: v.stars,
    breakdown,
    stats: runStats(v),
    replay: report.log,
    level: { index, id: report.song, title: game.songs[report.song].title, total: SONG_ORDER.length },
    featured: SONGS[report.song].segments[0].featured,
    copy: text,
    summary: cut ? copy.onStage(Math.max(1, Math.round((v.cutAt ?? 0) / 1000))) : copy.jury(JURY_ORDER.map((id, i) => `${copy.judges[id]}\u00a0${grades[i]}`).join(" · ")),
    starHint: cut ? copy.cutHints[cutCause(report)] : (driftHint ?? (v.stars < 3 ? copy.hints[v.stars as 0 | 1 | 2] : undefined)),
    restartLabel: copy.again,
    facts,
    achievements,
  };
}
