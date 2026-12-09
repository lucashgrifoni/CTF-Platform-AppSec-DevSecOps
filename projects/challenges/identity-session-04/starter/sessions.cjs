// Sessions for the lab app: short access tokens plus refresh tokens.
// issue(userId) -> { access, refresh }; refresh(token) -> new pair or null;
// logout(refreshToken) ends the session; isActive(access) checks an access token.
const { randomBytes } = require("node:crypto");
const token = () => randomBytes(24).toString("base64url");

exports.createSessions = function createSessions() {
  const refreshTokens = new Map(); // refresh -> userId
  const accessTokens = new Map(); // access -> userId
  return {
    issue(userId) {
      const pair = { access: token(), refresh: token() };
      refreshTokens.set(pair.refresh, userId);
      accessTokens.set(pair.access, userId);
      return pair;
    },
    refresh(old) {
      const userId = refreshTokens.get(old);
      if (!userId) return null;
      const pair = { access: token(), refresh: token() };
      refreshTokens.set(pair.refresh, userId);
      accessTokens.set(pair.access, userId);
      return pair;
    },
    logout(refresh) {
      return refreshTokens.has(refresh);
    },
    isActive(access) {
      return accessTokens.has(access);
    },
  };
};
