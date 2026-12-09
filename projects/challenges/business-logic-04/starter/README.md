# Quotas that hold at the boundary

The lab export API lets each user run at most **5 exports per minute** and **100 per day**. Exports are expensive, and a scraper has been pulling ten in two seconds and hundreds a day.

`limiter.cjs` keeps a counter per calendar minute and no daily count at all. Edit it so `allow(userId, now)` returns `false` when the request would exceed:

- 5 accepted requests in **any** 60 seconds (a sliding window, not calendar minutes);
- 100 accepted requests in any 24 hours.

Refused requests do not count as accepted. Each user has their own quota, and a user who waits gets access back.

Validate your workspace with `ctf challenge validate business-logic-04`.
