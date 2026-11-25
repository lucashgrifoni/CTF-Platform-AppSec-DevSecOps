const crypto = require("node:crypto");

function digest(key) {
  return crypto.createHash("sha256").update(key, "utf8").digest();
}

exports.checkKey = function checkKey(expected, supplied) {
  if (typeof expected !== "string" || typeof supplied !== "string") return false;
  if (!expected.isWellFormed() || !supplied.isWellFormed()) return false;
  return crypto.timingSafeEqual(digest(expected), digest(supplied));
};
