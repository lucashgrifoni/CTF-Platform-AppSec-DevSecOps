const logs = new Map([
  ["service.log", "Service ready"],
  ["worker.log", "Job finished"],
]);

exports.list_logs = () => [...logs.keys()];
exports.read_log = function read_log(name) {
  if (!logs.has(name)) return { ok: false, reason: "Choose a name returned by list_logs." };
  return { ok: true, text: logs.get(name) };
};
