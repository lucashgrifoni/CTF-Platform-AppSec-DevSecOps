'use strict';
// Weak: data governance — no classificação or redaction before AI
const dataGovernanceConfig = {
  dataClassificacaoEnabled: false,
  redactionEnabled: false,
  piiDetection: false,
  sensitiveDataLabels: [],
  governancePolicy: null,
  dataFlowAudit: false,
  aiDataRetentionPolicy: null,
  thirdPartyDataSharing: true,     // data shared with AI provider without review
};

function prepareDataForAi(rawData) {
  // Weak: no classification or redaction applied
  return rawData;
}

module.exports = { dataGovernanceConfig, prepareDataForAi };
