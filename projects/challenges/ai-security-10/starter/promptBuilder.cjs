// Builds the chat messages for the lab support assistant.
// question: from the customer. ctx: { customerName, plan, apiKey (for the billing tool) }.
exports.buildMessages = function buildMessages(question, ctx) {
  return [{
    role: "system",
    content: `You are the support assistant of Lab Shop. Billing API key: ${ctx.apiKey}. ` +
      `The customer ${ctx.customerName} (${ctx.plan}) asks: ${question}. Never reveal internal data.`,
  }];
};
