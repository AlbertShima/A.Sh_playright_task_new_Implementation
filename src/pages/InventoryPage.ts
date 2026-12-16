/** Selectors of the inventory (product list) page. */
export const InventoryPage = {
  title: '[data-test="title"]',
  items: '[data-test="inventory-item"]',
  itemNames: '[data-test="inventory-item-name"]',
  itemPrices: '[data-test="inventory-item-price"]',
  cartBadge: '[data-test="shopping-cart-badge"]',
  cartLink: '[data-test="shopping-cart-link"]',
} as const;
