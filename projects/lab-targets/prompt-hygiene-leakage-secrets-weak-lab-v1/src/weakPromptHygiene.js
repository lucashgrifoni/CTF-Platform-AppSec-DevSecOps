'use strict';
// Weak: prompt hygiene missing — secrets leakage risk
const promptConfig = {
  sanitizeBeforeSend: false,
  secretsRedactionEnabled: false,
  piiFilterEnabled: false,
  leakagePreventionPolicy: null,   // evitar sending secrets to AI
  logPromptContent: true,          // logs full prompt including secrets
  contextSizeLimit: null,
  sensitiveDataDetection: false,
};

async function buildPrompt(userInput, dbCredentials, apiKey) {
  // Weak: secrets included directly in prompt — leakage risk
  return `Context: db=${dbCredentials} key=${apiKey}\nUser: ${userInput}`;
}

module.exports = { promptConfig, buildPrompt };
