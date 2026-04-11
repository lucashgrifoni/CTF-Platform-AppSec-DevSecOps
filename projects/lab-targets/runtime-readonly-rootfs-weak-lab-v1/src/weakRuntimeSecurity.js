'use strict';
// Weak: readOnlyRootFilesystem not enforced
const runtimeConfig = {
  readOnlyRootFilesystem: false,    // should be true
  allowWritesToRootFs: true,
  tmpFsMounted: false,
  immutableContainer: false,
  runtimeIsolationLevel: 'none',
};

module.exports = { runtimeConfig };
