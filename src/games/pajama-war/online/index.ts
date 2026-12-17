import type { OnlineGameModule } from "./protocol";

const placeholder: OnlineGameModule = {
  mount(ctx) {
    ctx.onProgress(1, "scene");
    ctx.onReady();
    return { destroy() {} };
  },
};

export default placeholder;
