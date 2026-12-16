import { createBdd, test as base } from "playwright-bdd";
import type { NewPost, Post } from "../api/models";

/** Data shared between the steps of ONE API scenario (a new object for every scenario). */
export interface ScenarioContext {
  payload?: NewPost;
  created?: Post;
  response?: { status: number; body: unknown };
}

type Fixtures = {
  ctx: ScenarioContext;
};

// Selectors live in src/pages as plain constants; steps use them with Playwright's own page fixture.
export const test = base.extend<Fixtures>({
  ctx: async ({}, use) => {
    await use({});
  },
});

export const { Given, When, Then } = createBdd(test);
