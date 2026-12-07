import type * as Phaser from "phaser";

export class ParallaxStrip {
  private readonly tiles: Phaser.GameObjects.Image[] = [];
  private readonly span: number;

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Layer, key: string, width: number, y: number, scale: number) {
    this.span = scene.textures.getFrame(key).width * scale;
    const count = Math.ceil(width / this.span) + 1;
    for (let i = 0; i < count; i += 1) {
      const tile = scene.add.image(i * this.span, y, key).setOrigin(0, 0).setScale(scale);
      layer.add(tile);
      this.tiles.push(tile);
    }
  }

  scroll(offset: number) {
    const shift = ((offset % this.span) + this.span) % this.span;
    this.tiles.forEach((tile, i) => tile.setX(i * this.span - shift));
  }

  setY(y: number) {
    for (const tile of this.tiles) tile.setY(y);
  }

  setAlpha(alpha: number) {
    for (const tile of this.tiles) tile.setAlpha(alpha);
  }

  setTint(tint: number) {
    for (const tile of this.tiles) tile.setTint(tint);
  }
}
