# Bounded Disk-Backed Key-Value Stores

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
