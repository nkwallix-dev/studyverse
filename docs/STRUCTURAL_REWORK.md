# Studyverse structural rework

## Phase 0 — IN PROGRESS (checkpoint B; cutover blocked)
Baseline main: 896b8fa7da688e9f0a215975b524d25ab145ff6b. All three push workflows reported success. Work limited to Phase 0.
- Added offline migration codec and synthetic round-trip/size/incomplete-document tests, and integrated the test into Pages CI (checkpoint A: dc681e241a99820ee6e64ccc046d2ba0547cd28d; codec test and Angular build passed).
- Added atomic REST migration request planner, precondition/readback and current-state recovery export tests (checkpoint B). No request execution or runtime activation. CI must verify B.
- Documented observed legacy fields and access paths, tentative document layout, free-tier constraints, remaining tasks and rollout gates in [DATA_ARCHITECTURE.md](DATA_ARCHITECTURE.md).
- No runtime/rules/index/production data changes. Existing schema remains authoritative. No destructive operation or billing change.
- Local git clone unavailable (DNS/network restricted); repository read/write through GitHub connector. Isolated JS codec tests passed. Node/Angular/Pages results require checking the checkpoint commit's GitHub Actions run. Firebase access/actual usage and emulator validation not established.
- Next: read DATA_ARCHITECTURE.md, inspect current main and CI, continue checkpoint C (shared adapter + full data-flow audit, candidate Rules and emulator migration, integrated rollback). Do not repeat checkpoints A/B or start Phase 1 until Phase 0 gates are satisfied. If a chat ends, resume from actual main; this file is the handoff.
- Phases 1–8: open, dependent on Phase 0.

## Commit verification
This document is committed together with the checkpoint; use git log or GitHub commit history to obtain its SHA and associated workflow results (a commit cannot contain its own SHA).
