/**
 * Lab-only: logs without protection against tampering (educational).
 * Contrast with observability-06: write-once sink, hash chain, periodic integrity verification.
 */

module.exports = {
  tamperEvidentEnabled: false,     // should be true
  logsForwardedToImmutableSink: false, // should ship to write-once storage (S3 Object Lock, etc.)
  hashChainEnabled: false,         // should compute and store hash of each batch
  integrityVerificationSchedule: null, // should verify regularly (and.g. daily)
  localLogsMutable: true,          // risk: local files can be edited/deleted by attacker
  baselineChecksumStored: false,   // should store baseline checksum on first write
};
