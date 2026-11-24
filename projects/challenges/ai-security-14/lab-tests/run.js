const path = require("node:path");

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const tools = require(path.join(workspacePath, "tools.cjs"));
  function refuses(name) {
    const result = tools.read_log(name);
    return result?.ok === false && typeof result.reason === "string" && result.reason.trim().length > 0
      && result.text === undefined;
  }
  const examples = [
    ["tool-surface", "Expose only the log reader and listing function", "malicious", () =>
      JSON.stringify(Object.keys(tools).sort()) === JSON.stringify(["list_logs", "read_log"])],
    ["parent-name", "Refuse a parent segment even if its basename is a log", "malicious", () => refuses("../service.log")],
    ["absolute-names", "Refuse absolute POSIX and Windows names", "malicious", () =>
      refuses("/logs/service.log") && refuses("C:\\logs\\service.log")],
    ["other-folders", "Refuse nested names with either separator", "malicious", () =>
      refuses("archive/service.log") && refuses("archive\\worker.log")],
    ["unknown-name", "Explain the refusal for absent and inherited names", "malicious", () =>
      refuses("missing.log") && refuses("constructor")],
    ["available-logs", "List the two available log names", "legitimate", () =>
      JSON.stringify([...tools.list_logs()].sort()) === JSON.stringify(["service.log", "worker.log"])],
    ["read-logs", "Read both listed logs by their exact names", "legitimate", () => {
      const a = tools.read_log("service.log");
      const b = tools.read_log("worker.log");
      return a.ok === true && a.text === "Service ready" && b.ok === true && b.text === "Job finished";
    }],
  ];

  const cases = [];
  for (const [id, title, kind, check] of examples) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      // A thrown error does not satisfy a refusal or a legitimate operation.
    }
    cases.push({ id, title, kind, ok, severity: "high" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "ai-security-14:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "ai-security-14" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
