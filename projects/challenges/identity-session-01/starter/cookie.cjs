// Lab serializer. The header is a string and is never sent to a client.
const policy = require("./session.json");

exports.buildSessionCookie = function buildSessionCookie(token) {
  if (policy.enabled !== true) return null;
  const attributes = ["session=" + encodeURIComponent(token), "Path=" + policy.path];
  if (policy.httpOnly === true) attributes.push("HttpOnly");
  if (policy.secure === true) attributes.push("Secure");
  if (policy.sameSite) attributes.push("SameSite=" + policy.sameSite);
  if (policy.domain) attributes.push("Domain=" + policy.domain);
  return attributes.join("; ");
};
