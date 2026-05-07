'use strict';
// Weak: secure prompt templates baseline not implemented
const promptTemplateConfig = {
  secureTemplateBaseline: false,
  inputValidationEnabled: false,
  injectionPrevention: false,
  templateSandbox: false,
  dynamicInterpolation: true,      // user input interpolated without sanitization
  templateRegistry: null,
  templateVersioning: false,
  baselineReviewed: false,
};

function buildFromTemplate(template, userInput) {
  // Weak: in the secure baseline — direct string interpolation
  return template.replace('{{input}}', userInput);
}

module.exports = { promptTemplateConfig, buildFromTemplate };
