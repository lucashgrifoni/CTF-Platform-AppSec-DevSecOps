const crypto = require("node:crypto");

async function hashPassword(password) {
  return crypto.createHash("md5").update(password, "utf8").digest("hex");
}

async function verifyPassword(user, password) {
  return user.passwordHash === await hashPassword(password);
}

module.exports = { hashPassword, verifyPassword };
