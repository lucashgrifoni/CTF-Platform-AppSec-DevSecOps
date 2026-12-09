// Checkout flow for the lab shop: shipping, then payment, then confirm.
const steps = new Set(["shipping", "payment", "confirm"]);

exports.createCheckout = function createCheckout(totalCents) {
  return { totalCents, state: "cart", shipping: null, payment: null };
};

// Returns true when the step was accepted.
exports.advance = function advance(checkout, step, data = {}) {
  if (!steps.has(step)) return false;
  if (step === "shipping") checkout.shipping = data.address;
  if (step === "payment") checkout.payment = { authorized: data.authorized, amountCents: data.amountCents };
  checkout.state = step === "confirm" ? "confirmed" : step;
  return true;
};
