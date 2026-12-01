# Testing and verification

## Test hierarchy
1. Unit tests for capacity, replacement, zero capacity, null policy, ordering, exception paths, shutdown and cancellation.
2. Deterministic two-thread tests using latches/barriers to force a known interleaving; include timeouts and propagate exceptions from worker futures.
3. Repeatable stress tests with a reference model and invariant checks. Stress passing is evidence, not proof.
4. JCStress for Java Memory Model / publication / atomicity litmus tests when the project supports it. Do not silently add dependencies.
5. JMH or load tests for throughput claims; compare equivalent workloads and report environment.

## Example coordinated start (JUnit 5)
```java
var start = new java.util.concurrent.CountDownLatch(1);
var executor = java.util.concurrent.Executors.newFixedThreadPool(2);
try {
    var a = executor.submit(() -> { start.await(); return cache.get("a"); });
    var b = executor.submit(() -> { start.await(); cache.put("b", "B"); return null; });
    start.countDown();
    a.get(5, java.util.concurrent.TimeUnit.SECONDS);
    b.get(5, java.util.concurrent.TimeUnit.SECONDS);
} finally {
    executor.shutdownNow();
}
```
This coordinates starts but does **not** force a particular internal interleaving. For a deterministic race reproduction, inject test hooks or barriers at precise state transitions without leaving hooks in production logic.

## Build evidence
Use repo wrapper when present (`./gradlew test`, `./mvnw test`); avoid assuming installed JDK or build system. Record command, exit status, relevant failures and skipped checks. Do not claim code compiled if it was not run.
