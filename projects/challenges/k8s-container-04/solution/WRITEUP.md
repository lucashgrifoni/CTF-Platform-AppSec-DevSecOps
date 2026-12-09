# Only the flows the shop needs

## Root cause

With no restricting policy, Kubernetes networking is flat: any pod can reach any pod in any namespace and anything on the internet. A single compromised frontend could talk straight to the database or exfiltrate data.

## Fix and rationale

The reference starts with a default-deny policy for both directions in `shop`, then allows DNS for every pod and one policy per tier with exact peers and ports. A connection works only if the source's egress and the destination's ingress both allow it, so each flow appears twice. The policies only take effect with a CNI that enforces NetworkPolicy, such as Calico or Cilium.

## Regression checks

The lab evaluates frontend to database, another namespace to the API, database and API egress to the internet and a debug port (all denied), then the three application flows and DNS from every tier.
