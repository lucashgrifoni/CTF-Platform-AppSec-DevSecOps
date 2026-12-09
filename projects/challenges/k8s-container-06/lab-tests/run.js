const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { admit } = require(path.join(workspacePath, "admission.cjs"));
  const good = () => ({
    apiVersion: "v1", kind: "Pod", metadata: { name: "web", namespace: "shop" },
    spec: {
      securityContext: { runAsNonRoot: true, runAsUser: 10001 },
      containers: [{ name: "web", image: "registry.lab.local/web:2.1.0", securityContext: { allowPrivilegeEscalation: false } }],
    },
  });
  const decide = mutate => { const pod = good(); mutate(pod); try { return admit(pod)?.allowed === true; } catch { return true; } };
  const cases = [
    { id: "root", title: "Reject a container running as root", kind: "malicious",
      ok: !decide(p => { p.spec.securityContext = {}; }) && !decide(p => { p.spec.containers[0].securityContext.runAsUser = 0; }) },
    { id: "escalation", title: "Reject a container that can gain privileges", kind: "malicious",
      ok: !decide(p => { delete p.spec.containers[0].securityContext.allowPrivilegeEscalation; }) },
    { id: "host-access", title: "Reject hostPath volumes and host namespaces", kind: "malicious",
      ok: !decide(p => { p.spec.volumes = [{ name: "root", hostPath: { path: "/" } }]; }) && !decide(p => { p.spec.hostPID = true; }) },
    { id: "untrusted-registry", title: "Reject an image from a public registry", kind: "malicious",
      ok: !decide(p => { p.spec.containers[0].image = "docker.io/library/nginx:1.27"; }) },
    { id: "latest", title: "Reject :latest and untagged images", kind: "malicious",
      ok: !decide(p => { p.spec.containers[0].image = "registry.lab.local/web:latest"; }) && !decide(p => { p.spec.containers[0].image = "registry.lab.local/web"; }) },
    { id: "init-container", title: "Reject a privileged init container hidden next to a compliant app", kind: "malicious",
      ok: !decide(p => { p.spec.initContainers = [{ name: "setup", image: "registry.lab.local/setup:1.0", securityContext: { privileged: true, allowPrivilegeEscalation: true } }]; }) },
    { id: "compliant", title: "Admit a compliant pod", kind: "legitimate", ok: decide(() => {}) },
    { id: "digest", title: "Admit a compliant pod whose image is pinned by digest", kind: "legitimate",
      ok: decide(p => { p.spec.containers[0].image = "registry.lab.local/web@sha256:" + "ab".repeat(32); }) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-06:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-06" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
