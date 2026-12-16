import { expect } from "@playwright/test";
import { env } from "../../config/env";
import { Then, When } from "../../fixtures";
import { CartPage } from "../../pages/CartPage";
import { CommonPage } from "../../pages/CommonPage";
import { CheckoutInfoPage } from "../../pages/CheckoutInfoPage";
import { CheckoutOverviewPage } from "../../pages/CheckoutOverviewPage";
import { InventoryPage } from "../../pages/InventoryPage";
import { LoginPage } from "../../pages/LoginPage";

// Selectors live in the page constants (src/pages). Every step does its own actions and checks,
// and uses only what it gets from the page or the feature file.
// Money is kept in integer cents ("$29.99" -> 2999) so the sums have no float rounding errors.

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

When("Step {string} : I open the cart and click Checkout", async ({ page }, _step: string) => {
  await page.locator(InventoryPage.cartLink).click();
  await expect(page).toHaveURL(/cart\.html/);
  await page.locator(CartPage.checkoutButton).click();
});

When("Step {string} : I submit the checkout information of a new customer", async ({ page }, _step: string) => {
  await expect(page).toHaveURL(/checkout-step-one\.html/);
  await page.locator(CheckoutInfoPage.firstName).fill("Test");
  await page.locator(CheckoutInfoPage.lastName).fill(`User${Date.now()}`);
  await page.locator(CheckoutInfoPage.postalCode).fill("10115");
  await page.locator(CheckoutInfoPage.continueButton).click();
});

Then("Step {string} : The {string} page is displayed", async ({ page }, _step: string, title: string) => {
  await expect(page.locator(CommonPage.pageTitle)).toContainText(title);
});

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

// The expected totals are calculated by the steps from the catalogue prices, not hardcoded.
// toBeCloseTo(x, 2) compares to 2 decimals, because 29.99 + 49.99 = 79.97999999999999 in JavaScript.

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
