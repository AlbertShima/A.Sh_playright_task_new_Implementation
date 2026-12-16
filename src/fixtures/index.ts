import { createBdd, test as base } from "playwright-bdd";
import type { NewPost, Post } from "../api/models";
import { CartPage } from "../pages/CartPage";
import { CheckoutInfoPage } from "../pages/CheckoutInfoPage";
import { CheckoutOverviewPage } from "../pages/CheckoutOverviewPage";
import { InventoryPage } from "../pages/InventoryPage";
import { LoginPage } from "../pages/LoginPage";

/** Data shared between the steps of ONE scenario (a new object for every scenario). */
export interface ScenarioContext {
  payload?: NewPost;
  created?: Post;
  response?: { status: number; body: unknown };
}

type Fixtures = {
  ctx: ScenarioContext;
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
};

// Page classes hold locators only; steps use them together with Playwright's own fixtures (page, request).
export const test = base.extend<Fixtures>({
  ctx: async ({}, use) => {
    await use({});
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutInfoPage: async ({ page }, use) => {
    await use(new CheckoutInfoPage(page));
  },
  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },
});

export const { Given, When, Then } = createBdd(test);
