/**
 * Lab — step advancement without correct server-side state machine (step skipping).
 * Do not use in production. See challenge business-logic-03.
 */

/** Pedagogical order of the flow (not enforced securely below). */
const ORDER = ["draft", "review", "approved", "shipped"];

/**
 * @param {{ id: string; step: string }} order persisted state (ignored in the insecure logic)
 * @param {string} requestedStep intended step (from the client)
 * @returns {{ ok: boolean; order: { id: string; step: string } }}
 */
function advanceOrderUnsafe(order, requestedStep) {
  if (!ORDER.includes(requestedStep)) {
    return { ok: false, order };
  }
  // Intentional failure: does not check whether `requestedStep` is legal successor of `order.step`.
  return { ok: true, order: { ...order, step: requestedStep } };
}

module.exports = { ORDER, advanceOrderUnsafe };
