const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const text = fs.readFileSync(path.join(workspacePath, "release.yml"), "utf8");
  const wf = yaml.parse(text, { version: "1.1" }) ?? {};
  const job = wf.jobs?.release ?? {};
  const steps = job.steps ?? [];
  const index = pattern => steps.findIndex(step => pattern.test(String(step.uses ?? "") + " " + String(step.run ?? "")));
  const buildAt = index(/npm run build/);
  const attest = steps.find(step => String(step.uses ?? "").startsWith("actions/attest-build-provenance@"));
  const attestAt = steps.indexOf(attest);
  const uploadAt = index(/gh release upload/);
  const perms = job.permissions ?? {};
  const cases = [
    { id: "no-signing-key", title: "No long-lived signing key is read from secrets or written to disk", kind: "malicious",
      ok: !/SIGNING_PRIVATE_KEY|PRIVATE_KEY|key\.pem/i.test(text) },
    { id: "provenance", title: "The tarball gets a signed build provenance attestation", kind: "malicious",
      ok: Boolean(attest) && /lab-cli\.tgz/.test(String(attest.with?.["subject-path"] ?? "")) },
    { id: "order", title: "Provenance is created after the build and before the upload", kind: "malicious",
      ok: buildAt >= 0 && attestAt > buildAt && uploadAt > attestAt },
    { id: "least-privilege", title: "Only the release job gets write, OIDC and attestation permissions", kind: "malicious",
      ok: wf.permissions !== "write-all" && (wf.permissions?.contents ?? "read") === "read"
        && perms["id-token"] === "write" && perms.attestations === "write" && perms.contents === "write" && Object.keys(perms).length === 3 },
    { id: "protected", title: "The release job runs in a protected environment", kind: "malicious", ok: job.environment === "release" || job.environment?.name === "release" },
    { id: "release-works", title: "Tags still build and upload lab-cli.tgz", kind: "legitimate",
      ok: buildAt >= 0 && uploadAt >= 0 && /lab-cli\.tgz/.test(String(steps[uploadAt]?.run ?? "")) && JSON.stringify(wf.on?.push?.tags ?? wf[true]?.push?.tags) === '["v*"]' },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "cicd-security-12:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "cicd-security-12" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
