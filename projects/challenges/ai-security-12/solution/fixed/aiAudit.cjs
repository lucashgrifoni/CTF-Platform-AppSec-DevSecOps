// Audit of AI-assisted changes for the quarterly review.
// commits: [{ sha, author, aiAssisted, reviewers: [names], mergedAt }]
// records: [{ commit, model, modelVersion, promptHash, approvedBy }]
// Returns { compliant: [shas], findings: [{ sha, issue }] }.
exports.audit = function audit(commits, records) {
  const byCommit = new Map();
  for (const record of records ?? []) {
    if (!byCommit.has(record.commit)) byCommit.set(record.commit, []);
    byCommit.get(record.commit).push(record);
  }
  const compliant = [];
  const findings = [];
  for (const commit of commits ?? []) {
    if (!commit.aiAssisted) { compliant.push(commit.sha); continue; }
    const issues = [];
    const found = byCommit.get(commit.sha) ?? [];
    if (found.length === 0) issues.push("no AI usage record");
    for (const record of found) {
      if (!record.model || !record.modelVersion) issues.push("model or version missing");
      if (!/^[0-9a-f]{64}$/.test(String(record.promptHash ?? ""))) issues.push("prompt hash missing or malformed");
    }
    // The approval must come from a person other than the author, and match the actual review.
    const humans = (commit.reviewers ?? []).filter(name => name !== commit.author);
    if (humans.length === 0) issues.push("no independent human reviewer");
    if (found.length > 0 && !found.some(r => r.approvedBy && r.approvedBy !== commit.author && humans.includes(r.approvedBy))) issues.push("record approver is not an independent reviewer of the commit");
    if (issues.length === 0) compliant.push(commit.sha);
    else for (const issue of [...new Set(issues)]) findings.push({ sha: commit.sha, issue });
  }
  return { compliant, findings };
};
