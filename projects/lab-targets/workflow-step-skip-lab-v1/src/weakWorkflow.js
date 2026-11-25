/**
 * Lab — step advancement without a proper server-side state machine (step skipping).
 * Do not use in production. See challenge business-logic-03.
 */

/** Intended flow order, for teaching purposes (not securely enforced below). */
const ORDER = ["draft", "review", "approved", "shipped"];

/**
 * @param {{ id: string; step: string }} order persisted order state (ignored by the insecure logic)
 * @param {string} requestedStep the step the client wants to move to
 * @returns {{ ok: boolean; order: { id: string; step: string } }}
 */
function advanceOrderUnsafe(order, requestedStep) {
  if (!ORDER.includes(requestedStep)) {
    return { ok: false, order };
  }
  // Intentional flaw: it does not check whether `requestedStep` is a legal successor of `order.step`.
  return { ok: true, order: { ...order, step: requestedStep } };
}

module.exports = { ORDER, advanceOrderUnsafe };
