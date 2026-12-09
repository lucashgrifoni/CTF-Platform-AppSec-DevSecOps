// Maps OIDC ID token claims (already signature-checked) to a local account and roles.
// Returns { userId, roles } or null.
exports.mapClaims = function mapClaims(claims) {
  if (!claims.email || !claims.email.endsWith("lab.test")) return null;
  const roles = ["employee"];
  if ((claims.groups ?? []).some(g => g.includes("admin"))) roles.push("admin");
  return { userId: claims.email, roles };
};
