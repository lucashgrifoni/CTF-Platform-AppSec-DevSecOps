# AI threat models checked against the design

Teams now ask an AI assistant for a first STRIDE threat model, and `reviewThreatModel(dfd, threats)` in `threatReview.cjs` checks it before the design review. It accepts everything, so reviews have included threats against components that do not exist, made-up categories, mitigations like "TBD", and no threats at all for the connection to the payment provider.

Edit `threatReview.cjs` so that a threat is accepted only when:

- its `target` is a component or flow ID in the data flow diagram;
- its `stride` is one of `Spoofing`, `Tampering`, `Repudiation`, `Information disclosure`, `Denial of service`, `Elevation of privilege`;
- its `mitigation` has at least 15 characters;
- it is not a duplicate (same target, category and description).

Also return in `uncoveredFlows` every flow with `crossesBoundary: true` that has no accepted threat.

Validate your workspace with `ctf challenge validate ai-security-04`.
