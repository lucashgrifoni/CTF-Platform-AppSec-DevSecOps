// Staff console API for the classroom help desk.
// `store` holds { users, auditLog }; a request is { as, method, path }.
// Every route declares the role it needs; anything not listed is refused.

function findUser(store, id) {
  return store.users.find((user) => user.id === id) || null;
}

const routes = [
  {
    method: "GET", pattern: /^\/me$/, role: "user",
    run: (store, user) => ({ status: 200, body: { id: user.id, name: user.name, role: user.role } }),
  },
  {
    method: "GET", pattern: /^\/admin\/users$/, role: "admin",
    run: (store) => ({ status: 200, body: store.users.map(({ id, name, role }) => ({ id, name, role })) }),
  },
  {
    method: "GET", pattern: /^\/admin\/audit-export$/, role: "admin",
    run: (store) => ({ status: 200, body: store.auditLog }),
  },
  {
    method: "DELETE", pattern: /^\/admin\/users\/([a-z0-9-]+)$/, role: "admin",
    run: (store, user, match) => {
      const index = store.users.findIndex((entry) => entry.id === match[1]);
      if (index === -1) return { status: 404, body: { error: "no such user" } };
      store.users.splice(index, 1);
      return { status: 204, body: null };
    },
  },
];

function allows(user, role) {
  if (role === "user") return user.role === "user" || user.role === "admin";
  return user.role === role;
}

exports.handleRequest = function handleRequest(store, request) {
  const user = findUser(store, request.as);
  if (!user) return { status: 401, body: { error: "sign in first" } };

  for (const route of routes) {
    if (route.method !== request.method) continue;
    const match = route.pattern.exec(request.path);
    if (!match) continue;
    if (!allows(user, route.role)) return { status: 403, body: { error: "not allowed" } };
    return route.run(store, user, match);
  }
  return { status: 404, body: { error: "not found" } };
};
