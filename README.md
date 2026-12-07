# Screen Guide

[한국어](#한국어) · [English](#english) · [현재 소스 ZIP / Source ZIP](https://github.com/go8105/screen-guide/archive/refs/heads/main.zip) · [개발 일정 / Roadmap](docs/ROADMAP.md) · [보안 / Security](SECURITY.md)

## 한국어

**찾고 싶은 화면을 브라우저 안에서 입력하고, 보조 커서로 위치를 안내받습니다.**

현재 main은 **0.4.0-preview.4 첫 체험판**입니다. 기본 검색은 기기 안에서 처리하며 API 키·Codex 앱·CMD 설치가 필요 없습니다. 규칙 기반 메뉴 검색이며 AI 채팅이 아닙니다. 사용자가 실제 클릭을 수행합니다. [이전 0.3.0 배포판](https://github.com/go8105/screen-guide/releases/tag/v0.3.0-beta.1)에는 새 검색 기능이 없습니다.

### 설치하고 사용하기

1. 위 **현재 소스 ZIP**을 받아 전체 압축을 풉니다. 기본 검색은 소스 빌드 없이 사용할 수 있습니다.
2. Chrome의 `chrome://extensions` → 개발자 모드 → **압축해제된 확장 프로그램 로드**에서 `extension` 폴더를 선택합니다. 웹스토어 심사를 받은 배포판은 아닙니다.
3. 안내할 일반 웹페이지에서 확장 아이콘 → **이 화면에서 찾기**를 누릅니다.
4. 패널의 **어떤 화면을 찾으세요?** 입력칸에 목적을 쓰고 **찾기**를 누릅니다.
5. 후보를 선택하면 해당 위치를 안내합니다. 실제 메뉴는 직접 클릭합니다.

예: FEMS에서 **“설비별 예측하는 화면 어디로 가?”** → **설비 예측 학습 현황** 후보 → AI 예측 관리 메뉴 위치 → 사용자가 클릭 → 하위 메뉴 위치 → 사용자가 클릭 → URL과 화면 제목으로 도착 확인.

이 순서는 Screen Guide의 로컬 등록 경로로 실행됩니다. Codex가 원격으로 메뉴를 대신 찾아 클릭하는 흐름이 아닙니다. 개발자가 자동화 도구로 클릭해 검사한 경우와 실제 사용자가 따라 한 경우는 검증 기록에서 구분합니다.

### 이번 체험판의 지원 범위

- 현재 화면의 `nav`·`aside`·탐색 역할 영역과 탭에서 메뉴를 최대 300개까지 검색합니다. 내부에 남아 있는 접힌 메뉴는 `aria-controls` 또는 `<details>`로 상위 메뉴가 확인되면 함께 검색합니다. 폼 입력값과 본문 전체는 검색 목록으로 만들지 않습니다.
- 동의어와 문구를 매칭해 최대 5개 후보를 보여줍니다. 모호한 요청은 사용자가 후보를 고릅니다. 복잡한 문장·부정 표현·모든 한국어 표현의 이해를 보장하지 않습니다.
- **FEMS 5개 상위 그룹·15개 하위 메뉴 경로**를 제공합니다. 접히면 내부에서 제거되는 항목도 검색되며, 상위 메뉴 클릭 → 나타난 하위 메뉴 클릭 순서로 안내합니다. 현재 계정에 보이는 상위 그룹만 후보로 제공합니다. 설비 예측은 URL·제목으로 도착을 확인하며, 나머지는 메뉴 클릭 완료까지만 확인합니다. 사이트·권한·메뉴 구조가 바뀌면 실패할 수 있습니다.
- 검색어·후보는 저장하거나 외부 모델로 보내지 않습니다. 검색에 유료 AI 호출은 없습니다.
- 안내 대상을 클릭하면 커서·강조·말풍선이 사라지고, 단계 안내는 다음 대상만 표시합니다.
- 패널 제목을 끌거나 방향키로 이동할 수 있습니다. Shift + 방향키는 크게 이동합니다. 위치만 확장 설정에 기억합니다. −/+는 접기/펼치기, Esc는 안내 중지, ×는 닫기와 에이전트 연결 해제입니다.

등록 정보도 없고 내부에도 없는 하위 메뉴의 범용 추론, 전체 페이지 이동 후 자동 재개, iframe·canvas·사이트 Shadow DOM 내부 탐색, 은행 로그인 후 화면 지원은 아직 검증하지 않았습니다. 창 크기·배율이 바뀌면 오래된 안내를 멈추므로 현재 화면에서 다시 검색하세요. 모든 사이트·업무를 지원하는 완성판이 아닙니다. [진행 계획](docs/ROADMAP.md).

### 외부 에이전트 연결은 선택

에이전트가 `inspect`, `point`, `click`, `drag`, `guide`, `stop`, `hide`를 실행할 때만 네이티브 연결을 사용합니다.

1. Windows 배포 ZIP을 사용하거나 `build-native.cmd`로 연결 도구를 빌드합니다.
2. `install-native.cmd`를 한 번 실행합니다. 현재 Windows 계정에 Chrome 연결 도구 위치를 등록합니다.
3. 확장 팝업의 **외부 에이전트 연결 · 선택** → **이 탭을 AI 에이전트에 연결**을 누르고 선택 권한을 허용합니다.
4. 로컬 명령을 실행할 수 있는 에이전트에 이 폴더의 [SKILL.md](SKILL.md)를 읽고 안내하도록 요청합니다.

에이전트는 자체 인증·이용 조건을 사용합니다. 기본 Chrome Gemini 패널이나 FEMS 채팅에 자동으로 연결되지 않습니다. 기본 모드로 다시 열면 해당 탭의 기존 에이전트 허용을 해제합니다.

```powershell
.\agent\ScreenGuide.exe status
.\agent\ScreenGuide.exe inspect --filter "예측"
.\agent\ScreenGuide.exe point --text "AI 예측 관리" --label "이 메뉴를 직접 펼쳐주세요."
.\agent\ScreenGuide.exe stop
```

### 연습·개발 검사

`extension/playground.html`은 로컬 연습 페이지입니다. 다른 사이트에서는 확장을 사용합니다. 다음 검사는 개발자용이며 일반 사용자에게 Node·Python 설치는 필요 없습니다.

```powershell
node tests/check_search.cjs
node tests/check_core.cjs
node tests/check_native_background.cjs
node tests/check_panel.cjs
.\build-native.cmd
python tests/check_native.py
```

[검증 범위·남은 문제](docs/validation.md). 기존 1,000개 가상 프로필 계산은 실제 사용자 조사나 부하 시험이 아닙니다.

업데이트할 때는 안내를 중지하고 파일 교체 → 확장 새로고침 → 웹페이지 새로고침을 합니다. 같은 개발용 ID의 확장을 두 개 설치하지 마세요. 기본 모드는 확장을 제거하면 삭제됩니다. 네이티브 도구를 등록했다면 등록한 폴더에서 `uninstall-native.cmd`도 실행합니다.

계정 정보·회사 데이터·운영 화면 캡처를 공개 이슈에 올리지 마세요. [보안 범위](SECURITY.md) · [MIT 라이선스](LICENSE).

## English

**Type the screen you want to find in your browser and follow visible cursor guidance.**

The main branch is **0.4.0-preview.4**, an early hands-on build. Basic navigation search runs locally with no model key, Codex app, native helper or paid model calls. It matches menu text and aliases; it is not an AI chatbot. Users perform real clicks. The [older 0.3.0 release](https://github.com/go8105/screen-guide/releases/tag/v0.3.0-beta.1) does not include the new search.

### Install and try

1. Download the **Source ZIP** above and extract it. Basic mode does not need a build.
2. Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select `extension`. This is not a Chrome Web Store release.
3. On the webpage, open the extension and choose **이 화면에서 찾기** (find on this page).
4. Enter your goal in **어떤 화면을 찾으세요?**, then choose **찾기** (find).
5. Select a candidate and follow the cursor. Click the actual site controls yourself.

The interface and goal aliases are currently Korean. On FEMS, `설비별 예측 어디로 가?` offers a verified equipment-forecast route, waits for the user's menu clicks and checks both URL path and heading for arrival. Other sites can also search hidden navigation items when an explicit aria-controls or details relationship identifies the parent. Developer-driven browser clicks are regression checks, not evidence of independent human usability.

### Scope and optional agent control

Search indexes at most 300 controls in navigation/aside/menu/tab regions, including hidden DOM items with an explicit parent relationship, and shows up to five candidates. It excludes form values and whole-page text. Queries and candidates are not stored or sent to a model. Unknown or ambiguous goals remain unsupported or require a candidate choice.

The preview registers 15 FEMS submenu paths in five groups, including items removed from the DOM while collapsed. Only visible, enabled parent groups are offered. Guidance waits for parent and child clicks, resolving the child in its own group after expansion. Equipment forecast checks URL and heading; other paths confirm menu clicks only. Items absent from both the DOM and the registered catalog remain unsupported. Generic unknown-menu reasoning, automatic resume after full document navigation, iframe/canvas/site-shadow-root lookup, broad zoom coverage and authenticated banking pages are not verified. Resize stops stale guidance; reissue it for the new layout. See [roadmap](docs/ROADMAP.md) and [validation](docs/validation.md).

Clicking a target clears its cursor, highlight and caption; a multi-step guide then shows only the next target. Panel and toolbar icons use matching vector geometry.

Drag or keyboard-move the panel title; Shift + arrows move farther. The extension remembers panel position only. −/+ collapse/expand, Escape stops and × closes/revokes.

For agent control on Windows, build or use the packaged helper, run `install-native.cmd`, expand **외부 에이전트 연결 · 선택** in the popup, and connect this tab. Ask your local agent to read [SKILL.md](SKILL.md). Its own authentication and usage terms apply. This does not connect to Chrome's built-in Gemini panel or a website's chat. Reopening basic mode revokes the tab's existing agent grant.

For updates, stop guidance, replace files, reload the extension and reload the webpage. Avoid duplicate installations of the stable development extension ID. Remove the extension to uninstall basic mode; run `uninstall-native.cmd` from the registered folder if you installed the optional helper.

The checks above are developer-only; end users do not need Node or Python. The Windows helper is unsigned. Do not bypass security warnings or post credentials, customer information or production screenshots publicly. [Security](SECURITY.md) · [MIT](LICENSE).
