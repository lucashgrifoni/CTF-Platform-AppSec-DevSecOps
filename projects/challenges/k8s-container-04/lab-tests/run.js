const fs = require("node:fs");
const path = require("node:path");
const net = require("node:net");
const { yaml } = require("playwright-core/lib/utilsBundle");

// Kubernetes NetworkPolicy semantics for the lab (matchLabels selectors, ipBlock with except,
// TCP/UDP ports). A pod is isolated in a direction when any policy that selects it lists that
// direction; then a connection needs a matching rule. Traffic flows only if the source's
// egress and the destination's ingress both allow it.

function selects(selector, labels) {
  return Object.entries(selector?.matchLabels ?? {}).every(([key, value]) => labels?.[key] === value);
}
function inBlock(block, ip) {
  const contains = cidr => {
    const [address, prefix] = cidr.split("/");
    const list = new net.BlockList();
    list.addSubnet(address, Number(prefix), net.isIPv6(address) ? "ipv6" : "ipv4");
    return list.check(ip, net.isIPv6(ip) ? "ipv6" : "ipv4");
  };
  return contains(block.cidr) && !(block.except ?? []).some(contains);
}
function portOk(ports, port, protocol) {
  if (!ports || ports.length === 0) return true;
  return ports.some(entry => (entry.protocol ?? "TCP") === protocol && (entry.port === undefined || entry.port === port
    || (entry.endPort !== undefined && entry.port <= port && port <= entry.endPort)));
}
function peerMatches(peer, endpoint, policyNamespace) {
  if (peer.ipBlock) return endpoint.ip !== undefined && !endpoint.pod && inBlock(peer.ipBlock, endpoint.ip);
  if (!endpoint.pod) return false;
  const nsOk = peer.namespaceSelector ? selects(peer.namespaceSelector, endpoint.namespaceLabels) : endpoint.namespace === policyNamespace;
  const podOk = peer.podSelector ? selects(peer.podSelector, endpoint.labels) : true;
  return nsOk && podOk;
}
function directionAllows(policies, pod, direction, peer, port, protocol) {
  const field = direction === "Ingress" ? "ingress" : "egress";
  const peerField = direction === "Ingress" ? "from" : "to";
  const applying = policies.filter(p => (p.metadata?.namespace ?? "default") === pod.namespace && selects(p.spec?.podSelector, pod.labels)
    && (p.spec?.policyTypes ?? (direction === "Ingress" ? ["Ingress"] : p.spec?.egress ? ["Egress"] : [])).includes(direction));
  if (applying.length === 0) return true;
  return applying.some(p => (p.spec?.[field] ?? []).some(rule => portOk(rule.ports, port, protocol)
    && (!rule[peerField] || rule[peerField].length === 0 || rule[peerField].some(entry => peerMatches(entry, peer, p.metadata?.namespace ?? "default")))));
}
function allowed(policies, source, destination, port, protocol = "TCP") {
  const egressOk = source.pod ? directionAllows(policies, source, "Egress", destination, port, protocol) : true;
  const ingressOk = destination.pod ? directionAllows(policies, destination, "Ingress", source, port, protocol) : true;
  return egressOk && ingressOk;
}

const ns = name => ({ "kubernetes.io/metadata.name": name });
const pod = (namespace, labels) => ({ pod: true, namespace, labels, namespaceLabels: ns(namespace) });
const frontend = pod("shop", { app: "frontend" }), api = pod("shop", { app: "api" }), db = pod("shop", { app: "db" });
const ingress = pod("ingress-nginx", { "app.kubernetes.io/name": "ingress-nginx" });
const dns = pod("kube-system", { "k8s-app": "kube-dns" });
const other = pod("marketing", { app: "landing" });

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const docs = yaml.parseAllDocuments(fs.readFileSync(path.join(workspacePath, "network-policies.yaml"), "utf8")).map(d => d.toJS())
    .filter(doc => doc?.kind === "NetworkPolicy");
  const can = (from, to, port, protocol) => allowed(docs, from, to, port, protocol);
  const cases = [
    { id: "frontend-to-db", title: "The frontend cannot reach the database directly", kind: "malicious", ok: !can(frontend, db, 5432) },
    { id: "other-namespace", title: "A pod in another namespace cannot reach the API", kind: "malicious", ok: !can(other, api, 8080) },
    { id: "db-egress", title: "The database cannot open connections to the API or the internet", kind: "malicious",
      ok: !can(db, api, 8080) && !can(db, { ip: "198.51.100.20" }, 443) },
    { id: "api-internet", title: "A compromised API pod cannot call out to the internet", kind: "malicious", ok: !can(api, { ip: "203.0.113.50" }, 443) },
    { id: "api-wrong-port", title: "The frontend cannot reach the API's debug port", kind: "malicious", ok: !can(frontend, api, 9229) },
    { id: "app-flows", title: "Ingress controller to frontend, frontend to API and API to database work", kind: "legitimate",
      ok: can(ingress, frontend, 3000) && can(frontend, api, 8080) && can(api, db, 5432) },
    { id: "dns", title: "Every pod in shop can still resolve names through kube-dns", kind: "legitimate",
      ok: [frontend, api, db].every(p => can(p, dns, 53, "UDP")) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-04:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-04" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
