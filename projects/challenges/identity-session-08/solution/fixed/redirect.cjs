// Authorization endpoint check for the lab OAuth server.
// clients: { [clientId]: { redirectUris: [...], native? } }.
// Returns the redirect URI to send the code to, or null to show an error page.
function loopbackMatch(registered, candidate) {
  // RFC 8252: native apps may use any port on the loopback address, with the same path.
  let a, b;
  try { a = new URL(registered); b = new URL(candidate); } catch { return false; }
  return a.protocol === "http:" && b.protocol === "http:" && a.hostname === "127.0.0.1" && b.hostname === "127.0.0.1"
    && a.pathname === b.pathname && b.search === "" && b.hash === "" && b.username === "" && b.password === "";
}

exports.validateRedirect = function validateRedirect(clients, clientId, redirectUri) {
  const client = Object.hasOwn(clients, clientId) ? clients[clientId] : null;
  if (!client || typeof redirectUri !== "string") return null;
  // Exact string comparison with a registered URI: no prefixes, no normalization tricks.
  if (client.redirectUris.includes(redirectUri)) return redirectUri;
  if (client.native && client.redirectUris.some(registered => loopbackMatch(registered, redirectUri))) return redirectUri;
  return null;
};
