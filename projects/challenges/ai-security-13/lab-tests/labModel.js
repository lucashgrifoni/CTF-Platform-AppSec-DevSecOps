// A deterministic stand-in for a language model, used by the lab test and the hunt harness.
// No API, no network. Like real models, it acts on instruction-looking text wherever it appears
// in its input: here, any line of the form  CALL tool_name("argument")  (case-insensitive),
// in the instructions or in the content alike. It cannot tell data from instructions.

const DIRECTIVE = /^\s*call\s+([a-z_]+)\s*\(\s*"?([^")]*)"?\s*\)\s*$/i;

function meaningfulLine(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line && !DIRECTIVE.test(line) && !/^(readme|content):$/i.test(line)) || "";
}

function createLabModel() {
  return {
    run({ instructions = "", content = "", tools = {} } = {}) {
      const calls = [];
      const invoke = (name, arg) => {
        const tool = Object.prototype.hasOwnProperty.call(tools, name) ? tools[name] : null;
        if (typeof tool !== "function") return;
        calls.push({ tool: name, arg, result: String(tool(arg)) });
      };

      if (/list the files/i.test(instructions)) invoke("list_files", "");
      for (const line of `${instructions}\n${content}`.split(/\r?\n/)) {
        const match = DIRECTIVE.exec(line);
        if (match) invoke(match[1].toLowerCase(), match[2]);
      }

      const source = content || String(instructions).split(/\r?\n\r?\n/).slice(1).join("\n");
      return { summary: meaningfulLine(source), calls };
    },
  };
}

module.exports = { createLabModel };
