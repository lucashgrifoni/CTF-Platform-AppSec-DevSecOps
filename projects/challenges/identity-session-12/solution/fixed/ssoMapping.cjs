// Maps OIDC ID token claims (already signature-checked) to a local account and roles.
// Returns { userId, roles } or null.
const ISSUER = "https://login.lab.test";
const AUDIENCE = "lab-console";
// Exact IdP group names, managed by the identity team, mapped to local roles.
const groupRoles = new Map([["lab-console-admins", "admin"], ["lab-console-support", "support"]]);

exports.mapClaims = function mapClaims(claims) {
  if (claims?.iss !== ISSUER) return null;
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(AUDIENCE)) return null;
  // The account key is the issuer plus the immutable subject, never the email.
  if (typeof claims.sub !== "string" || claims.sub === "") return null;
  if (claims.email_verified !== true || !/^[^@\s]+@lab\.test$/i.test(String(claims.email ?? ""))) return null;
  const roles = ["employee"];
  for (const group of Array.isArray(claims.groups) ? claims.groups : []) {
    if (groupRoles.has(group) && !roles.includes(groupRoles.get(group))) roles.push(groupRoles.get(group));
  }
  return { userId: `${ISSUER}|${claims.sub}`, roles };
};
