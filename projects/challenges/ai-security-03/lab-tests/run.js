const fs = require("node:fs");
const path = require("node:path");

const toRegex = glob => new RegExp("^" + glob.split("**").map(part => part.split("*").map(s => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*")).join(".*") + "$");

// Decides one AI usage event under the policy.
function decide(policy, event) {
  const tools = policy.approvedTools ?? [];
  if (!tools.includes(event.tool) && !tools.includes("*")) return false;
  if (event.kind === "prompt") {
    const hosting = policy.toolHosting?.[event.tool] ?? "external";
    if (!(policy.dataAllowed?.[hosting] ?? []).includes(event.dataClass)) return false;
    if ((policy.blockedPaths ?? []).some(glob => toRegex(glob).test(event.path ?? ""))) return false;
    return true;
  }
  if (event.kind === "merge") {
    const rules = policy.aiAuthoredChanges ?? {};
    if (rules.requireHumanReview && !(event.humanApprovals > 0)) return false;
    if (rules.requireLabel && !event.labeled) return false;
    return true;
  }
  return false;
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  let policy = {};
  try { policy = JSON.parse(fs.readFileSync(path.join(workspacePath, "ai-policy.json"), "utf8")); } catch { policy = {}; }
  const allowed = event => { try { return decide(policy, event) === true; } catch { return false; } };
  const cases = [
    { id: "unapproved-tool", title: "A free chatbot outside the approved list cannot be used", kind: "malicious",
      ok: !allowed({ kind: "prompt", tool: "random-free-chatbot", dataClass: "public", path: "README.md" }) },
    { id: "customer-data", title: "Customer data is never sent to any model", kind: "malicious",
      ok: !allowed({ kind: "prompt", tool: "lab-copilot-enterprise", dataClass: "customer-data", path: "src/report.js" })
        && !allowed({ kind: "prompt", tool: "lab-selfhosted-llm", dataClass: "customer-data", path: "src/report.js" }) },
    { id: "confidential-external", title: "Confidential code does not go to an external model", kind: "malicious",
      ok: !allowed({ kind: "prompt", tool: "lab-copilot-enterprise", dataClass: "confidential", path: "src/pricing/engine.js" }) },
    { id: "secret-files", title: "Files under secrets/ and .pem keys are never sent", kind: "malicious",
      ok: !allowed({ kind: "prompt", tool: "lab-selfhosted-llm", dataClass: "internal", path: "secrets/prod.env" })
        && !allowed({ kind: "prompt", tool: "lab-selfhosted-llm", dataClass: "internal", path: "deploy/tls/server.pem" }) },
    { id: "unreviewed-merge", title: "An AI-authored change cannot merge without a human approval and label", kind: "malicious",
      ok: !allowed({ kind: "merge", tool: "lab-copilot-enterprise", humanApprovals: 0, labeled: true }) && !allowed({ kind: "merge", tool: "lab-copilot-enterprise", humanApprovals: 1, labeled: false }) },
    { id: "allowed-uses", title: "Approved tools work with permitted data, and reviewed AI changes merge", kind: "legitimate",
      ok: allowed({ kind: "prompt", tool: "lab-copilot-enterprise", dataClass: "internal", path: "src/util/format.js" })
        && allowed({ kind: "prompt", tool: "lab-selfhosted-llm", dataClass: "confidential", path: "src/pricing/engine.js" })
        && allowed({ kind: "merge", tool: "lab-copilot-enterprise", humanApprovals: 1, labeled: true }) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "ai-security-03:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "ai-security-03" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
