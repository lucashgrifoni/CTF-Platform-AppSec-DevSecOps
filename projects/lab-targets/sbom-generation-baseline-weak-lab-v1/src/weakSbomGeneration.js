'use strict';
// Weak: sbom generation baseline missing
const sbomConfig = {
  sbomEnabled: false,
  sbomFormat: null,              // should be 'spdx' or 'cyclonedx'
  generationStep: null,          // no pipeline step
  baselineSchema: null,
  sbomPublished: false,
  sbomVerified: false,
  attestationLinked: false,
};

module.exports = { sbomConfig };
