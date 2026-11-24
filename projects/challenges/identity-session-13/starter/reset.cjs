// Password reset links. `request(userId)` makes the token that goes into the reset email;
// `confirm(userId, token)` is called when the link is opened. `now` returns milliseconds.
const crypto = require("node:crypto");

exports.createResetService = function createResetService({ now = () => Date.now() } = {}) {
  const pending = new Map();

  return {
    request(userId) {
      const second = Math.floor(now() / 1000);
      const token = crypto.createHash("sha256").update(`${userId}:${second}`).digest("hex").slice(0, 16);
      pending.set(userId, token);
      return token;
    },

    confirm(userId, token) {
      return pending.get(userId) === token;
    },
  };
};
