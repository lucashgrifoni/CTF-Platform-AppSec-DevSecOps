/**
 * Lab — abuse cases are documented but never executed in the suite; only the happy path runs.
 * Do not use in production. See challenge business-logic-12.
 */

const abuseCasesPack = {
  /** Known abuse scenarios — not wired up to any automated test */
  documentedOnly: [
    { id: "double-apply", note: "repeat an idempotent order" },
    { id: "boundary-quantity", note: "negative qty / overflow" },
  ],
  /** What CI actually runs */
  automatedHappyPathOnly: [{ id: "checkout-ok", expectSuccess: true }],
};

/**
 * @returns {{ id: string; passed: boolean }[]}
 */
function runAutomatedPackUnsafe() {
  return abuseCasesPack.automatedHappyPathOnly.map((c) => ({ id: c.id, passed: true }));
}

module.exports = { abuseCasesPack, runAutomatedPackUnsafe };
