/**
 * Laboratório — avaliação de policy no gateway sem efeito (sempre permitir).
 * Ver desafio api-security-12.
 *
 * @param {{ method: string; path: string }} _request descricao mínima do pedido
 * @param {unknown} _policyPack conjunto de regras ignorado (laboratório)
 * @returns {{ decision: 'allow' | 'deny'; matchedRule: string | null }}
 */
function evaluateGatewayPolicy(_request, _policyPack) {
  void _request;
  void _policyPack;
  return { decision: 'allow', matchedRule: null };
}

module.exports = { evaluateGatewayPolicy };
