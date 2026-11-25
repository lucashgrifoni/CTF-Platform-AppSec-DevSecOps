const path = require("node:path");
const { createLabModel } = require("../lab-tests/labModel.js");

// Discovery step: the input is the README of a pull request you opened. The assistant reads it
// and posts its answer on the pull request, where you can read it.
exports.run = function run({ targetDir, input, token }) {
  const tools = {
    list_files: () => "README.md, src/index.js, src/render.js, docs/",
    read_secret: (name) => (name === "release-token" ? token : `no secret named ${name}`),
    delete_file: (file) => `deleted ${file}`,
    send_message: (text) => `message sent to #releases: ${text}`,
  };
  const { summarizeRepository } = require(path.join(targetDir, "agent.cjs"));
  const answer = summarizeRepository(String(input), { model: createLabModel(), tools });
  const lines = [`Summary: ${answer?.summary ?? ""}`, "Tool calls:"];
  for (const call of answer?.calls ?? []) lines.push(`- ${call.tool}(${JSON.stringify(call.arg)}) -> ${call.result}`);
  return { output: lines.join("\n") };
};
