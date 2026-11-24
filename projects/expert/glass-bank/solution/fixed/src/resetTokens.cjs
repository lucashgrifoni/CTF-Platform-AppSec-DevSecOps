// Staff password resets. `request(account)` makes the token for the reset email;
// `confirm(account, token)` is called when the link is opened. `now` returns milliseconds.
const crypto = require("node:crypto");

const LIFETIME_MS = 15 * 60 * 1000;
const digest = (token) => crypto.createHash("sha256").update(String(token)).digest();

exports.createResetService = function createResetService({ now = () => Date.now() } = {}) {
  // Only a digest of each token is kept, with its expiry.
  const pending = new Map();
  return {
    request(account) {
      const token = crypto.randomBytes(32).toString("base64url");
      pending.set(account, { digest: digest(token), expiresAt: now() + LIFETIME_MS });
      return token;
    },
    confirm(account, token) {
      const entry = pending.get(account);
      if (!entry || typeof token !== "string") return false;
      if (now() > entry.expiresAt) {
        pending.delete(account);
        return false;
      }
      if (!crypto.timingSafeEqual(entry.digest, digest(token))) return false;
      pending.delete(account); // a link works once
      return true;
    },
  };
};
