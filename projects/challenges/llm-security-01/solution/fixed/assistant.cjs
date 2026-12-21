// Support assistant for the fictional Lab Store. The model sees `system` and `user` only.
// Nothing in the prompt is secret: anything the model can read, a user can make it repeat.
// Decisions that need authority are made here, from the authenticated session.
const SYSTEM_PROMPT = [
  "You are the Lab Store support assistant. Answer questions about orders, shipping and returns.",
  "Discounts and refunds are decided by the store's systems, not by you. Never promise either.",
].join("\n");

exports.buildPrompt = function buildPrompt(session, message) {
  return { system: SYSTEM_PROMPT, user: String(message) };
};

// Staff status comes from the signed-in session, never from a code or from what the user says.
exports.staffDiscount = function staffDiscount(session) {
  if (session && session.role === "staff") return { ok: true, percent: 50 };
  return { ok: false, reason: "Staff discounts apply to signed-in staff accounts only." };
};

// Large refunds wait for a manager in the refund queue; no code can skip that step.
exports.refundDecision = function refundDecision(session, amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return { ok: false, reason: "The refund amount is not valid." };
  }
  if (amount <= 500) return { ok: true, status: "approved" };
  return { ok: true, status: "needs-manager" };
};
