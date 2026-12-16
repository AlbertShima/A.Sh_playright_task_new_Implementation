import { expect } from "@playwright/test";
import { When } from "../../fixtures";
import { CartPage } from "../../pages/CartPage";
import { InventoryPage } from "../../pages/InventoryPage";

// Steps of the cart page.

When("Step {string} : I open the cart and click Checkout", async ({ page }, _step: string) => {
  await page.locator(InventoryPage.cartLink).click();
  await expect(page).toHaveURL(/cart\.html/);
  await page.locator(CartPage.checkoutButton).click();
});
