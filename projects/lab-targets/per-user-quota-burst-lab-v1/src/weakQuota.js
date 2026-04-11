/**
 * Laboratório — quotas per-user sem janela server-side nem burst controlado.
 * Não usar em produção. Ver desafio business-logic-04.
 */

/** Limite por chave (user + janela fornecida pelo cliente). */
const MAX_UNITS_PER_WINDOW = 100;

/**
 * @param {Record<string, number>} usage contadores por chave composta
 * @param {string} userId
 * @param {string} clientWindowId janela temporal declarada pelo cliente (não confiável)
 * @param {number} units unidades a consumir neste pedido (burst sem tecto por tick)
 * @returns {{ ok: boolean; used?: number }}
 */
function tryConsumeUnitsUnsafe(usage, userId, clientWindowId, units) {
  if (units < 0 || !Number.isFinite(units)) return { ok: false };
  const key = `${userId}::${clientWindowId}`;
  const prev = usage[key] ?? 0;
  if (prev + units > MAX_UNITS_PER_WINDOW) {
    return { ok: false };
  }
  usage[key] = prev + units;
  return { ok: true, used: usage[key] };
}

module.exports = { MAX_UNITS_PER_WINDOW, tryConsumeUnitsUnsafe };
