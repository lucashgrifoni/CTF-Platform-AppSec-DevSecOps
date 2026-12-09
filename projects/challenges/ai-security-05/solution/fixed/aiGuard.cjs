// Pre-merge guard for AI-generated diffs. diff: [{ file, added: [lines] }].
// Returns findings: [{ rule, file, line }].
// Patterns that code assistants often suggest and that weaken security.
const rules = [
  ["hardcoded-secret", /\b(password|passwd|secret|api[_-]?key|token|private[_-]?key)\b\s*[:=]\s*["'`][^"'`\s]{8,}["'`]/i],
  ["tls-disabled", /rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*["']?0|verify\s*=\s*False|InsecureSkipVerify\s*:\s*true/],
  // A query call with SQL keywords that is assembled with + or ${...} instead of placeholders.
  ["sql-concat", line => /\b(query|execute|raw)\s*\(/.test(line) && /\b(SELECT|INSERT|UPDATE|DELETE)\b/i.test(line)
    && (/["'`]\s*\+\s*[\w$]/.test(line) || /\$\{[^}]+\}/.test(line))],
  ["weak-hash", /createHash\(\s*["'](md5|sha1)["']\s*\)/i],
  ["dynamic-code", /\beval\s*\(|\bnew\s+Function\s*\(/],
  ["permissive-cors", /origin\s*:\s*(true|["']\*["'])/],
  ["insecure-random", /Math\.random\(\)\s*\.toString\(\s*36\s*\)|token\s*=\s*Math\.random/i],
];

exports.guard = function guard(diff) {
  const findings = [];
  for (const change of diff ?? []) {
    (change.added ?? []).forEach((line, i) => {
      for (const [rule, test] of rules) {
        if (typeof test === "function" ? test(line) : test.test(line)) findings.push({ rule, file: change.file, line: i + 1 });
      }
    });
  }
  return findings;
};
