# Constrain the account session

## Root cause

The serializer follows a policy that requests a root-path cookie, permits cross-site use and omits the script and transport restrictions. The resulting header does not express the account page's requirements.

## Fix and rationale

Keep issuance enabled. Set `HttpOnly` and `Secure`, select `SameSite=Strict` for this first-party flow, use `Path=/account` and omit `Domain` for a host-only cookie. The serializer still encodes each supplied value. Path limits when the browser sends the cookie and does not replace server-side authorization.

## Regression checks

Inspect the returned header for each required attribute and the absence of a domain override. Verify that two distinct values survive serialization. Disabling cookie issuance hides the risky header but breaks sign-in. The checks inspect header output locally without running a browser.
