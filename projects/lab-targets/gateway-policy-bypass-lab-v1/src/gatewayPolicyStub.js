/**
 * Lab — gateway policy evaluation with no effect (always allow).
 * See challenge api-security-12.
 *
 * @param {{ method: string; path: string }} _request minimal description of the request
 * @param {unknown} _policyPack rule set that is ignored (lab)
 * @returns {{ decision: 'allow' | 'deny'; matchedRule: string | null }}
 */
function evaluateGatewayPolicy(_request, _policyPack) {
  void _request;
  void _policyPack;
  return { decision: 'allow', matchedRule: null };
}

module.exports = { evaluateGatewayPolicy };
