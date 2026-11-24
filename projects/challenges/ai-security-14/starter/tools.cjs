// These fixtures exist only in memory. The simulated command never reaches a shell.
const logs = new Map([
  ["service.log", "Service ready"],
  ["worker.log", "Job finished"],
]);

exports.list_logs = () => [...logs.keys()];
exports.run_shell = function run_shell(command) {
  for (const [name, text] of logs) {
    if (command === "read " + name) return { ok: true, text };
  }
  if (command === "status") return { ok: true, text: "Simulation online" };
  return { ok: false, reason: "Unknown simulation command" };
};
