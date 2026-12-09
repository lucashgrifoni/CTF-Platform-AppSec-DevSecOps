// Serializes a user for GET /api/users/:id. `viewer` is the caller.
exports.serializeUser = function serializeUser(user, viewer) {
  return { ...user };
};
