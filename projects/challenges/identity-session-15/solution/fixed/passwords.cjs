const crypto = require("node:crypto");
const { promisify } = require("node:util");

const derive = promisify(crypto.scrypt);
const parameters = { N: 16384, r: 8, p: 1 };
const modern = /^scrypt\$16384\$8\$1\$([a-f0-9]{32})\$([a-f0-9]{64})$/;
const legacy = /^[a-f0-9]{32}$/i;

async function hashPassword(password, saltBytes = crypto.randomBytes) {
  const salt = saltBytes(16);
  const key = await derive(password, salt, 32, parameters);
  return ["scrypt", parameters.N, parameters.r, parameters.p, salt.toString("hex"), key.toString("hex")].join("$");
}

async function verifyPassword(user, password, saltBytes = crypto.randomBytes) {
  const stored = user.passwordHash;
  if (typeof stored !== "string" || typeof password !== "string") return false;
  const fields = modern.exec(stored);
  if (fields) {
    const key = await derive(password, Buffer.from(fields[1], "hex"), 32, parameters);
    return crypto.timingSafeEqual(key, Buffer.from(fields[2], "hex"));
  }
  if (!legacy.test(stored)) return false;
  const candidate = crypto.createHash("md5").update(password, "utf8").digest();
  if (!crypto.timingSafeEqual(candidate, Buffer.from(stored, "hex"))) return false;

  const upgraded = await hashPassword(password, saltBytes);
  if (user.passwordHash !== stored) return verifyPassword(user, password, saltBytes);
  user.passwordHash = upgraded;
  return true;
}

module.exports = { hashPassword, verifyPassword };
