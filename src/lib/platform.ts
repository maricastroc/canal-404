export type DesktopBridge = {
  readonly platform: "desktop";
  readonly os: string;
  info(): Promise<{ version: string; os: string }>;
  quit(): Promise<void>;
  toggleFullscreen(): Promise<boolean>;
};

declare global {
  interface Window {
    canal404Desktop?: DesktopBridge;
  }
}

export function desktopApp(): DesktopBridge | null {
  return typeof window === "undefined" ? null : (window.canal404Desktop ?? null);
}

export function isDesktopApp() {
  return desktopApp() !== null;
}
