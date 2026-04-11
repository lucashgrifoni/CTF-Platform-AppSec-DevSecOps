/**
 * Lab-only: intentionally weak Terraform state hygiene (educational).
 * Contrast with iac-security-08: remote encrypted backend, secret managers, sensitive marking, state locking.
 */

module.exports = {
  terraformStateBackend: "local_plain_file",
  remoteStateEncryptionAtRest: false,
  secretsMaterializedInStatePlaintext: true,
  stateFileLockingEnabled: false,
};
