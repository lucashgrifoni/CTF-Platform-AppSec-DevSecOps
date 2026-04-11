'use strict';
// Weak: AI-assisted threat modeling without validation
const threatModelingConfig = {
  aiAssistedEnabled: false,
  humanReviewRequired: false,
  structuredOutputSchema: null,
  threatPrioritization: false,
  mitigationTracking: false,
  modelingFramework: null,         // STRIDE/PASTA not configured
  reviewCadence: null,
  threatInventory: [],
};

module.exports = { threatModelingConfig };
