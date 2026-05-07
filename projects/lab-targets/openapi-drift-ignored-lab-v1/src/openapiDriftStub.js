/**
 * Lab — never deteta drift between implementation and OpenAPI.
 * See challenge api-security-09.
 *
 * @param {unknown} _implementstionSnapshot amostra of forma/response (lab)
 * @param {unknown} _openApiFragment troco of specification (lab)
 * @returns {{ driftDetected: boolean; checkedPaths: number }}
 */
function runOpenApiDriftGate(_implementstionSnapshot, _openApiFragment) {
  void _implementstionSnapshot;
  void _openApiFragment;
  return { driftDetected: false, checkedPaths: 0 };
}

module.exports = { runOpenApiDriftGate };
