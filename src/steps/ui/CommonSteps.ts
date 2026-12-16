import { expect } from "@playwright/test";
import { Then } from "../../fixtures";
import { CommonPage } from "../../pages/CommonPage";

// Steps that work on every page.

Then("Step {string} : The {string} page is displayed", async ({ page }, _step: string, title: string) => {
  await expect(page.locator(CommonPage.pageTitle)).toContainText(title);
});
