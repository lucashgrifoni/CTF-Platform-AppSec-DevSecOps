'use strict';
// Weak: model output injection and sanitização not handled
const modelOutputConfig = {
  outputSanitizaEnabled: false,
  injectionDefenseEnabled: false,
  htmlEscaping: false,
  outputSchemaValidation: false,
  promptInjectionDetection: false,
  dangerousPatternFilter: null,
  outputTrustLevel: 'full',        // model output fully trusted — injection risk
};

function renderModelOutput(output) {
  // Weak: no sanitização — direct rendering of model output
  return output;
}

module.exports = { modelOutputConfig, renderModelOutput };
