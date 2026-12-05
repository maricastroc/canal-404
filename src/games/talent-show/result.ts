import type { GameResult } from "@/games/types";
import { localized } from "@/i18n/copy";
import { formatNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/locales";
import { TALENT_COPY, type JuryId } from "./copy";
import { plateBase, plateGrades } from "./scenes/jury";
import type { RunReport } from "./scenes/StageScene";
import { POINTS, runScore, runStats, SCORE_PER_POINT, type Mark } from "./sim/judge";
import type { SongId } from "./song/notation";
import { SONG_ORDER, SONGS } from "./song/songs";

export const REPLAY_KIND = "talent-taps";

type Tier = 0 | 1 | 2 | 3;
type Remark = { judge: JuryId; line: string };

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
    titles: { 3: "Que show!", 2: "Bela apresentação!", 1: "Passou!", 0: "Quase lá!" } as Record<Tier, string>,
    champions: "Campeões do 404!",
    radio: "A gravação do show já toca no rádio da sala.",
    jury: (grades: number[]) => `Júri: ${grades.join(" · ")}`,
    crowdLeft: (seconds: number) => `A plateia saiu aos ${seconds} ${seconds === 1 ? "segundo" : "segundos"}`,
    remarks: {
      theme: {
        3: [remark("lunch", "Dez! Quem toca assim ganha repeteco na merenda."), remark("arlindo", "Até eu bati o pé. Não conta pra ninguém.")],
        2: [remark("arlindo", "Esse balde não é o que sumiu do meu quintal? Bom, pelo menos tocou bem."), remark("lunch", "Tá quase no ponto, que nem o arroz de quarta.")],
        1: [remark("inspector", "Ritmo aceitável. Volume, nem tanto."), remark("lunch", "Faltou tempero, mas a panela é boa.")],
        0: [remark("inspector", "Anotado na prancheta: balde não é bateria."), remark("arlindo", "Isso não é música, é obra no meu quintal.")],
      },
      signoff: {
        3: [remark("lunch", "Que coisa mais linda. Chorei no avental."), remark("inspector", "Silêncio entre as notas, na hora certa. Raro.")],
        2: [remark("arlindo", "Me lembrou o fim da programação de antigamente. Quase dormi. No bom sentido."), remark("lunch", "Deu vontade de um chá e cama.")],
        1: [remark("inspector", "Uma música baixinha, que beleza. Só faltou capricho."), remark("arlindo", "Segurou umas notas. Outras fugiram.")],
        0: [remark("arlindo", "No meu tempo, o fim da transmissão era só chiado. E era mais afinado."), remark("lunch", "Calma, querida. Nota comprida é pra segurar até o fim.")],
      },
      recess: {
        3: [remark("lunch", "Repetiu tudo direitinho. Quem dera a fila do lanche fosse assim."), remark("arlindo", "Certinho. Parecia fita gravada.")],
        2: [remark("inspector", "Escutou antes de tocar. Gostei. É raro."), remark("lunch", "A Mila chamou e vocês vieram. Gosto de criança que escuta.")],
        1: [remark("inspector", "O gravador estava ótimo. O eco, nem tanto."), remark("inspector", "Menos pressa. A vez da Mila é da Mila.")],
        0: [remark("arlindo", "A Mila tocou uma música e vocês responderam outra."), remark("lunch", "Primeiro escuta, depois toca. Que nem fila do lanche.")],
      },
      street: {
        3: [remark("lunch", "Chacoalhou tanto que eu sacudi a concha de sopa junto!"), remark("inspector", "Rápido e no tempo. Vou ter que anotar um elogio.")],
        2: [remark("arlindo", "Essa música me lembra bagunça no meu quintal. Mas tocaram bem."), remark("lunch", "Meus pés foram sozinhos pro meio da cantina!")],
        1: [remark("inspector", "Rápido demais para o meu gosto. E um pouco fora do tempo."), remark("arlindo", "Chacoalha menos e escuta mais.")],
        0: [remark("arlindo", "Sem saída mesmo: o ritmo se perdeu no meio da rua."), remark("inspector", "Barulho demais para uma rua tão pequena.")],
      },
      static: {
        3: [remark("inspector", "Finalmente uma música em que o silêncio também toca. Aprovada."), remark("arlindo", "Nem a minha antena pega tão bem.")],
        2: [remark("lunch", "Caiu o sinal e vocês nem piscaram. Orgulho da cantina!"), remark("inspector", "Seguiram o ritmo no escuro. Aceitável. Muito aceitável.")],
        1: [remark("arlindo", "Lá em casa, quando o sinal cai, eu dou um tapa na TV. Funciona melhor."), remark("lunch", "Quando a imagem some, conta na cabeça: um, dois, três, quatro.")],
        0: [remark("inspector", "Sem sinal, sem ritmo, sem estrela."), remark("arlindo", "Chuvisco eu tenho em casa. De graça.")],
      },
      medley: {
        3: [remark("lunch", "Nota dez, repeteco e sobremesa pra banda toda!"), remark("inspector", "Registro na prancheta: nota máxima. Não se acostumem.")],
        2: [remark("arlindo", "Tá bom, tá bom. Eu admito: vocês são campeões."), remark("lunch", "Tudo junto e misturado, que nem a sopa de segunda!")],
        1: [remark("inspector", "Campeões. Barulhentos, mas campeões."), remark("arlindo", "Ganharam. Agora devolvam o meu balde.")],
        0: [remark("arlindo", "Quase levaram o show. Quase."), remark("lunch", "Respira, toma uma água e tenta de novo. A final espera.")],
      },
    } satisfies Remarks,
    hints: {
      0: "A primeira estrela pede pelo menos 50% de precisão.",
      1: "Chegue a 80% de precisão para a segunda estrela.",
      2: "Chegue a 92% de precisão para a terceira estrela.",
    } as Record<0 | 1 | 2, string>,
    cutHint: "Erros e barulho espantam a plateia. Chegue ao fim da música para ganhar estrelas.",
    lateHint: "Seus toques estão saindo um pouco atrasados. Toque quando a nota chegar ao círculo, sem esperar o som.",
    earlyHint: "Seus toques estão saindo um pouco adiantados. Espere a nota chegar ao círculo.",
  },
  en: {
    again: "Play again",
    timing: "Average timing",
    onTime: "on time",
    off: (ms: number, late: boolean) => `${ms} ms ${late ? "late" : "early"}`,
    titles: { 3: "What a show!", 2: "Great performance!", 1: "You're through!", 0: "So close!" } as Record<Tier, string>,
    champions: "404 champions!",
    radio: "The show's recording now plays on the radio in the room.",
    jury: (grades: number[]) => `Jury: ${grades.join(" · ")}`,
    crowdLeft: (seconds: number) => `The crowd left after ${seconds} ${seconds === 1 ? "second" : "seconds"}`,
    remarks: {
      theme: {
        3: [remark("lunch", "Top marks! Anyone who drums like that gets seconds at lunch."), remark("arlindo", "Even I tapped my foot. Don't tell anyone.")],
        2: [remark("arlindo", "Isn't that the bucket that went missing from my yard? Well, at least it sounded good."), remark("lunch", "Almost done, like Wednesday's rice.")],
        1: [remark("inspector", "Acceptable rhythm. The volume, less so."), remark("lunch", "Needs seasoning, but the pot is good.")],
        0: [remark("inspector", "Noted on my clipboard: a bucket is not a drum."), remark("arlindo", "That's not music, that's construction in my yard.")],
      },
      signoff: {
        3: [remark("lunch", "So beautiful. I cried into my apron."), remark("inspector", "Silence between the notes, right on time. Rare.")],
        2: [remark("arlindo", "Reminded me of the old sign-offs. I almost fell asleep. In a good way."), remark("lunch", "Made me want a cup of tea and bed.")],
        1: [remark("inspector", "A nice quiet song, how lovely. It just needed more care."), remark("arlindo", "You held some notes. Others ran away.")],
        0: [remark("arlindo", "Back in my day, sign-off was just static. And it was more in tune."), remark("lunch", "Easy, dear. A long note is held to the end.")],
      },
      recess: {
        3: [remark("lunch", "Played it all back just right. If only the lunch line behaved like that."), remark("arlindo", "Spot on. Sounded like a tape.")],
        2: [remark("inspector", "You listened before you played. I like that. It's rare."), remark("lunch", "Mila called and you came. I like kids who listen.")],
        1: [remark("inspector", "The recorder was great. The echo, not so much."), remark("inspector", "Less hurry. Mila's turn is Mila's.")],
        0: [remark("arlindo", "Mila played one song and you answered with another."), remark("lunch", "Listen first, then play. Just like the lunch line.")],
      },
      street: {
        3: [remark("lunch", "So much shaking, I shook my soup ladle along!"), remark("inspector", "Fast and on time. I'll have to write down a compliment.")],
        2: [remark("arlindo", "This song reminds me of the mess in my backyard. But you played it well."), remark("lunch", "My feet danced across the cafeteria on their own!")],
        1: [remark("inspector", "Too fast for my taste. And a little off the beat."), remark("arlindo", "Shake less, listen more.")],
        0: [remark("arlindo", "A dead end, all right: the beat got lost halfway down the street."), remark("inspector", "Too much noise for such a small street.")],
      },
      static: {
        3: [remark("inspector", "Finally, a song where silence gets to play too. Approved."), remark("arlindo", "Not even my antenna gets reception like that.")],
        2: [remark("lunch", "The signal dropped and you didn't even blink. The cafeteria is proud!"), remark("inspector", "You kept the beat in the dark. Acceptable. Very acceptable.")],
        1: [remark("arlindo", "At home, when the signal drops, I smack the TV. Works better."), remark("lunch", "When the picture goes, count in your head: one, two, three, four.")],
        0: [remark("inspector", "No signal, no rhythm, no stars."), remark("arlindo", "I've got static at home. For free.")],
      },
      medley: {
        3: [remark("lunch", "Top marks, seconds and dessert for the whole band!"), remark("inspector", "For the record: top marks. Don't get used to it.")],
        2: [remark("arlindo", "Fine, fine. I admit it: you're champions."), remark("lunch", "All mixed together, like Monday's soup!")],
        1: [remark("inspector", "Champions. Noisy, but champions."), remark("arlindo", "You won. Now give me back my bucket.")],
        0: [remark("arlindo", "You almost won the show. Almost."), remark("lunch", "Take a breath, drink some water and try again. The final will wait.")],
      },
    } satisfies Remarks,
    hints: {
      0: "The first star needs at least 50% accuracy.",
      1: "Reach 80% accuracy for the second star.",
      2: "Reach 92% accuracy for the third star.",
    } as Record<0 | 1 | 2, string>,
    cutHint: "Misses and noise drive the crowd away. Make it to the end of the song to earn stars.",
    lateHint: "Your taps are landing a little late. Tap when the note reaches the circle, without waiting for the sound.",
    earlyHint: "Your taps are landing a little early. Wait for the note to reach the circle.",
  },
});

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
    summary: cut ? copy.crowdLeft(Math.max(1, Math.round((v.cutAt ?? 0) / 1000))) : copy.jury(plateGrades(plateBase(v.points, v.maxPoints))),
    starHint: cut ? copy.cutHint : (driftHint ?? (v.stars < 3 ? copy.hints[v.stars as 0 | 1 | 2] : undefined)),
    restartLabel: copy.again,
    facts,
    achievements,
  };
}
