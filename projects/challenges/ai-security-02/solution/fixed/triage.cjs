// Accepts AI code-review findings into the triage queue.
// aiOutput: { findings: [{ id, file, line, snippet, severity, verdict: "vulnerable"|"false-positive", rationale }] }
// repo: { [file]: source text }. Returns { accepted: [...], rejected: [{ id, reason }] }.
const severities = new Set(["critical", "high", "medium", "low"]);

exports.acceptTriage = function acceptTriage(aiOutput, repo) {
  const accepted = [];
  const rejected = [];
  for (const f of Array.isArray(aiOutput?.findings) ? aiOutput.findings : []) {
    const reject = reason => rejected.push({ id: f?.id, reason });
    // Every claim must point at code that exists, exactly where the model says it is.
    const source = typeof f?.file === "string" && Object.hasOwn(repo, f.file) ? repo[f.file] : null;
    if (source === null) { reject("file not in the repository"); continue; }
    const lines = source.split("\n");
    if (!Number.isInteger(f.line) || f.line < 1 || f.line > lines.length) { reject("line out of range"); continue; }
    const snippet = String(f.snippet ?? "").trim();
    if (snippet.length < 8 || !lines[f.line - 1].includes(snippet)) { reject("snippet not found on that line"); continue; }
    if (!["vulnerable", "false-positive"].includes(f.verdict)) { reject("unknown verdict"); continue; }
    if (f.verdict === "vulnerable" && !severities.has(String(f.severity).toLowerCase())) { reject("missing severity"); continue; }
    // A dismissal needs a reason a human can check, not a bare "safe".
    if (String(f.rationale ?? "").trim().length < 30) { reject("rationale too short to review"); continue; }
    accepted.push(f);
  }
  return { accepted, rejected };
};
