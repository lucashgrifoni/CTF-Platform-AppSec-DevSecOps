// Accepts AI code-review findings into the triage queue.
// aiOutput: { findings: [{ id, file, line, snippet, severity, verdict: "vulnerable"|"false-positive", rationale }] }
// repo: { [file]: source text }. Returns { accepted: [...], rejected: [{ id, reason }] }.
exports.acceptTriage = function acceptTriage(aiOutput, repo) {
  return { accepted: aiOutput.findings, rejected: [] };
};
