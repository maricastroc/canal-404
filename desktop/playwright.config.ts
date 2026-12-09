import { defineConfig } from "@playwright/test";

const ci = Boolean(process.env.CI);
const api = process.env.CANAL404_E2E_API;
const port = api ? Number(new URL(api).port || 80) : 0;

export default defineConfig({
  testDir: "./e2e",
  timeout: ci ? 180_000 : 90_000,
  expect: { timeout: ci ? 30_000 : 15_000 },
  fullyParallel: false,
  workers: 1,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [["github"], ["html", { open: "never", outputFolder: "../playwright-report-desktop" }]] : "list",
  outputDir: "../test-results/desktop",
  webServer: api
    ? {
        command: ci ? `npm run start -- -p ${port}` : `npm run dev -- -p ${port}`,
        cwd: "..",
        url: `${api}/api/status`,
        reuseExistingServer: !ci,
        timeout: 240_000,
      }
    : undefined,
});
