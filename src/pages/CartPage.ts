import type { Locator, Page } from "@playwright/test";

/** Locators of the cart page. */
export class CartPage {
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }
}
