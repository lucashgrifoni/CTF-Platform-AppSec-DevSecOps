const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const deployment = yaml.parse(fs.readFileSync(path.join(workspacePath, "deployment.yaml"), "utf8"),
    // Kubernetes reads YAML 1.1, where a leading zero such as 0400 is an octal number.
    { version: "1.1" });
  const pod = deployment?.spec?.template?.spec ?? {};
  const containers = [...(pod.containers ?? []), ...(pod.initContainers ?? [])];
  const api = (pod.containers ?? []).find(container => container.name === "api");
  const secretVolumes = (pod.volumes ?? []).filter(volume => volume.secret?.secretName === "billing-secrets");
  // Mounts of the billing secret, with the files each one exposes.
  const mounts = containers.flatMap(container => (container.volumeMounts ?? []).map(mount => ({ container, mount,
    volume: secretVolumes.find(volume => volume.name === mount.name) }))).filter(entry => entry.volume);
  const fileFor = (dir, item) => `${dir.replace(/\/$/, "")}/${item.path}`;
  const passwordFile = api?.env?.find(variable => variable.name === "DB_PASSWORD_FILE")?.value;
  const cases = [
    { id: "env-value", title: "No secret value is copied into an environment variable", kind: "malicious",
      ok: containers.length > 0 && containers.every(container => (container.env ?? []).every(variable => !variable.valueFrom?.secretKeyRef)) },
    { id: "env-from", title: "The whole secret is not imported as environment variables", kind: "malicious",
      ok: containers.every(container => (container.envFrom ?? []).every(source => !source.secretRef)) },
    { id: "extra-keys", title: "Only the db-password key is exposed, not the admin token", kind: "malicious",
      ok: secretVolumes.every(volume => (volume.secret.items ?? []).length > 0 && volume.secret.items.every(item => item.key === "db-password")) },
    { id: "file-mode", title: "Secret files are not readable by group or others", kind: "malicious",
      ok: secretVolumes.every(volume => [volume.secret.defaultMode, ...(volume.secret.items ?? []).map(item => item.mode)]
        .filter(mode => mode !== undefined).every(mode => Number.isInteger(mode) && (mode & 0o077) === 0)
        && volume.secret.defaultMode !== undefined) },
    { id: "writable-mount", title: "The secret mount is read-only", kind: "malicious",
      ok: mounts.every(entry => entry.mount.readOnly === true) },
    { id: "api-reads-file", title: "The API finds its password file through DB_PASSWORD_FILE", kind: "legitimate",
      ok: Boolean(api) && api.image === "registry.lab.local/billing-api:5.0.2" && typeof passwordFile === "string"
        && mounts.some(entry => entry.container === api && (entry.volume.secret.items ?? []).some(item =>
          item.key === "db-password" && fileFor(entry.mount.mountPath, item) === passwordFile)) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-07:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-07" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
