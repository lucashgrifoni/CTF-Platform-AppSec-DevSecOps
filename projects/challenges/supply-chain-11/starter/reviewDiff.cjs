// Flags risky changes in a vendored third-party package before it is updated.
// diff: [{ file, added: [lines] }]. Returns findings: [{ rule, file, line }].
exports.reviewDiff = function reviewDiff(diff) {
  const findings = [];
  for (const change of diff) {
    change.added.forEach((line, index) => {
      if (line.includes("eval(")) findings.push({ rule: "dynamic-code", file: change.file, line: index + 1 });
    });
  }
  return findings;
};
