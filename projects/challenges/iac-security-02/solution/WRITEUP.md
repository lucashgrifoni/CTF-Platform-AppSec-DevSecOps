# Restrict the SSH ingress rule

## Root cause

The starter restricts the protocol and port, but its source range includes every IPv4 address. A port restriction alone does not distinguish a management client from an outside client.

## Fix and rationale

The reference keeps TCP port 22 and selects `10.0.0.0/24` as its fictional management subnet. A client in that range matches the SSH rule. An outside address or a request for a different port has no matching ingress rule.

## Regression checks

Re-run the lab after editing ingress. It evaluates the inline rules with literal CIDRs against SSH requests from external IPv4 and IPv6 addresses, a request on a different port, and a management client's SSH request. The positive case catches deletion of the ingress rule. No Terraform plan or cloud connection is needed.
