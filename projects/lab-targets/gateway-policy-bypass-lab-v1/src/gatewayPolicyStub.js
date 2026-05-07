/**
 * Lab — evaluation of policy in the gateway without effect (always allow).
 * See challenge api-security-12.
 *
 * @param {{ method: string; path: string }} _request description minimal of the order
 * @param {unknown} _policyPack set of rules ignored (lab)
 * @returns {{ decision: 'allow' | 'deny'; matchedRule: string | null }}
 */
function evaluateGatewayPolicy(_request, _policyPack) {
  void _request;
  void _policyPack;
  return { decision: 'allow', matchedRule: null };
}

module.exports = { evaluateGatewayPolicy };
