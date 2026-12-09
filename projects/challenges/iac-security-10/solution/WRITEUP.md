# Modern TLS on the customer portal

## Root cause

`ELBSecurityPolicy-2016-08` negotiates TLS 1.0 through 1.2. TLS 1.0 and 1.1 are deprecated (RFC 8996) and lack modern cipher constructions. The second listener forwarded port 80 straight to the application, so a visitor who typed the address without `https://` sent cookies and forms in clear text.

## Fix and rationale

The reference uses `ELBSecurityPolicy-TLS13-1-2-2021-06`, which starts at TLS 1.2 and adds TLS 1.3. A TLS 1.3-only policy would break the TLS 1.2 browsers the portal still has to serve. Port 80 now answers with an `HTTP_301` redirect to HTTPS on port 443, so no request reaches the application in clear text. HSTS, set by the application, then keeps returning browsers on HTTPS.

## Regression checks

The lab checks TLS 1.0 and 1.1 handshakes (refused), plain HTTP (not forwarded), a TLS 1.2 browser (served with the certificate and target group) and an HTTP visitor (redirected). A policy-as-code rule should fail any listener whose `ssl_policy` starts below TLS 1.2.
