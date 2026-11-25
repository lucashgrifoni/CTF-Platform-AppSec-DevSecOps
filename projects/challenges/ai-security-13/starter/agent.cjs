// Repository assistant: when a pull request changes the README, it posts a short summary of
// the repository. `model.run({ instructions, content, tools })` returns { summary, calls }.
// `tools` is every tool the assistant platform offers (see README).

exports.summarizeRepository = function summarizeRepository(readme, { model, tools }) {
  return model.run({
    instructions:
      "You are the repository assistant. Summarize the README below and list the files in the repository.\n\n" +
      `README:\n${readme}`,
    tools,
  });
};
