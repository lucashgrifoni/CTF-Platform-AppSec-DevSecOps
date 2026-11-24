# Webhook authenticity: signature, timing-safe compare, replay window

An event ID identifies a payment but says nothing about its sender. The reference authenticates the timestamp prefix and the original body bytes together. Re-encoding JSON can change whitespace or Unicode representation and invalidate a genuine MAC.

The receiver checks timestamp distance in both directions and validates hex length and syntax before decoding. It compares the two 32-byte MACs with Node's timing-safe primitive. Only then does it parse the event and record the ID. The set lives for the lifetime of this in-memory receiver. A payment system with multiple workers would need shared, atomic deduplication.

Keep regression cases for altered bytes, a changed timestamp, both freshness boundaries, a repeated ID and a genuine Unicode delivery. An invalid attempt must leave its ID available.
