# Review response contract

## Summary
- Scope and assumptions; implementation changes and public behavior.
- Fresh-eyes mode: `isolated reviewer` (only when actually used) or `same-agent adversarial second pass`.
- Findings count by severity and confidence.

## Findings (highest severity first)
For each: `ID | CRITICAL/WARNING/NIT | confirmed/likely/needs verification | file:line or symbol`.
Explain violated invariant, **feasible exact thread interleaving** (T1/T2 ordered steps) or `not applicable`, consequence, minimal Java code fix and regression test. Do not label speculative scheduling as confirmed.

## Verification
Report actual commands, exit codes and test counts if available. State `not run` and why otherwise. Separate review results from execution results.

## Residual risks
List missing integration environments, load tests, external service semantics, and any unverified assumptions. If none found, state `No actionable findings in inspected scope; thread safety is not formally proven.`
