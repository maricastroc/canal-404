import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const ONLINE_ISOLATION = {
  paths: [
    { name: "@/lib/telemetry", message: "Online code sends only its own online_ events." },
    { name: "@/components/game-shell/GameShell", message: "Online runs in OnlineShell, not GameShell." },
    { name: "@/games/pajama-war/storage", message: "Online never touches single-player saves." },
  ],
  patterns: [
    { group: ["**/lib/telemetry", "**/game-shell/GameShell", "../storage"], message: "Online code stays out of telemetry, GameShell and single-player saves." },
    { group: ["@/lib/progress/*", "@/lib/competition", "@/lib/competition/*", "@/lib/missions", "@/lib/missions/*", "@/lib/metrics", "@/lib/metrics/*"], message: "Online never touches progress, boards, missions, challenges or metrics." },
  ],
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/components/online/**", "src/games/pajama-war/online/**"],
    rules: { "no-restricted-imports": ["error", ONLINE_ISOLATION] },
  },
  {
    files: ["src/games/pajama-war/core/**/*.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ group: ["phaser", "phaser/*", "react", "react-dom", "next", "next/*", "@/components/*", "@/lib/*", "../scenes/*", "../view/*", "../online/*"], message: "Pijama core runs on the server too: no rendering, DOM, network or portal code." }] }],
      "no-restricted-globals": ["error", "window", "document", "localStorage", "sessionStorage", "navigator", "requestAnimationFrame"],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "src/generated/**", ".next-desktop/**", ".next-homolog/**", "desktop/app/**", "desktop/release/**", "realtime/**"]),
]);

export default eslintConfig;
