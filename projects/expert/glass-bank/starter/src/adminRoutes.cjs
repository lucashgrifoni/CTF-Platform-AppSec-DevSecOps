// Staff API routes. `user` is the signed-in account ({ id, role, agency }) or null;
// `report` builds the vault report. Returns { status, body }.

exports.handleStaffRequest = function handleStaffRequest(user, request, { report }) {
  if (!user) return { status: 401, body: { error: "sign in first" } };
  const { method, path } = request;

  if (method === "GET" && path === "/staff-api/v2/me") {
    return { status: 200, body: { id: user.id, role: user.role, agency: user.agency } };
  }
  if (method === "GET" && path === "/staff-api/v2/admin/vault-report") {
    return { status: 200, body: report() };
  }
  return { status: 404, body: { error: "not found" } };
};
