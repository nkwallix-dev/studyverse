# Studyverse architecture

## Current boundaries

The Angular app is a standalone single-page application. `app.ts` is still the
composition root and currently owns view selection, local profile state,
authentication orchestration, shop selectors, rewards, Kenny's season, and
trainer bridges. The feature extraction is ongoing; see [roadmap.md](roadmap.md).

| Area | Current owner | Data boundary |
| --- | --- | --- |
| Shell and navigation | `src/app/layout/`, `app.routes.ts`, root projection | Angular hash routes; `layout/page-routes.ts` projects independent `View` values |
| Dino Designer | `features/dinoverse/dino-designer/` | Inputs are current skin, level, availability and choices; outputs request navigation or a skin selection |
| Kenny rewards | `features/dinoverse/rewards/` | Overview and pool popup receive effective odds, catalog tiers and owned IDs; only request opening/closing the popup |
| Kenny season | `dino-season.ts` and orchestration in `app.ts` | `profile.dinoSeasons['kenny-2026']`; keep saved IDs and odds stable |
| Shop and inventory | `shop-items.ts`, `legacy-owned-items.ts`, selectors in `app.ts` | Stored inventory is an array of unchanged item IDs |
| Inventory view | `features/inventory/` | Receives filtered cards and label options; emits filter, preview, equipment and shop-navigation requests |
| Cosmetics imagery | `cosmetic-assets.ts`, `cosmetic-icon.component.ts`, `cosmetic-art.component.ts` | Pure display mapping; no migration of stored values |
| Authentication and cloud | `cloud.ts`, orchestration in `app.ts` | Existing Firebase Auth/Firestore documents and local backup format |
| Trainers and achievements | `trainer-registry.ts`, trainer bridges in `app.ts` | Per-verse saves, claimed rewards and XP |
| Standalone learning worlds | `public/nawi`, `public/dsai`, `public/pos`, `public/daily`, `public/kennyverse` | Shared profile bridge and trainer save keys |

The Dino Designer is a presentation component: its events call the existing
parent methods. `setKennySkin` still checks ownership and saves through the
existing path. Its portrait helper only chooses an image URL; sprite animation
and reward odds remain in the existing code.

The Kenny reward overview and prize popup use typed display inputs. `app.ts`
still computes effective chances and ownership from the existing season and
profile; the components never draw a prize, change a balance or write a save.
The two separately positioned completion notices for ordinary season items
and Zebra remain in the pool popup template.

The inventory view receives already-filtered cards and collection/category
options. Filter events update the existing parent fields; equipment requests
still call `buyOrEquip`, which owns the existing equip, token and save rules.
The component neither persists a profile nor interprets legacy item IDs.

## State and compatibility

`app.ts` loads `studyverse_profile_v1`, upgrades legacy saves, hydrates the
cloud snapshot, and serializes the same `Profile` shape. `cloud.ts` handles
Firebase requests and public friend cards. `trainer-registry.ts` identifies
learning worlds and save keys. During extraction, preserve the order of cloud
hydration, bridge consumption, local writes and queued remote saves. Do not
change Firebase rules or profile serialization as part of presentation work.

New shop items go into `shop-items.ts` with the existing ID and requirement
conventions. New Kenny skins require separate `kenny_skin_*` and
`kenny_avatar_*` IDs plus their own portrait and idle/feed sprite assets. New
learning worlds require a trainer registry entry and deployable `public/` path.

## Styles and generated CSS

The checked-in source has about 2,125 lines in `src/styles.scss` and 630 lines
in `src/app/app.scss` at the start of this refactor. Angular emits a minified,
one-line `styles-*.css` bundle of about 168 KB. Large DevTools line counts or
very long displayed lines are generated output, not another handwritten CSS
source. The real debt is the source cascade: global selectors, repeated
responsive overrides and feature rules dispersed across `styles.scss`.

The designer stylesheet currently repeats a few shell UI primitives that
Angular's view encapsulation cannot inherit (`.btn`, `.eyebrow`, `.page-title`).
Its established feature selectors stay global for the first extraction so their
scope and order remain identical. Consolidating those primitives and moving
feature rules are separate visual-regression-checked steps. Global theme selectors, animation
keyframes and CSS affecting the shell must remain shared where appropriate.

## Local verification and release

Use `npm run format` to format TypeScript, Angular templates and SCSS in
`src/app/features` with the root Prettier configuration. The pull request
workflow runs `npm run format:check` for that directory. As existing shell
code moves into features, the check covers the extracted source. Build
output and standalone assets under `public/` are outside this glob.

Use `npm ci` for a fresh checkout, then `npm test -- --watch=false` and
`npm run build -- --base-href /studyverse/ --output-path dist/site`.
The static regression scripts in `scripts/` cover economy, saves, profiles,
learning worlds and Kenny. `node scripts/test-mobile-layout.cjs` uses a real
browser at 320, 390, 768 and desktop widths (install its Playwright driver
when needed). GitHub Actions runs these checks for the PR; only merge after
they pass. A push to `main` runs `.github/workflows/deploy.yml`, builds with
`/studyverse/`, injects the Firebase web config into the Pages artifact,
checks mobile layouts again, and publishes GitHub Pages. Verify that run and
the live page before starting the next extraction.

## Structural rework target boundaries

The permanent navigation order is Dashboard, Lernwelten, Item-Shop, Spind, Begleiter. Season is a separate contextual access point below desktop navigation and in the mobile topbar, and profile/community/notifications live in the topbar. The authoritative route model is `layout/page-routes.ts`; the root still projects legacy feature markup, but no shopTab controller remains. The standalone trainers and embedded Kenny panels retain their public URLs. Feature extraction is staged rather than a big-bang rewrite.

| Target module | Responsibility / existing owner |
| --- | --- |
| core | Authentication, Firestore v2 shared transport, profile/economy; currently cloud.ts, shared/firestore-data.js and root orchestration; do not create a second store |
| layout | Sidebar, Topbar, route model and shell styles; extracted in Phase 1 |
| features/dashboard | Entry and next actions (Phase 6) |
| features/learning | Permanent learning worlds and chapter selection (Phase 7), existing trainer registry |
| features/shop | Player-cosmetic catalog and purchase, no season/companion routing |
| features/locker | Player-cosmetic loadout; existing inventory component, temporary companion equipment adapter until Phase 5 |
| features/seasons | Independent season route, current Kenny season adapter; dynamic catalog in Phase 2 |
| features/companions | Hub, character detail, skins, equipment, achievements; reuse existing designer/equipment (Phase 3) |
| features/gameplay | Companion play entry, existing expedition and standalone Kennyverse; missions/research in Phase 4 |
| features/profile, features/community | Account, achievements, settings, public directory; existing root views |
| shared | UI/cosmetic renderers, models and common styles; consolidation in Phase 8 |

No duplicate global state or Firebase migration is part of Phase 1. See [STRUCTURAL_REWORK.md](../STRUCTURAL_REWORK.md) for the phase handoff.
