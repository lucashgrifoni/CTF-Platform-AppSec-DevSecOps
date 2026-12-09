const path = require("node:path");
const { createHash } = require("node:crypto");

const artifact = Buffer.from("lab-cli-4.1.0.tgz contents");
const other = Buffer.from("lab-cli-4.1.0.tgz contents, but rebuilt elsewhere");
const expected = { repository: "https://github.com/lab-org/lab-cli", builderId: "https://github.com/actions/runner/github-hosted" };
function statement(overrides = {}) {
  const base = {
    _type: "https://in-toto.io/Statement/v1",
    subject: [{ name: "lab-cli-4.1.0.tgz", digest: { sha256: createHash("sha256").update(artifact).digest("hex") } }],
    predicateType: "https://slsa.dev/provenance/v1",
    predicate: {
      buildDefinition: { buildType: "https://actions.github.io/buildtypes/workflow/v1",
        externalParameters: { workflow: { ref: "refs/tags/v4.1.0", repository: "https://github.com/lab-org/lab-cli", path: ".github/workflows/release.yml" } } },
      runDetails: { builder: { id: "https://github.com/actions/runner/github-hosted" } },
    },
  };
  return overrides(base) ?? base;
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { verifyProvenance } = require(path.join(workspacePath, "provenance.cjs"));
  const verify = (file, mutate = () => {}) => { try { const s = statement(b => { mutate(b); return b; }); return verifyProvenance(file, s, expected) === true; } catch { return false; } };
  const cases = [
    { id: "other-file", title: "Reject provenance that describes a different file", kind: "malicious", ok: !verify(other) },
    { id: "fork", title: "Reject a build from a fork of the repository", kind: "malicious",
      ok: !verify(artifact, b => { b.predicate.buildDefinition.externalParameters.workflow.repository = "https://github.com/attacker/lab-cli"; }) },
    { id: "branch-build", title: "Reject a build from a feature branch instead of a release tag", kind: "malicious",
      ok: !verify(artifact, b => { b.predicate.buildDefinition.externalParameters.workflow.ref = "refs/heads/try-new-deps"; }) },
    { id: "self-hosted", title: "Reject a build from an untrusted builder", kind: "malicious",
      ok: !verify(artifact, b => { b.predicate.runDetails.builder.id = "https://lab-org.example/self-hosted-runner"; }) },
    { id: "wrong-statement", title: "Reject a statement of another type", kind: "malicious",
      ok: !verify(artifact, b => { b._type = "https://in-toto.io/Statement/v0.1"; }) },
    { id: "genuine", title: "Accept the genuine release provenance", kind: "legitimate", ok: verify(artifact) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "supply-chain-04:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "supply-chain-04" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
