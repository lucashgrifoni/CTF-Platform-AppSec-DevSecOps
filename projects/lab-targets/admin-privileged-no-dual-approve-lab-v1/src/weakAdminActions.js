/**
 * Laboratório — admin actions sensíveis sem segundo aprovador nem trilho de auditoria.
 * Não usar em produção. Ver desafio business-logic-11.
 *
 * @param {{ callerRole: string, callerId: string }} ctx
 * @param {{ kind: string; targetId?: string }} payload
 * @returns {{ ok: boolean; applied?: unknown }}
 */
function executePrivilegedActionUnsafe(ctx, payload) {
  if (ctx.callerRole !== "admin") {
    return { ok: false };
  }
  return { ok: true, applied: payload };
}

module.exports = { executePrivilegedActionUnsafe };
