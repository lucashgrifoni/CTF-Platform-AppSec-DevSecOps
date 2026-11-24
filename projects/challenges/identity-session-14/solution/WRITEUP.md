# Constant-time token comparison

The starter exits at the first mismatch, so its character comparisons depend on the matching prefix. A length check followed by a timing-safe comparison of raw keys still takes a separate branch for unequal lengths.

The reference hashes both accepted strings to 32-byte SHA-256 digests and compares those buffers with the native timing-safe primitive. The probe observes that call and checks the actual digest bytes for early, late and length mismatches and for a match. No latency sample is involved.

Hashing variable-length input still takes length-dependent work. The guarantee exercised here concerns the digest comparison. Keep mismatches at both ends and correct non-ASCII input in the regression suite.
