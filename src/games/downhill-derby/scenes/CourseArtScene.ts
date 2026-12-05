import * as Phaser from "phaser";
import type { CourseId } from "../sim/course";
import { COURSE_FILES } from "./RaceScene";
import { SAMPLE_RES } from "./sample";

export class CourseArtScene extends Phaser.Scene {
  private ready = new Map<CourseId, Promise<void>>();
  private queue: Promise<void> = Promise.resolve();

  constructor() {
    super({ key: "course-art", active: false, visible: false });
  }

  prepare(id: CourseId) {
    let pending = this.ready.get(id);
    if (!pending) {
      pending = this.queue.then(() => this.fetch(id));
      this.queue = pending;
      this.ready.set(id, pending);
    }
    return pending;
  }

  private fetch(id: CourseId) {
    const files = COURSE_FILES[id].filter(([key]) => !this.textures.exists(key));
    if (files.length === 0) return Promise.resolve();
    return new Promise<void>((resolve) => {
      for (const [key, file] of files) this.load.svg(key, `/assets/downhill-derby/${file}.svg`, { scale: SAMPLE_RES });
      this.load.once(Phaser.Loader.Events.COMPLETE, () => resolve());
      this.load.start();
    });
  }
}
