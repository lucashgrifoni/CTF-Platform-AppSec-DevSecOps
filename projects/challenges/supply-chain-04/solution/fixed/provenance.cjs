// Verifies a SLSA provenance attestation (in-toto Statement v1) for a release artifact.
// artifact: Buffer of the downloaded file. statement: the decoded attestation payload.
// expected: { repository, builderId } — what this project trusts.
const { createHash } = require("node:crypto");

exports.verifyProvenance = function verifyProvenance(artifact, statement, expected) {
  if (statement?._type !== "https://in-toto.io/Statement/v1") return false;
  if (statement.predicateType !== "https://slsa.dev/provenance/v1") return false;
  // 1. The attestation is about this exact file.
  const digest = createHash("sha256").update(artifact).digest("hex");
  if (!(statement.subject ?? []).some(subject => subject?.digest?.sha256 === digest)) return false;
  const predicate = statement.predicate ?? {};
  // 2. It was produced by the builder we trust.
  if (predicate.runDetails?.builder?.id !== expected.builderId) return false;
  // 3. From our repository, on a release tag.
  const workflow = predicate.buildDefinition?.externalParameters?.workflow ?? {};
  if (workflow.repository !== expected.repository) return false;
  if (typeof workflow.ref !== "string" || !/^refs\/tags\/v\d+\.\d+\.\d+$/.test(workflow.ref)) return false;
  return true;
};
