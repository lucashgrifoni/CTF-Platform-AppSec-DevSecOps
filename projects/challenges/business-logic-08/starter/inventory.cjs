// Stock reservations for the lab shop's limited drops.
// reserve() holds units for a cart for 15 minutes; confirm() turns the hold into a sale.
exports.createInventory = function createInventory(stock) {
  const available = new Map(Object.entries(stock));
  const holds = new Map();
  let next = 1;
  return {
    reserve(sku, qty, now) {
      if ((available.get(sku) ?? 0) < qty) return null;
      const id = `h-${next++}`;
      holds.set(id, { sku, qty, expiresAt: now + 15 * 60_000 });
      return id;
    },
    confirm(holdId, now) {
      const hold = holds.get(holdId);
      if (!hold) return false;
      available.set(hold.sku, available.get(hold.sku) - hold.qty);
      return true;
    },
    cancel(holdId) {
      return holds.delete(holdId);
    },
    available(sku, now) {
      return available.get(sku) ?? 0;
    },
  };
};
