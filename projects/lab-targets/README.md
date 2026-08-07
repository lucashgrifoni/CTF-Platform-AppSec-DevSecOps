# Lab targets (`projects/lab-targets/`)

**Fictional / educational** code projects used as the target of local reading or exploitation, linked to challenges via `labTargetProjectId` in the matrix and `manifest.json` in each folder.

- **Scope:** localhost, lab; these are not production applications.
- **Contract:** `labTargetProjectId` on each challenge links to the directory of the same name here; see [`docs/contracts/SCHEMAS.md`](../../docs/contracts/SCHEMAS.md). Consistency is enforced by `npm run quality:check`.
- **Verification:** `npm run quality:check` validates the matrix ↔ `challenge.json` ↔ `manifest.json` links.

## Current examples

| Folder | Linked challenge |
|-------|----------------|
| `path-traversal-lab-v1` | `fix-path-traversal-01` |
| `web-output-encoding-lab-v1` | `web-monolith-02` |
| `api-bola-lab-v1` | `api-security-01` |
| `reflected-xss-lab-v1` | `web-monolith-03` |
| `mass-assignment-lab-v1` | `api-security-02` |
| `session-cookie-flags-lab-v1` | `identity-session-01` |
| `no-rate-limit-lab-v1` | `api-security-03` |
| `ssrf-unsafe-fetch-lab-v1` | `web-monolith-04` |
| `session-fixation-no-rotate-lab-v1` | `identity-session-02` |
| `csrf-missing-token-lab-v1` | `web-monolith-05` |
| `unsafe-upload-filename-lab-v1` | `web-monolith-06` |
| `sql-string-concat-lab-v1` | `web-monolith-07` |
| `open-redirect-query-lab-v1` | `web-monolith-08` |
| `unsafe-json-parse-lab-v1` | `web-monolith-09` |
| `missing-security-headers-lab-v1` | `web-monolith-10` |
| `ssr-overexposed-context-lab-v1` | `web-monolith-11` |
| `dependency-audit-gate-weak-lab-v1` | `web-monolith-12` |
| `api-token-querystring-lab-v1` | `api-security-04` |
| `unsafe-nosql-filter-lab-v1` | `api-security-05` |
| `api-raw-entity-response-lab-v1` | `api-security-06` |
| `idempotency-key-ignored-lab-v1` | `api-security-07` |
| `cors-origin-echo-lab-v1` | `api-security-08` |
| `openapi-drift-ignored-lab-v1` | `api-security-09` |
| `request-log-no-redaction-lab-v1` | `api-security-10` |
| `sensitive-api-cache-public-lab-v1` | `api-security-11` |
| `gateway-policy-bypass-lab-v1` | `api-security-12` |
| `jwt-payload-trust-lab-v1` | `identity-session-03` |
| `logout-no-server-revoke-lab-v1` | `identity-session-04` |
| `csrf-synchronizer-omitted-lab-v1` | `identity-session-05` |
| `mfa-enrollment-gap-lab-v1` | `identity-session-06` |
| `password-policy-login-unthrottled-lab-v1` | `identity-session-07` |
| `oauth-redirect-prefix-only-lab-v1` | `identity-session-08` |
| `jwt-localstorage-store-lab-v1` | `identity-session-09` |
| `auth-audit-leaks-pii-lab-v1` | `identity-session-10` |
| `session-revoke-without-ownership-lab-v1` | `identity-session-11` |
| `sso-role-claim-default-admin-lab-v1` | `identity-session-12` |
| `debit-check-then-act-race-lab-v1` | `business-logic-01` |
| `coupon-stacking-lab-v1` | `business-logic-02` |
| `workflow-step-skip-lab-v1` | `business-logic-03` |
| `per-user-quota-burst-lab-v1` | `business-logic-04` |
| `client-declared-price-lab-v1` | `business-logic-05` |
| `fraud-signals-unstructured-log-lab-v1` | `business-logic-06` |
| `refund-double-apply-lab-v1` | `business-logic-07` |
| `inventory-oversell-check-then-act-lab-v1` | `business-logic-08` |
| `entitlement-declared-tier-trust-lab-v1` | `business-logic-09` |
| `order-total-invariant-bypass-lab-v1` | `business-logic-10` |
| `admin-privileged-no-dual-approve-lab-v1` | `business-logic-11` |
| `abuse-case-pack-happy-only-lab-v1` | `business-logic-12` |
| `workflow-token-overprivileged-lab-v1` | `cicd-security-01` |
| `ci-workflow-secret-echo-lab-v1` | `cicd-security-02` |
| `dependency-scan-gate-always-pass-lab-v1` | `cicd-security-03` |
| `artifact-checksum-not-verified-lab-v1` | `cicd-security-04` |
| `ci-runner-weak-isolation-lab-v1` | `cicd-security-05` |
| `sast-gate-no-high-block-lab-v1` | `cicd-security-06` |
| `branch-protection-weak-defaults-lab-v1` | `cicd-security-07` |
| `oidc-workflow-static-secret-lab-v1` | `cicd-security-08` |
| `build-repro-nonpinned-base-lab-v1` | `cicd-security-09` |
| `dast-nonlocal-target-lab-v1` | `cicd-security-10` |
| `policies-as-code-gate-noop-lab-v1` | `cicd-security-11` |
| `release-no-provenance-attest-lab-v1` | `cicd-security-12` |
| `s3-bucket-public-access-weak-lab-v1` | `iac-security-01` |
| `terraform-open-ingress-weak-lab-v1` | `iac-security-02` |
| `encryption-at-rest-disabled-weak-lab-v1` | `iac-security-03` |
| `iam-wildcard-actions-weak-lab-v1` | `iac-security-04` |
| `iac-drift-undetected-weak-lab-v1` | `iac-security-05` |
| `cloud-audit-logging-disabled-weak-lab-v1` | `iac-security-06` |
| `private-networking-missing-baseline-weak-lab-v1` | `iac-security-07` |
| `terraform-state-secrets-plaintext-weak-lab-v1` | `iac-security-08` |
| `iac-policy-pack-noop-weak-lab-v1` | `iac-security-09` |
| `tls-min-version-ciphers-weak-lab-v1` | `iac-security-10` |
| `secrets-manager-no-rotation-weak-lab-v1` | `iac-security-11` |
| `breakglass-no-expiry-weak-lab-v1` | `iac-security-12` |
| `log-redaction-secrets-pii-weak-lab-v1` | `observability-01` |
| `audit-logging-critical-events-weak-lab-v1` | `observability-02` |
| `detection-rule-brute-force-missing-lab-v1` | `observability-03` |
| `alert-fatigue-no-tuning-lab-v1` | `observability-04` |
| `structured-logging-no-correlation-ids-lab-v1` | `observability-05` |
| `tamper-evident-logs-baseline-weak-lab-v1` | `observability-06` |
| `sensitive-actions-no-alerting-lab-v1` | `observability-07` |
| `threat-modeling-logging-requirements-weak-lab-v1` | `observability-08` |
| `detection-ssrf-egress-anomalies-weak-lab-v1` | `observability-09` |
| `incident-timeline-audit-correlation-weak-lab-v1` | `observability-10` |
| `authz-failures-logging-weak-lab-v1` | `observability-11` |
| `detection-as-code-workflow-weak-lab-v1` | `observability-12` |
| `k8s-security-context-baseline-weak-lab-v1` | `k8s-container-01` |
| `image-pinning-tags-vs-digests-weak-lab-v1` | `k8s-container-02` |
| `k8s-rbac-least-privilege-weak-lab-v1` | `k8s-container-03` |
| `networkpolicy-baseline-weak-lab-v1` | `k8s-container-04` |
| `pod-security-privileged-hostpath-weak-lab-v1` | `k8s-container-05` |
| `admission-controls-policies-weak-lab-v1` | `k8s-container-06` |
| `k8s-secrets-env-var-weak-lab-v1` | `k8s-container-07` |
| `runtime-readonly-rootfs-weak-lab-v1` | `k8s-container-08` |
| `container-scanning-gate-weak-lab-v1` | `k8s-container-09` |
| `serviceaccounts-automount-tokens-weak-lab-v1` | `k8s-container-10` |
| `egress-control-ssrf-mitigation-weak-lab-v1` | `k8s-container-11` |
| `cluster-baseline-cis-inspired-weak-lab-v1` | `k8s-container-12` |
| `lockfile-hygiene-updates-weak-lab-v1` | `supply-chain-01` |
| `typosquatting-detection-prevention-weak-lab-v1` | `supply-chain-02` |
| `sbom-generation-baseline-weak-lab-v1` | `supply-chain-03` |
| `provenance-build-attestation-weak-lab-v1` | `supply-chain-04` |
| `dependency-confusion-mitigation-weak-lab-v1` | `supply-chain-05` |
| `dependency-review-policy-pack-weak-lab-v1` | `supply-chain-06` |
| `private-registry-config-weak-lab-v1` | `supply-chain-07` |
| `integrity-signature-verification-weak-lab-v1` | `supply-chain-08` |
| `license-policy-allow-deny-weak-lab-v1` | `supply-chain-09` |
| `package-scripts-risk-mitigation-weak-lab-v1` | `supply-chain-10` |
| `third-party-code-review-baseline-weak-lab-v1` | `supply-chain-11` |
| `incident-response-dependency-compromise-weak-lab-v1` | `supply-chain-12` |
| `prompt-hygiene-leakage-secrets-weak-lab-v1` | `ai-security-01` |
| `ai-code-review-triage-explicavel-weak-lab-v1` | `ai-security-02` |
| `ai-policy-uso-sdlc-weak-lab-v1` | `ai-security-03` |
| `threat-modeling-ai-assisted-weak-lab-v1` | `ai-security-04` |
| `secure-coding-ai-guardrails-weak-lab-v1` | `ai-security-05` |
| `data-governance-classification-redaction-weak-lab-v1` | `ai-security-06` |
| `model-output-injection-sanitization-weak-lab-v1` | `ai-security-07` |
| `human-in-the-loop-approvals-logs-weak-lab-v1` | `ai-security-08` |
| `ai-cicd-riscos-gates-weak-lab-v1` | `ai-security-09` |
| `secure-prompt-templates-baseline-weak-lab-v1` | `ai-security-10` |
| `ai-remediation-qa-verification-weak-lab-v1` | `ai-security-11` |
| `ai-governance-rastreabilidade-auditoria-weak-lab-v1` | `ai-security-12` |

