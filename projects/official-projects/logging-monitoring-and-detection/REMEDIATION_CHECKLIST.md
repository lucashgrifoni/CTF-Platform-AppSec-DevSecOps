# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] Log fields that carry user input are encoded or structured so line breaks cannot forge entries.
- [ ] Secrets and personal data are redacted before logging.
- [ ] Security-relevant events (logins, privilege changes, admin actions, authorization failures) are logged with a correlation id.
- [ ] Logs are shipped to a store the application cannot modify, with retention and integrity checks.
- [ ] Detection rules are versioned, tested against sample data and tuned to keep alerts actionable.
- [ ] Each alert has an owner and a written first response.
