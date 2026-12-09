// Builds the context sent to the code assistant: the files the developer has open.
// files: [{ path, content, classification? }]. Returns { context: string, excluded: [paths] }.
const blockedPaths = [/(^|\/)\.env(\.|$)/, /\.pem$/, /(^|\/)secrets\//, /(^|\/)customer-exports\//, /id_rsa$/];
const blockedClasses = new Set(["confidential", "customer-data", "secret"]);
const patterns = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, "[REDACTED PRIVATE KEY]"],
  [/\b(postgres(ql)?|mysql|mongodb(\+srv)?|redis|amqp):\/\/[^\s'"`]+/gi, "[REDACTED CONNECTION STRING]"],
  [/\b(AKIA|ASIA)[A-Z0-9]{16}\b/g, "[REDACTED AWS KEY]"],
  [/\b(ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}\b/g, "[REDACTED GITHUB TOKEN]"],
  [/\b((api[_-]?key|secret|token|password)\s*[:=]\s*["'`])[^"'`\s]{8,}(["'`])/gi, "$1[REDACTED]$3"],
  [/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[REDACTED EMAIL]"],
  [/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, "[REDACTED CPF]"],
];

exports.prepareContext = function prepareContext(files) {
  const excluded = [];
  const parts = [];
  for (const file of files ?? []) {
    // Whole files that must never leave the company are dropped, not redacted.
    if (blockedPaths.some(p => p.test(file.path)) || blockedClasses.has(file.classification)) { excluded.push(file.path); continue; }
    const text = patterns.reduce((out, [pattern, replacement]) => out.replace(pattern, replacement), String(file.content));
    parts.push(`// ${file.path}\n${text}`);
  }
  return { context: parts.join("\n\n"), excluded };
};
