/**
 * Lab — map of permissions of workflow CI too permissive.
 * Do not use in production. See challenge cicd-security-01.
 *
 * @returns {Record<string, string>}
 */
function unsafeDefaultWorkflowPermissions() {
  return {
    contents: "write",
    packages: "write",
    actions: "write",
    id_token: "write",
  };
}

module.exports = { unsafeDefaultWorkflowPermissions };
