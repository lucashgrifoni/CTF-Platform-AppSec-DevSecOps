function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(w));
}

/**
 * Submission validator (challenge-specific) — deterministic, lab-only.
 * Simple heuristic rules to ensure minimum coverage of the educational content.
 */
function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["path traversal", "traversal", "../"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must mention the path traversal scenario (e.g., '../' or description).",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.rootCauseExplanation, ["path.join", "join", "escape", "baseDir", "base directory"])) {
    findings.push({
      code: "root-cause-not-aligned",
      message: "Root cause must explain why `path.join(baseDir, userPath)` allows escaping baseDir.",
      severity: "high",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["path.resolve", "resolve", "canonical"])) {
    findings.push({
      code: "remediation-missing-resolve",
      message: "Remediation must propose canonical resolution (e.g., `path.resolve`) before validating boundary.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.hardeningProposal, ["relative", "boundary", "sibling", "test", "regression"])) {
    findings.push({
      code: "hardening-missing-boundary",
      message: "Hardening should mention a containment check (e.g., path.relative, sibling directories) and/or anti-regression tests.",
      severity: "low",
    });
  }

  const ok = findings.length === 0;
  return {
    ok,
    findings,
    evidenceHints: ok
      ? []
      : [
          "Include concrete examples (inputs) and explain the effect on the resolved path.",
          "Propose additional tests/guardrails to prevent regression.",
        ],
  };
}

module.exports = { validateSubmission };

