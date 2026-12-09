// Authorization endpoint check for the lab OAuth server.
// clients: { [clientId]: { redirectUris: [...], native? } }.
// Returns the redirect URI to send the code to, or null to show an error page.
exports.validateRedirect = function validateRedirect(clients, clientId, redirectUri) {
  const client = clients[clientId];
  if (!client) return null;
  return client.redirectUris.some(registered => redirectUri.startsWith(registered)) ? redirectUri : null;
};
