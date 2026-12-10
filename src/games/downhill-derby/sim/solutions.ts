import type { CartId } from "./carts";
import type { CourseId } from "./course";

export type KnownRun = { course: CourseId; cart: CartId; tape: string };

export const KNOWN_RUNS = {
  arlindoRoof: { course: "arlindo", cart: "bruno", tape: "11Tgj1h71F8j1h71F8j1h71N8j1h71C8j1h718581Dgj1h71Doj1h71E0j1h71Fgj1h71Mgj1h71Goj1h71E0j1h71G8j1h71C0j1h71K008j1h71C8j1h71G8j1h71g581B8j1h71D8j1h" },
  antenaSewer: { course: "antena", cart: "mila", tape: "11Ro081B8j1h71E8j1h71Egj1h71M8j1h71E8j1h71K808j1h75818581G8j1h71M8081D80o1X8j1h71I8j1h71g581Boj1h71E0j1h71Eoj1h71D0j1h75818581Coj1h71Ioj1h71F8j1h71F0j1h71C8j1h71Cg0g1B0j1h" },
} satisfies Record<string, KnownRun>;
