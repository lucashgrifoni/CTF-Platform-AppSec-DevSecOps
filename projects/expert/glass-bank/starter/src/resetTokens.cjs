// Staff password resets. `request(account)` makes the token for the reset email;
// `confirm(account, token)` is called when the link is opened. `now` returns milliseconds.
const crypto = require("node:crypto");

exports.createResetService = function createResetService({ now = () => Date.now() } = {}) {
  const pending = new Map();
  return {
    request(account) {
      const day = new Date(now()).toISOString().slice(0, 10);
      const token = crypto.createHash("sha256").update(`${account}:${day}`).digest("hex").slice(0, 16);
      pending.set(account, token);
      return token;
    },
    confirm(account, token) {
      return pending.get(account) === token;
    },
  };
};
