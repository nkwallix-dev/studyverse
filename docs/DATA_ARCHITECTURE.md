# Firestore data architecture — Phase 0, checkpoint B

Status: **in progress; production cutover blocked**. No production data, rules, auth, billing or client runtime changed. This checkpoint introduces an executable, offline, reversible migration codec and a CI test; it is not an active migration.

Baseline: 896b8fa7da688e9f0a215975b524d25ab145ff6b, Deploy Studyverse / Verify global cosmetics and navigation / Verify MathsVerse SA1 all successful.

## Observed legacy paths and responsibilities

| Existing location | Actual behavior | Candidate destination |
| --- | --- | --- |
| users/{uid}.profile (JSON string), updatedAt | Angular cloud.ts load/save; public/shared/cloud-progress.js upload and notice sync. CAS via updateTime; both write whole profile | Keep as authoritative legacy until safe cutover |
| profile.xp, tokens, claimedLevels, achievementTokenClaims | app.ts economy/reward claims | state/wallet; atomic with affected domain |
| profile.nickname, customSubjects, legacyImportedAt | profile & custom subjects | state/profile |
| inventory, shopDropMigrationV1, christmas2026Granted, kennyWonItems, kennySharpRefundedIds | ownership and grants/refunds | state/inventory; preserve markers and ownership |
| equipped | player cosmetics plus current dinoSkin compatibility slot | state/loadout; separation in later phase |
| rewardSeen, rewardQueue, rewardBatchTotal, rewardBatchPosition, christmas2026PopupSeen | reward presentation state | state/rewards |
| activity | profile history | state/activity; future bounded partitions |
| notifications, notificationOwner, noticeBackfillV1 | Angular and standalone owner-scoped merge, dedupe, fit | state/notices; later bounded notification pages |
| companions, companionOwnerUid, kennyTutorialSeen | current Kenny run receipts, pickup union, equipment timestamps; not a map by companion | companions/kenny-2026; later receipt segmentation |
| dinoSeasons | keyed event state, independent of permanent companions | seasons/id-{encoded stable ID} |
| trainers and profile.trainerSaves | duplicate snapshots, app.ts cloudSnapshot and standalone snapshot; conflicting values must not silently collapse | learning/id-{encoded stable ID}; single value if identical; keep both if divergent |
| chemverseSave | older fallback | state/legacy-learning |
| daily, bridge, version and unknown envelope fields | daily reward and trainer XP bridge, preserve original meaning | state/envelope |
| unknown profile fields | future or historical fields | state/legacy-extra, never discard |
| publicProfiles/{uid} | signed-in directory, safe social fields; historical level immutable by client | unchanged |
| verifiedProfiles/{uid} | admin-only writes, verified ranking | unchanged |
| accountNotices/{uid}, accountNoticeAcks/{uid} | admin-only moderation, own ack | unchanged |

Local keys: studyverse_profile_v1, studyverse_cloud_session_v1, studyverse_trainer_launch_v2, studyverse_shared_daily_v1, per-trainer registry save keys, restore/archive and pending equipment buffers. Do not upload session tokens or archives; codec input must be the existing CloudSnapshot, not raw localStorage.

The Angular bootstrap loads the entire snapshot before allowing writes, and queues another save after hydration. Standalone trainer uploads and notice reads/writes read the whole users document and conditional PATCH it. Existing cloud.ts special save modes preserve companion unions, owner-filtered notices and skin-only updates; app.ts preserves pending trainer bridge and pending equipment. Preserve all of these semantics. Public directory currently pages up to 50*100 entries; no client-supplied verified XP. Audit additional trainer, admin scripts and local import/save paths before cutover.

## Executable checkpoint

scripts/firestore-snapshot-v2.cjs provides splitSnapshot, joinSnapshot, measure. It produces a deterministic map of relative document paths -> canonical JSON payload strings. state/manifest enumerates expected paths; it is an offline completeness manifest, NOT an authoritative schemaVersion marker. Unknown fields, distinct mirror values, absent vs empty maps, IDs, reward claims and legacy data round-trip. No reward logic runs. Oversize (>400,000 UTF-8 payload bytes) or invalid input throws; do not truncate. This conservative guard is not an exact Firestore document-size calculator. No automatic subdivision yet. Equal trainer copies are deduplicated. The codec is not imported by the live app.

Test: node scripts/test-firestore-snapshot-v2.cjs. Synthetic fixture metrics: legacy JSON 324860 bytes, split payload total 163304 bytes, 14 documents, largest 162115 bytes. Excludes REST envelope, Firestore field/path and index overhead. No actual user profile was read. Node execution and browser build belong to CI; the same codec/test logic was exercised in an isolated JS environment before commit.

## Quota and cutover constraints

Official https://firebase.google.com/docs/firestore/quotas and https://firebase.google.com/docs/firestore/pricing: free Standard quota 1 GiB storage, 50k reads / 20k writes / 20k deletes daily; 1 MiB maximum document. Production plan/usage not accessible here. A legacy save is one read + one write before retries, regardless of bytes; reading all split docs on every login/save would increase operation count. Target a small cached shell, lazy domain reads, only changed writes. A wallet+inventory purchase requires at least two document writes; a trainer save should touch its trainer and required reward/bridge docs only; no permanent dual writes. Initial staging adds one legacy read, one write per staged doc, verification reads and cutover marker; quantify against actual console usage before activation. Add index exemptions for unqueried large payloads when implementing schema. No paid backup, billing or scheduled services.

Root firestore.rules and firebase/firestore.rules are identical in the baseline and deny unlisted paths. .github/workflows/firebase-rules.yml auto-deploys rules on main via OIDC, so do not edit production rule files until compatibility and authorization are checked. Candidate rule tests must cover foreign UID, unauthenticated access, malformed fields, immutable cutover and old-client writes. Existing workflow only compiles rules; add actual emulator assertions. Verified ranks and moderation must remain protected.

## Atomic migration request planner (checkpoint B)

`scripts/firestore-migration-plan.cjs` builds, but never sends, a Firestore REST atomic commit request. New relative documents are create-only (`exists:false`); the root marker `schemaVersion:2` is the final write in the same commit, conditional on the source's exact `updateTime`. The old JSON and timestamp are untouched. A stale legacy read or existing child must abort the complete request. Caps: 100 writes and 4 MiB JSON request; oversized profiles fail closed, not partially migrate. Root fields other than the observed legacy contract require manual review. Readback validates owner path, unique children, schema and exact payloads against the initial plan. Already-versioned roots are not remigrated. Recovery export reconstructs *current* v2 values from all children. It does not activate reverse cutover. Tests simulate atomic preconditions; real Firestore emulator and rule tests remain mandatory. No production transport invokes this planner.

Rules still deny v2 paths and reject the marker, so the planned request cannot succeed under the current rules. A tested candidate ruleset must make v1→v2 an owner-only atomic transition and reject all legacy writes after transition; do not activate that ruleset until clients, recovery and release gates are ready. The manifest is a completeness check, not an authorization boundary. Payload strings are owner-controlled and not verified economy data.

## Required next checkpoint (not done)

1. Complete all writer/reader matrix including standalone scripts, admin level sync and offline import. Decide bounded partitioning of large histories and receipt maps; benchmark all real-shaped synthetic flows.
2. Implement shared REST adapter, version checks, owner-scoped cache and per-domain read/write/atomic operations for both clients. Preserve existing behavior and never save unloaded defaults. Test retries, UID changes, offline and reward idempotency.
3. Integrate the offline atomic planner with a shared authenticated REST adapter and candidate emulator-tested Rules; atomically switch only with a rule-enforced legacy write lock and durable manifest. Never use a client-set marker to unlock another UID. New clients must support both versions until cutover. Old tabs must fail safely after cutover. No automatic active migration in this checkpoint.
4. Implement and test reverse migration/recovery preserving *post-cutover* changes, not merely restoring stale legacy data. Keep the old document and do not delete any production data.
5. Verify production authorization, quota, emulator suite and compatible release order before enabling v2. A green Pages deployment alone does not establish a successful migration. Phase 1 must not proceed as if Phase 0 were complete.

## Checkpoint C — shared browser transport

Angular and all existing standalone HTML entry points now load public/shared/firestore-data.js, sharing the codec and legacy REST reads/CAS writes. The v2 adapter reads and validates the manifest and child documents, checks root revision after reading, writes only changed child documents, and atomically increments a root revision with a compare-and-swap precondition. Legacy remains the active schema. A three-way merge rejects overlapping concurrent changes rather than silently replacing unrelated fields; companion and notification merge semantics remain separate. Existing Angular startup still hydrates the entire save, so this is a compatibility facade, NOT yet lazy feature hydration. V2 reads use bounded groups of eight requests, at most 99 children; later calls mask the frozen legacy payload. The v2 marker/revision and child Rules must be coordinated with the planner and emulator before activation. No production rules changed.

## Checkpoint D — candidate Security Rules, revision protocol, rank readers

Candidate `firebase/firestore-v2.candidate.rules` and `firebase/firestore-v2.indexes.json` are deliberately NOT referenced by production firebase.json. The separate emulator-only workflow installs test tools in CI without production credentials. Owner reads, allowed relative paths, strict root/part fields, revision increment and atomic child-write gate, frozen legacy backup and old-client lock are enforced by the candidate. Root+parts new-account and existing-account batches, v2 readback, rollback plan and negative rules cases have test coverage definitions. Do not confuse SDK batch simulation or candidate emulator success with deployment. Security rules cannot verify the semantic JSON content, the completeness of arbitrary owner-created manifests, or client-authoritative economy rewards. Real migration must use the validated codec/planner and fail closed. Candidate index exemptions suppress indexing of unqueried large payloads; do not deploy without reviewing existing indexes. No actual user data copied.

The planner now creates revision 0 in the same commit, supports brand-new roots without a legacy backup, and provides an offline privileged reverse-cutover CAS request plus secure-export inputs (retain v2 children; manual cleanup is out of scope). Client rules reject reverse cutover; no admin data mutation executed. The existing public rank script now detects v2 and reads wallet + envelope + relevant trainer, uses full reconstruction only for missing showcase/card and verifies the root updateTime. Existing scheduled rank-sync cadence remains unchanged, so actual quota measurement is still a rollout blocker. Optional functions source no longer treats a frozen v2 backup as authoritative; **do not deploy Functions** or enable billing. Determine whether any older function is already deployed before cutover.

## Checkpoint E — guarded runtime migration and targeted notices

One shared planner is now used by browser and offline tools. Angular load invokes migration only when both the generated config `migrationV2:true` and admin-controlled `schemaMigrations/v2.enabled` permit it; existing users also require `allowExisting:true` or their own admin-created `migrationApprovals/{uid}.approved:true`. Fresh accounts require `allowNew:true`. Candidate Rules independently enforce those permissions; signed-in clients cannot create or modify the controls. Both gates are closed in production: tracked config false, production Rules unchanged. Versioned accounts remain readable/writable even when future migration gates close. Legacy tabs are rejected by the candidate revision lock after cutover. No client-side bulk migration or production user data access performed.

Notice history reads/writes use only state/notices, manifest and root revision when versioned; Angular and standalone clients share the operation. Ordinary v2 compatibility hydration still reads all listed domains and validates root consistency; further feature-lazy hydration is an open requirement, not implemented. Shared adapter test models REST atomic commit, revision conflicts, migration controls, fresh accounts, unrelated-doc writes, UID switch and targeted notices. The first candidate emulator job failed at Rules compilation (RE2 repeat range); corrected pattern with explicit size guard and updated emulator runner to Node 24. Await the actual new emulator result. Normal v1 production behavior unchanged.

## Checkpoint F — quota-aware cache and incremental ranking

Versioned reads cache a validated complete snapshot in memory by UID endpoint; only the root metadata/revision is fetched if unchanged. Returned values are deep copies. Successful v2 commit writeResults update the cache; missing metadata invalidates it. Logout/account change clears all caches, and standalone uploads reject an account switch until reload. Notification updates retain their independent cold-read path and use a cached domain when available. Legacy saves keep their existing document count and size guard; v2 does not trim notifications merely because other domains are large.

The existing two-offset scheduled full rank scans were replaced with one five-minute incremental query against updatedAt, using the previous successful workflow's start timestamp minus ten minutes as overlap; manual workflow_dispatch retains full backfill. This eliminates routine scans of inactive accounts. The legacy timestamp is client-clock based; anomalous clocks/missing fields may require manual backfill. Scheduled query caps at 1,000 users per run and fails rather than silently advancing an incomplete cursor. GitHub Actions uses its normal read-only token for checkpoint discovery; existing rank OIDC scope unchanged. No new paid service.

Approximate private document operations (excluding public cards, rule-dependent reads, retries, index reads and admin scans): legacy ordinary save = 1 read + 1 write; v2 cold load N+2 reads for N child docs; cached ordinary save = 1 root metadata read + k changed child writes + 1 revision write (zero writes for unchanged snapshot); cold notice read = 4 reads, cached notice read = 1 read; notice write = 1 child + 1 revision, plus manifest if first creation. Migration adds control/approval reads, N child writes + 1 root write and N+2 verification reads. Real quota/billing and actual user count/size remain unavailable; free-tier daily limits and actual usage must be checked before activation. Feature-lazy first login, bounded receipt/history partitioning and full production migration still open. No schema activation performed.

## Checkpoint G — bounded oversized domains

Oversized learning, season, companion, activity and opaque legacy domains now use deterministic `segments/id-{encoded domain}-part-{index}` child documents. The logical parent holds a segment count; the manifest lists exact segment paths. Each raw UTF-8 payload remains at most 400,000 bytes, including astral Unicode. Reconstruction validates segment identities, missing/duplicate paths and exact canonical re-splitting. Small domains retain their original format. Large unrelated wallet/loadout/inventory/notice/envelope payloads still fail closed rather than silently truncate; these are expected to be bounded by application semantics and should be audited on actual profiles. Generic chunks are a compatibility fallback, not an optimal queryable per-receipt model. Atomic requests remain capped at 100 writes/4 MiB, and the codec now caps the complete manifest at 99 child documents. Rank projection decodes segmented trainer state only when required. Candidate Rules and indexes include segment paths, and mock plus emulator fixtures cover large Unicode payloads. Production migration remains disabled.
