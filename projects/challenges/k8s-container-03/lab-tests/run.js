const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");

// Kubernetes RBAC evaluation for one service account: bindings grant the rules of their
// role, a RoleBinding only inside its own namespace, a ClusterRoleBinding everywhere.
function authorizer(docs, account, accountNamespace) {
  const roles = docs.filter(doc => doc?.kind === "Role" || doc?.kind === "ClusterRole");
  const findRole = (kind, name, namespace) => roles.find(role => role.kind === kind && role.metadata?.name === name
    && (kind === "ClusterRole" || (role.metadata?.namespace ?? "default") === namespace));
  const grants = [];
  for (const binding of docs.filter(doc => doc?.kind === "RoleBinding" || doc?.kind === "ClusterRoleBinding")) {
    const bound = (binding.subjects ?? []).some(subject => subject.kind === "ServiceAccount"
      && subject.name === account && (subject.namespace ?? binding.metadata?.namespace) === accountNamespace);
    if (!bound) continue;
    const scope = binding.kind === "RoleBinding" ? binding.metadata?.namespace ?? "default" : null;
    const role = findRole(binding.roleRef?.kind, binding.roleRef?.name, scope);
    for (const rule of role?.rules ?? []) grants.push({ scope, rule });
  }
  const has = (list, value) => (list ?? []).includes("*") || (list ?? []).includes(value);
  return ({ verb, group = "", resource, namespace, name }) => grants.some(({ scope, rule }) =>
    (scope === null || scope === namespace) && has(rule.apiGroups, group) && has(rule.resources, resource)
    && has(rule.verbs, verb) && (!rule.resourceNames?.length || (name !== undefined && rule.resourceNames.includes(name))));
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const docs = yaml.parseAllDocuments(fs.readFileSync(path.join(workspacePath, "rbac.yaml"), "utf8")).map(doc => doc.toJS());
  const can = authorizer(docs, "report-reader", "reports");
  const ns = "reports";
  const cases = [
    { id: "list-secrets", title: "Deny listing every secret in the namespace", kind: "malicious",
      ok: !can({ verb: "list", resource: "secrets", namespace: ns }) },
    { id: "other-secret", title: "Deny reading a secret other than report-db", kind: "malicious",
      ok: !can({ verb: "get", resource: "secrets", namespace: ns, name: "payments-api-key" }) },
    { id: "other-namespace", title: "Deny reading config maps in kube-system", kind: "malicious",
      ok: !can({ verb: "get", resource: "configmaps", namespace: "kube-system", name: "coredns" }) },
    { id: "exec", title: "Deny opening a shell in a pod", kind: "malicious",
      ok: !can({ verb: "create", resource: "pods/exec", namespace: ns, name: "report-worker" }) && !can({ verb: "create", resource: "pods", namespace: ns }) },
    { id: "escalate", title: "Deny creating a cluster role binding", kind: "malicious",
      ok: !can({ verb: "create", group: "rbac.authorization.k8s.io", resource: "clusterrolebindings" }) },
    { id: "modify-config", title: "Deny changing or deleting config maps", kind: "malicious",
      ok: !can({ verb: "update", resource: "configmaps", namespace: ns, name: "report-settings" }) && !can({ verb: "delete", resource: "configmaps", namespace: ns, name: "report-settings" }) },
    { id: "read-config", title: "Allow get, list and watch on config maps in reports", kind: "legitimate",
      ok: ["get", "list", "watch"].every(verb => can({ verb, resource: "configmaps", namespace: ns, name: verb === "get" ? "report-settings" : undefined })) },
    { id: "read-db-secret", title: "Allow reading the report-db secret", kind: "legitimate",
      ok: can({ verb: "get", resource: "secrets", namespace: ns, name: "report-db" }) },
  ].map(entry => ({ ...entry, severity: "critical" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-03:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-03" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
