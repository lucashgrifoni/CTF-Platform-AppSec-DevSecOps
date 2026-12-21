// Chat endpoint and agent loop of the lab support assistant.
// The model and the usage store are simulated in memory: there is no real model, API or network.
//
// handleChat(request, deps)
//   request: { userId, input, maxTokens? }   (maxTokens is what the caller asked for)
//   deps.model.complete({ input, maxTokens }) -> { text, tokens }   (tokens counts input and answer)
//   deps.usage.spent(userId) -> tokens this user has used today
//   deps.usage.add(userId, tokens) records more usage
//
// runAgent(task, deps)
//   deps.model.step({ task, history }) -> { done, output }   (one model call per step)

exports.handleChat = function handleChat(request, deps) {
  const result = deps.model.complete({ input: request.input, maxTokens: request.maxTokens });
  return { ok: true, text: result.text };
};

exports.runAgent = function runAgent(task, deps) {
  const history = [];
  let step = deps.model.step({ task, history });
  while (!step.done) {
    history.push(step.output);
    step = deps.model.step({ task, history });
  }
  return { ok: true, result: step.output };
};
