# Java / Spring Boot review

- Detect actual Java toolchain and Spring Boot major version before selecting APIs. Preserve Java 17 compatibility unless project opts into newer language/runtime features.
- `@Async` generally needs proxy interception: check `@EnableAsync`/autoconfiguration, self-invocation, visibility, proxy type, qualified executor, exception observation and context propagation. Prefer separate injected services to self-proxy hacks.
- Configure thread pool core/max size, bounded queue, named threads, rejection/backpressure, graceful shutdown, and metrics according to workload. Do not prescribe arbitrary pool sizes.
- `@Transactional` depends on Spring proxy boundaries; async work does not inherit caller transaction or thread-local context automatically. Explicitly define transactional work in async worker.
- Do not hold database transactions across slow remote I/O. For JPA, check lazy loading after async boundary, N+1, connection pool saturation, optimistic locking and transaction isolation.
- `CompletableFuture` without explicit executor may run on common pool; inspect blocking work and exception handling. `join()` inside same bounded executor can deadlock through starvation.
- Java 21+ virtual threads: cap downstream concurrency even when thread creation is cheap. Avoid assuming ThreadLocal/MDC/transaction propagation; explicitly establish propagation strategy. Java 21-23 monitor pinning differs from Java 25 behavior.
- Preview structured concurrency APIs differ by JDK; never supply preview-only code as stable production code without checking exact version and flags.
- Keep Spring singleton services stateless or make shared state explicitly synchronized; request scope does not automatically protect referenced singleton objects.
