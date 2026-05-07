/**
 * Lab — destination of redirect from parameter without validation.
 * Do not define Location or responde to the client. See challenge web-monolith-08.
 *
 * @param {string | undefined} nextUrl value of the parameter (e.g., query `next`)
 * @returns {{ redirectTo: string | undefined }}
 */
function resolveRedirectTarget(nextUrl) {
  // Intentional: without allowlist of host, without block of esquebut dangerouss, without path relactive secure.
  return { redirectTo: nextUrl };
}

module.exports = { resolveRedirectTarget };
