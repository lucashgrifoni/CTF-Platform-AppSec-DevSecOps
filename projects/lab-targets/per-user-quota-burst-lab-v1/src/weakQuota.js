/**
 * Lab — quotas per-user without window server-side or burst controlled.
 * Do not use in production. See challenge business-logic-04.
 */

/** Limit per key (user + window fornecida by the client). */
const MAX_UNITS_PER_WINDOW = 100;

/**
 * @param {Record<string, number>} usage counteres per key composta
 * @param {string} userId
 * @param {string} clientWindowId window time declared by the client (not trusted)
 * @param {number} units units the consumir in this order (burst without tecto per tick)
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
