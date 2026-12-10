import type * as Phaser from "phaser";

export function recolor(text: Phaser.GameObjects.Text, color: string) {
  if (text.style.color !== color) text.setColor(color);
  return text;
}
