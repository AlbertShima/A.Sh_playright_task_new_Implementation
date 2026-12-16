import { expect } from "@playwright/test";
import { env } from "../../config/env";
import { Then, When } from "../../fixtures";

// Locators live in the page classes (src/pages). Every step does its own actions and checks,
// and uses only what it gets from the page or the feature file.
// Money is kept in integer cents ("$29.99" -> 2999) so the sums have no float rounding errors.

When("Step {string} : I go to application", async ({ page }, _step: string) => {
  await page.goto("/");
});

When("Step {string} : I login : as {string} user", async ({ loginPage }, _step: string, username: string) => {
  await loginPage.username.fill(username);
  await loginPage.password.fill(env.sauce.password);
  await loginPage.loginButton.click();
});

When("Step {string} : Add product {string} to the cart", async ({ inventoryPage }, _step: string, name: string) => {
  const item = inventoryPage.items.filter({ has: inventoryPage.itemNames.getByText(name, { exact: true }) });
  await item.getByRole("button", { name: "Add to cart" }).click();
});

Then("Step {string} : The cart badge shows {string}", async ({ inventoryPage }, _step: string, count: string) => {
  await expect(inventoryPage.cartBadge).toHaveText(count);
});

When("Step {string} : I open the cart and click Checkout", async ({ page, inventoryPage, cartPage }, _step: string) => {
  await inventoryPage.cartLink.click();
  await expect(page).toHaveURL(/cart\.html/);
  await cartPage.checkoutButton.click();
});

When("Step {string} : I submit the checkout information of a new customer", async ({ page, checkoutInfoPage }, _step: string) => {
  await expect(page).toHaveURL(/checkout-step-one\.html/);
  await checkoutInfoPage.firstName.fill("Test");
  await checkoutInfoPage.lastName.fill(`User${Date.now()}`);
  await checkoutInfoPage.postalCode.fill("10115");
  await checkoutInfoPage.continueButton.click();
});

Then("Step {string} : The checkout overview page is displayed", async ({ page, checkoutOverviewPage }, _step: string) => {
  await expect(page).toHaveURL(/checkout-step-two\.html/);
  await expect(checkoutOverviewPage.total).toBeVisible();
});

Then("Step {string} : The overview lists product {string}", async ({ checkoutOverviewPage }, _step: string, name: string) => {
  await expect.soft(checkoutOverviewPage.itemNames.getByText(name, { exact: true })).toBeVisible();
});

// The totals are calculated by the step from the line prices shown on the overview, not hardcoded.

Then("Step {string} : Item total equals the sum of the item prices", async ({ checkoutOverviewPage }, _step: string) => {
  const priceTexts = await checkoutOverviewPage.itemPrices.allInnerTexts();
  let expected = 0;
  for (const text of priceTexts) expected += Math.round(Number(text.replace(/[^\d.]/g, "")) * 100);

  const itemTotalText = await checkoutOverviewPage.itemTotal.innerText();
  const itemTotal = Math.round(Number(itemTotalText.replace(/[^\d.]/g, "")) * 100);

  expect.soft(itemTotal, `item prices: ${priceTexts.join(" + ")}, item total shown: "${itemTotalText}"`).toBe(expected);
});

Then("Step {string} : Tax equals the configured tax rate of the item total", async ({ checkoutOverviewPage }, _step: string) => {
  const priceTexts = await checkoutOverviewPage.itemPrices.allInnerTexts();
  let itemTotal = 0;
  for (const text of priceTexts) itemTotal += Math.round(Number(text.replace(/[^\d.]/g, "")) * 100);
  const expected = Math.round(itemTotal * env.sauce.taxRate);

  const taxText = await checkoutOverviewPage.tax.innerText();
  const tax = Math.round(Number(taxText.replace(/[^\d.]/g, "")) * 100);

  expect.soft(tax, `tax shown: "${taxText}", expected ${env.sauce.taxRate * 100}% of the item prices`).toBe(expected);
});

Then("Step {string} : Total equals item total plus tax", async ({ checkoutOverviewPage }, _step: string) => {
  const priceTexts = await checkoutOverviewPage.itemPrices.allInnerTexts();
  let itemTotal = 0;
  for (const text of priceTexts) itemTotal += Math.round(Number(text.replace(/[^\d.]/g, "")) * 100);
  const expected = itemTotal + Math.round(itemTotal * env.sauce.taxRate);

  const totalText = await checkoutOverviewPage.total.innerText();
  const total = Math.round(Number(totalText.replace(/[^\d.]/g, "")) * 100);

  expect.soft(total, `total shown: "${totalText}"`).toBe(expected);
});
