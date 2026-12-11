import * as Phaser from "phaser";
import type { CourseId } from "../sim/course";
import { COURSE_FILES } from "./RaceScene";
import { SAMPLE_RES } from "./sample";

export function releaseCourseArt(textures: Phaser.Textures.TextureManager, keep: CourseId) {
  const kept = new Set(COURSE_FILES[keep].map(([key]) => key));
  for (const [id, files] of Object.entries(COURSE_FILES)) {
    if (id === keep) continue;
    for (const [key] of files) if (!kept.has(key) && textures.exists(key)) textures.remove(key);
  }
}

export class CourseArtScene extends Phaser.Scene {
  private pending = new Map<CourseId, Promise<void>>();
  private queue: Promise<void> = Promise.resolve();

  constructor() {
    super({ key: "course-art", active: false, visible: false });
  }

  prepare(id: CourseId) {
    let pending = this.pending.get(id);
    if (!pending) {
      pending = this.queue.then(() => this.fetch(id)).finally(() => this.pending.delete(id));
      this.queue = pending.catch(() => undefined);
      this.pending.set(id, pending);
    }
    return pending;
  }

  private fetch(id: CourseId) {
    const files = COURSE_FILES[id].filter(([key]) => !this.textures.exists(key));
    if (files.length === 0) return Promise.resolve();
    return new Promise<void>((resolve, reject) => {
      for (const [key, file, scale] of files) this.load.svg(key, `/assets/downhill-derby/${file}.svg`, { scale: scale ?? SAMPLE_RES });
      this.load.once(Phaser.Loader.Events.COMPLETE, (_loader: Phaser.Loader.LoaderPlugin, _loaded: number, failed: number) => {
        if (failed > 0) reject(new Error(`${failed} course art files failed to load`));
        else resolve();
      });
      this.load.start();
    });
  }
}
