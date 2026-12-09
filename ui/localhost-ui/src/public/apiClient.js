/**
 * Thin browser API client for localhost UI.
 * Keeps request concerns isolated from rendering logic.
 */
(function exposeApiClient(globalScope) {
  /** The optional local mutation token; storage can be unavailable (private mode, policy). */
  function readToken() {
    try {
      return localStorage.getItem("appsecUiToken");
    } catch {
      return null;
    }
  }

  async function api(url, options = {}) {
    const token = readToken();
    const headers = { ...(options.headers || {}) };
    if (token?.trim()) headers["x-appsec-ui-token"] = token.trim();
    const res = await fetch(url, { ...options, headers });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(payload?.error ?? `${res.status} ${res.statusText}`);
    return payload;
  }

  globalScope.appsecApi = api;
})(globalThis);
