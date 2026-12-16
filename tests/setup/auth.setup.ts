import path from "node:path";
import { expect, test as setup } from "@playwright/test";
import { env } from "../../src/config/env";
import { LoginPage } from "../../src/pages/LoginPage";

// Log in once per user and save the session to .auth/<username>.json.
// UI scenarios reuse it and never type credentials themselves.
for (const username of Object.values(env.sauce.users)) {
  setup(`authenticate as ${username}`, async ({ page }) => {
    await page.goto("/");
    await page.locator(LoginPage.username).fill(username);
    await page.locator(LoginPage.password).fill(env.sauce.password);
    await page.locator(LoginPage.loginButton).click();
    await expect(page).toHaveURL(/inventory\.html/);
    await page.context().storageState({ path: path.resolve(process.cwd(), ".auth", `${username}.json`) });
  });
}
