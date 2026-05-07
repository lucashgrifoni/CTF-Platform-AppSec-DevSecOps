/**
 * Lab — Cache-Control cataloged as cache public long for any route.
 * See challenge api-security-11.
 *
 * @param {'public' | 'authenticated' | string} _routeSensitivity classification ignored (lab)
 * @returns {string} value literal for Cache-Control
 */
function resolveCacheControlHeader(_routeSensitivity) {
  void _routeSensitivity;
  // Intentional: ignores sensibireadde; data authenticateds can ficar in caches shareds.
  return 'public, max-age=86400';
}

module.exports = { resolveCacheControlHeader };
