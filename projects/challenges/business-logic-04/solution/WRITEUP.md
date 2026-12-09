# Quotas that hold at the boundary

## Root cause

The limiter counted per calendar minute, so five requests at the end of one minute and five at the start of the next all passed: ten in two seconds. It also had no daily count, so a client pacing one request every 12 seconds could export 7,200 times a day.

## Fix and rationale

The reference keeps the times of accepted requests per user and checks two sliding windows: the last 60 seconds and the last 24 hours. Refused requests are not stored, so hammering does not extend the block, and entries older than a day are dropped. A shared store such as Redis (sorted sets or a token bucket script) gives the same guarantee across several instances.

## Regression checks

The lab checks the sixth request in a minute, a burst across a minute boundary, the 101st paced request in a day and a user hammering while blocked, then two independent users and recovery after a minute.
