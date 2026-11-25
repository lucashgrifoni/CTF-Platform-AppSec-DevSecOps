// Staff API routes. `user` is the signed-in account ({ id, role, agency }) or null;
// `report` builds the vault report. Returns { status, body }.
// Every route names the role it needs; a request that matches no route is refused.

const routes = [
  { method: "GET", path: "/staff-api/v2/me", roles: ["operator", "admin"],
    run: (user) => ({ status: 200, body: { id: user.id, role: user.role, agency: user.agency } }) },
  { method: "GET", path: "/staff-api/v2/admin/vault-report", roles: ["admin"],
    run: (user, { report }) => ({ status: 200, body: report() }) },
];

exports.handleStaffRequest = function handleStaffRequest(user, request, context) {
  if (!user) return { status: 401, body: { error: "sign in first" } };
  const route = routes.find((entry) => entry.method === request.method && entry.path === request.path);
  if (!route) return { status: 404, body: { error: "not found" } };
  if (!route.roles.includes(user.role)) return { status: 403, body: { error: "not allowed" } };
  return route.run(user, context);
};
