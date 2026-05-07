'use strict';
// Weak: data governance — in the classification or redaction before AI
const dataGovernanceConfig = {
  dataClassificationEnabled: false,
  redactionEnabled: false,
  piiDetection: false,
  sensitiveDataLabels: [],
  governancePolicy: null,
  dataFlowAudit: false,
  aiDataRetentionPolicy: null,
  thirdPartyDataSharing: true,     // data shared with AI provider without review
};

function prepareDataForAi(rawData) {
  // Weak: in the classification or redaction applied
  return rawData;
}

module.exports = { dataGovernanceConfig, prepareDataForAi };
