import fs from "node:fs";
import path from "node:path";
import { expect } from "@playwright/test";
import { env } from "../../config/env";
import { Then, When } from "../../fixtures";

// Every step holds its own Playwright code: no page objects and no helper functions are called.
// Money is kept in integer cents ("$29.99" -> 2999) so the totals have no float rounding errors.

When("Step {string} : I go to application", async ({ page }, _step: string) => {
  await page.goto("/");
});

When("Step {string} : I login : as {string} user", async ({ page, context }, _step: string, username: string) => {
  // The setup project logged in once and saved the session to .auth/<username>.json,
  // so no credentials are typed inside the scenario.
  const file = path.resolve(process.cwd(), ".auth", `${username}.json`);
  if (!fs.existsSync(file)) {
    throw new Error(`No saved session for "${username}" at ${file}. Run the "setup" project first (npm test does it).`);
  }
  const state = JSON.parse(fs.readFileSync(file, "utf-8"));
  await context.addCookies(state.cookies);

  await page.goto("/inventory.html");
  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.locator('[data-test="inventory-item"]').first()).toBeVisible();
});

When("Step {string} : Add product {string} to the cart", async ({ page, ctx }, _step: string, name: string) => {
  const item = page.locator('[data-test="inventory-item"]').filter({
    has: page.locator('[data-test="inventory-item-name"]').getByText(name, { exact: true }),
  });

  // Remember the catalogue price: the expected totals are calculated from it, not hardcoded.
  const priceText = await item.locator('[data-test="inventory-item-price"]').innerText();
  ctx.products.push({ name, price: Math.round(Number(priceText.replace(/[^\d.]/g, "")) * 100) });

  await item.getByRole("button", { name: "Add to cart" }).click();
});

Then("Step {string} : The cart badge shows {string}", async ({ page }, _step: string, count: string) => {
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText(count);
});

When("Step {string} : I open the cart and click Checkout", async ({ page }, _step: string) => {
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page).toHaveURL(/cart\.html/);
  await page.locator('[data-test="checkout"]').click();
});

When("Step {string} : I submit the checkout information of a new customer", async ({ page }, _step: string) => {
  await expect(page).toHaveURL(/checkout-step-one\.html/);
  await page.locator('[data-test="firstName"]').fill("Test");
  await page.locator('[data-test="lastName"]').fill(`User${Date.now()}`);
  await page.locator('[data-test="postalCode"]').fill("10115");
  await page.locator('[data-test="continue"]').click();
});

Then("Step {string} : The checkout overview page is displayed", async ({ page }, _step: string) => {
  await expect(page).toHaveURL(/checkout-step-two\.html/);
  await expect(page.locator('[data-test="total-label"]')).toBeVisible();
});

Then("Step {string} : The overview lists the prices of the added products", async ({ page, ctx }, _step: string) => {
  const listedTexts = await page.locator('[data-test="inventory-item-price"]').allInnerTexts();
  const listed: number[] = [];
  for (const text of listedTexts) {
    listed.push(Math.round(Number(text.replace(/[^\d.]/g, "")) * 100));
  }

  // Same number of lines, and every added product's price is listed.
  expect.soft(listed.length, `overview prices: ${listedTexts.join(", ")}`).toBe(ctx.products.length);
  for (const product of ctx.products) {
    expect.soft(listed, `price of "${product.name}"`).toContain(product.price);
  }
});

Then("Step {string} : Item total equals the sum of the item prices", async ({ page, ctx }, _step: string) => {
  const itemTotalText = await page.locator('[data-test="subtotal-label"]').innerText();
  const itemTotal = Math.round(Number(itemTotalText.replace(/[^\d.]/g, "")) * 100);
  let expected = 0;
  for (const product of ctx.products) expected += product.price;

  expect.soft(itemTotal, `item total shown: "${itemTotalText}"`).toBe(expected);
});

Then("Step {string} : Tax equals the configured tax rate of the item total", async ({ page, ctx }, _step: string) => {
  const taxText = await page.locator('[data-test="tax-label"]').innerText();
  const tax = Math.round(Number(taxText.replace(/[^\d.]/g, "")) * 100);
  let itemTotal = 0;
  for (const product of ctx.products) itemTotal += product.price;
  const expected = Math.round(itemTotal * env.sauce.taxRate);

  expect.soft(tax, `tax shown: "${taxText}", expected ${env.sauce.taxRate * 100}% of the item total`).toBe(expected);
});

Then("Step {string} : Total equals item total plus tax", async ({ page, ctx }, _step: string) => {
  const totalText = await page.locator('[data-test="total-label"]').innerText();
  const total = Math.round(Number(totalText.replace(/[^\d.]/g, "")) * 100);
  let itemTotal = 0;
  for (const product of ctx.products) itemTotal += product.price;
  const expected = itemTotal + Math.round(itemTotal * env.sauce.taxRate);

  expect.soft(total, `total shown: "${totalText}"`).toBe(expected);
});
