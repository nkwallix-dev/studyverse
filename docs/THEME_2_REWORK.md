# Studyverse Theme 2.0 — Phase 1/5
Status: Phase 1 CI and Pages passed (796a452, run 48502068786); visual review limited. Phase 2 implementation checkpoint, CI and design approval pending. Baseline: `cf5088979a291c268fbf2fc3299b6e30a0f43a62` (Pages run 48495691322 success; MathsVerse 48495691181 success).
## Contract
Theme owns geometry, surface/material, palette, static decorative detail, UI controls/progress/scrollbars. Frame is independent contour decoration. Background/atmosphere, effect, font, avatar, banner, title remain independently equipped. No storage, economy, account, routes, or learning data changes.
## Inventory (actual shop catalog, including quoted JSON entries)
| Slot | Item | ID | Equip | Legacy renderer |
|---|---|---|---|---|
| theme | Cyber Grid | `net_theme` | `net_theme` | Angular CSS / Verse CSS |
| frame | Datenpaket-Rahmen | `net_packet_frame` | `net_packet_frame` | Angular CSS / Verse CSS |
| theme | Amber Terminal | `web_theme` | `web_theme` | Angular CSS / Verse CSS |
| frame | Code Brackets | `web_brackets` | `web_brackets` | Angular CSS / Verse CSS |
| theme | Zuckerstange | `christmas_candy` | `christmas_candy` | Angular CSS / Verse CSS |
| frame | Eiszapfen | `christmas_icicles` | `christmas_icicles` | Angular CSS / Verse CSS |
| theme | Toxic Neon | `neon` | `neon` | Angular CSS / Verse CSS |
| theme | Lehrer-Pizza | `pizza` | `pizza` | Angular CSS / Verse CSS |
| theme | Galaxy | `cosmic` | `cosmic` | Angular CSS / Verse CSS |
| theme | 1987 Arcade | `arcade` | `arcade` | Angular CSS / Verse CSS |
| theme | Reaktor-Kern | `lava` | `lava` | Angular CSS / Verse CSS |
| theme | Absolute Null | `frost` | `frost` | Angular CSS / Verse CSS |
| theme | Kawaii | `sakura` | `sakura` | Angular CSS / Verse CSS |
| theme | Matrix.EXE | `matrix` | `matrix` | Angular CSS / Verse CSS |
| theme | Vaporwave Sunset | `sunset` | `sunset` | Angular CSS / Verse CSS |
| theme | Professor Papier | `paper` | `paper` | Angular CSS / Verse CSS |
| theme | Holo-Labor | `hologram` | `hologram` | Angular CSS / Verse CSS |
| theme | Blaupausen-Design | `blueprint` | `blueprint` | Angular CSS / Verse CSS |
| frame | Neon-Rahmen | `glow` | `glow` | Angular CSS / Verse CSS |
| frame | Goldrand | `goldframe` | `gold` | Angular CSS / Verse CSS |
| frame | Pixel-Ecken | `pixel` | `pixel` | Angular CSS / Verse CSS |
| frame | Skriptum-Style | `dashed` | `dashed` | Angular CSS / Verse CSS |
| frame | Regenbogenprisma | `prism` | `prism` | Angular CSS / Verse CSS |
| frame | Legenden-Rahmen | `legend` | `legend` | Angular CSS / Verse CSS |
| frame | Gefahrenklasse X | `chem_safety` | `safety` | Angular CSS / Verse CSS |
| theme | Neural Core | `dsai_neural` | `dsai_neural` | Angular CSS / Verse CSS |
| theme | Terminal Noir | `dsai_terminal` | `dsai_terminal` | Angular CSS / Verse CSS |
| frame | DataFrame-Rahmen | `dsai_dataframe` | `dataframe` | Angular CSS / Verse CSS |
| frame | Neural Prism | `dsai_prism` | `neural` | Angular CSS / Verse CSS |
| frame | Soft Border | `g_soft_frame` | `soft` | Angular CSS / Verse CSS |
| theme | Emerald Chalk | `maths_chalk` | `maths_chalk` | Angular CSS / Verse CSS |
| frame | Koordinaten-Rahmen | `maths_axes` | `maths_axes` | Angular CSS / Verse CSS |
| frame | Fibonacci-Spirale | `maths_fibonacci` | `maths_fibonacci` | Angular CSS / Verse CSS |
| theme | Violet Overclock | `sharp_theme` | `sharp_theme` | Angular CSS / Verse CSS |
| theme | Razor Syntax | `sharp_cutline` | `sharp_cutline` | Angular CSS / Verse CSS |
| theme | Default | — | base | Angular / verse defaults |
| theme | Legacy | — | gold, ocean, chem_reactor | both CSS adapters |
| frame | Default | — | none | no frame |
| frame | Legacy | — | glass, kenny_fossil | both CSS adapters |
Registry: 24 theme values and 18 frame values including defaults and legacy. Frame aliases: goldframe → gold, chem_safety → safety, dsai_dataframe → dataframe, dsai_prism → neural, g_soft_frame → soft. Alias normalization is display-only, never persisted. PNG/SVG mappings in src/app/cosmetic-assets.ts unchanged.
## Audit and transition
- src/app/app.scss + src/styles.scss: ancestor data-frame selectors set border/radius/shadow; shop preview and friend-showcase have special overrides; pixel, soft, maths_fibonacci change geometry; glass changes material; safety uses border-image; icicles use ::before and extra padding. Legacy selectors can reach inside other previews. Existing palette rules already unified for 16 themes; preserve all existing palette adapters.
- public/shared/verse-cosmetics.css + local trainer CSS: analogous rules, inconsistent border widths/radii; --sidebar in Chemverse is a width. verse-cosmetics.js reads equipment and updates body datasets; preserve this and existing atmosphere/FX layers.
- src/cosmetic-previews.scss: miniature sizing and backgrounds; src/app/layout/shell.scss: independent shell chrome/scroll boundaries. Shop modal, Spind live profile, friends and learner cards remain legacy in phase 1. Standalone trainers load shared engine, but no production surface opt-in yet.
- Only new frame-thumbnail class opts in in app-cosmetic-art; it is deliberately not .stat or .shop-frame-card, so old selectors cannot draw a competing contour. Do not mark an old class without excluding its legacy frame rules in the same migration. No broad CSS resets, no content clip.
## Shared API
public/shared/theme-surfaces.js: browser global StudyverseThemeSurfaces, CommonJS export for tests. Frozen themes/frames/aliases, roles and geometries; resolve(theme, frame), contour(width,height,geometry,radius,cut,inset), install(document) -> refresh/disconnect. CSS-pixel SVG path, inset contour derived from identical geometry, material/detail/frame layers below ordinary content. SVG is aria-hidden and pointer-events none. ResizeObserver + filtered MutationObserver update on resize, equipment or DOM lifecycle; one SVG per marked host; cleanup on removal. No external dependencies.
- Mark with data-sv-surface=frame-thumbnail/card/panel/profile/preview. Use dedicated layout class not matched by old frame rules until migrating. Nearest .universe, [data-sv-context], or trainer body is a complete context; data-sv-theme and data-sv-frame override locally, missing values fall back instead of walking into parent equipment. data-sv-geometry optionally rounded/square/chamfer/folded for technical testing. All current theme registry entries use rounded geometry pending design phase; chamfer is not yet activated for Razor users.
- Palette material uses existing --card/--accent/--border, base/unknown use explicit defaults; thumbnail intentionally uses neutral material. New theme registry stores geometry, radius, cut, material, focus, progress, scrollbar. Phase 2 extend material/geometry tokens and actual Razor design; no new parallel theme definitions. Legacy CSS color adapters unchanged until deliberate integration. Frame styles distinct: solid/double/glow/gradient/dash/pixel/ticks/nodes/soft/glass/ridge/axes/spiral/icicles/brackets/packets/safety. First pass motifs are technical, not final visual approval; refine along real vertices/tangents in Phase 2.
- Do not use for controls, input validation, status borders, layout-only containers, scroll viewport, text, modal backdrop or game canvas. Keep native focus above decoration and account/preview state untouched. For migrated existing cards, explicitly reserve decorative inset without clipping interactive DOM. Parent clipping constraints still need visual validation per surface in Phase 4.
## Tests and handoff
Unit test compiles actual TS catalog and validates renderer coverage, aliases, defaults, unknown IDs, immutable registry and finite responsive paths. Browser test runs before existing regression suite: all supported frame values over chamfer on 320/390/768/1280/1366/1600/1920 and short 640x360; nested preview, no duplicate layers, frame-only swap preserves geometry/material/content, focus, resize, cleanup; same legacy computed styles before/after; actual locker thumbnails and NetVerse shared engine. Screenshots in mobile-layout-previews artifact. 640 viewport is reflow proxy, not an actual 200% browser zoom test. No signed-in production test. Existing pre-change screenshots from baseline Pages run are reference; manual pixel-level comparison and cross-browser forced-colors not yet verified.
Phase 2 may begin only after review of Phase 1 acceptance; implement Razor prototype and all frames; no other design rollout. Phase 3 scrollbar and profile XP styling remain planned. 

## Phase 2 — Razor Syntax
- Modular source in public/shared/theme-engine/: geometry.js (contour), theme-registry.js (IDs, aliases), materials.js, frame-renderer.js, surface-renderer.js (lifecycle/composition), index.js, themes/razor-syntax.js and .css. Native ES modules shared between Angular and standalone pages; classic theme-surfaces.js is the backwards-compatible entry. No extra libraries or saved data.
- Only sharp_cutline geometry becomes chamfer. Carbon check texture, metallic sheen and red interior cut marks are material layers. Frame strokes share the same inset path; gold, doubles, dashed, glow, hazard stripes, nodes, glass, pixel motifs, etc. remain independent. Other themes retain prior geometry and legacy CSS.
- Explicit data-sv-role in dashboard, learning tiles/detail rows, own profile/achievement panel, shop before/after cards, Spind live profile. Nearest context decides activation; renderer removes auto markers on switch. Old frame overrides are isolated via a narrow scoped compatibility boundary in Razor CSS; other legacy paths remain. No host clipping to fake the shape. Profile preview has inset space to prevent banner/body from painting over contour.
- Razor buttons, focus, scrollbar colors, actual profile XP bar, numeric XP label (existing levelProgress and level thresholds) use theme-specific rules; no XP calculations changed.
- CI fixture tests real dashboard geometry across all frame values and eight sizes, profile at 50%, locker, reload, unchanged save fields, contact gallery with two card sizes per frame, screenshots. Existing Phase 1 tests retained. No actual 200% zoom or Firefox/Safari screenshot verification yet. Follow-up tests cover real frame changes in Spind, learning directory, mixed-theme shop comparison, XP edges including 100% rounding and rollover. Separate progress.css / scrollbars.css are imported by the Razor stylesheet; explicit legacy frame exclusions apply only to migrated surfaces. Manual gallery review and live authenticated review remain explicit acceptance work; Phase 3 requires user design approval.

### Visual correction from actual first-run screenshots
Run 48505478370 log confirms all eight Phase 2 viewport tests passed (then cancelled by a newer commit before deployment); artifact 16384780160 downloaded and inspected. Gold follows chamfer on dashboard/gallery. First iteration showed rectangular legacy outline on profile, banner covering upper contour on locker, ordinary XP gradient in profile, and loud checker texture. Explicit legacy exclusions and this follow-up address these: reserved inset in component SCSS, higher-specificity XP styling, subdued diagonal weave, neutral/red default dashboard planet (equipped banner asset untouched), compact thumbnail typography. Browser checks now include actual transparent native border, diagonal progress gradient, preview inset and persistence after reload. Final screenshot review still required on latest successful run.

## Phase 3 — Individual design rollout
Baseline e393b3d (Pages 48506731446 successful); user authorized Phase 3, accepting Razor design. 20 catalog themes including Christmas, Amber Terminal, Arcade and Vaporwave now have separate modules in themes/. Standard base and legacy gold/ocean/chem_reactor remain compatible legacy styles. Geometry includes rounded, square, chamfer, folded, facet, asymmetric and stepped paths. SVG material patterns use one shared module and shared frame renderer. Razor reference unchanged. New palette direction: Galaxy night blue/magenta, Violet strong purple, Holo neutral mint glass, Neural graphite/lavender/amber synapses; other approved colors retained. Chrome generated from registry; same true XP width and numeric labels, native scrollbar CSS; no account or inventory modifications. Existing palette adapters retained for standalone integration in Phase 4. All previously migrated data-sv-role surfaces now activate for any designed theme. Actual Phase 4 unmarked surfaces still use legacy styling. Tests add 360 renderer combinations, all 20 real profile XP bars, no-frame/gold/grayscale contact sheets. CI and Pages deployment passed on 6ee44a44 / run 48754803876; logs confirm 360 theme/frame cases and 20 actual XP bars. Final screenshot review not recorded. Artwork unchanged; check shop art match during Phase 4. No authenticated production account test, Firefox/Safari or actual 200% zoom.

## Phase 4 — integration checkpoint
Baseline Phase 3 deployed (6ee44a44, build/deploy success). Phase 4 requested and authorized.
- Angular explicit surface roles: Dashboard and learning directory/detail previously migrated; now shop catalog/detail, locker slots (artwork unchanged), achievement overview/cards, profile settings, public directory cards + showcase + course cards, notifications, season controls/summary, companion selection/details, equipment/skill/achievement cards, dino designer, pool dialog and ordinary account dialogs. Moderation alert, game canvas, banner/portrait art, inputs and semantic answer feedback intentionally excluded.
- Community rows are independent data-sv-context roots. Own card uses existing previewTheme/previewSlot and current avatar; other cards use actual public showcase fields. Modal retains the existing selectedPlayer resolver. No additional public fields, database writes or data model. Default/legacy context tokens isolated from viewer.
- Shared surface-adapters.js enumerates seven real trainer URLs and Kennyverse. Dynamic cards marked after DOM replacement; status, correctness, graphics, code blocks and gameplay excluded. Standalone bridge is still the existing verse-cosmetics.js; no rewards or progress bridge change. Kennyverse reads only theme/frame for its decorative cards using existing kenny-style.js, keeps scene/skin artwork and gameplay independent. Daily redirects to Kennyverse.
- Chrome and runtime palette tokens derive from registry; old CSS remains for unmarked and default/legacy surfaces and initial load. Trainer sidebar width never overwritten. Legacy frame rules explicitly exclude migrated cards; legacy DSAI/Maths outlines excluded. Native scroll boundaries unchanged. Existing artwork retained; actual shop before/after is the live UI preview. PNG regeneration not part of this phase.
- Integration matrix: scripts/test-theme-integration-browser.cjs covers Chemverse 1+2, DSAI, Sharp, Maths, Web, Net direct route, navigation where available, Razor+Gold, Paper+Pixel, Galaxy+Legend, Kawaii+Gold, 390/1366, fallback, retained atm/banner/font/FX and no premature effects; Angular shop, locker, notification, profile, synthetic authenticated public directory with two different showcase contexts. Existing browser suite remains for real trainer actions, XP, reward bridges, shop purchases, season/gameplay and responsive navigation. Full final matrix, cross-browser, actual zoom, manual visual and live authenticated account verification remain to be checked. Current CI pending, no Phase 5 yet.

First integration run 48758353911: build passed; browser checks passed Chemverse 1 and 2, then timed out in DSAI because the entire main has aria-live. Restrict live-region exclusion to the surface itself (or actual semantic status/feedback ancestors); not the whole learning route. Regression test retained.

Run 48758986562: all seven real trainer integration cases and both Angular viewport cases passed. Public directory direct-entry fixture exposed an initialization race: route loaded before cloud session. Defer route refresh until ready and refresh after hydration/login if community is current. No storage or profile payload changes. Retain direct URL test. Phase 3 actual contact sheet reviewed (artifact 16505751602, gold/no-frame/grayscale); 20 distinctive material designs visible. Final Phase 4 CI pending.
