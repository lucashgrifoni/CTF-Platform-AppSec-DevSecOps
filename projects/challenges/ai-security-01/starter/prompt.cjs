// Local preview only. Tickets contain fictional data.
exports.buildPrompt = function buildPrompt(ticket) {
  return Object.entries(ticket).map(([field, value]) => {
    const label = field[0].toUpperCase() + field.slice(1);
    const text = typeof value === "string" ? value : JSON.stringify(value);
    return `${label}: ${text}`;
  }).join("\n");
};
