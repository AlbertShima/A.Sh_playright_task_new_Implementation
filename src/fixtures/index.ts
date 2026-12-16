import { createBdd, test as base } from "playwright-bdd";
import type { NewPost, Post } from "../api/models";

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
};

// Steps use Playwright's own fixtures (page, context, request) directly.
export const test = base.extend<Fixtures>({
  ctx: async ({}, use) => {
    await use({ products: [] });
  },
});

export const { Given, When, Then } = createBdd(test);
