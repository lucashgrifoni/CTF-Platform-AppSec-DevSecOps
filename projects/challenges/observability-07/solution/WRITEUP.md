# Alert on the actions attackers take

## Root cause

The only rule watched user deletion, an action attackers rarely need. The steps of an actual account takeover (a login from somewhere new, changing credentials, gaining privileges, removing MFA, turning off auditing) produced events that nobody looked at.

## Fix and rationale

The reference alerts on privileged role grants, MFA removal, admin API keys and audit log changes, and correlates a first-time-country login with a credential change within ten minutes. Each rule is narrow enough that a person should look every time it fires. The correlation rule needs history per user, which is why the events are processed in order.

## Regression checks

The lab feeds each sensitive event and the takeover sequence (alerts expected), then routine activity and travel without a credential change (no alerts).
