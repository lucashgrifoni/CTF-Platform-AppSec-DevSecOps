# Every AI-assisted change can be traced

## Root cause

The audit accepted every commit, so missing records, self-reviewed AI changes, incomplete records and approvals by people who never reviewed the change all looked compliant. A governance report that cannot fail gives false assurance.

## Fix and rationale

The reference requires a complete usage record per AI-assisted commit, an independent reviewer, and an approver who is both independent and an actual reviewer, cross-checking the record against the repository's review data. Frameworks such as ISO/IEC 42001 and the EU AI Act's record-keeping expectations rest on this kind of traceability, and it only means something when the audit checks records against facts.

## Regression checks

The lab audits commits without records, with self-review, with incomplete records and with a phantom approver (all flagged), then a properly traced commit and a non-AI commit (compliant).
