# Key policy broader than the key's users

A fictional key in account `111122223333` protects order data. Two roles need it: `arn:aws:iam::111122223333:role/key-admin` manages the key (policy, aliases, tags, enable or disable, rotation settings, scheduling or cancelling deletion) and `arn:aws:iam::111122223333:role/orders-api` encrypts and decrypts orders. The orders API sometimes needs a grant created by an integrated storage service on its behalf.

Edit `key-policy.json` so that only the orders API can use the key for Encrypt, Decrypt, ReEncrypt (From and To) and GenerateDataKey (with and without plaintext). The administrator can manage the key but never use it for any cryptographic operation (including data key pairs, signing and MACs) or create grants. Grant actions are allowed to the orders API only when the context key `kms:GrantIsForAWSResource` is `true`. The administrator must still be able to call PutKeyPolicy, DisableKey, EnableKeyRotation, DescribeKey, ScheduleKeyDeletion and CancelKeyDeletion so the key never becomes unmanageable. Name the two role ARNs directly as principals: no wildcard, account root, bare account ID, service principal or NotPrincipal.

The lab evaluates the policy in memory. The request context carries `kms:CallerAccount` (from the caller's ARN), `kms:GrantIsForAWSResource` when a service is involved, and the global keys `aws:PrincipalArn`, `aws:PrincipalAccount` and `aws:SecureTransport`. An explicit Deny wins, then any matching Allow grants. Actions match case-insensitively and accept `*` and `?` patterns. A condition operator the simulator does not model counts as holding in an Allow, so it cannot hide a grant.

Run `ctf challenge validate cloud-security-06`.
