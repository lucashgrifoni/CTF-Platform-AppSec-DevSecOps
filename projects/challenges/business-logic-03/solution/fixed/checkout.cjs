// Checkout flow for the lab shop: shipping, then payment, then confirm.
// Each step is accepted only from the state that precedes it.
const transitions = { shipping: "cart", payment: "shipping", confirm: "payment" };

exports.createCheckout = function createCheckout(totalCents) {
  return { totalCents, state: "cart", shipping: null, payment: null };
};

// Returns true when the step was accepted.
exports.advance = function advance(checkout, step, data = {}) {
  if (!Object.hasOwn(transitions, step) || checkout.state !== transitions[step]) return false;
  if (step === "shipping") {
    if (typeof data.address !== "string" || data.address.trim() === "") return false;
    checkout.shipping = data.address;
  }
  if (step === "payment") {
    if (data.authorized !== true || data.amountCents !== checkout.totalCents) return false;
    checkout.payment = { authorized: true, amountCents: data.amountCents };
  }
  checkout.state = step === "confirm" ? "confirmed" : step;
  return true;
};
