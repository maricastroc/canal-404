import { noteDevice } from "@/lib/input-device";

export type PadButton = "south" | "east" | "west" | "north" | "lb" | "rb" | "lt" | "rt" | "select" | "start" | "up" | "down" | "left" | "right";

export type PadEdge = { button: PadButton; down: boolean };

const STANDARD: readonly (PadButton | null)[] = ["south", "east", "west", "north", "lb", "rb", "lt", "rt", "select", "start", null, null, "up", "down", "left", "right"];

const STICK_ON = 0.55;
const STICK_OFF = 0.35;
const TRIGGER_ON = 0.5;

function padConnected() {
  return typeof navigator !== "undefined" && typeof navigator.getGamepads === "function" && navigator.getGamepads().some((pad) => pad?.connected);
}

function activePad(): Gamepad | null {
  if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") return null;
  let fallback: Gamepad | null = null;
  for (const pad of navigator.getGamepads()) {
    if (!pad || !pad.connected) continue;
    if (pad.mapping === "standard") return pad;
    fallback ??= pad;
  }
  return fallback;
}

function stick(value: number, held: boolean, sign: 1 | -1) {
  const v = value * sign;
  return held ? v > STICK_OFF : v > STICK_ON;
}

export function readPad(previous: ReadonlySet<PadButton>): Set<PadButton> {
  const held = new Set<PadButton>();
  const pad = activePad();
  if (!pad) return held;
  pad.buttons.forEach((button, index) => {
    const name = STANDARD[index];
    if (!name) return;
    const analog = name === "lt" || name === "rt";
    if (analog ? button.value > TRIGGER_ON || button.pressed : button.pressed) held.add(name);
  });
  const [x = 0, y = 0] = pad.axes;
  if (stick(x, previous.has("left"), -1)) held.add("left");
  if (stick(x, previous.has("right"), 1)) held.add("right");
  if (stick(y, previous.has("up"), -1)) held.add("up");
  if (stick(y, previous.has("down"), 1)) held.add("down");
  return held;
}

export class PadPoller {
  private held = new Set<PadButton>();
  private frame = 0;
  private running = false;

  constructor(private readonly onEdges: (edges: PadEdge[]) => void) {}

  start() {
    if (this.running || typeof window === "undefined") return;
    this.running = true;
    window.addEventListener("gamepadconnected", this.wake);
    this.wake();
  }

  stop() {
    this.running = false;
    window.removeEventListener("gamepadconnected", this.wake);
    window.cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.release();
  }

  private wake = () => {
    if (!this.running || this.frame || !padConnected()) return;
    this.frame = window.requestAnimationFrame(this.tick);
  };

  private tick = () => {
    this.frame = 0;
    if (!this.running) return;
    this.poll();
    if (this.held.size || padConnected()) this.frame = window.requestAnimationFrame(this.tick);
  };

  release() {
    if (!this.held.size) return;
    const edges = [...this.held].map((button) => ({ button, down: false }));
    this.held = new Set();
    this.onEdges(edges);
  }

  poll() {
    const next = readPad(this.held);
    const edges: PadEdge[] = [];
    for (const button of next) if (!this.held.has(button)) edges.push({ button, down: true });
    for (const button of this.held) if (!next.has(button)) edges.push({ button, down: false });
    this.held = next;
    if (edges.some((edge) => edge.down)) noteDevice("pad");
    if (edges.length) this.onEdges(edges);
  }
}

export const PAD_FACE: Readonly<Record<"south" | "east" | "west" | "north", { label: string; fill: number }>> = {
  south: { label: "A", fill: 0x5cc66a },
  east: { label: "B", fill: 0xef4f43 },
  west: { label: "X", fill: 0x4f8ff0 },
  north: { label: "Y", fill: 0xffc83d },
};

export function stageFocused(target: HTMLElement) {
  const active = typeof document === "undefined" ? null : document.activeElement;
  return active !== null && (active === target || target.contains(active));
}
