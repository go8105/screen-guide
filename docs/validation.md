# Validation and known limits

This is a public beta, not a store-certified or independently audited release.

## Reproduce

On Windows, run `build-native.cmd`, `node tests/check_core.cjs`, `node tests/check_native_background.cjs`, and `python tests/check_native.py`. The last check creates a temporary helper copy with an independent test identity and does not register it in Chrome.

In Chrome, open the local pages:

- `tests/renderer-check.html`: metadata minimization, password exclusion, no real page click/drag, safe text rendering and unchanged form values.
- `tests/workflow-check.html`: collapsed menu → user clicks → upload dialog → simulated file selection → validation → save-control position. The fixture makes no API requests and asserts no real save.
- `tests/panel-check.html`: drag the title, use arrow keys, collapse/expand, run guidance, stop, resize, and verify viewport bounds. Extension-backed testing additionally checks that the saved position survives reopening.

## Scope

The FEMS reference flow was visually checked on a logged-in page on 2026-12-01 through the file-selection area; no file upload, validation request, save or confirmation was performed. That environment exposed connection-lifetime and page-navigation issues; regression checks cover the corrected session/worker behavior. Do not treat the historical visual check as a fresh full live-site validation of this release.

Live behavior depends on page version, role, permissions and browser lifecycle. Actual browser zoom presets, full-screen behavior, clean-PC installation and different company roles need broader testing. The public release must not claim universal site knowledge or a 100-user load certification.

## 0.3.0 UI changes

Removed manual target selection, coordinate picking, speed controls, JSON editing/import/export and privacy-mask controls from the user panel. The agent API still supports point/click/drag/guide. Added a draggable, keyboard-movable panel, extension-local position preference, compact mode, progress state and clear connection messages. The popup now focuses on connecting the current tab, trying local practice and opening installation help.

## Automated checks recorded on 2026-12-07

The .NET compiler, core-command checks, native-worker authorization checks, isolated native CLI round-trip and panel event-model checks passed. The new UI could not be manually opened through this environment's browser tool because local file URLs were blocked. Panel checks model geometry and events; they do not certify real Chrome layout, pointer capture or accessibility. Run the HTML checks manually before relying on a production workflow.

## Additional live FEMS check on 2026-12-07

Later on the same day, the existing installed extension was updated to 0.3.0 with its identity and permissions unchanged. On the live FEMS dashboard, the new panel appeared, connected to the native helper, moved by a real title drag, and collapsed/expanded. A native CLI guide pointed to the production menu, waited for a trusted click and completed after the menu opened. A later CLI point command highlighted the equipment forecast menu. This was a limited manual check, not a broad browser or site compatibility certification.

The compact header showed cramped title/control spacing, and opening guidance could leave the primary idle message blank. These are known UI issues for the [improvement roadmap](ROADMAP.md). The local HTML browser-check pages, broad zoom/full-screen coverage, clean-PC installation, human-user research and load testing remain outstanding. Remote browser navigation used to discover a route must not be presented as a successful Screen Guide-only navigation test. The synthetic 1,000-profile assumption model is not real-user evidence.
