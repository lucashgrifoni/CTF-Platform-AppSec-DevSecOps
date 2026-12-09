const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

// The release record: which digest was scanned and approved for each repository.
const approved = {
  "registry.lab.local/orders-api": "sha256:4f8c2a1e9b7d3c5a6e0f1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f6a",
  "registry.lab.local/orders-migrate": "sha256:9a8b7c6d5e4f30211203f4e5d6c7b8a99a8b7c6d5e4f30211203f4e5d6c7b8a9",
  "registry.lab.local/envoy-proxy": "sha256:0c1d2e3f405162738495a6b7c8d9e0f10c1d2e3f405162738495a6b7c8d9e0f1",
};
function parse(image) {
  const match = String(image ?? "").match(/^([^@:]+(?::\d+)?(?:\/[^@:]+)*)(?::([\w][\w.-]*))?(?:@(sha256:[0-9a-f]{64}))?$/);
  return match ? { repository: match[1], tag: match[2], digest: match[3] } : null;
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const deployment = yaml.parse(fs.readFileSync(path.join(workspacePath, "deployment.yaml"), "utf8"));
  const pod = deployment?.spec?.template?.spec ?? {};
  const all = [...(pod.initContainers ?? []), ...(pod.containers ?? [])];
  const byName = name => all.find(container => container.name === name);
  const pinned = name => {
    const ref = parse(byName(name)?.image);
    return Boolean(ref?.digest) && approved[ref.repository] === ref.digest;
  };
  const cases = [
    { id: "latest-tag", title: "The API image cannot change behind the same :latest tag", kind: "malicious", ok: pinned("api") },
    { id: "no-tag", title: "The migration init container is not pulled by bare name", kind: "malicious", ok: pinned("migrate") },
    { id: "minor-tag", title: "The sidecar cannot float within 1.31.x", kind: "malicious", ok: pinned("proxy") },
    { id: "every-container", title: "Every container and init container is pinned to an approved digest", kind: "malicious",
      ok: all.length === 3 && all.every(container => { const ref = parse(container.image); return Boolean(ref?.digest) && approved[ref.repository] === ref.digest; }) },
    { id: "same-images", title: "The deployment keeps its three containers from the same repositories", kind: "legitimate",
      ok: ["api", "migrate", "proxy"].every(name => Boolean(byName(name))) && parse(byName("api")?.image)?.repository === "registry.lab.local/orders-api"
        && (byName("api")?.ports ?? []).some(port => port.containerPort === 8080) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-02:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-02" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
