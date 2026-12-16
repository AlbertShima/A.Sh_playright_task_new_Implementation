import { expect } from "@playwright/test";
import { Then, When } from "../../fixtures";
import { InventoryPage } from "../../pages/InventoryPage";

// Steps of the inventory (product list) page.
// "Add product" saves each product's catalogue price in scenarioData (a new object for every scenario).

When("Step {string} : Add product {string} to the cart", async ({ page, scenarioData }, _step: string, name: string) => {
  const item = page.locator(InventoryPage.items).filter({ has: page.locator(InventoryPage.itemNames).getByText(name, { exact: true }) });

  // Save the catalogue price: "$29.99" -> 29.99
  const priceText = await item.locator(InventoryPage.itemPrices).innerText();
  scenarioData.products.push({ name: name, price: Number(priceText.replace("$", "")) });

  await item.getByRole("button", { name: "Add to cart" }).click();
});

Then("Step {string} : The cart badge shows {string}", async ({ page }, _step: string, count: string) => {
  await expect(page.locator(InventoryPage.cartBadge)).toHaveText(count);
});
