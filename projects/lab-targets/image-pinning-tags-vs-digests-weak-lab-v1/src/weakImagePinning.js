'use strict';
// Weak: uses mutable tags instead of digests
const imageConfig = {
  appImage: 'myapp:latest',          // mutable tag — in the pinning
  sidecarImage: 'helper:v1.2',       // mutable tag — in the digest
  baseImage: 'node:18',              // mutable tag
  digestPinningEnabled: false,
  allowLatestTag: true,
  enforceDigestPolicy: false,
};

module.exports = { imageConfig };
