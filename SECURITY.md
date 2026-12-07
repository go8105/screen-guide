# 보안 및 개인정보 / Security and privacy

[한국어](#한국어) · [English](#english) · [설치·사용 안내 / README](README.md)

## 한국어

기본 화면 찾기는 기기 안에서 처리합니다. 검색 범위는 탐색 메뉴이며, 상위 메뉴 연결이 확인된 숨은 항목의 이름도 읽을 수 있습니다. FEMS 등록 경로는 현재 화면에 표시된 활성 상위 메뉴가 있는 경우만 제공합니다. 메뉴·권한을 강제로 열거나 우회하지 않습니다. 검색어·후보를 저장하거나 외부 모델로 보내지 않습니다. 기본 모드는 네이티브 연결 권한을 요청하거나 에이전트 폴링을 시작하지 않습니다. 아래 에이전트 정보 전달은 사용자가 별도로 연결한 경우에만 적용됩니다.

Screen Guide 0.4.0 preview은 미서명 Windows/Chrome 베타입니다. Chrome 웹스토어 심사나 외부 보안 인증을 받은 제품은 아닙니다. Windows·브라우저의 보안 경고를 우회하지 마세요.

### 접근 권한과 신뢰 범위

- 확장은 `activeTab`, `scripting`, `storage` 권한을 사용하며 `nativeMessaging`은 선택 권한입니다. 항상 실행되는 콘텐츠 스크립트, 모든 사이트에 대한 상시 접근 권한, 외부 모델 API 주소는 없습니다.
- 사용자가 확장 팝업에서 연결한 탭만 허용합니다. 연결은 확장·탭·사이트 출처·문서에 묶이며, 다른 문서나 출처에서 기존 허용을 재사용할 수 없습니다.
- 네이티브 도구는 지정된 개발용 확장 출처만 허용합니다. 로컬 named pipe는 현재 Windows 사용자 SID에 한정하고 네트워크 SID를 거부합니다. HTTP 서버·네트워크 수신 포트·서비스·자동 시작·방화벽 규칙을 설치하지 않습니다.
- 같은 Windows 사용자로 실행 중인 로컬 프로그램은 신뢰 범위 안에 있습니다. 로컬 에이전트를 지원하기 위한 구조이며, 동일 사용자 권한으로 실행되는 악성 프로그램을 격리하는 기능은 아닙니다.
- 저장소의 개발용 확장 키는 공개 정보이며 비밀 서명 키가 아닙니다. 같은 확장을 두 개 설치하지 마세요. 웹스토어 배포·서명은 구현되지 않았습니다.

### 전달·저장하는 정보

`inspect`는 화면에 보이는 컨트롤 이름·선택자·화면 안 표시 여부와 안내 상태(패널 위치 포함)를 반환합니다. 비밀번호 입력란, 입력값, 텍스트 영역 내용, 옵션 목록, 쿠키, 웹 저장소, 페이지 전체 HTML, 스크린샷은 반환하지 않습니다. URL 쿼리와 해시도 제거합니다. 다만 컨트롤 이름이나 경로에 업무 정보가 들어갈 수 있습니다. 연결된 AI 에이전트가 모델로 보내는 정보는 해당 에이전트 설정과 회사 정책을 따릅니다.

탭·문서 연결 허용은 확장 세션 저장소에, 패널 위치 비율만 확장 로컬 저장소에 저장합니다. 모델 API 키 입력란·분석 수집 주소·클라우드 데이터베이스는 없습니다. 확장 코드나 공개 이슈에 API 키를 넣지 마세요.

### 실행 범위와 제한

지원 명령은 inspect, point, click, drag, guide, stop, hide입니다. 도구에는 임의 JavaScript나 셸 실행 명령이 없습니다. 안내 문구는 `textContent`로 표시합니다. 클릭·드래그는 화면 애니메이션이며 실제 클릭·파일 업로드는 사용자가 수행합니다.

명령 32KB, 프레임 64KB, 안내 30단계, 세션 16개, 메모리 내 작업 100개로 제한합니다. 화면 탐색은 컨트롤 160개·약 45KB까지입니다. 네이티브 세션은 3분간 폴링이 없으면 만료되고, 명시적인 연결 해제는 즉시 반영됩니다. 활성화·클릭 대기는 각각 최대 2분, CLI의 안내 결과 대기는 최대 15분입니다. 브라우저가 백그라운드 페이지를 중단하면 다시 연결해야 할 수 있습니다.

### 설치와 제거

설치 프로그램은 이 폴더의 도구 경로를 담은 매니페스트 파일과 현재 사용자 레지스트리(HKCU)의 다음 기본값을 등록합니다.

`Software\Google\Chrome\NativeMessagingHosts\com.screen_guide.bridge`

생성된 매니페스트는 저장소에 올리지 않습니다. 제거 프로그램은 등록값이 현재 폴더를 가리킬 때만 제거합니다. 폴더를 옮기면 다시 등록해야 합니다. Chrome에서 확장을 제거하면 확장에 저장된 UI 설정도 삭제됩니다. 다른 앱의 네이티브 도구 등록값을 삭제하지 마세요.

### 취약점·오류 제보

계정 정보·고객 데이터·운영 화면 캡처·개인 파일 경로·공격 상세 내용을 공개하지 마세요. 저장소 소유자가 활성화했다면 Security → Advisories의 비공개 제보를 사용하세요. 비공개 제보 기능이 없다면 민감한 내용을 올리지 말고 비공개 연락 방법을 요청하세요. 응답 시간은 보장하지 않습니다. 정식 배포에는 코드 서명·웹스토어 심사·독립 검증을 추가해야 합니다.

---

## English

Basic screen finding runs locally. Navigation labels may include hidden DOM items with explicit parent relationships. Registered FEMS paths require a visible, enabled parent group. Guidance does not bypass menu visibility or access controls. Queries and candidates are not stored or sent to a model. Basic mode does not request native messaging or start agent polling. Agent data sharing below applies only after separate agent connection.

Screen Guide 0.4.0 preview is an unsigned Windows/Chrome beta. It is not a Chrome Web Store build or an external security certification. Do not bypass Windows or browser warnings.

### Boundaries

- The extension has `activeTab`, `scripting` and `storage`. `nativeMessaging` is optional. There are no always-on content scripts, broad host permissions or external model endpoints.
- Only the extension popup can grant a tab connection. Requests are bound to the extension, tab, origin and document. A changed document or another origin cannot reuse the grant.
- The native host accepts its fixed development extension origin. Its local named pipe is limited to the current Windows SID and denies the network SID. No HTTP server, network listener, service, startup task or firewall rule is installed.
- Current-user local processes are inside the trust boundary: the helper intentionally supports local terminal agents. This is not isolation from malware running as the same user.
- The stable development extension key is public and is not a secret signing credential. Avoid installing duplicate development copies. Store distribution/signing is not implemented.

### Data

`inspect` returns visible control names, selectors, viewport flags and guide state (including panel bounds). It excludes password inputs, input values, textarea contents, option lists, cookies, web storage, whole-page HTML and screenshots. URL queries and fragments are removed. A control name or path can still contain business data. What the connected AI agent sends to a model is governed by that agent's configuration and your organization policy.

The extension stores tab/document grants in session storage. It stores only the panel's normalized UI position in extension local storage. It has no model API key field, analytics endpoint or cloud database. Do not put model keys in extension code or public issues.

### Execution and limits

Supported commands: inspect, point, click, drag, guide, stop, hide. No arbitrary JavaScript or shell-execution command is exposed by the helper. Text is rendered with `textContent`. Click/drag instructions draw animations, not page actions. The user performs real clicks and uploads.

Limits: 32KB commands, 64KB frames, 30 steps, 16 sessions, 100 in-memory jobs; inspection is limited to 160 controls / roughly 45KB. Inactive native sessions expire after three minutes without a poll. Explicit revocation is immediate. Each enable/click wait is limited to two minutes; CLI guide result waiting is limited to fifteen minutes. The OS can suspend background pages, so long inactive sessions may need reconnection.

### Installation and removal

The installer writes a generated manifest containing this folder's helper path and this HKCU default value:

`Software\Google\Chrome\NativeMessagingHosts\com.screen_guide.bridge`

The generated manifest is not committed to the repository. The uninstaller removes the registration only when it points to this folder. Moving the folder requires re-registration. Removing the extension clears its stored UI preferences. Do not remove another application's native host key.

### Reporting

Do not post credentials, customer data, production screenshots, private file paths or exploit details publicly. Use the repository's Security → Advisories private-reporting interface if the owner has enabled it; otherwise request a private contact without publishing sensitive details. There is no guaranteed response SLA. Public distribution should add signing/store review and independent testing.
