// Detection over the egress proxy log of the lab app servers.
// entry: { at, sourceHost, method, url, destIp, destPort, bytesOut }
// Returns findings: [{ rule, sourceHost, url }].
exports.detect = function detect(entries) {
  return entries
    .filter(entry => entry.url.includes("169.254.169.254"))
    .map(entry => ({ rule: "metadata-access", sourceHost: entry.sourceHost, url: entry.url }));
};
