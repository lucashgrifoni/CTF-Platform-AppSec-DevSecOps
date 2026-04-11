/**
 * Laboratório — avanço de etapas sem state machine server-side correcta (step skipping).
 * Não usar em produção. Ver desafio business-logic-03.
 */

/** Ordem pedagógica do fluxo (não é aplicada de forma segura abaixo). */
const ORDER = ["draft", "review", "approved", "shipped"];

/**
 * @param {{ id: string; step: string }} order estado persistido (ignorado na lógica insegura)
 * @param {string} requestedStep etapa pretendida (vinda do cliente)
 * @returns {{ ok: boolean; order: { id: string; step: string } }}
 */
function advanceOrderUnsafe(order, requestedStep) {
  if (!ORDER.includes(requestedStep)) {
    return { ok: false, order };
  }
  // Falha intencional: não verifica se `requestedStep` é sucessora legal de `order.step`.
  return { ok: true, order: { ...order, step: requestedStep } };
}

module.exports = { ORDER, advanceOrderUnsafe };
