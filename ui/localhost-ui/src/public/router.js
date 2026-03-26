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
    const params = Object.fromEntries(new URLSearchParams(q).entries());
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
