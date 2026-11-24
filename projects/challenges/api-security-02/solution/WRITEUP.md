# Give the profile form a narrow field policy

## Root cause

The editor validates the name's type, but the wildcard makes every property writable. A patch can therefore change server-owned fields or add fields that the form has never supported.

## Fix and rationale

List only `name` in the policy. The editor checks every key before constructing a new profile. One unknown key rejects the whole patch, so a valid name cannot carry another change along with it. The existing text check rejects blank and non-string names.

## Regression checks

Keep independent cases for a role change, a mixed ID-and-name patch and an unknown field. Exercise malformed names and successful renames too. Compare both the returned profile and the original record to catch unintended mutation.
