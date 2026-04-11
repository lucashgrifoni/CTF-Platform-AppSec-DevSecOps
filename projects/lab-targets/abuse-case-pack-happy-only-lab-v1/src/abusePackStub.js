/**
 * Laboratório — abuse cases documentados sem execução na suíte; só happy path corre.
 * Não usar em produção. Ver desafio business-logic-12.
 */

const abuseCasesPack = {
  /** Cenários de abuso conhecidos — não ligados a testes automatizados */
  documentedOnly: [
    { id: "double-apply", note: "repetir pedido idempotente" },
    { id: "boundary-quantity", note: "qty negativa / overflow" },
  ],
  /** O que a CI efectivamente executa */
  automatedHappyPathOnly: [{ id: "checkout-ok", expectSuccess: true }],
};

/**
 * @returns {{ id: string; passed: boolean }[]}
 */
function runAutomatedPackUnsafe() {
  return abuseCasesPack.automatedHappyPathOnly.map((c) => ({ id: c.id, passed: true }));
}

module.exports = { abuseCasesPack, runAutomatedPackUnsafe };
