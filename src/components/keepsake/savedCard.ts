import { christmasKeepsake, loadSave } from "@/games/downhill-derby/save";

export function savedChristmasCard() {
  return christmasKeepsake(loadSave());
}
