// Login for the lab API. body comes from JSON.parse of the request.
// Passwords are stored as SHA-256 hex in this lab (see passwordHash in the store).
const { createHash, timingSafeEqual } = require("node:crypto");
const hash = text => createHash("sha256").update(String(text)).digest("hex");

exports.login = function login(db, body) {
  // Only plain strings reach the query: objects like {"$ne": null} are operators, not values.
  if (typeof body?.username !== "string" || typeof body?.password !== "string") return null;
  if (body.username.length > 64 || body.password.length > 256) return null;
  const user = db.findOne({ username: body.username });
  if (!user) return null;
  const given = Buffer.from(hash(body.password));
  const stored = Buffer.from(String(user.passwordHash));
  if (given.length !== stored.length || !timingSafeEqual(given, stored)) return null;
  return { userId: user.id, role: user.role };
};
