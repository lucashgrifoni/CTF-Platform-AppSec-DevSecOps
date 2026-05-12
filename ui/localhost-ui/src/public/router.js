/**
 * Hash router helpers for localhost UI.
 * Keeps route parsing and route validation isolated.
 */
(function exposeRouter(globalScope) {
  const knownRoutes = new Set([
    "home",
    "projects",
    "challenges",
    "challenge",
    "submission",
    "dashboard",
    "leaderboard",
    "workshop",
    "health",
  ]);

  function parseRoute() {
    const raw = (location.hash || "#/home").slice(2);
    const [name, q = ""] = raw.split("?");
    const params = {};
    for (const [key, value] of new URLSearchParams(q)) {
      if (params[key] !== undefined) {
        if (Array.isArray(params[key])) {
          params[key].push(value);
        } else {
          params[key] = [params[key], value];
        }
      } else {
        params[key] = value;
      }
    }
    return { name: name || "home", params };
  }

  function isKnownRoute(name) {
    return knownRoutes.has(name);
  }

  globalScope.appsecRouter = {
    parseRoute,
    isKnownRoute,
  };
})(globalThis);
