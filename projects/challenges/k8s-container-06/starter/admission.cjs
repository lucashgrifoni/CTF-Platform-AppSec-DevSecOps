// Validating admission check for pods in the lab cluster.
// Returns { allowed, reasons } for a Pod object.
exports.admit = function admit(pod) {
  const reasons = [];
  for (const container of pod.spec?.containers ?? []) {
    if (container.securityContext?.privileged) reasons.push(`${container.name}: privileged`);
  }
  return { allowed: reasons.length === 0, reasons };
};
