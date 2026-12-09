const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const deployment = yaml.parse(fs.readFileSync(path.join(workspacePath, "deployment.yaml"), "utf8"));
  const pod = deployment?.spec?.template?.spec ?? {};
  const nginx = (pod.containers ?? []).find(container => container.name === "nginx");
  const volumes = pod.volumes ?? [];
  // A path is writable if a writable volume is mounted over it, or if the root filesystem is writable.
  function writable(file) {
    const mounts = (nginx?.volumeMounts ?? []).filter(mount => file === mount.mountPath || file.startsWith(mount.mountPath.replace(/\/$/, "") + "/"))
      .sort((a, b) => b.mountPath.length - a.mountPath.length);
    if (mounts.length > 0) {
      const volume = volumes.find(entry => entry.name === mounts[0].name);
      return mounts[0].readOnly !== true && Boolean(volume) && !volume.configMap && !volume.secret && !volume.hostPath;
    }
    return nginx?.securityContext?.readOnlyRootFilesystem !== true;
  }
  const cases = [
    { id: "deface", title: "An attacker cannot overwrite the site's HTML", kind: "malicious", ok: Boolean(nginx) && !writable("/usr/share/nginx/html/index.html") },
    { id: "config", title: "An attacker cannot rewrite the nginx configuration", kind: "malicious", ok: Boolean(nginx) && !writable("/etc/nginx/conf.d/default.conf") },
    { id: "drop-binary", title: "An attacker cannot drop a binary into /usr/local/bin", kind: "malicious", ok: Boolean(nginx) && !writable("/usr/local/bin/miner") },
    { id: "no-hostpath", title: "Writable paths are pod-local volumes, not the node's disk", kind: "malicious",
      ok: volumes.every(volume => !volume.hostPath) },
    { id: "nginx-runs", title: "nginx can still write its temp files, cache and pid file", kind: "legitimate",
      ok: Boolean(nginx) && writable("/tmp/client_body/0001") && writable("/var/cache/nginx/proxy_temp/1") && writable("/var/run/nginx.pid")
        && nginx.image === "registry.lab.local/nginx-unprivileged:1.27.3" },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-08:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-08" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
