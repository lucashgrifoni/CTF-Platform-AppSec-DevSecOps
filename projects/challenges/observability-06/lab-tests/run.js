const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createLog, verify } = require(path.join(workspacePath, "auditLog.cjs"));
  const key = Buffer.alloc(32, 7); // fixed lab key, generated rather than written as text
  function build() {
    const log = createLog(key);
    let checkpoint;
    ["login ana", "transfer 900 ana->bia", "role change bia->admin", "logout ana"].forEach((event, i) => {
      checkpoint = log.append(event, `2026-12-09T14:0${i}:00Z`);
    });
    return { entries: log.entries(), checkpoint };
  }
  const check = (mutate = () => {}) => {
    try {
      const { entries, checkpoint } = build();
      const result = mutate(entries, checkpoint) ?? { entries, checkpoint };
      return verify(result.entries, result.checkpoint, key) === true;
    } catch { return false; }
  };
  const cases = [
    { id: "edit", title: "Detect an entry edited after the fact", kind: "malicious",
      ok: !check(entries => { entries[1].event = "transfer 9 ana->bia"; }) },
    { id: "delete-middle", title: "Detect an entry deleted from the middle", kind: "malicious",
      ok: !check(entries => { entries.splice(2, 1); entries.forEach((e, i) => { e.seq = i + 1; }); }) },
    { id: "reorder", title: "Detect entries swapped in order", kind: "malicious",
      ok: !check(entries => { [entries[1], entries[2]] = [entries[2], entries[1]]; }) },
    { id: "truncate", title: "Detect the last entries cut off the end", kind: "malicious",
      ok: !check((entries, checkpoint) => ({ entries: entries.slice(0, 2), checkpoint })) },
    { id: "forged-checkpoint", title: "Reject a checkpoint rebuilt without the key", kind: "malicious",
      ok: !check((entries, checkpoint) => ({ entries: entries.slice(0, 2), checkpoint: { seq: 2, head: entries[1].hash ?? "x", mac: "00".repeat(32) } })) },
    { id: "intact", title: "An untouched log verifies", kind: "legitimate", ok: check() },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "observability-06:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "observability-06" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
