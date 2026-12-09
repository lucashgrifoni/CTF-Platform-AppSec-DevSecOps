// Flags risky changes in a vendored third-party package before it is updated.
// diff: [{ file, added: [lines] }]. Returns findings: [{ rule, file, line }].
const rules = [
  ["dynamic-code", /\beval\s*\(|\bnew\s+Function\s*\(|\bvm\.(runIn\w+|Script)\b|\bFunction\s*\(\s*["'`]/],
  ["process-spawn", /\b(child_process|execSync|spawnSync|execFile|spawn)\b|require\(\s*["'`]child_process/],
  ["network", /\b(https?\.request|https?\.get|fetch\s*\(|net\.connect|dgram|WebSocket|XMLHttpRequest)\b/],
  ["sensitive-file", /(\.npmrc|\.ssh|id_rsa|\.aws\/credentials|\.git-credentials|(?:^|[\s'"`\/(])\.env\b|\/etc\/passwd)/],
  ["env-harvest", /process\.env(?!\.NODE_ENV\b)(\[|\.[A-Z_]{3,}|\s*\)|\s*$|\s*,|\s*;)/],
  ["obfuscated", /["'`][A-Za-z0-9+/]{120,}={0,2}["'`]|(\\x[0-9a-f]{2}){12,}|["'`][0-9a-f]{120,}["'`]/i],
  ["install-hook", /"(preinstall|install|postinstall)"\s*:/],
];

exports.reviewDiff = function reviewDiff(diff) {
  const findings = [];
  for (const change of diff ?? []) {
    (change.added ?? []).forEach((line, index) => {
      for (const [rule, pattern] of rules) {
        if (pattern.test(line)) findings.push({ rule, file: change.file, line: index + 1 });
      }
    });
  }
  return findings;
};
