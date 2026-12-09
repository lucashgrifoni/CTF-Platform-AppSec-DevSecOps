// Sessions for the lab app: short access tokens plus refresh tokens.
// issue(userId) -> { access, refresh }; refresh(token) -> new pair or null;
// logout(refreshToken) ends the session; isActive(access) checks an access token.
const { randomBytes } = require("node:crypto");
const token = () => randomBytes(24).toString("base64url");

exports.createSessions = function createSessions() {
  // Every refresh token belongs to a family (one login). Rotation marks the old token used;
  // presenting a used token means it was copied, so the whole family is revoked.
  const refreshTokens = new Map(); // refresh -> { family, used }
  const families = new Map(); // family -> { userId, revoked, access: Set }
  function mint(family) {
    const pair = { access: token(), refresh: token() };
    refreshTokens.set(pair.refresh, { family, used: false });
    families.get(family).access.add(pair.access);
    return pair;
  }
  function revoke(family) {
    const entry = families.get(family);
    if (entry) { entry.revoked = true; entry.access.clear(); }
  }
  return {
    issue(userId) {
      const family = token();
      families.set(family, { userId, revoked: false, access: new Set() });
      return mint(family);
    },
    refresh(old) {
      const entry = refreshTokens.get(old);
      if (!entry || families.get(entry.family)?.revoked) return null;
      if (entry.used) { revoke(entry.family); return null; } // reuse detected
      entry.used = true;
      // The previous access token of this family stops working too.
      families.get(entry.family).access.clear();
      return mint(entry.family);
    },
    logout(refresh) {
      const entry = refreshTokens.get(refresh);
      if (!entry) return false;
      revoke(entry.family);
      return true;
    },
    isActive(access) {
      for (const family of families.values()) if (!family.revoked && family.access.has(access)) return true;
      return false;
    },
  };
};
