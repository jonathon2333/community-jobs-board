# Changes

## v0.3.1 — 2026-12-27 (private candidate; approval pending)
- Validate persisted schema and normalized records before any read, backup, refresh or report. Fail closed without exposing unexpected fields or treating corrupt records as valid.
- Reject impossible date rollovers and invalid merged snapshots before commit; preserve prior bytes. Explicit public record allowlist.
- Actual local HTTP baseline/candidate comparison, old-version backup restore, 8 new tests with all 25 prior tests retained; no new dependency, schema migration or live board change.

## v0.3.0 — 2026-12-24
Public connection inventory and offline local readiness checker: 25 tests. Earlier versions are retained in Git and documented in docs/QA.md.
