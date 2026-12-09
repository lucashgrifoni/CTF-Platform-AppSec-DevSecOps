// Serializes a user for GET /api/users/:id. `viewer` is the caller.
// Allowlists per audience: new fields stay private until someone decides who may see them.
const publicFields = ["id", "displayName", "avatarUrl"];
const selfFields = [...publicFields, "email", "createdAt", "plan", "mfaEnabled"];
const adminFields = [...selfFields, "role", "status", "lastLoginAt"];

const pick = (object, fields) => Object.fromEntries(fields.filter(f => Object.hasOwn(object, f)).map(f => [f, object[f]]));

exports.serializeUser = function serializeUser(user, viewer) {
  if (viewer?.role === "admin") return pick(user, adminFields);
  if (viewer?.id === user.id) return pick(user, selfFields);
  return pick(user, publicFields);
};
