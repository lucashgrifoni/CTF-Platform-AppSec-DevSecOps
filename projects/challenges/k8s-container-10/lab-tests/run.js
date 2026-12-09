const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const docs = yaml.parseAllDocuments(fs.readFileSync(path.join(workspacePath, "storefront.yaml"), "utf8")).map(doc => doc.toJS());
  const deployment = docs.find(doc => doc?.kind === "Deployment" && doc.metadata?.name === "storefront");
  const pod = deployment?.spec?.template?.spec ?? {};
  const namespace = deployment?.metadata?.namespace ?? "default";
  const accountName = pod.serviceAccountName ?? pod.serviceAccount ?? "default";
  const account = docs.find(doc => doc?.kind === "ServiceAccount" && doc.metadata?.name === accountName
    && (doc.metadata?.namespace ?? "default") === namespace);
  // The pod's setting wins; otherwise the service account's; otherwise the token is mounted.
  const automount = pod.automountServiceAccountToken ?? account?.automountServiceAccountToken ?? true;
  const containers = [...(pod.containers ?? []), ...(pod.initContainers ?? [])];
  const projectedToken = (pod.volumes ?? []).some(volume => (volume.projected?.sources ?? []).some(source => source.serviceAccountToken));
  const web = (pod.containers ?? []).find(container => container.name === "web");
  const cases = [
    { id: "token-mounted", title: "No API token is mounted at /var/run/secrets/kubernetes.io/serviceaccount", kind: "malicious",
      ok: Boolean(deployment) && automount === false },
    { id: "projected-token", title: "No token is added back through a projected volume", kind: "malicious", ok: !projectedToken },
    { id: "shared-default", title: "The pods do not run as the namespace's shared default account", kind: "malicious",
      ok: Boolean(deployment) && accountName !== "default" },
    { id: "declared-account", title: "The pods' service account is declared in the same file and namespace", kind: "malicious",
      ok: Boolean(account) && account.automountServiceAccountToken === false },
    { id: "storefront-serves", title: "The storefront keeps its image, port and replicas", kind: "legitimate",
      ok: deployment?.spec?.replicas === 3 && web?.image === "registry.lab.local/storefront:3.8.0"
        && (web.ports ?? []).some(port => port.containerPort === 8080) && containers.length === 1 },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-10:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-10" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
