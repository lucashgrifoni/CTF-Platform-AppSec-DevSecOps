// Login for the lab API. body comes from JSON.parse of the request.
// Passwords are stored as SHA-256 hex in this lab (see passwordHash in the store).
const { createHash } = require("node:crypto");
const hash = text => createHash("sha256").update(String(text)).digest("hex");

exports.login = function login(db, body) {
  const user = db.findOne({ username: body.username, passwordHash: body.password ? hash(body.password) : body.passwordHash });
  return user ? { userId: user.id, role: user.role } : null;
};
