import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "src/generated/**", ".next-desktop/**", "desktop/app/**", "desktop/release/**"]),
  {
    files: ["src/games/pajama-war/core/**/*.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ group: ["phaser", "phaser/*", "react", "react-dom", "next", "next/*", "@/components/*", "@/lib/*", "../scenes/*", "../view/*", "../online/*"], message: "Pijama core runs on the server too: no rendering, DOM, network or portal code." }] }],
      "no-restricted-globals": ["error", "window", "document", "localStorage", "sessionStorage", "navigator", "requestAnimationFrame"],
    },
  },
]);

export default eslintConfig;
