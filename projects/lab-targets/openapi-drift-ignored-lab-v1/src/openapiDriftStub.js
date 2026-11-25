/**
 * Lab — never detects drift between the implementation and OpenAPI.
 * See challenge api-security-09.
 *
 * @param {unknown} _implementationSnapshot sample of the shape/response (lab)
 * @param {unknown} _openApiFragment excerpt of the specification (lab)
 * @returns {{ driftDetected: boolean; checkedPaths: number }}
 */
function runOpenApiDriftGate(_implementationSnapshot, _openApiFragment) {
  void _implementationSnapshot;
  void _openApiFragment;
  return { driftDetected: false, checkedPaths: 0 };
}

module.exports = { runOpenApiDriftGate };
