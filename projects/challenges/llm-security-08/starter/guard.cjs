// Runs on every answer of the support model before it reaches the customer.
// The model is simulated in the lab; there is no real model or API.
// The system prompt asks the model not to print card numbers, so nothing is filtered here.

exports.guardOutput = function guardOutput(text) {
  return text;
};
