---
name: job-refresh
description: Safely refresh an existing job board from reviewed local feeds, record exact completion evidence and hold on failure.
---
# Refresh
Read README, existing tracker, config, last stop, and current catalog before work. Check required permissions, source rights and owner-approved write scope. Use `npm run automate:refresh` with explicit private non-demo config and data path. It reads all configured reviewed JSON feeds, retains a timestamped before-image if present, runs atomic import and verifies local readback. On HOLD, inspect receipt; no blind retry, delete lock or assume successful public deployment. Keep one writer; configure one scheduler only after local test and recovery. Independently check served visitor page and exact listing/Apply path before any public delivery claim. Check offline backup through a separate isolated restore, not merely copy. Record run ID, source/version, expected vs observed, backup vs restore, next owner/action and blocker. A no-change with evidence is valid. Never send externally or publish without authority.
