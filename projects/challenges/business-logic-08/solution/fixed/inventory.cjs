// Stock reservations for the lab shop's limited drops.
// reserve() holds units for a cart for 15 minutes; confirm() turns the hold into a sale.
const HOLD_MS = 15 * 60_000;

exports.createInventory = function createInventory(stock) {
  const available = new Map(Object.entries(stock));
  const holds = new Map();
  let next = 1;
  // Expired holds give their units back before anything reads the stock.
  function expire(now) {
    for (const [id, hold] of holds) {
      if (hold.state === "held" && now >= hold.expiresAt) {
        available.set(hold.sku, available.get(hold.sku) + hold.qty);
        hold.state = "expired";
      }
    }
  }
  return {
    reserve(sku, qty, now) {
      expire(now);
      if (!available.has(sku) || !Number.isSafeInteger(qty) || qty < 1 || available.get(sku) < qty) return null;
      available.set(sku, available.get(sku) - qty); // the hold takes the units now
      const id = `h-${next++}`;
      holds.set(id, { sku, qty, expiresAt: now + HOLD_MS, state: "held" });
      return id;
    },
    confirm(holdId, now) {
      expire(now);
      const hold = holds.get(holdId);
      if (!hold || hold.state !== "held") return false;
      hold.state = "sold";
      return true;
    },
    cancel(holdId) {
      const hold = holds.get(holdId);
      if (!hold || hold.state !== "held") return false;
      available.set(hold.sku, available.get(hold.sku) + hold.qty);
      hold.state = "cancelled";
      return true;
    },
    available(sku, now) {
      expire(now);
      return available.get(sku) ?? 0;
    },
  };
};
