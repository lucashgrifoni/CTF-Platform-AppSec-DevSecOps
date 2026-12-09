# AI threat models checked against the design

## Root cause

AI-generated threat models were accepted as written. The model invented components, categories and filler mitigations, and silently skipped some boundary-crossing flows. Reviewers saw a long list and assumed coverage.

## Fix and rationale

The reference grounds each threat in the data flow diagram, restricts categories to STRIDE, requires an actionable mitigation, removes duplicates and, most importantly, reports trust-boundary flows that have no threat. The AI draft becomes a starting point a facilitator can check against the design instead of a document that looks complete.

## Regression checks

The lab feeds threats against a phantom component, an invented category, a filler mitigation and a duplicate (all rejected), checks that a missing boundary flow is reported, and that a complete model is accepted with no gaps.
