# Screen Guide

[한국어](#한국어) · [English](#english) · [Windows 베타 다운로드 / Download](https://github.com/go8105/screen-guide/releases/tag/v0.3.0-beta.1) · [에이전트 스킬 / Agent skill](SKILL.md) · [보안 / Security](SECURITY.md) · [보완 계획·일정 / Roadmap](docs/ROADMAP.md)

![Screen Guide 안내 패널 예시 / interface illustration](assets/preview.svg)

## 한국어

**AI의 설명을 실제 화면 위의 보조 커서로 보여주는 에이전트 스킬입니다.**


> 0.3.0 베타 · Windows + 데스크톱 Chrome. 보조 커서는 시범을 보이며, 실제 클릭·파일 선택·저장은 사용자가 직접 합니다.


### 무엇을 해주나요?

- “업로드 버튼이 어디야?”라는 요청을 연결된 AI가 해석하고, 버튼 위치로 보조 커서를 보냅니다.
- 실제로 클릭하면 다음 단계의 위치를 안내할 수 있습니다.
- 드래그의 출발점·도착점과 이동 경로를 눈으로 보여줍니다.
- 안내 패널은 제목을 끌어서 옮기고 위치를 기억합니다. 제목에 초점을 두고 방향키로도 이동합니다.
- 접기, Esc로 중지, ×로 닫기·연결 해제를 지원합니다.

이 확장에는 별도 AI 채팅창이나 모델 API 키 입력 기능이 없습니다. 기존 AI 에이전트가 이 스킬을 읽고 로컬 도구를 실행하는 방식입니다. 웹사이트 자체 채팅에 입력한 문장이 자동으로 연결되지는 않습니다.

### 먼저 체험하기

[Releases](https://github.com/go8105/screen-guide/releases/tag/v0.3.0-beta.1)에서 Windows ZIP을 받아 전체 압축을 풀고 `extension/playground.html`을 Chrome으로 엽니다. **따라 하기**와 **드래그 시연**으로 확인하세요. 연습은 설치·로그인·API 키·네트워크 연결 없이 사용할 수 있습니다.

### 실제 웹페이지에서 사용하기

1. Windows ZIP 전체를 풀고 폴더를 유지합니다.
2. Chrome의 `chrome://extensions` → 개발자 모드 → **압축해제된 확장 프로그램 로드**에서 `extension` 폴더를 선택합니다.
3. `install-native.cmd`를 한 번 실행합니다. 현재 Windows 계정에 Chrome 연결 도구 위치를 등록합니다. 소스 ZIP을 받은 경우에는 설치 과정에서 .NET Framework 컴파일러로 도구를 빌드합니다. 이미 빌드된 배포 ZIP에는 별도 개발 도구가 필요 없습니다.
4. 안내할 웹페이지의 확장 아이콘 → **이 탭을 AI 에이전트에 연결**을 누릅니다.
5. 로컬 명령 실행을 지원하는 AI 에이전트에 다음처럼 요청합니다.

> Screen Guide 폴더의 SKILL.md를 읽고, 연결된 웹페이지에서 생산계획 업로드 순서를 보조 커서로 안내해줘. 실제 클릭을 기다려 다음 단계로 넘어가고, 파일 선택과 저장은 내가 직접 할게.

연결된 AI 에이전트의 인증·이용 조건을 사용합니다. 별도 모델 키를 확장에 입력하지 않습니다. `install-native.cmd`는 AI를 설치하거나 사이트를 학습하는 파일이 아니라, Chrome에 연결 프로그램의 위치를 등록하는 파일입니다.

### 패널을 옮기고 접기

**패널 제목을 원하는 위치로 끌어 놓으세요.** 방향키로 10px, Shift + 방향키로 40px씩 옮길 수도 있습니다. 위치 정보만 확장 설정에 저장합니다. 안내 대상을 가릴 때는 잠시 피하고, 다음에 열면 저장한 위치를 사용합니다.

−는 접기, +는 펼치기, Esc는 현재 안내 중지, ×는 닫기와 이 탭 연결 해제입니다. 창 크기가 바뀌어 커서 좌표가 달라지면 안내를 중지하므로 현재 화면에서 다시 요청해주세요.

### 회사마다 순서가 다르면?

AI가 모든 사이트의 업무를 미리 알고 있는 것은 아닙니다. 현재 화면의 메뉴·버튼 정보와 해당 제품의 검증된 절차를 함께 사용해야 합니다. FEMS 예시는 생산계획 업로드의 참고 절차이며, 권한·사이트 버전·회사 규칙을 다시 확인해야 합니다. 모르는 순서는 추측해서 실행하지 않습니다.

### 지원 범위와 보안

Windows + 데스크톱 Chrome 베타입니다. macOS/Linux 연결 도구, 모바일, canvas·iframe·사이트 Shadow DOM 내부 탐색, 입력 오류 자동 해석, FEMS 자체 AI 채팅 연동은 지원하지 않습니다.

입력값·비밀번호·쿠키·페이지 전체 HTML·스크린샷을 수집하지 않습니다. 허용한 탭의 컨트롤 이름·위치·선택자와 안내 상태만 연결된 에이전트에 제공합니다. 이 정보도 업무 내용을 포함할 수 있으므로 회사 정책에 맞는 에이전트 환경을 사용하세요. [상세 보안 설명](SECURITY.md).

현재 실행 파일은 미서명이고 Chrome 웹스토어에 등록하지 않았습니다. Windows나 브라우저의 보안 경고를 우회하지 마세요.

### 업데이트·제거

업데이트 후 확장 새로고침 → 웹페이지 새로고침 → 해당 탭 연결이 필요합니다. 폴더를 이동하면 `install-native.cmd`를 다시 실행합니다. 기존 확장과 새 확장을 동시에 설치하지 마세요.

제거할 때는 등록한 폴더에서 `uninstall-native.cmd`를 실행하고 Chrome에서 확장을 제거합니다. 관리자 권한·네트워크 포트·서비스·자동 시작·방화벽 변경은 사용하지 않습니다.

오류 제보에는 브라우저 버전, 재현 순서, 기대 결과와 실제 결과를 적어주세요. 회사 데이터·계정 정보·실제 운영 화면 캡처는 공개 이슈에 올리지 마세요. 라이선스: [MIT](LICENSE).

---

## English

**Visible cursor guidance for AI agents.** Show people where to click and how to drag on the webpage they are already using.


> **0.3.0 beta · Windows + desktop Chrome.** This is a guidance tool: it draws demonstrations. Real clicks, file selection and saving stay with the user. It is not a standalone chatbot or an automatic website operator.


### What changed

- A small guidance card replaces the manual selector, coordinate, speed and JSON controls.
- Drag the title to move the card; use arrow keys while the title is focused for keyboard movement. The extension remembers the position.
- Collapse the card, stop with Escape, or close it to revoke the tab connection.
- Keep the card inside the viewport after resizing. Move it out of the way only when it covers the target.
- Existing point, click, drag and user-click-gated sequences remain available to the agent.

### Try it without installing

Download and extract the release ZIP, then open `extension/playground.html` in Chrome. Choose **Start guided practice** / **따라 하기** or the drag demonstration. No account, model key, helper registration or network connection is needed for this local practice.

### Connect your AI agent

1. Download the **Windows ZIP** from [Releases](https://github.com/go8105/screen-guide/releases/tag/v0.3.0-beta.1). Extract the entire ZIP into a folder you will keep.
2. In Chrome, open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select the extracted `extension` folder.
3. Run `install-native.cmd` once. It registers the bundled helper for the current Windows account. No administrator account, background service or open network port is required. If you use a source checkout, run `build-native.cmd` first, or let the installer build the helper using the installed .NET Framework compiler.
4. Open the webpage you want help with. Click the extension icon, then **이 탭을 AI 에이전트에 연결**. Approve the optional local-program connection permission if you choose to use agent control.
5. In an AI agent that can execute local Windows commands, ask it to read the extracted folder's `SKILL.md` and guide you on the connected tab.

Example request:

> Read the Screen Guide folder's SKILL.md. On the connected page, show me where to upload a file. Guide me one step at a time and wait for my clicks. I will select files and save changes myself.

The extension does not contain a language model or require its own model API key. Your agent uses its own supported authentication and billing. A website's built-in chat requires a separate integration before it can send Screen Guide commands.

### Agent interface

Resolve the actual folder path, then use the bundled CLI:

```powershell
.\agent\ScreenGuide.exe status
.\agent\ScreenGuide.exe inspect --filter "Upload"
.\agent\ScreenGuide.exe point --text "Upload" --label "The upload button is here."
.\agent\ScreenGuide.exe run .\examples\practice.json
.\agent\ScreenGuide.exe stop
```

Use targets returned by `inspect`. Add `--session ID` after the subcommand if multiple tabs are connected. `click` and `drag` animate; they do not dispatch real page actions. A guide step with `"waitFor":"click"` waits for the user's trusted click. See [the skill](SKILL.md) for limits, page selection and recovery.

### Site knowledge and support

The engine works with visible top-level HTML controls. The agent needs verified site instructions for hidden menus, company-specific rules and upload formats; a visible button alone does not establish a correct business process. A FEMS production-upload example is included as a limited reference, not universal website knowledge.

Not supported: macOS/Linux native helper, mobile browsers, automatic semantic lookup inside canvas/iframes/site shadow roots, automatic form correction, file-content inspection, or built-in FEMS chat integration. The interface is currently Korean. This beta is unsigned and is not in the Chrome Web Store; do not bypass browser or Windows security warnings.

### Build and check

```powershell
.\build-native.cmd
node tests/check_core.cjs
node tests/check_native_background.cjs
node tests/check_panel.cjs
python tests/check_native.py
```

Python and Node are development/test tools only. End users of the release ZIP do not need them. The native test uses an isolated extension identity and does not modify the registry. Open `tests/renderer-check.html`, `tests/workflow-check.html` and `tests/panel-check.html` in Chrome for browser checks. [Validation details](docs/validation.md).

### Uninstall and updates

Run `uninstall-native.cmd` from the registered folder and remove the extension in Chrome. Only this folder's matching helper registration is removed. No Windows service, startup item, scheduled task or firewall rule is installed.

For updates, stop active guidance, replace the files, reload the extension in Chrome, reload the webpage and connect that tab again. If the folder moves, register it again. Only one Chrome profile can own the helper at a time. The beta uses a stable development extension ID; do not install two copies simultaneously.

### Contributing

Use a local test page or demo account. Do not attach credentials, customer data or production screenshots to issues. Include browser/version, steps, expected result and actual result. Keep page actions in the user's control and preserve explicit per-tab authorization. Security issues: follow [SECURITY.md](SECURITY.md).

[MIT License](LICENSE) · Made by [go8105](https://github.com/go8105).
