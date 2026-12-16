/** Selectors of checkout step two (overview with the totals). */
export const CheckoutOverviewPage = {
  items: '[data-test="inventory-item"]',
  itemNames: '[data-test="inventory-item-name"]',
  itemPrices: '[data-test="inventory-item-price"]',
  itemTotal: '[data-test="subtotal-label"]',
  tax: '[data-test="tax-label"]',
  total: '[data-test="total-label"]',
} as const;
