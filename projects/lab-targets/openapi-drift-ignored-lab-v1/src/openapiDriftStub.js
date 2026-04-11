/**
 * Laboratório — nunca deteta drift entre implementação e OpenAPI.
 * Ver desafio api-security-09.
 *
 * @param {unknown} _implementationSnapshot amostra de forma/resposta (laboratório)
 * @param {unknown} _openApiFragment troço de especificação (laboratório)
 * @returns {{ driftDetected: boolean; checkedPaths: number }}
 */
function runOpenApiDriftGate(_implementationSnapshot, _openApiFragment) {
  void _implementationSnapshot;
  void _openApiFragment;
  return { driftDetected: false, checkedPaths: 0 };
}

module.exports = { runOpenApiDriftGate };
