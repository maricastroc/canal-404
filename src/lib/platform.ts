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

const IN_APP_BROWSERS: [RegExp, string][] = [
  [/Instagram/i, "instagram"],
  [/FBAN|FBAV|FB_IAB/i, "facebook"],
  [/LinkedInApp/i, "linkedin"],
];

export function inAppBrowser(agent: string) {
  return IN_APP_BROWSERS.find(([pattern]) => pattern.test(agent))?.[1] ?? null;
}
