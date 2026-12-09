// Link previews for the lab chat: the server fetches the page behind a URL a user posts.
// resolve(hostname) returns the IP addresses DNS gives for it.
// Returns { ok: true, url, ip } with the address to connect to, or { ok: false }.
const net = require("node:net");

const blocked = new net.BlockList();
for (const [address, prefix] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 4], ["240.0.0.0", 4]]) {
  blocked.addSubnet(address, prefix, "ipv4");
}
for (const [address, prefix] of [["::", 128], ["::1", 128], ["fc00::", 7], ["fe80::", 10], ["fd00:ec2::", 64]]) {
  blocked.addSubnet(address, prefix, "ipv6");
}
// IPv4-mapped IPv6 (::ffff:a.b.c.d) is refused outright: a public site has no reason to use it.
const isPublic = ip => net.isIP(ip) !== 0 && !/^::ffff:/i.test(ip) && !blocked.check(ip, net.isIPv6(ip) ? "ipv6" : "ipv4");

exports.checkPreviewUrl = function checkPreviewUrl(input, resolve) {
  let url;
  try { url = new URL(String(input)); } catch { return { ok: false }; }
  if (url.protocol !== "https:") return { ok: false };
  if (url.username || url.password) return { ok: false };
  if (url.port && url.port !== "443") return { ok: false };
  // URL parsing turns decimal, octal and hex hosts into dotted IPs, so IP literals are checked too.
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = net.isIP(host) ? [host] : [].concat(resolve(host) ?? []);
  // Every address must be public: DNS may return several, and any one could be used.
  if (addresses.length === 0 || !addresses.every(isPublic)) return { ok: false };
  // The caller connects to this exact address, so a second DNS answer cannot change it.
  return { ok: true, url: url.href, ip: addresses[0] };
};
