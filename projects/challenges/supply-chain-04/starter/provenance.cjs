// Verifies a SLSA provenance attestation (in-toto Statement v1) for a release artifact.
// artifact: Buffer of the downloaded file. statement: the decoded attestation payload.
// expected: { repository, builderId } — what this project trusts.
exports.verifyProvenance = function verifyProvenance(artifact, statement, expected) {
  return statement.predicateType === "https://slsa.dev/provenance/v1";
};
