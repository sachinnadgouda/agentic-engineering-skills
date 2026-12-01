# Logging and observability review

- Prefer parameterized SLF4J logging (`log.debug("cache miss key={}", key)`) over eager concatenation; avoid expensive argument computation when level disabled.
- Never log credentials, tokens, full PII, or sensitive payloads. Treat cache keys and exception messages as potentially sensitive.
- Log exceptions with context at the layer that can act, not repeatedly at every layer. Preserve stack traces when diagnosing failures.
- Keep levels meaningful: expected misses generally not errors; repeated retries should not flood logs. Use metrics for high-volume events.
- Preserve correlation IDs across asynchronous execution only through explicit, supported context propagation. Clear MDC in reused worker threads in `finally` to avoid cross-request contamination.
- Check cardinality of metric labels and logging fields; avoid unbounded user IDs as metric labels.
- For concurrency defects, capture executor name, task identity, relevant operation and bounded timing without relying on logs as synchronization.
