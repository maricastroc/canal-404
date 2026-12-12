import type { Locale } from "@/i18n/locales";
import type { SoundRecipe } from "@/lib/audio/types";
import type { InputDevice } from "@/lib/input-device";

export type GameStats = Record<string, number>;

export type PlacedPartReplay = { type: string; x: number; y: number; rot: number };

export type LaunchReplay = { at: number; angle: number; power: number; ammo: string };

export type DownhillReplay = { kind: "downhill-run"; version: 1; cart: string; tape: string; rivals: number[] };

export type BedtimeReplay = { kind: "bedtime-moves"; version: 1; moves: string };

export type TalentReplay = { kind: "talent-taps"; version: 2; song: string; offset: number; assist: boolean; taps: number[]; ups: (number | null)[] };

export type RecessReplay = { kind: "recess-trace"; version: 1; kills: [number, number][]; items: [number, number][]; hits: number[]; bells: number[]; arena: number | null };

export type GameReplay = { kind: "lab-placements"; version: 1; parts: PlacedPartReplay[] } | { kind: "street-launches"; version: 2; launches: LaunchReplay[] } | DownhillReplay | BedtimeReplay | TalentReplay | RecessReplay;

export type ResultStanding = { name: string; value: string; detail?: string; you?: boolean; avatar?: string; color?: string };

export type ResultFact = { label: string; value: string };

export type ResultMark = { label: string; avatar: string; color: string; done: boolean; fresh?: boolean; locked?: boolean; say?: string };

export type GoalHint = string | Readonly<Record<InputDevice, string>>;

export type LevelGoal = { label: string; done: boolean; how?: GoalHint; marks?: ResultMark[]; marksLabel?: string };

export type ResultGoal = LevelGoal & { fresh: boolean };

export type KeepsakeStatus = "new" | "updated" | "same";

export type KeepsakeCard = { who: string; place: number; time: number };

export type ResultKeepsake = { id: "christmas-card"; status: KeepsakeStatus; achievement: string; card: KeepsakeCard };

export type LevelKeepsake = { id: "christmas-card"; card: KeepsakeCard | null; pending: boolean };

export type ResultTelemetry = { cause?: string; causeHits?: number; reach?: number; bossHp?: number; bell?: boolean; falls?: number; hits?: number; fps?: number; inputs?: number; crouch?: number; jumps?: number; tricks?: number; raceSeconds?: number; race?: number; quality?: number; phase?: string; variant?: string; rivals?: string; gapTenths?: number; section?: string; mishap?: string; mishapSeconds?: number; feats?: string };

export type GameResult = {
  won: boolean;
  score: number;
  stars: number;
  breakdown: { label: string; value: number }[];
  stats?: GameStats;
  replay?: GameReplay;
  achievements?: string[];
  level?: { index: number; id: string; title: string; total: number; special?: boolean };
  copy?: { title: string; text: string };
  summary?: string;
  starHint?: string;
  alt?: string;
  altIcon?: "restart";
  featured?: string;
  restartLabel?: string;
  standings?: ResultStanding[];
  facts?: ResultFact[];
  goals?: ResultGoal[];
  goalsTitle?: string;
  keepsake?: ResultKeepsake;
  hideNextProgram?: boolean;
  telemetry?: ResultTelemetry;
};

export type MatchSetup = { character?: string };

export type LevelRecord = { stars: number; score: number };

export type StartOptions = { level?: number; next?: boolean; fresh?: boolean; setup?: MatchSetup; checkpoints?: boolean; records?: LevelRecord[] };

export type GameEvent =
  | { type: "score"; score: number }
  | { type: "announce"; message: string; transient?: boolean; fresh?: boolean }
  | { type: "pause-request" }
  | { type: "achievement"; id: string }
  | { type: "launch" }
  | { type: "record"; result: GameResult }
  | { type: "finished"; result: GameResult };

export type LoadStage = "code" | "art" | "scene";

export type GameHostContext = {
  locale: Locale;
  parent: HTMLElement;
  keyboardTarget: HTMLElement;
  fonts: { display: string; body: string; hand: string; round?: string };
  reducedMotion: boolean;
  highScore: number;
  audio: {
    play: (recipe: SoundRecipe, options?: { volume?: number; pitch?: number }) => void;
  };
  onProgress: (value: number, stage: LoadStage) => void;
  onReady: () => void;
  onError: (error: unknown) => void;
  onRemount: () => void;
  onEvent: (event: GameEvent) => void;
};

export type StageGuide = { title: string; goal: string; rules: string[]; legendTitle: string; legend: { icon: string; text: string }[] };

export type IntroProgress = { title: string; text: string; stats: { label: string; value: string }[] };

export type IntroMilestone = { title: string; count: string; note: string; done: boolean };

export type IntroChallenges = { title: string; goals: LevelGoal[] };

export type GameInstance = {
  start: (options?: StartOptions) => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  alt?: () => void;
  settle?: () => void;
  progress?: () => IntroProgress | null;
  levelGoals?: () => LevelGoal[][] | null;
  milestone?: () => IntroMilestone | null;
  challenges?: () => IntroChallenges | null;
  stageGuide?: () => StageGuide | null;
  keepsakes?: () => Partial<Record<string, LevelKeepsake>> | null;
  insight?: () => ResultTelemetry | null;
  setHighScore: (value: number) => void;
  destroy: () => void;
};

export type GameModule = {
  mount: (context: GameHostContext) => GameInstance;
};
