// Detection over the egress proxy log of the lab app servers.
// entry: { at, sourceHost, method, url, destIp, destPort, bytesOut }
// Returns findings: [{ rule, sourceHost, url }].
const net = require("node:net");

const internal = new net.BlockList();
for (const [address, prefix] of [["10.0.0.0", 8], ["172.16.0.0", 12], ["192.168.0.0", 16], ["127.0.0.0", 8], ["100.64.0.0", 10]]) {
  internal.addSubnet(address, prefix);
}
internal.addSubnet("fc00::", 7, "ipv6");
internal.addSubnet("::1", 128, "ipv6");
const metadata = new net.BlockList();
metadata.addSubnet("169.254.0.0", 16);
metadata.addSubnet("fd00:ec2::", 64, "ipv6");
const family = ip => (net.isIPv6(ip) ? "ipv6" : "ipv4");
const allowedPorts = new Set([80, 443]);
const UPLOAD_LIMIT = 50 * 1024 * 1024;

exports.detect = function detect(entries) {
  const findings = [];
  const add = (rule, entry) => findings.push({ rule, sourceHost: entry.sourceHost, url: entry.url });
  const uploaded = new Map();
  for (const entry of entries) {
    // Decide on the address the proxy connected to, not on the text of the URL.
    const ip = String(entry.destIp ?? "");
    if (net.isIP(ip) && metadata.check(ip, family(ip))) add("metadata-access", entry);
    else if (net.isIP(ip) && internal.check(ip, family(ip))) add("internal-address", entry);
    if (!allowedPorts.has(entry.destPort)) add("unusual-port", entry);
    if (/^(file|gopher|dict|ftp|ldap):/i.test(String(entry.url))) add("unusual-scheme", entry);
    const total = (uploaded.get(entry.sourceHost) ?? 0) + (entry.bytesOut ?? 0);
    uploaded.set(entry.sourceHost, total);
    if (total > UPLOAD_LIMIT && total - (entry.bytesOut ?? 0) <= UPLOAD_LIMIT) add("large-upload", entry);
  }
  return findings;
};
