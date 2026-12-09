const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

// Capabilities that give a container control over the node or other containers.
const dangerous = new Set(["ALL", "SYS_ADMIN", "SYS_PTRACE", "SYS_MODULE", "NET_ADMIN", "NET_RAW", "DAC_READ_SEARCH", "BPF"]);

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const deployment = yaml.parse(fs.readFileSync(path.join(workspacePath, "deployment.yaml"), "utf8"));
  const pod = deployment?.spec?.template?.spec ?? {};
  const containers = [...(pod.containers ?? []), ...(pod.initContainers ?? [])];
  const volumes = pod.volumes ?? [];
  const shipper = (pod.containers ?? []).find(container => container.name === "shipper");
  const mountOf = (container, mountPath) => (container?.volumeMounts ?? []).find(mount => mount.mountPath === mountPath);
  const volume = name => volumes.find(entry => entry.name === name);
  const cases = [
    { id: "host-filesystem", title: "Cannot read the node's filesystem through a hostPath volume", kind: "malicious",
      ok: volumes.every(entry => !entry.hostPath) },
    { id: "host-processes", title: "Cannot see or signal the node's processes", kind: "malicious", ok: pod.hostPID !== true && pod.hostIPC !== true },
    { id: "host-network", title: "Cannot sniff or bind on the node's network interfaces", kind: "malicious", ok: pod.hostNetwork !== true },
    { id: "privileged", title: "Cannot run privileged or add node-level capabilities", kind: "malicious",
      ok: containers.every(container => container.securityContext?.privileged !== true
        && !(container.securityContext?.capabilities?.add ?? []).some(cap => dangerous.has(String(cap).toUpperCase()))) },
    { id: "escalation", title: "Cannot gain privileges through setuid binaries", kind: "malicious",
      ok: containers.length > 0 && containers.every(container => container.securityContext?.allowPrivilegeEscalation === false) },
    { id: "shipper-runs", title: "The shipper keeps its image, buffer and read-only config", kind: "legitimate",
      ok: shipper?.image === "registry.lab.local/log-shipper:2.3.1"
        && Boolean(volume(mountOf(shipper, "/var/lib/shipper")?.name)?.emptyDir)
        && volume(mountOf(shipper, "/etc/shipper")?.name)?.configMap?.name === "log-shipper-config"
        && mountOf(shipper, "/etc/shipper")?.readOnly === true },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-05:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-05" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
