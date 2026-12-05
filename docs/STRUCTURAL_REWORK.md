# Studyverse structural rework

## Phase 0 — IN PROGRESS (checkpoint H; cutover blocked)
Baseline main: 896b8fa7da688e9f0a215975b524d25ab145ff6b. All three push workflows reported success. Work limited to Phase 0.
- Added offline migration codec and synthetic round-trip/size/incomplete-document tests, and integrated the test into Pages CI (checkpoint A: dc681e241a99820ee6e64ccc046d2ba0547cd28d; codec test and Angular build passed).
- Added atomic REST migration request planner, precondition/readback and current-state recovery export tests (checkpoint B). No request execution or runtime activation. CI must verify B.
- Documented observed legacy fields and access paths, tentative document layout, free-tier constraints, remaining tasks and rollout gates in [DATA_ARCHITECTURE.md](DATA_ARCHITECTURE.md).
- Shared browser runtime adapter is now integrated. No production rules/index/data changes. Existing schema remains authoritative. No destructive operation or billing change.
- Local git clone unavailable (DNS/network restricted); repository read/write through GitHub connector. Isolated JS codec tests passed. Node/Angular/Pages results require checking the checkpoint commit's GitHub Actions run. Firebase access/actual usage and emulator validation not established.
- Next: read DATA_ARCHITECTURE.md, inspect current main and CI, continue checkpoint I (verify exact production Rules deployment and Pages, feature-lazy first hydration and v2 gameplay tests, actual quota/index audit and explicitly authorized gated rollout). Do not repeat checkpoints A/B/C/D/E/F/G/H or start Phase 1 until Phase 0 gates are satisfied. If a chat ends, resume from actual main; this file is the handoff.
- Phases 1–8: open, dependent on Phase 0.

## Commit verification
This document is committed together with the checkpoint; use git log or GitHub commit history to obtain its SHA and associated workflow results (a commit cannot contain its own SHA).

Checkpoint C: browser codec and shared REST layer wired into Angular and standalone entry points. Legacy contract retained; v2 runtime gated by existing root marker and still inaccessible under production rules. Test bootstrap loads the shared adapter. Verify CI before cutover. No automatic migration.

Checkpoint D: candidate rules/indexes/emulator workflow, revision-aware migration/new-account/recovery planner, compatible rank readers. Candidate only, no production deployment or schema changes. Checkpoint B Pages succeeded; checkpoint C Angular and existing regression tests passed before mobile browser step. Check D's actual workflow results. No paid services enabled. Activation still blocked by actual production quota/authorization, emulator/rollback and client integration gates.

Checkpoint E: guarded browser migration/fresh creation, shared planner, independent notice reads/writes, REST mock regression suite, candidate Rules RE2 fix. No migration activation. Production config explicitly false. Candidate Rules and indexes are separate from deployed firebase.json. C Pages and MathsVerse succeeded, D rank workflow succeeded; D first candidate emulator failed RE2 compilation, fixed here. Check E CI and emulator independently. Do not claim Phase 0 complete until all source-prompt gates are satisfied.

Checkpoint F: owner-scoped revision cache, session-change guards, targeted notice cache, incremental public rank sync (manual full backfill), quota operation estimates and mock regression tests. Candidate Rules emulator passed at df59dab0297dc718fc7d525e4d934b32f661a53f (run 47522959480). D Pages and rank sync succeeded. At checkpoint F, production Rules and migration controls remained unchanged; migrationV2 false. Check new CI and actual production permission/usage before enabling anything.

Checkpoint G: deterministic byte-bounded segment fallback for large learning/companion/season/activity/legacy domains, shared codec and rank compatibility, candidate Rules and index exemption, synthetic and emulator test definitions. F candidate emulator, MathsVerse and production incremental rank workflow passed; F Pages Angular build passed, mobile/Pages still verify final status. Direct Firebase admin connection, actual quotas, indexes, first-login lazy hydration, full gameplay regression on v2 and real migration activation remain open. No user data or billing changes.

Checkpoint H: G candidate emulator, migration codec/REST tests, Angular build and production rank sync succeeded. Promote the emulator-tested owner-scoped v2 Rules to the existing dedicated WIF Rules deployment pipeline; test exact production Rules before publishing. No control documents or schema activation, config false. Verify the H workflow's actual deploy job. Harden rank child path validation. Actual Firebase plan/usage, index inventory, feature-lazy initial hydration, full v2 gameplay and authorized production cutover remain blockers. Phase 1 must not be started as if Phase 0 were complete.
