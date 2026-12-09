// Pre-merge guard for AI-generated diffs. diff: [{ file, added: [lines] }].
// Returns findings: [{ rule, file, line }].
exports.guard = function guard(diff) {
  const findings = [];
  for (const change of diff) {
    change.added.forEach((line, i) => {
      if (/password\s*=\s*["']/.test(line)) findings.push({ rule: "hardcoded-secret", file: change.file, line: i + 1 });
    });
  }
  return findings;
};
