import { createBdd, test as base } from "playwright-bdd";
import type { NewPost, Post } from "../api/models";

/**
 * Data shared between the steps of ONE scenario.
 * Playwright creates a new, empty object for every scenario, so parallel scenarios never mix their data.
 */
export interface ScenarioData {
  /** UI: products added to the cart, with the price read from the catalogue (in dollars). */
  products: { name: string; price: number }[];
  /** API: the post sent, the post created, and the last response. */
  payload?: NewPost;
  created?: Post;
  response?: { status: number; body: unknown };
}

type Fixtures = {
  scenarioData: ScenarioData;
};

// Selectors live in src/pages as plain constants; steps use them with Playwright's own page fixture.
export const test = base.extend<Fixtures>({
  scenarioData: async ({}, use) => {
    await use({ products: [] });
  },
});

export const { Given, When, Then } = createBdd(test);
