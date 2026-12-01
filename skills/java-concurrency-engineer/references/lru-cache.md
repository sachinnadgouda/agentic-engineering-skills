# LRU cache correctness contract

Before implementation, define capacity semantics (including zero), null policy, replacement behavior, eviction order, loader behavior, and listener guarantees.

## Invariants
1. Every live map entry corresponds to exactly one recency node, and vice versa.
2. Nodes have consistent `prev`/`next` links; head is most recent and tail least recent (or document inverse).
3. `0 <= size <= capacity` after every completed public operation.
4. Each `get` hit and `put` update changes recency at a well-defined linearization point.
5. Removal and eviction cannot leave a stale map reference or orphaned node.
6. A replacement must not count as a new entry or evict another key unless contract explicitly requires it.
7. No listener or user loader executes under an internal lock unless justified and reentrancy-safe.

## Review interleavings
- T1 finds a node in map; T2 evicts it; T1 promotes detached node: verify synchronization or revalidation.
- T1 inserts into map; T2 evicts from list before T1 links node: detect cross-structure inconsistency.
- T1 `get(k)` updates access-order map while T2 iterates or evicts: `get` is a write in access-order `LinkedHashMap`.
- T1 and T2 both miss same key: establish whether duplicate expensive loads are acceptable and whether loader blocks unrelated keys.
- Listener calls cache recursively or waits for a thread that needs cache lock: ensure callback executes after releasing lock.

## Safe baseline for small caches
```java
public final class BoundedLru<K, V> {
    private final int capacity;
    private final java.util.LinkedHashMap<K, V> entries =
        new java.util.LinkedHashMap<>(16, 0.75f, true);

    public BoundedLru(int capacity) {
        if (capacity < 0) throw new IllegalArgumentException("capacity");
        this.capacity = capacity;
    }

    public synchronized V get(K key) { return entries.get(key); }

    public synchronized void put(K key, V value) {
        java.util.Objects.requireNonNull(key);
        java.util.Objects.requireNonNull(value);
        if (capacity == 0) return;
        entries.put(key, value);
        if (entries.size() > capacity) {
            K eldest = entries.keySet().iterator().next();
            entries.remove(eldest);
        }
    }

    public synchronized int size() { return entries.size(); }
}
```
This is a coarse-lock baseline, not a loader, expiry, listener or high-throughput cache. Iteration over internal entries must remain locked; do not expose mutable internals. For production caches, assess established libraries before building custom pointer structures.
