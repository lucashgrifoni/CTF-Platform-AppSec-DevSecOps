# An AI policy the tooling can enforce

## Root cause

The policy existed only in name: a wildcard tool list, every data class allowed everywhere, no blocked paths and no review rule for AI-authored code. The gateway enforced exactly what the file said, which was nothing.

## Fix and rationale

The reference lists approved tools with their hosting, allows data classes per hosting model, blocks sensitive paths regardless of classification, and requires a human approval and a label for AI-authored merges. Encoding policy as data makes it testable and auditable. Frameworks such as NIST AI RMF and ISO/IEC 42001 expect this kind of control to be documented and enforced, not only written.

## Regression checks

The lab evaluates an unapproved tool, customer data, confidential code to an external model, secret files and unreviewed merges (all denied), then permitted prompts and a reviewed merge.
