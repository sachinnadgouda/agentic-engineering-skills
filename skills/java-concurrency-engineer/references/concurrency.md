# Concurrency audit playbook

## Model before judging
Identify shared objects, owner threads, allowed transitions, linearization points, lock graph, memory visibility and cancellation policy. For each operation ask what other operations can run between its reads and writes.

## Failure probes
- **Atomicity:** `containsKey` followed by `put`, counters, check-then-close, double initialization, compound updates across maps/lists; assess atomic map APIs and their callback semantics.
- **Visibility:** non-final fields escaping constructors, unsafely published lazy singletons, stale stop flags, mutable objects stored in concurrent collections. `volatile` does not protect compound invariants.
- **Locks:** inconsistent order, missing `finally`, callbacks under locks, I/O or future waits under locks, unfair starvation, reentrant lock surprises, lock upgrades, condition loops not guarded by `while`.
- **Executors:** unbounded queues, missing rejection handling, thread pool starvation, nested waits on same bounded executor, leaks from non-closed pools, interruption swallowed, task exceptions silently lost.
- **Futures:** cancellation not propagated, exceptional completion ignored, default common pool accidentally used for blocking I/O, completion chains executing inline, timeout only on caller but not work.
- **Virtual threads:** use for high-concurrency blocking I/O where appropriate, not as CPU acceleration; bound downstream connections, requests and rate limits. Account for version-specific pinning and `ThreadLocal` memory footprint.
- **Liveness:** cyclic wait-for graph, resource starvation, infinite retry, livelock; specify precise thread order to demonstrate.

## Fix selection
Choose immutable snapshots or thread confinement first, then atomic primitives for independent values, then a single explicit lock for multi-field invariants. Use `ReadWriteLock` only if read paths are truly mutation-free. Document lock ownership, lifecycle and callback rules.

## Example: lost increment
```java
private final AtomicInteger count = new AtomicInteger();
public int increment() { return count.incrementAndGet(); }
```
Two threads can both read `count == 0` and both write `1` when using a plain or volatile integer. The atomic operation prevents this lost update; it does not make related fields atomic.
