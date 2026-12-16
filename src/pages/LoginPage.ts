import type { Locator, Page } from "@playwright/test";

/** Locators of the saucedemo login page. No actions here: the steps call fill/click themselves. */
export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.username = page.locator('[data-test="username"]');
    this.password = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
  }
}
