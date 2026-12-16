import { defineConfig, devices } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";
import { env } from "./src/config/env";

// Cucumber (.feature) files are turned into Playwright tests by `npx bddgen` (run by the npm scripts).
const uiTestDir = defineBddConfig({
  outputDir: ".features-gen/ui",
  features: "tests/features/ui/*.feature",
  steps: ["src/steps/ui/*.ts", "src/fixtures/index.ts"],
});

const apiTestDir = defineBddConfig({
  outputDir: ".features-gen/api",
  features: "tests/features/api/*.feature",
  steps: ["src/steps/api/*.ts", "src/fixtures/index.ts"],
});

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    actionTimeout: 10_000,
  },
  projects: [
    // Logs in once per user and saves storageState to .auth/<user>.json
    {
      name: "setup",
      testDir: "./tests/setup",
      testMatch: /.*\.setup\.ts/,
      use: { ...devices["Desktop Chrome"], baseURL: env.uiBaseUrl },
    },
    {
      name: "ui",
      testDir: uiTestDir,
      dependencies: ["setup"],
      use: { ...devices["Desktop Chrome"], baseURL: env.uiBaseUrl },
    },
    // API scenarios need no browser and no login
    {
      name: "api",
      testDir: apiTestDir,
      use: { baseURL: env.apiBaseUrl },
    },
  ],
});
