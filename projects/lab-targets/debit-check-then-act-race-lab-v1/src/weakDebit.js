/**
 * Laboratório — débito com check-then-act não atómico (risco de double spend sob concorrência).
 * Não usar em produção. Ver desafio business-logic-01.
 *
 * @param {{ balanceCents: number }} account
 * @param {number} amountCents
 * @returns {boolean}
 */
function tryDebitUnsafe(account, amountCents) {
  const observed = account.balanceCents;
  if (observed < amountCents) {
    return false;
  }
  account.balanceCents = observed - amountCents;
  return true;
}

module.exports = { tryDebitUnsafe };
