import { createBdd, test as base } from "playwright-bdd";
import type { NewPost, Post } from "../api/models";
import { LoginPage } from "../pages/LoginPage";

/** Data shared between the steps of ONE scenario (a new object for every scenario). */
export interface ScenarioContext {
  /** Products added to the cart, with the catalogue price in integer cents. */
  products: { name: string; price: number }[];
  payload?: NewPost;
  created?: Post;
  response?: { status: number; body: unknown };
}

type Fixtures = {
  ctx: ScenarioContext;
  loginPage: LoginPage;
};

// Page classes hold locators only; steps use them together with Playwright's own fixtures (page, request).
export const test = base.extend<Fixtures>({
  ctx: async ({}, use) => {
    await use({ products: [] });
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

export const { Given, When, Then } = createBdd(test);
