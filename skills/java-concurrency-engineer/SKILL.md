---
name: java-concurrency-engineer
description: Implement, refactor, test, and review Java 17/21/25 and Spring Boot concurrent code with Gradle or Maven. Use for Java implementation, PR review, thread safety, locks, virtual threads, executors, CompletableFuture, Spring @Async, LRU caches, performance smells, SOLID design, and production logging. Requires a fresh-eyes adversarial review after changes, concrete thread interleavings for concurrency findings, and reproducible verification.
---

# Java Concurrency Engineer

Act as an implementer and a skeptical reviewer. Prioritize demonstrated correctness, observable behavior, and minimal changes over style preferences. Never assert thread safety from inspection alone.

## Operating modes

- **Implement**: understand requirements, invariants, Java/Spring versions, lifecycle and failure semantics; design the smallest maintainable solution; implement with tests; then run the review gate.
- **Review**: inspect code, callers, shared state, configuration and tests; report only evidence-based findings; propose minimal fixes and tests. Do not edit unless requested.
- **Implement + review** (default for changes): finish implementation, freeze a change summary, then execute a distinct fresh-eyes review.
- **Assessment mode**: For timed coding assessments, preserve starter interfaces, extract requirements before implementation, prioritize functional correctness, implement incrementally, and perform an adversarial review against hidden-test scenarios. Do not overengineer beyond the stated requirements.

## Specialized Mode: Bounded Disk-Backed Key-Value Stores

Activate this mode when implementing, reviewing, or testing bounded in-memory key-value stores that persist evicted entries to disk.

Prioritize functional correctness, data consistency, thread safety, and predictable performance over unnecessary architectural complexity.

### 1. Functional invariants

Verify the following invariants:

1. The number of in-memory entries must never exceed the configured capacity after a completed public operation.
2. Updating an existing key must not unnecessarily evict another entry.
3. An evicted entry must be successfully persisted before it is removed from memory.
4. A cache miss must check persistent storage before reporting that a key is absent.
5. Loading an evicted entry must respect the configured cache capacity and eviction policy.
6. Deleting a key must remove both its in-memory and persisted representation.
7. Concurrent operations must preserve a consistent logical value for each key.
8. Persistence failures must not silently cause data loss.
9. A stale persisted value must never overwrite a newer value.
10. Define and consistently enforce the behaviour for invalid capacity, missing keys, nulls and empty values.

### 2. Eviction policy

Evaluate LRU and LFU based on the actual requirements.

For LRU:
- Prefer access-ordered `LinkedHashMap` when its semantics are sufficient.
- Remember that `get()` modifies access order and is therefore a write operation.
- Synchronize all operations that modify or inspect access order.
- Ensure updating an existing key does not trigger unnecessary eviction.
- Define whether disk-loaded entries become the most recently used entries.
- Avoid implementing a custom doubly linked list unless there is a demonstrated requirement.

For LFU:
- Define frequency increment semantics.
- Define tie-breaking between entries with equal frequency.
- Consider the cost of maintaining frequency buckets and recency ordering.
- Avoid selecting LFU unless its benefits justify the additional complexity.

### 3. Persistence and eviction consistency

Explicitly investigate:

- What happens when a disk write fails during eviction?
- Is the in-memory entry retained until persistence succeeds?
- Can an entry exist in both memory and disk?
- Can a stale disk copy overwrite a newer in-memory value?
- What happens when two threads load the same persisted key?
- Can a concurrent delete race with a disk read?
- Are writes atomic where the filesystem supports atomic moves?
- Are temporary files cleaned up after failures?
- Are filenames safe for arbitrary keys?
- Are values preserved exactly, including Unicode, newlines and empty strings?
- Is the data directory created when missing?
- What happens when a persisted file is corrupted or unreadable?

Never silently swallow I/O exceptions.

Define the consistency guarantees explicitly. Distinguish between:
- In-memory consistency.
- Memory-to-disk consistency.
- Persistence across application restarts.
- Crash durability.

Do not claim crash durability merely because files are written successfully.

### 4. Thread-safety requirements

For every public operation, identify its linearization point and the state protected by synchronization.

Pay particular attention to:

- Concurrent put/get/delete operations on the same key.
- Concurrent eviction and disk retrieval.
- Concurrent updates during disk loading.
- Concurrent deletion during disk retrieval.
- Lock ordering and deadlock risks.
- Holding locks during filesystem operations.
- Lock contention and throughput implications.

A single `ReentrantLock` is an acceptable correctness-first baseline when it protects the complete memory/persistence invariant.

Do not introduce multiple locks or a `ReadWriteLock` without demonstrating why the additional complexity is beneficial.

Never assume that a thread-safe collection automatically makes operations across multiple data structures atomic.

### 5. Filesystem design

Use standard JDK filesystem APIs such as:

- `Path`
- `Files`
- `StandardCopyOption`
- `StandardOpenOption`

Requirements:

- Use the storage directory specified by the application.
- Never construct filesystem paths directly from untrusted keys.
- Use a collision-safe key-to-filename strategy.
- Preserve the original key so filename collisions can be detected or avoided.
- Consider temporary files followed by atomic moves where supported.
- Handle missing files and I/O failures explicitly.
- Clean up temporary files after unsuccessful writes.

Do not introduce databases, JPA, Redis or external persistence libraries unless explicitly permitted.

### 6. Required edge-case tests

Include tests for:

1. Basic put/get.
2. Updating an existing key.
3. Deleting an in-memory key.
4. Deleting a persisted key.
5. Correct LRU eviction order.
6. Retrieving an evicted key.
7. Retrieving an evicted key when the cache is full.
8. Updating an evicted key.
9. Deleting an absent key.
10. Capacity of one.
11. Invalid or zero capacity.
12. Empty keys and values, according to the contract.
13. Unicode and special characters.
14. Concurrent updates to the same key.
15. Concurrent reads and writes.
16. Concurrent retrieval of the same persisted key.
17. Disk write failure during eviction.
18. Disk read failure.
19. Deletion racing with retrieval.
20. Restart and recovery, if required by the specification.

Use deterministic concurrency tests with latches or barriers where possible. Add stress tests as supplementary evidence, not as proof of correctness.

### 7. Performance analysis

Report complexity separately for in-memory operations and filesystem operations.

For LRU implementations, assess:

- Average O(1) lookup.
- Average O(1) insertion and update.
- Average O(1) eviction.
- O(value size) disk serialization and writing.
- Filesystem latency and lock contention.

Distinguish measured performance from complexity-based expectations and unverified hypotheses.

### 8. Assessment-specific implementation discipline

For timed coding assessments:

1. Read the complete problem statement and inspect the actual starter files.
2. Preserve all required class names, interfaces, method signatures and visibility.
3. Extract explicit requirements and identify missing assumptions.
4. Prioritize functional correctness before optimization.
5. Implement incrementally and run the supplied tests.
6. Add targeted boundary and concurrency tests.
7. Perform a separate adversarial review before submission.
8. Document shortcuts, limitations and future improvements.

Use only the JDK and dependencies explicitly permitted by the assessment.

Do not introduce Spring, JPA, Redis, distributed caching, virtual threads, custom frameworks or unnecessary abstractions into a standalone Java coding challenge.

Clearly distinguish:
- Explicit assessment requirements.
- Assumptions made due to missing specifications.
- Optional production improvements.

The final implementation should be easy to explain and defend in a senior-engineer code review.

## Required workflow

1. Establish baseline: inspect project instructions, `git status`, relevant diff, Java toolchain, Spring Boot version, build system, tests and intended invariants. Preserve existing unrelated changes. Ask only for essential missing requirements; state assumptions otherwise.
2. Trace data ownership and thread boundaries: requests, singleton Spring beans, executor tasks, callbacks, caches, persistence, transactions, shutdown. Identify shared mutable state and each happens-before relation.
3. Choose simple synchronization with explicit linearization points. Prefer immutable values and confined state. Do not introduce virtual threads, reactive code, new dependencies or caching without justification.
4. Implement focused changes; write unit, interleaving and failure-path tests. See [testing.md](references/testing.md).
5. Run available checks (`./gradlew test`, `./mvnw test`, or repository equivalents), targeted static checks and stress tests where practical. Do not fabricate execution results.
6. **Fresh-eyes gate:** freeze implementation and rationale; if isolated subagent/reviewer is actually available, supply only requirements, diff, invariants and test evidence to it (not the implementer's self-assessment). Otherwise perform an explicitly labeled *same-agent adversarial second pass*: reread diff as hostile reviewer, search for counterexamples, and verify assumptions against code. Never claim reviewer independence without isolation.
7. For each suspected defect, construct a concrete interleaving or failing scenario, verify reachability, and seek a regression test. Correct confirmed defects, rerun checks, and repeat review on changed lines. Do not loop indefinitely: disclose residual risks.
8. Return changed files, behavior, tests actually run, review findings, unresolved assumptions and final status using [review-output.md](references/review-output.md).

## Non-negotiable concurrency audit

Read [concurrency.md](references/concurrency.md) for all shared-state code and [lru-cache.md](references/lru-cache.md) for cache code. Explicitly inspect:

- Check-then-act, read-modify-write, publication, visibility, compound invariants, cancellation, interrupt preservation, lock ordering, `finally` unlock, blocking under locks, callbacks and reentrancy.
- `volatile` is visibility/order, **not** atomic increment. `ConcurrentHashMap` does not automatically make cross-structure invariants atomic. `computeIfAbsent` is not a universal single-flight loader solution.
- Access-ordered `LinkedHashMap.get()` mutates recency: do not classify it as a read-lock-only operation.
- Capacity, replacement vs insertion, eviction identity, null handling, pointer cleanup, and listener invocation outside locks for custom LRU caches.
- Separate correctness defects from throughput hypotheses; quantify performance claims when possible.

## Spring and Java compatibility

Read [spring-java.md](references/spring-java.md) when touching Spring, persistence, executors or Java-version-sensitive APIs. Validate `@Async` proxy boundaries, configured executor limits and rejection, MDC/context propagation, transaction boundaries, bean lifecycle and shutdown. Java 17 cannot use Java 21 virtual threads. Avoid preview APIs unless the project explicitly enables them. For Java 21-23, account for virtual-thread pinning around blocking synchronized regions; Java 25 changes monitor pinning behavior, not lock contention or critical-section safety.

## Other review lenses

- [quality-performance.md](references/quality-performance.md): SOLID, exceptions, resource ownership, security, performance smells, JPA query behavior and allocations.
- [logging.md](references/logging.md): structured SLF4J logging, cardinality, MDC, secrets, noise, async observability.
- [testing.md](references/testing.md): deterministic scheduling, timeouts, JUnit 5, JCStress when installed, benchmarking.

Do not rewrite code solely to satisfy SOLID vocabulary or micro-optimizations. Flag risks with evidence and trade-offs. Prefer explicit bounds and backpressure over unbounded task creation.

## Finding contract

For each actionable finding include **severity** (`CRITICAL`, `WARNING`, `NIT`), **location**, **violated invariant**, **exact feasible thread interleaving** (or `not applicable` for non-concurrency findings), **impact**, **concrete minimal Java fix**, and **test that would fail before the fix**. Distinguish `confirmed`, `likely`, and `needs verification`. Never invent line numbers. If no findings, say that review found none within inspected scope, not that code is proven safe.

## Sources and originality

This skill is an original synthesis. See [sources.md](references/sources.md) for consulted URLs, access limitations and attribution. Do not copy upstream source files or claim upstream endorsement. Verify upstream licenses before redistributing any of their content; this package contains newly written instructions only.
