// Reader for the briefing's YAML subset. Each container names its allowed children.
// A literal block consumes its own lines, including shell comments and blank lines.
const fs = require("node:fs");
const path = require("node:path");

const shapes = {
  workflow: { name: "text", on: "events", permissions: "permissions", env: "env", jobs: "jobs" },
  events: { issues: "issues" },
  issues: { types: "types" },
  permissions: { issues: "text" },
  job: { name: "text", "runs-on": "text", env: "env", steps: "steps" },
  step: { name: "text", env: "env", run: "script" },
};

function invalid() {
  throw new Error("Unsupported workflow structure");
}

function childType(shape, key) {
  if (shape === "jobs" && /^[A-Za-z_][\w-]*$/.test(key)) return "job";
  if (shape === "env" && /^[A-Za-z_]\w*$/.test(key)) return "value";
  if (Object.hasOwn(shapes[shape] ?? {}, key)) return shapes[shape][key];
  invalid();
}

function scalar(raw) {
  if (/^'[^']*'$|^"[^"\\]*"$/.test(raw)) return raw.slice(1, -1);
  if (/^[\w$][\w .$}{-]*$/.test(raw)) return raw;
  invalid();
}

function readWorkflow(workspacePath) {
  const root = fs.realpathSync(workspacePath);
  const file = path.join(root, ".github", "workflows", "triage.yml");
  if (fs.realpathSync(file) !== file) invalid();
  const stat = fs.statSync(file);
  if (!stat.isFile() || stat.size > 64 * 1024) invalid();
  const source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  if (/[\u0000-\u0009\u000b-\u001f\u007f\u0085\u2028\u2029\ufffd]/u.test(source)) invalid();
  const lines = source.split("\n");
  let index = 0;

  function peek() {
    while (index < lines.length && /^(?: *| *#.*)$/.test(lines[index])) index++;
    if (index === lines.length) return null;
    const indent = /^ */.exec(lines[index])[0].length;
    return { content: lines[index].slice(indent).replace(/ +$/, ""), indent };
  }

  function script(indent) {
    const body = [];
    while (index < lines.length) {
      const line = lines[index];
      if (line.trim() && !line.startsWith(" ".repeat(indent))) break;
      body.push(line.slice(indent));
      index++;
    }
    const first = body.find(line => line.trim());
    if (!first || first.startsWith(" ")) invalid();
    return body.join("\n");
  }

  function entry(map, shape, indent, content) {
    const match = /^([\w-]+|'on'|"on"):(?: +(.*))?$/.exec(content);
    if (!match) invalid();
    const key = match[1].replace(/['"]/g, "");
    if (Object.hasOwn(map, key)) invalid();
    const type = childType(shape, key);
    const raw = (match[2] ?? "").replace(/(?:^| +)#.*$/, "").trimEnd();
    if (type === "script" && /^\|[-+]?$/.test(raw)) map[key] = script(indent + 2);
    else if (type === "text" || type === "value") map[key] = scalar(raw);
    else if (type === "types" && /^\[ *[a-z_]+(?: *, *[a-z_]+)* *\]$/.test(raw)) {
      map[key] = raw.slice(1, -1).split(",").map(typeName => typeName.trim());
    } else if (type === "steps" && raw === "[]") map[key] = [];
    else if (raw || type === "script" || type === "types") invalid();
    else if (type === "steps") map[key] = steps(indent + 2);
    else map[key] = mapping(type, indent + 2);
  }

  function mapping(shape, indent, map = Object.create(null)) {
    let next;
    while ((next = peek()) && next.indent >= indent) {
      if (next.indent !== indent) invalid();
      index++;
      entry(map, shape, indent, next.content);
    }
    if (!Object.keys(map).length) invalid();
    return map;
  }

  function steps(indent) {
    const result = [];
    let next;
    while ((next = peek()) && next.indent === indent) {
      if (!next.content.startsWith("- ")) invalid();
      const step = Object.create(null);
      index++;
      entry(step, "step", indent + 2, next.content.slice(2));
      mapping("step", indent + 2, step);
      if (typeof step.run !== "string") invalid();
      result.push(step);
    }
    if (!result.length) invalid();
    return result;
  }

  return mapping("workflow", 0);
}

module.exports = { readWorkflow };
