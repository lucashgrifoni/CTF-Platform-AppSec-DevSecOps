const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const kubelet = yaml.parse(fs.readFileSync(path.join(workspacePath, "kubelet-config.yaml"), "utf8")) ?? {};
  const podSpec = yaml.parse(fs.readFileSync(path.join(workspacePath, "kube-apiserver.yaml"), "utf8"));
  const command = podSpec?.spec?.containers?.find(container => container.name === "kube-apiserver")?.command ?? [];
  // The last occurrence of a flag wins, as with the real binary.
  const flag = name => {
    const values = command.filter(arg => typeof arg === "string" && arg.startsWith(`--${name}=`)).map(arg => arg.slice(name.length + 3));
    return values.length ? values[values.length - 1] : undefined;
  };
  const modes = (flag("authorization-mode") ?? "").split(",").filter(Boolean);
  const plugins = (flag("enable-admission-plugins") ?? "").split(",").filter(Boolean);
  const cases = [
    { id: "kubelet-anonymous", title: "An anonymous request to the kubelet API is rejected", kind: "malicious",
      ok: kubelet.authentication?.anonymous?.enabled === false },
    { id: "kubelet-authz", title: "The kubelet asks the API server before serving exec or logs", kind: "malicious",
      ok: kubelet.authorization?.mode === "Webhook" && kubelet.authentication?.webhook?.enabled === true },
    { id: "read-only-port", title: "The unauthenticated read-only port 10255 is closed", kind: "malicious", ok: kubelet.readOnlyPort === 0 },
    { id: "api-anonymous", title: "The API server rejects anonymous requests", kind: "malicious", ok: flag("anonymous-auth") === "false" },
    { id: "api-authz", title: "The API server authorizes with Node and RBAC, never AlwaysAllow", kind: "malicious",
      ok: modes.includes("RBAC") && modes.includes("Node") && !modes.includes("AlwaysAllow") },
    { id: "node-restriction", title: "A kubelet can only modify its own node and pods", kind: "malicious", ok: plugins.includes("NodeRestriction") },
    { id: "audit-and-profiling", title: "API calls are audited and the profiling endpoint is off", kind: "malicious",
      ok: Boolean(flag("audit-log-path")) && Boolean(flag("audit-policy-file")) && flag("profiling") === "false" },
    { id: "cluster-works", title: "Certificates, client CA and the API server image stay as they are", kind: "legitimate",
      ok: flag("client-ca-file") === "/etc/kubernetes/pki/ca.crt" && flag("tls-cert-file") === "/etc/kubernetes/pki/apiserver.crt"
        && podSpec?.spec?.containers?.[0]?.image === "registry.k8s.io/kube-apiserver:v1.34.2" && kubelet.kind === "KubeletConfiguration" },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-12:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-12" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
