import { expect } from "@playwright/test";
import { env } from "../../config/env";
import { Then } from "../../fixtures";
import { CheckoutOverviewPage } from "../../pages/CheckoutOverviewPage";

// Steps of checkout step two (overview with the totals).
// The expected values are calculated from the catalogue prices saved in scenarioData, not hardcoded.
// toBeCloseTo(x, 2) compares to 2 decimals, because 29.99 + 49.99 = 79.97999999999999 in JavaScript.

Then("Step {string} : The overview lists product {string}", async ({ page, scenarioData }, _step: string, name: string) => {
  const line = page.locator(CheckoutOverviewPage.items).filter({ has: page.locator(CheckoutOverviewPage.itemNames).getByText(name, { exact: true }) });
  await expect(line, `"${name}" is listed on the overview`).toBeVisible();

  // The overview shows the same price as the catalogue.
  let catalogPrice = 0;
  for (const product of scenarioData.products) {
    if (product.name === name) catalogPrice = product.price;
  }
  const priceText = await line.locator(CheckoutOverviewPage.itemPrices).innerText();
  expect(Number(priceText.replace("$", "")), `price of "${name}" on the overview`).toBeCloseTo(catalogPrice, 2);
});

Then("Step {string} : Item total equals the sum of the item prices", async ({ page, scenarioData }, _step: string) => {
  let expected = 0;
  for (const product of scenarioData.products) expected += product.price;

  const itemTotalText = await page.locator(CheckoutOverviewPage.itemTotal).innerText(); // "Item total: $79.98"
  const itemTotal = Number(itemTotalText.replace("Item total: $", ""));

  expect(itemTotal, `item total shown: "${itemTotalText}"`).toBeCloseTo(expected, 2);
});

Then("Step {string} : Tax equals the configured tax rate of the item total", async ({ page, scenarioData }, _step: string) => {
  let itemTotal = 0;
  for (const product of scenarioData.products) itemTotal += product.price;
  const expected = Math.round(itemTotal * env.sauce.taxRate * 100) / 100; // tax is rounded to cents

  const taxText = await page.locator(CheckoutOverviewPage.tax).innerText(); // "Tax: $6.40"
  const tax = Number(taxText.replace("Tax: $", ""));

  expect(tax, `tax shown: "${taxText}", expected ${env.sauce.taxRate * 100}% of the item total`).toBeCloseTo(expected, 2);
});

Then("Step {string} : Total equals item total plus tax", async ({ page, scenarioData }, _step: string) => {
  let itemTotal = 0;
  for (const product of scenarioData.products) itemTotal += product.price;
  const expected = itemTotal + Math.round(itemTotal * env.sauce.taxRate * 100) / 100;

  const totalText = await page.locator(CheckoutOverviewPage.total).innerText(); // "Total: $86.38"
  const total = Number(totalText.replace("Total: $", ""));

  expect(total, `total shown: "${totalText}"`).toBeCloseTo(expected, 2);
});
