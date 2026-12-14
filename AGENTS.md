# Studyverse – Repository instructions

## Patch Notes

- Every substantial user-facing release (new learning world or exam package, major feature, theme or inventory redesign, season/event) must include one concise entry in `public/shared/patch-notes.json` in the same commit/release.
- Keep IDs stable, use the actual release date, and provide a specific feature title (never “Patch Notes” or “Update” as the title), a short summary, and one to three concrete changes. Do not duplicate the summary in the bullets.
- Small UI/UX corrections, CI fixes, internal refactors and routine bug fixes do not need a separate entry. Do not announce unpublished features.
- Both the dashboard and all notification surfaces consume this catalog. Preserve existing IDs so account-backed read receipts remain valid.

## Layout and tests

- Use existing shared learning-world navigation, progress, and theme components. The document and main viewport must not scroll; only nested content panels may scroll.
- Keep existing CI checks enabled. Add focused regression tests for changed behavior; derive catalog counts from the registry where possible.

- Keep the notification inbox and equipped-title display centralized in Studyverse. Standalone trainers and Kennyverse must not mount duplicate account controls. Keep the notification event model and account persistence available for learning and gameplay rewards.
