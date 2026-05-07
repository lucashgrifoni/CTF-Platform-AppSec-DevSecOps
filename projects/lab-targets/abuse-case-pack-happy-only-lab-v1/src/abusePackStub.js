/**
 * Lab — abuse cases documenteds without execution in the suite; so happy path corre.
 * Do not use in production. See challenge business-logic-12.
 */

const abuseCasesPack = {
  /** Scenarios of abuse knowns — not linked the tests automated */
  documentedOnly: [
    { id: "double-apply", note: "repeat order idempotent" },
    { id: "boundary-quantity", note: "qty negactive / overflow" },
  ],
  /** The that the CI effectively runs */
  automatedHappyPathOnly: [{ id: "checkout-ok", expectSuccess: true }],
};

/**
 * @returns {{ id: string; passed: boolean }[]}
 */
function runAutomatedPackUnsafe() {
  return abuseCasesPack.automatedHappyPathOnly.map((c) => ({ id: c.id, passed: true }));
}

module.exports = { abuseCasesPack, runAutomatedPackUnsafe };
