import type { OnlineGameModule } from "./pajama-war/online/protocol";

export const ONLINE_LOADERS: Record<string, () => Promise<OnlineGameModule>> = {
  "pajama-war": () => import("./pajama-war/online").then((m) => m.default),
};
