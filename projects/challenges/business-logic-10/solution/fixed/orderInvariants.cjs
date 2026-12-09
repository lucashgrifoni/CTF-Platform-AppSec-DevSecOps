// Checks an order before it is charged. Amounts are integer cents.
// order: { currency, lines: [{ sku, qty, unitCents, currency }], subtotalCents, discountCents, taxCents, totalCents }
// Tax is 10% of (subtotal - discount), rounded down.
const isCents = value => Number.isSafeInteger(value) && value >= 0;

exports.validateOrder = function validateOrder(order) {
  if (!order || !Array.isArray(order.lines) || order.lines.length === 0) return false;
  let subtotal = 0;
  for (const line of order.lines) {
    if (!Number.isSafeInteger(line.qty) || line.qty < 1 || !isCents(line.unitCents)) return false;
    if (line.currency !== order.currency) return false;
    subtotal += line.qty * line.unitCents;
  }
  const { subtotalCents, discountCents, taxCents, totalCents } = order;
  if (![subtotalCents, discountCents, taxCents, totalCents].every(isCents)) return false;
  if (subtotalCents !== subtotal || discountCents > subtotalCents) return false;
  const taxable = subtotalCents - discountCents;
  if (taxCents !== Math.floor(taxable / 10)) return false;
  return totalCents === taxable + taxCents && totalCents > 0;
};
