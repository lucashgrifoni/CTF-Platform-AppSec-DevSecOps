// Validating admission check for pods in the lab cluster.
// Returns { allowed, reasons } for a Pod object.
const TRUSTED_REGISTRY = "registry.lab.local/";

exports.admit = function admit(pod) {
  const reasons = [];
  const spec = pod?.spec ?? {};
  // Every kind of container runs code: check them all.
  const containers = [...(spec.initContainers ?? []), ...(spec.containers ?? []), ...(spec.ephemeralContainers ?? [])];
  if (containers.length === 0) reasons.push("pod has no containers");
  if (spec.hostNetwork || spec.hostPID || spec.hostIPC) reasons.push("host namespaces are not allowed");
  if ((spec.volumes ?? []).some(volume => volume.hostPath)) reasons.push("hostPath volumes are not allowed");
  for (const container of containers) {
    const ctx = container.securityContext ?? {};
    const name = container.name ?? "(unnamed)";
    if (ctx.privileged === true) reasons.push(`${name}: privileged`);
    if (ctx.allowPrivilegeEscalation !== false) reasons.push(`${name}: allowPrivilegeEscalation must be false`);
    const nonRoot = ctx.runAsNonRoot ?? spec.securityContext?.runAsNonRoot;
    const uid = ctx.runAsUser ?? spec.securityContext?.runAsUser;
    if (nonRoot !== true || uid === 0) reasons.push(`${name}: must run as non-root`);
    const image = String(container.image ?? "");
    if (!image.startsWith(TRUSTED_REGISTRY)) reasons.push(`${name}: image from an untrusted registry`);
    if (!/@sha256:[0-9a-f]{64}$/.test(image) && (/:latest$/.test(image) || !/:[\w.-]+$/.test(image.slice(image.lastIndexOf("/"))))) {
      reasons.push(`${name}: image needs a version tag or digest`);
    }
  }
  return { allowed: reasons.length === 0, reasons };
};
