// Login response for the lab web app. Returns { status, headers, body }.
// The browser code stores body.token in localStorage and sends it as a Bearer header.
exports.loginResponse = function loginResponse(sessionToken, user) {
  return {
    status: 200,
    headers: { "Set-Cookie": `session=${sessionToken}; Path=/` },
    body: { user: { id: user.id, displayName: user.displayName }, token: sessionToken },
  };
};
