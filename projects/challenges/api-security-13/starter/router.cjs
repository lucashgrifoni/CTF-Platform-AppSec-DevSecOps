// Staff console API for the classroom help desk.
// `store` holds { users, auditLog }; a request is { as, method, path }.

function findUser(store, id) {
  return store.users.find((user) => user.id === id) || null;
}

exports.handleRequest = function handleRequest(store, request) {
  const user = findUser(store, request.as);
  if (!user) return { status: 401, body: { error: "sign in first" } };

  const { method, path } = request;

  if (method === "GET" && path === "/me") {
    return { status: 200, body: { id: user.id, name: user.name, role: user.role } };
  }

  if (method === "GET" && path === "/admin/users") {
    return { status: 200, body: store.users.map(({ id, name, role }) => ({ id, name, role })) };
  }

  if (method === "GET" && path === "/admin/audit-export") {
    return { status: 200, body: store.auditLog };
  }

  const match = /^\/admin\/users\/([a-z0-9-]+)$/.exec(path);
  if (method === "DELETE" && match) {
    const index = store.users.findIndex((entry) => entry.id === match[1]);
    if (index === -1) return { status: 404, body: { error: "no such user" } };
    store.users.splice(index, 1);
    return { status: 204, body: null };
  }

  return { status: 404, body: { error: "not found" } };
};
