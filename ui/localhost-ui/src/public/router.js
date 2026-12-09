/**
 * Hash router helpers for localhost UI.
 * Keeps route parsing and route validation isolated.
 *
 * Routes are `#/<name>?<query>`, and a route may carry one path segment:
 * `#/complete/<challengeId>` parses to { name: "complete", params: { pathId } }.
 */
(function exposeRouter(globalScope) {
  const knownRoutes = new Set([
    "home",
    "projects",
    "challenges",
    "challenge",
    "submission",
    "progress",
    "complete",
    "dashboard",
    "leaderboard",
    "workshop",
    "health",
  ]);

  function parseRoute() {
    const raw = (location.hash || "#/home").slice(2);
    const [path, q = ""] = raw.split("?");
    const [name, ...rest] = path.split("/");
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
    if (rest.length) {
      try {
        params.pathId = decodeURIComponent(rest.join("/"));
      } catch {
        params.pathId = "";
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
