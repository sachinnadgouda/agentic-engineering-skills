# Design and performance review

## SOLID without dogma
Check cohesion, dependencies that obstruct tests, inappropriate inheritance, broad interfaces, and abstraction leaks. Recommend a refactor only when it removes a specific maintenance or correctness risk. Prefer constructor injection, small APIs and immutable DTOs.

## Runtime and data access
Inspect allocation hot paths, repeated parsing, unnecessary copying, accidental quadratic loops, cache churn, unbounded collections, regex compilation, boxing and stream pipeline complexity. Evaluate algorithmic costs before micro-optimizing. For JPA check N+1, eager relationships, missing pagination, transactions holding connections during external calls and missing indexes only with query evidence.

## Security and resilience
Check input validation, error disclosure, secret handling, retries with jitter/bounds, idempotency, rate limits, timeouts and resource cleanup. For async operations, ensure failures are observed and retriable actions cannot duplicate side effects unexpectedly.

## Evidence policy
State whether a performance issue is measured, supported by complexity analysis, or merely a hypothesis. Use JMH for microbenchmarks where relevant and realistic load tests for lock contention or database effects. Avoid invented speedup percentages.
