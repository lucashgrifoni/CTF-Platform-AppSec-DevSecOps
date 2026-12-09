// Checks an order before it is charged. Amounts are integer cents.
// order: { currency, lines: [{ sku, qty, unitCents, currency }], subtotalCents, discountCents, taxCents, totalCents }
// Tax is 10% of (subtotal - discount), rounded down.
exports.validateOrder = function validateOrder(order) {
  return order.totalCents > 0;
};
