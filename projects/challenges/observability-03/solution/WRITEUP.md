# Alert on clustered sign-in failures

The starter leaves the detector disabled. The desk misses bursts of failed sign-ins even though the event data contains enough information to recognize them.

The reference rule counts only failures, partitions history by account and triggers on the fifth event still inside an inclusive 60-second window. A success or an event for another account does not erase that history or count towards it.

Keep timelines on both sides of the time and count boundaries. Include ordinary successful sign-ins, interleaved accounts, and a later cluster after older events expire. These cases check the alert decision without generating any login traffic.
