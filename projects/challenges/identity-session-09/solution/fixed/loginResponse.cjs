// Login response for the lab web app. Returns { status, headers, body }.
// The session lives only in an HttpOnly cookie: page scripts, including injected ones,
// cannot read it, and the browser sends it only to this origin over HTTPS.
const MAX_AGE = 3600;

exports.loginResponse = function loginResponse(sessionToken, user) {
  return {
    status: 200,
    headers: {
      "Set-Cookie": `__Host-session=${sessionToken}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${MAX_AGE}`,
      "Cache-Control": "no-store",
    },
    body: { user: { id: user.id, displayName: user.displayName } },
  };
};
