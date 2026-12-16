import { expect } from "@playwright/test";
import { env } from "../../config/env";
import { When } from "../../fixtures";
import { InventoryPage } from "../../pages/InventoryPage";
import { LoginPage } from "../../pages/LoginPage";

// Steps of the login page.

When("Step {string} : I go to application", async ({ page }, _step: string) => {
  await page.goto("/");
});

When("Step {string} : I login : as {string} user", async ({ page }, _step: string, username: string) => {
  await page.locator(LoginPage.username).fill(username);
  await page.locator(LoginPage.password).fill(env.sauce.password);
  await page.locator(LoginPage.loginButton).click();

  // Wait until the inventory page has loaded, then check its title.
  await page.waitForURL(/inventory\.html/);
  await expect(page.locator(InventoryPage.title)).toHaveText("Products");
});
