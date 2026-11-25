'use strict';
// Weak: uses mutable tags instead of digests
const imageConfig = {
  appImage: 'myapp:latest',          // mutable tag — no pinning
  sidecarImage: 'helper:v1.2',       // mutable tag — no digest
  baseImage: 'node:18',              // mutable tag
  digestPinningEnabled: false,
  allowLatestTag: true,
  enforceDigestPolicy: false,
};

module.exports = { imageConfig };
