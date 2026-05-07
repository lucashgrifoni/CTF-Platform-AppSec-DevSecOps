/**
 * Lab — debit with check-then-act not atomic (risk of double spend under concurrency).
 * Do not use in production. See challenge business-logic-01.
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
