# The webhook sender only talks to the partner

`webhook-sender` (namespace `integrations`) posts events to a partner whose API lives in `203.0.113.0/24` and listens on HTTPS (443). Customers can configure the webhook URL, so an SSRF bug in the sender would let them make it call anything it can reach, including the cloud metadata API at `169.254.169.254` that hands out node credentials.

`egress.yaml` allows egress to the whole IPv4 internet, which also covers private ranges and the metadata address. Edit it so the sender can only:

- reach `203.0.113.0/24` on TCP 443;
- reach kube-dns (`k8s-app: kube-dns` in `kube-system`) on port 53, UDP and TCP.

Fixing the SSRF bug in code is a separate task: this policy is the network layer that limits what any such bug can reach. The lab evaluates the policy locally with NetworkPolicy semantics.

Validate your workspace with `ctf challenge validate k8s-container-11`.
