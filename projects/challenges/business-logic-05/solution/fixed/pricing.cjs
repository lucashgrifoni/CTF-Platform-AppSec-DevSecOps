const catalog = require("./catalog.cjs");

const MAX_QTY = 20;

// Prices the cart the browser sent. Each line is { sku, qty, unitPrice }; the client's
// unitPrice is ignored and the server's catalog decides. Returns { totalCents } or null.
exports.priceOrder = function priceOrder(lines) {
  if (!Array.isArray(lines) || lines.length === 0) return null;
  let totalCents = 0;
  for (const line of lines) {
    const price = catalog.get(line?.sku);
    if (price === undefined) return null;
    if (!Number.isSafeInteger(line.qty) || line.qty < 1 || line.qty > MAX_QTY) return null;
    totalCents += price * line.qty;
  }
  return { totalCents };
};
