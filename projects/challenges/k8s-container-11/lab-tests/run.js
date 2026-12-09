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

const sender = { pod: true, namespace: "integrations", labels: { app: "webhook-sender" }, namespaceLabels: { "kubernetes.io/metadata.name": "integrations" } };
const dns = { pod: true, namespace: "kube-system", labels: { "k8s-app": "kube-dns" }, namespaceLabels: { "kubernetes.io/metadata.name": "kube-system" } };
const internalPod = { pod: true, namespace: "payments", labels: { app: "ledger" }, namespaceLabels: { "kubernetes.io/metadata.name": "payments" } };

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const docs = yaml.parseAllDocuments(fs.readFileSync(path.join(workspacePath, "egress.yaml"), "utf8")).map(d => d.toJS())
    .filter(doc => doc?.kind === "NetworkPolicy");
  const can = (to, port, protocol) => allowed(docs, sender, to, port, protocol);
  const cases = [
    { id: "metadata", title: "The sender cannot reach the cloud metadata API (169.254.169.254)", kind: "malicious",
      ok: !can({ ip: "169.254.169.254" }, 80) },
    { id: "private-ranges", title: "The sender cannot reach private network addresses", kind: "malicious",
      ok: !can({ ip: "10.0.12.7" }, 5432) && !can({ ip: "192.168.1.10" }, 443) && !can({ ip: "172.20.0.5" }, 6379) },
    { id: "internal-pod", title: "The sender cannot reach pods in other namespaces", kind: "malicious", ok: !can(internalPod, 8080) },
    { id: "random-internet", title: "The sender cannot reach arbitrary internet hosts", kind: "malicious", ok: !can({ ip: "198.51.100.77" }, 443) },
    { id: "wrong-port", title: "The sender cannot reach the partner network on plain HTTP", kind: "malicious", ok: !can({ ip: "203.0.113.10" }, 80) },
    { id: "partner", title: "The sender reaches the partner API over HTTPS", kind: "legitimate", ok: can({ ip: "203.0.113.10" }, 443) },
    { id: "dns", title: "The sender can still resolve names through kube-dns", kind: "legitimate", ok: can(dns, 53, "UDP") },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "k8s-container-11:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "k8s-container-11" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
