// Evaluate the permissions of a fictional job. No token is created or used.
const grants = require("./permissions.json");

exports.permits = function permits(scope, operation) {
  const grant = grants[scope];
  if (operation === "write") return grant === "write";
  return operation === "read" && (grant === "read" || grant === "write");
};
