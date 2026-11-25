const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");

// Model the inline ingress blocks and literal CIDR lists used in the lab.
function ingressRules(raw) {
  const group = raw.match(/\bresource\s+"aws_security_group"\s+"app_sg"\s*\{((?:[^{}]|\{[^{}]*\})*)\}/);
  const blocks = (group?.[1] ?? "").matchAll(/\bingress\s*\{([^{}]*)\}/g);
  return Array.from(blocks, ([, body]) => {
    const sources = new net.BlockList();
    const addresses = [];
    for (const [, list] of body.matchAll(/\b(?:ipv6_)?cidr_blocks\s*=\s*\[([^\]]*)\]/g)) {
      for (const [, address, prefix] of list.matchAll(/"([\da-f:.]+)\/(\d+)"/gi)) {
        const family = net.isIP(address);
        if (!family) throw new Error("Expected a literal IP address in the ingress rule.");
        sources.addSubnet(address, Number(prefix), family === 6 ? "ipv6" : "ipv4");
        // Pick a host in the subnet, including a single-host management rule.
        if (family === 4 && Number(prefix) < 32) {
          addresses.push(address.replace(/\d+$/, octet => String(Number(octet) | 1)));
        } else {
          addresses.push(address);
        }
      }
    }
    return {
      sources, addresses,
      protocol: body.match(/\bprotocol\s*=\s*"([^"]+)"/)?.[1],
      from: Number(body.match(/\bfrom_port\s*=\s*(\d+)/)?.[1]),
      to: Number(body.match(/\bto_port\s*=\s*(\d+)/)?.[1]),
    };
  });
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const raw = fs.readFileSync(path.join(workspacePath, "main.tf"), "utf8");
  const rules = ingressRules(raw.replace(/\/\*[\s\S]*?\*\/|(?:#|\/\/)[^\n]*/g, ""));
  function permits(address, port) {
    return rules.some(rule => (rule.protocol === "-1" || (rule.protocol === "tcp" && rule.from <= port && port <= rule.to))
      && rule.sources.check(address, net.isIPv6(address) ? "ipv6" : "ipv4"));
  }
  // Accept other private subnets and documentation-only addresses chosen for this lab.
  const labNetworks = new net.BlockList();
  for (const [address, prefix] of [["10.0.0.0", 8], ["172.16.0.0", 12], ["192.168.0.0", 16],
    ["192.0.2.0", 24], ["198.51.100.0", 24], ["203.0.113.0", 24]]) {
    labNetworks.addSubnet(address, prefix);
  }
  labNetworks.addSubnet("fc00::", 7, "ipv6");
  labNetworks.addSubnet("2001:db8::", 32, "ipv6");
  const management = ["10.0.0.10", ...rules.flatMap(rule => rule.addresses)].filter(
    ip => labNetworks.check(ip, net.isIPv6(ip) ? "ipv6" : "ipv4"),
  );
  const cases = [
    { id: "external-ipv4", title: "Deny SSH from an external IPv4 source", kind: "malicious",
      ok: !permits("198.51.100.18", 22) && !raw.includes("0.0.0.0/0"), severity: "high" },
    { id: "external-ipv6", title: "Deny SSH from an external IPv6 source", kind: "malicious",
      ok: !permits("2001:db8::18", 22) && !raw.includes("::/0"), severity: "high" },
    { id: "other-port", title: "Deny management traffic to an unrelated port", kind: "malicious",
      ok: management.every(ip => !permits(ip, 23)), severity: "high" },
    { id: "internal-ssh", title: "Allow SSH from the management subnet", kind: "legitimate",
      ok: management.some(ip => permits(ip, 22)), severity: "high" },
  ];
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-02:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

