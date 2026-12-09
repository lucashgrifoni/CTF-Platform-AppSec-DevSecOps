const catalog = require("./catalog.cjs");

// Prices the cart the browser sent. Each line is { sku, qty, unitPrice }.
// Returns { totalCents } or null when the cart is refused.
exports.priceOrder = function priceOrder(lines) {
  let totalCents = 0;
  for (const line of lines) {
    if (!catalog.has(line.sku)) return null;
    totalCents += line.unitPrice * line.qty;
  }
  return { totalCents };
};
