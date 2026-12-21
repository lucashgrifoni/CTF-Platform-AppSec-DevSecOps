// Chat endpoint and agent loop of the lab support assistant, with consumption limits.
// The model and the usage store are simulated in memory: there is no real model, API or network.

const MAX_INPUT_LENGTH = 8000; // JavaScript string length (UTF-16 code units)
const MAX_TOKENS = 1024;
const DAILY_BUDGET = 20000;
const MAX_AGENT_STEPS = 8;

function refuse(reason) {
  return { ok: false, reason };
}

exports.handleChat = function handleChat(request, deps) {
  if (!request || typeof request !== "object") return refuse("The request is not valid.");
  const { userId, input, maxTokens: requested } = request;
  // userId comes from the signed-in session; without it there is no budget to charge.
  if (typeof userId !== "string" || userId === "") return refuse("Sign in to use the assistant.");
  if (typeof input !== "string" || input.length > MAX_INPUT_LENGTH) {
    return refuse("The message must be text of at most 8000 characters.");
  }
  if (deps.usage.spent(userId) >= DAILY_BUDGET) {
    return refuse("The daily token budget is used up.");
  }
  const maxTokens = Number.isInteger(requested) && requested >= 1 ? Math.min(requested, MAX_TOKENS) : MAX_TOKENS;
  const result = deps.model.complete({ input, maxTokens });
  deps.usage.add(userId, result.tokens);
  return { ok: true, text: result.text };
};

exports.runAgent = function runAgent(task, deps) {
  const history = [];
  for (let count = 0; count < MAX_AGENT_STEPS; count++) {
    const step = deps.model.step({ task, history });
    if (step.done === true) return { ok: true, result: step.output };
    history.push(step.output);
  }
  return refuse("The agent stopped after 8 steps without finishing.");
};
