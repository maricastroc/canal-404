import type { CartId } from "./carts";
import type { CourseId } from "./course";

export type MissionTape = { course: CourseId; cart: CartId; tape: string };

export const MISSION_TAPES: Readonly<Record<string, MissionTape>> = {
  "derby-arlindo-fast": { course: "arlindo", cart: "deco", tape: "11T8j1h71F0j1h71F8j1h71Mgj1h71D0j1h718581Cgj1h758185g1Dgj1h71D0j1h71Egj1h71Cgj1h71D8j1h71G8j1h71H8j1h758185g1Coj1h718581H8j1h71K8j1h71C8j1h71Ggj1h71C0j1h71Coj1h" },
  "derby-arlindo-gnome": { course: "arlindo", cart: "deco", tape: "11T8j1h71F0j1h71Bo08j1h718581Cgj1h79g1Loj1h71C8j1h71B8581C8j1h75818581D0j1h71E0j1h71F8j1h71M8j1h71H0j1h7185818581Coj1h718581Ggj1h71Lgj1h71Coj1h71I8j1h71E8j" },
  "derby-feira-pigeons": { course: "feira", cart: "deco", tape: "11Uoj1h71Egj1h71Egj1h71Rgj1h71E0j1h71Dgj1h71D8j1h71Dgj1h71D8j1h71D8j1h71D0j1h71D8j1h71Cgj1h71V8j1h7185818581Boj1h71Egj1h71Coj1h71E808j1h71Hgj1h71C8j1h71Dgj1h" },
  "derby-antena-loop": { course: "antena", cart: "deco", tape: "11Qg08j1h71C8j1h71C8081Bgj1h71E8j1h71L8j1h71E808j1h71H8j1h75818581Bgj1h71Ggj1h71C8j1h71C8j1h758185818581J80818081D0j1h71K8j1h7581J0j1h71I8j1h71Cgj1h71Doj1h71Eoj1h71C0j1h75818581Do08j1h71Moj1h71Egj1h71C0j1h71E0j1h" },
  "derby-antena-show": { course: "antena", cart: "deco", tape: "11To0g18j1h71Cg580B81gj1h71E00818j1h71Gg081Co0818j1h71808j1h71E808j1h71Foj1h7185818581B8j1h7185818581Coj1h71C8j1h71Oo0818j1h71Ggj1h71C8j1h71C8j1h71C8j1h718581Coj1h758185g1B80g18j1h71Jgj1h71o581C008j1h71B008j1h71D00818j1h71B8j1h71D8j1h71B8j1h71Egj1h71H008j1h7581E8j1h71Eoj1h71C8j1h71" },
  "derby-arraia-fast": { course: "arraia", cart: "bruno", tape: "11P808j1h71C808j1h71Co08j1h718981Bo08j1h71Cgj1h71D008j1h71C808j1h71J0j1h71Cg5808j1h7581C8j1h71D808j1h71C808j1h71C8j1h71Ggj1h71H8j1h7581Fgj1h71Dgj1h71C8j1h718581D8j1h71C0j1h71D0j1h71Lgj1h71Ggj1h71F0j1h71Fgj1h71E0j1h71I8j1h71C0j1h71Coj1h" },
  "derby-arraia-landings": { course: "arraia", cart: "deco", tape: "11Oo08j1h71Cgj1h71o581C008j1h71C808j1h718581C0j1h71D008j1h71Cg08j1h71J008j1h71Cg08j1h7581C8j1h71D808j1h71C808j1h71Cg08j1h718581Fgj1h71Goj1h71G0j1h71D8j1h71C8j1h7581D8j1h71C0j1h71Coj1h71L0j1h71G0j1h71F0j1h71F0j1h71E8j1h71Hoj1h75818581B8j1h71Cgj1h" },
};
