// Workflow policy checks for pull requests that change .github/workflows.
// workflow: the parsed YAML of one workflow. Returns violations: [{ rule, job?, step? }].
exports.checkWorkflow = function checkWorkflow(workflow) {
  const violations = [];
  if (workflow.permissions === "write-all") violations.push({ rule: "write-all-permissions" });
  return violations;
};
