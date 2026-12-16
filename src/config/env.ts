import fs from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";

/**
 * Configuration is read from environment variables.
 * Priority: real env vars (CI secrets) > .env (local, git-ignored) > .env.example (committed defaults).
 */
for (const file of [".env", ".env.example"]) {
  const fullPath = path.resolve(process.cwd(), file);
  if (!fs.existsSync(fullPath)) continue;
  const values = parseEnv(fs.readFileSync(fullPath, "utf-8"));
  for (const [key, value] of Object.entries(values)) {
    if (process.env[key] === undefined && value !== undefined) process.env[key] = value;
  }
}

// Fail fast with a clear message if a value is missing.
for (const name of ["UI_BASE_URL", "API_BASE_URL", "SAUCE_PASSWORD", "SAUCE_STANDARD_USER", "SAUCE_PROBLEM_USER", "SAUCE_TAX_RATE"]) {
  if (!process.env[name]) throw new Error(`Missing configuration value "${name}". See .env.example.`);
}

export const env = {
  uiBaseUrl: process.env.UI_BASE_URL as string,
  apiBaseUrl: process.env.API_BASE_URL as string,
  sauce: {
    password: process.env.SAUCE_PASSWORD as string,
    users: {
      standard: process.env.SAUCE_STANDARD_USER as string,
      problem: process.env.SAUCE_PROBLEM_USER as string,
    },
    taxRate: Number(process.env.SAUCE_TAX_RATE),
  },
} as const;
