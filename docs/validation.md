# Validation and known limits

This is a public beta, not a store-certified or independently audited release.

## Reproduce

On Windows, run `build-native.cmd`, `node tests/check_search.cjs`, `node tests/check_panel.cjs`, `node tests/check_core.cjs`, `node tests/check_native_background.cjs`, and `python tests/check_native.py`. The last check creates a temporary helper copy with an independent test identity and does not register it in Chrome.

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

The 0.3.0 compact header showed cramped title/control spacing, and opening guidance could leave the primary idle message blank. The 0.4.0 preview code addresses these issues, adds a local goal field and replaces font-based header symbols with consistent SVG geometry. The local HTML browser-check pages, broad zoom/full-screen coverage, clean-PC installation, human-user research and load testing remain outstanding. Remote browser navigation used to discover a route must not be presented as a successful Screen Guide-only navigation test. The synthetic 1,000-profile assumption model is not real-user evidence.

## 0.4.0-preview.3 checks on 2026-12-07

The local-search, core-command, native-worker and panel event-model checks pass. New regression cases cover hidden DOM submenu discovery through aria-controls, parent-first user-click guidance, unavailable/disabled parent exclusions, unowned hidden items, 15 exact-host FEMS paths, and a same-named FEMS parent and child. Target/child clicks clear marks, including clicks during animation; the next step and Escape cleanup are checked. These modeled events are not real Chrome geometry or human-usability evidence.

The live FEMS navigation was read on 2026-12-07: five groups and 15 submenu labels were observed by expanding their navigation controls. Collapsed FEMS groups remove their submenu elements from the DOM. The registered catalog handles this specific structure; a generic site with no DOM metadata or registered route remains unsupported. Only the equipment-forecast route checks destination URL and heading. Other registered paths confirm menu clicks, not destination rendering or business task completion.

The preview.3 extension files have been copied to the existing development installation without changing identity, permissions or native registration. A complete live Screen Guide search-to-click run is still pending; do not describe the menu-inspection browser actions above as that run.

## 0.4.0-preview.4 status on 2026-12-07

Route availability is now checked before ranking and the five-result limit. Unavailable registered groups can no longer crowd out usable menu candidates. A regression check supplies five unavailable paths followed by an available menu and requires the available menu to appear. Existing local-search, core, panel and native-worker checks pass.

On live FEMS, the preview.3 popup and basic local-search panel opened successfully. The remote UI controller then failed to activate the Chrome window for input. The intended query-to-menu-click run was not completed; this is not evidence that the guide itself failed or passed that flow. Preview.4 adds the ranking fix and still requires the same live verification. No business data was submitted or saved.

### 직접 확인할 순서 / Hands-on checks

확장을 새로고침하고 FEMS 페이지도 새로고침합니다. 상위 메뉴를 접은 상태에서 확장 아이콘 → **이 화면에서 찾기**를 선택합니다. 각 행을 별도로 검색하고, 후보를 고른 뒤 표시된 실제 메뉴를 직접 클릭합니다. 아래 항목은 실행할 검사이며 완료 결과가 아닙니다.

| 입력 / Goal | 확인할 동작 / Expected behavior |
|---|---|
| `생산계획 어디로 가?` | 생산·운영 관리 → 생산·작업지시 현황. 부모 클릭 후 하위 메뉴로 안내하고, 각 클릭 직후 이전 표시가 사라짐. / Parent-first guidance; old marks clear after each click. |
| `데이터 수집 현황` | 데이터·수집 관리 → 데이터 수집 현황. / The collapsed group is found before it is expanded. |
| `설비별 예측 어디로 가?` | AI 예측 관리 → 설비 예측 학습 현황. URL과 제목이 맞을 때만 도착 문구 표시. / Verify both destination path and heading. |
| `없는메뉴 테스트` | 후보 없음 문구, 추측한 경로나 커서 이동 없음. / Explicit no-match state. |
| 안내 중 Esc, 창 크기·배율 변경 | 이전 위치 표시가 멈추고 새 화면에서 다시 검색할 수 있음. / Stop stale guidance and allow a new search. |

Only the equipment-forecast route verifies destination rendering; the other paths currently confirm menu clicks. Record success, unsupported behavior and incorrect guidance separately. Real Chrome zoom/full-screen checks, other-site coverage, clean-PC installation and human usability remain the next release gates.
