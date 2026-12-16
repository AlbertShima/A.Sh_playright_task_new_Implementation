import { expect } from "@playwright/test";
import { When } from "../../fixtures";
import { CheckoutInfoPage } from "../../pages/CheckoutInfoPage";

// Steps of checkout step one (customer information).

When("Step {string} : I submit the checkout information of a new customer", async ({ page }, _step: string) => {
  await expect(page).toHaveURL(/checkout-step-one\.html/);
  await page.locator(CheckoutInfoPage.firstName).fill("Test");
  await page.locator(CheckoutInfoPage.lastName).fill(`User${Date.now()}`);
  await page.locator(CheckoutInfoPage.postalCode).fill("10115");
  await page.locator(CheckoutInfoPage.continueButton).click();
});
