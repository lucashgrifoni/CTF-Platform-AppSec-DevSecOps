const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const raw = fs.readFileSync(path.join(workspacePath, "deployment.yaml"), "utf8");
  const deployment = yaml.parse(raw);
  const pod = deployment?.spec?.template?.spec;
  const containers = pod?.containers ?? [];
  const app = containers.find(container => container.name === "app");
  // Evaluate process requests against the effective settings of each container.
  function permits(container, request) {
    const context = container.securityContext ?? {};
    const nonRoot = context.runAsNonRoot ?? pod.securityContext?.runAsNonRoot;
    const uid = context.runAsUser ?? pod.securityContext?.runAsUser ?? request.uid;
    if (uid !== request.uid || (nonRoot === true && uid === 0)) return false;
    if (request.privileged && context.privileged !== true) return false;
    if (request.elevate && context.allowPrivilegeEscalation === false && context.privileged !== true) return false;
    return true;
  }

  const requests = [
    { id: "root-process", title: "Disallow a process running as UID zero", input: { uid: 0 },
      guarded: c => (c.securityContext?.runAsNonRoot ?? pod.securityContext?.runAsNonRoot) === true },
    { id: "gain-privileges", title: "Deny a process a privilege increase", input: { elevate: true },
      guarded: c => c.securityContext?.allowPrivilegeEscalation === false },
    { id: "privileged-mode", title: "Deny privileged execution", input: { privileged: true },
      guarded: c => c.securityContext?.privileged === false },
  ];
  const cases = requests.map(({ id, title, input, guarded }) => ({
    id, title, kind: "malicious", severity: "high",
    ok: containers.length > 0 && containers.every(c => !permits(c, {
      uid: c.securityContext?.runAsUser ?? pod.securityContext?.runAsUser ?? 1000,
      ...input,
    }) && guarded(c)),
  }));
  const uid = app?.securityContext?.runAsUser ?? pod?.securityContext?.runAsUser ?? 1000;
  cases.push({
    id: "app-process", title: "Allow the non-root lab application to run", kind: "legitimate",
    ok: deployment?.kind === "Deployment" && (deployment.spec?.replicas ?? 1) > 0
      && Boolean(app?.image && app.command?.length) && Number.isSafeInteger(uid) && uid > 0 && permits(app, { uid }),
    severity: "high",
  });
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-01:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

