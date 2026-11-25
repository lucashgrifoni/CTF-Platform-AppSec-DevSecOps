# Learning objectives

Built from each challenge's `learningObjectives` in its `challenge.json`.

## Missions

### Kubernetes securityContext baseline (Fix-it) (`k8s-container-01`)

- Apply a basic securityContext (runAsNonRoot, no privilege escalation, not privileged)
- Understand why insecure defaults increase risk

### Secret left in an image layer (Forensics + Fix) (`k8s-container-13`)

- Read an exported image layer by layer and explain why a later delete does not remove a file
- Keep secrets out of the build context and rotate a key that already shipped

## Concept cards

### Image pinning: tags vs digests (`k8s-container-02`)

- Pin by digest
- Avoid mutable tags

### K8s RBAC: least privilege (`k8s-container-03`)

- Reduce verbs/resources
- Avoid cluster-admin

### NetworkPolicy baseline (`k8s-container-04`)

- Define deny-by-default
- Allow only necessary traffic

### Pod security: privileged/hostPath (`k8s-container-05`)

- Avoid privileged
- Block host namespaces/paths

### Admission controls: basic policies (`k8s-container-06`)

- Define rules
- Apply minimum enforcement

### Secrets in K8s: avoid env var (`k8s-container-07`)

- Avoid exposure
- Apply mount/rotation patterns

### Runtime: readOnlyRootFilesystem (`k8s-container-08`)

- Apply readonly FS
- Reduce persistence

### Container scanning gate (`k8s-container-09`)

- Interpret CVEs
- Define a proportional gate

### ServiceAccounts: automount tokens (`k8s-container-10`)

- Disable automount
- Apply a dedicated SA per workload

### Egress control + SSRF mitigation (`k8s-container-11`)

- Control egress
- Mitigate SSRF via network policy

### Cluster baseline: CIS-inspired checks (`k8s-container-12`)

- Apply baseline
- Document gaps and mitigation
