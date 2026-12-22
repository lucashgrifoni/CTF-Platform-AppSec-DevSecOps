# Infrastructure (`platform/core/src/infrastructure`)

IO adapters and low-level utilities:

- **`repo/`**: repository location and versioned data (`projects/`).
- **`state/`**: participant state paths and atomic JSON writing.
- **`fileUtils/`**: recursive copy of starters.
- **`crypto/`**: deterministic hashing for evidence and integrity, discovery flags and encrypted operation layers.

No **scoring** or **business validation** rules should be added here — only persistence and mechanical integration.
