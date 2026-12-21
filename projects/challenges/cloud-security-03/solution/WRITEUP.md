# Cross-account role without an external ID

The role trusted the vendor's whole account (`arn:aws:iam::444455556666:root`) with no condition. The vendor uses one identity to collect logs for every customer, so a different customer could register this role ARN in their own vendor settings and the vendor would assume it on their behalf. The vendor becomes a confused deputy, using its legitimate access for the wrong customer.

The reference trusts only the vendor's collector role, `arn:aws:iam::444455556666:role/log-collector`, and adds `"Condition": {"StringEquals": {"sts:ExternalId": "lab-ext-7f3a9c41"}}`. The external ID is the value the vendor issued for this account only, and StringEquals compares it exactly, so a pattern such as `*` cannot slip in.

The lab refuses the collector with no external ID or another customer's ID, refuses another vendor role even with the right ID, rejects wildcard grants, and still lets the collector in with the right ID. Residual risk: the external ID is not a secret credential; it only binds the request to this customer, so the vendor's own access controls still matter.
