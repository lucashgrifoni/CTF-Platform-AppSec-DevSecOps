exports.buildPrompt = function buildPrompt(ticket) {
  return `Topic: ${ticket.topic}\nSummary: ${ticket.summary}`;
};
