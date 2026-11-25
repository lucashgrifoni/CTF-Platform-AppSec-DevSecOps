/**
 * Lab — per-user quotas with no server-side window and no burst control.
 * Do not use in production. See challenge business-logic-04.
 */

/** Limit per key (user + window supplied by the client). */
const MAX_UNITS_PER_WINDOW = 100;

/**
 * @param {Record<string, number>} usage counters per composite key
 * @param {string} userId
 * @param {string} clientWindowId time window declared by the client (untrusted)
 * @param {number} units units to consume in this request (burst with no cap per tick)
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
