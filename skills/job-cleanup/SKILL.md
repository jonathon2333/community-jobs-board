---
name: job-cleanup
description: Reconcile existing listings against official employer evidence, conservative expiry and current visibility.
---
# Clean up
Pin current catalog revision and approved sources. Reopen exact requisition/title/location and active Apply on the employer route. Record checkedAt and observed result. OPEN needs matching source/Apply; CLOSED needs exact identity and explicit closure; UNCERTAIN for ambiguity or generic fallback. Use known expiry with timezone, never infer year/time. Missing feed entry is not closure. Keep all uncertain rows; stale/closed/expired/uncertain are hidden by the board but retained. Use source-specific stable IDs; prohibit destructive deletions. Prepare reviewed observations, verify exact identity and reconcile counts. Do not import or publish until approved by owner scope. After refresh independently check public page and query result; provider acceptance alone is not public proof. Stop on ambiguous or partial source data, failed destination, or conflicting version.
