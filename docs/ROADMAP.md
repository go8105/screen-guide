# 보완 계획·개발 일정 / Development roadmap

[한국어](#한국어) · [English](#english) · [현재 버전 사용 안내 / README](../README.md)

## 한국어

작성일: 2026-12-07, 시간대: Asia/Seoul. 현재 공개 버전은 0.3.0 베타입니다.
아래는 0.4.0을 위한 계획이며, 구현 완료나 배포 확정 안내가 아닙니다.
1인 개발과 테스트 협조를 가정한 목표 일정입니다. 주말과 12월 25일은 작업일에서 제외했습니다.
테스트 참여자 모집·보안 검토·상점 심사 등 외부 일정은 확정되지 않았습니다.
이 문서는 개발 일정표이며, 백그라운드 작업이나 자동 실행 예약을 만들지 않습니다.

12/07 진행: 로컬 목적 입력·검색과 FEMS 15개 하위 메뉴 경로의 첫 체험판 코드를 구현했습니다. 접힌 메뉴 검색·클릭 후 표시 제거·사용 불가 경로의 후보 제외 자동 검사는 통과했습니다. 실제 FEMS에서는 팝업·기본 검색 패널 열기까지만 확인했으며, 목적 입력부터 끝까지 따라가는 검증은 원격 창 활성화 문제로 남아 있습니다. 최신 구현 범위·직접 확인할 순서·후속 검사는 [검증 기록](validation.md)을 따릅니다.

### 제품 기준

낯선 웹사이트에서 사용자가 원하는 화면까지 직접 찾아가도록 돕습니다.
기본 흐름은 **브라우저에서 목적 입력 → 현재 메뉴와 후보 확인 → 커서 안내 → 사용자 클릭 → 도착 확인**입니다.
일반 사용자는 기본 기능을 위해 Codex 앱, 모델 API 키, 네이티브 연결 도구를 준비하지 않아도 되도록 합니다.
에이전트 스킬은 같은 안내 엔진을 사용하는 선택 연결로 유지합니다.

완료 시연은 브라우저 원격 클릭으로 대신 수행하지 않습니다. 사용자가 직접 따라가고,
확장이 클릭·화면 전환·진행 상태를 확인하는 것으로 증명합니다.

### 보완 우선순위

| 우선순위 | 구현할 내용 | 확인할 결과 |
|---|---|---|
| P0 | 페이지 안의 `화면 찾기` 입력칸, 후보, 단계 안내를 한 패널로 통합 | 어디에 입력하는지 설명 없이 찾을 수 있음 |
| P0 | 일반 안내와 외부 에이전트 연결 분리 | 일반 안내에 `install-native.cmd`·`nativeMessaging`이 필요하지 않음 |
| P0 | 메뉴 이름·링크·접힌 메뉴 구조 수집, 한국어 동의어와 후보 검색 | 유료 AI 호출 없이 목적 후보를 찾음 |
| P0 | 같은 메뉴 이름의 구분, 누락·동적 메뉴의 재탐색 | 불확실한 경로를 확답하지 않고 후보나 미지원 상태로 안내 |
| P0 | 사용자 클릭 이후 URL·제목·표시 상태 확인 | 클릭했다는 사실만으로 도착했다고 판단하지 않음 |
| P0 | 패널 접힘 간격, 빈 대기 문구, 확대·전체화면 대응 | 입력칸·제어 버튼이 잘리지 않고 현재 상태를 설명함 |
| P0 | 메뉴 영역에 한정한 수집과 현재 탭 권한, 안전한 경로 검증 | 입력값·인증정보·금융 내역을 메뉴 탐색에 사용하지 않음 |
| P1 | 사이트별 검증된 경로, 별칭, 도착 조건, 확인 날짜 저장 | 사이트 개편 시 경로를 무조건 재생하지 않고 재확인 |
| P1 | 기존 에이전트 CLI/스킬에서 검색 결과·단계·실패 상태를 재사용 | 별도 안내 엔진을 중복 구현하지 않음 |
| P1 | 한국어 위·영어 아래의 설치·지원 범위·재현 안내와 배포 패키지 | 공개된 기능과 예정 기능을 분명히 구분 |
| 후속 검토 | 선택형 한국어 로컬 AI 또는 클라우드 AI | 규칙 검색이 실패하는 실제 사례를 확보한 뒤 필요성·비용 평가 |

첫 버전에 자유 대화 전체, 기본 Chrome Gemini 패널 연결, 임의 사이트 전체 학습,
자동 금융 거래·인증·저장, 모바일·모든 프레임/캔버스 지원은 포함하지 않습니다.
필요한 입력은 일반적인 목적 문장입니다. 규칙 기반 후보 검색을 AI 대화라고 표시하지 않습니다.

### 구현 구조

기존 커서 표시·드래그 시연·패널 위치·클릭 대기·중지 기능은 재사용합니다.
목적 검색, 메뉴 목록, 진행 확인을 브라우저에서 처리합니다. 외부 에이전트 연결은
선택 권한과 네이티브 연결을 사용하는 별도 진입점으로 남깁니다.

사이트 정보는 현재 메뉴 영역을 우선 사용하고, 존재하는 하위 메뉴·전체 메뉴·내부 검색과
검증된 사이트별 경로로 보완합니다. 동적으로 아직 불러오지 않은 메뉴를 알고 있다고 가정하지 않습니다.
화면에서 이름과 위치를 다시 찾으며 고정 마우스 좌표를 경로 데이터로 저장하지 않습니다.

경로 데이터는 도메인, 목적·별칭, 메뉴 단계, 도착 조건, 지원 화면 구조, 확인 날짜만 갖습니다.
고객 데이터·비밀 URL·임의 실행 코드·인증 토큰을 포함하지 않습니다. 사용자 동의 없이
방문 기록이나 학습된 경로를 공용 서버에 모으지 않습니다.

### 목표 일정

| 기간 (2026년) | 작업 | 산출물·확인 기준 | 상태 |
|---|---|---|---|
| 12/07(월)~12/08(화) | 범위 확정, 입력·후보·안내 UI 정리, 첫 과제 고정 | 기본/에이전트 연결 구분, 화면 상태와 지원 범위 확정 | 코드·문서 구현 / 실제 흐름 검증 중 |
| 12/09(수)~12/11(금) | API 없는 목적 검색, 메뉴 추출·동의어, 일반 안내 연결 | 첫 체험판: FEMS 등록 경로 15개, 도착 조건 검증은 설비 예측 1개 | 체험판 코드·자동 검사 완료 / 실제 흐름 검증 중 |
| 12/14(월)~12/16(수) | 접힌·동적 메뉴, 클릭 후 화면 확인, 실패·중단·확대 대응 | 메뉴가 펼쳐진 다음 다시 탐색하고, 목적 화면 도착을 확인 | 접힌 DOM·FEMS 경로 부분 구현 / 확대·다중 도착 검증 예정 |
| 12/17(목)~12/18(금) | 서로 다른 사이트 구조 검증 | FEMS·은행 공개 메뉴·공공/일반 사이트 등 총 5곳, 과제 30개와 지원표 | 예정 |
| 12/21(월)~12/24(목) | 설치·권한·개인정보 검토, 에이전트 연결 회귀 확인, 패키징 | 일반 모드의 CMD/API 키 의존 제거, 확대·전체화면·새로고침 체크, 스킬 예제 | 예정 |
| 12/28(월)~12/30(수) | 실제 사용자 테스트와 우선 결함 수정 | 목표 15명: 낯선 업무 이용자·디지털 초보·에이전트 사용자 각 5명. 기존 검색과 비교 | 참여자 확보 조건부 |
| 12/31(목) | 결과 검토, 남은 차단 결함 수정, 문서·다운로드 정리 | 검증 기준 통과 시 0.4.0 공개 베타. 실패하면 시험판 유지·일정 재산정 | 검증 통과 조건부 |

첫 체험판과 공개 베타는 다른 단계입니다. 12/11은 범용 사이트 지원 완료일이 아닙니다.
상점 제출 자료 준비와 상점의 실제 승인·입점 제안은 구분합니다. 외부 심사 완료일이나
마켓 순위는 위 일정에 포함하지 않습니다.

### 배포 전 검증 기준

- API 키, 외부 모델 호출, Codex 앱, 네이티브 연결 도구 없이 일반 안내를 사용할 수 있어야 합니다.
- 30개 고정 과제에 대해 성공·미지원·오안내를 따로 공개합니다. 지원 대상으로 선언한 과제는
  90% 이상 성공을 개발 목표로 잡고, 전체 과제의 지원 비율도 함께 공개합니다. 이는 품질 보증 수치가 아닙니다.
- 이름이 같은 메뉴·없는 메뉴·권한으로 가려진 메뉴·미지원 구조에서 경로를 지어내지 않아야 합니다.
- 브라우저 80/100/125/150% 배율과 전체화면에서 패널·입력·중지 버튼이 보이고, 안내 위치가 유효해야 합니다.
- 화면이 바뀌면 대상을 다시 확인하고, 중지·닫기는 즉시 반영해야 합니다.
- 민감 입력값·비밀번호·인증번호·계좌/거래 내역을 탐색·로그·공용 경로 자료에 포함하지 않아야 합니다.
- 개인 금융 작업이나 제출을 자동 실행하지 않습니다. 은행 검증은 공개 메뉴가 기본이며,
  로그인 뒤 화면은 승인된 테스트 환경을 확보한 경우에만 별도 검증합니다.
- 실제 테스트에서는 원격으로 대신 클릭하지 않습니다. 기존 검색 대비 도착 시간·완료 여부·
  잘못된 안내·설치 이탈·질문 입력 위치 이해 여부를 기록합니다. 소수 사용성 테스트를 시장 수요로 일반화하지 않습니다.
- 치명적 권한/개인정보 결함, 은행의 다른 기능을 확신해서 안내하는 결함, 진행 불가능한 핵심 흐름이 남으면 공개 베타를 보류합니다.

### 일정 의존성과 보고 방식

개발·패키징은 이 저장소에서 진행합니다. 테스트 환경·계정 권한 확인과 참여자 모집은
운영자 협조가 필요하며 아직 예약되거나 모집된 상태가 아닙니다. 12/18까지 대상 환경과
참여자를 확보하는 것이 목표입니다. 확보되지 않아도 코드·설치·가상 페이지 검증은 계속할 수 있지만,
실제 사용자 테스트가 끝난 것처럼 발표하지 않습니다.

각 단계는 **작동하는 결과 → 재현 절차 → 통과/실패 → 남은 문제 → 다음 일정**으로 보고합니다.
1,000개 가상 프로필 분석은 우선순위 논의 자료이며, 수요 검증·실제 사용성·동시 사용자 부하 검증을 대신하지 않습니다.
크롤러, 상주 AI 서버, API 요금제, 새 캘린더/알림 서비스는 이번 기본 기능에 추가하지 않습니다.

## English

Created 2026-12-07, Asia/Seoul. The released build remains 0.3.0 beta. This is a target plan
for 0.4.0, assuming one developer and testing support; it is not a release guarantee or an
automatic background-work schedule. Weekends and December 25 are excluded from workdays.

Dec 7 progress: the local query field, 15 FEMS submenu paths, hidden DOM menu guidance and click cleanup are implemented with automated checks. Availability is filtered before the result limit. The live popup/basic panel opened, but a remote window-activation failure prevented completing a query-to-click run. See the current scope and hands-on checks in [validation](validation.md).

The goal is to help people find an unfamiliar website screen themselves:
**enter a goal in the browser → inspect menu candidates → show guidance → wait for the user → verify arrival**.
Basic use should require no model key, paid model call, Codex app, or native helper.
The existing agent skill remains an optional entry point to the same guidance engine.

### Scope and milestones

| Target dates, 2026 | Deliverable |
|---|---|
| Dec 7–8 | Scope, UI states and first tasks implemented; live flow verification pending. |
| Dec 9–11 | Local goal/menu search and basic mode implemented; 15 FEMS paths, one destination condition. Automated checks pass; live flow pending. |
| Dec 14–16 | Hidden DOM and registered FEMS paths partly implemented; broaden arrival conditions and verify cancel/zoom behavior. |
| Dec 17–18 | Thirty fixed tasks across five sites with different structures, including FEMS and public banking menus. |
| Dec 21–24 | Installation/privacy/permission review, optional agent integration regression checks, packaging. |
| Dec 28–30 | Target of 15 real usability participants across three groups, baseline search comparison and priority fixes. Recruitment pending. |
| Dec 31 | Publish 0.4.0 beta only if release gates pass; otherwise retain a test build and revise dates. |

Reuse the cursor renderer, panel, drag demonstrations, trusted-click waiting and stop behavior.
Add local menu extraction, goal matching, candidates, verified routes and progress checks.
Re-resolve elements in the live page rather than saving coordinates. Unknown paths must produce
candidates or an explicit unsupported state. Do not label rule-based search as an AI conversation.

### Release gates and limits

- Basic mode must work without paid model calls, a native helper or another agent app.
- Report successful, unsupported and incorrectly guided tasks separately. Aim for at least 90%
  completion on declared-supported fixed tasks, and publish overall coverage as well; this is a target, not a measured guarantee.
- Check 80/100/125/150% browser zoom and full-screen layout, cancellation and target revalidation.
- Collect navigation metadata only. Exclude credentials, sensitive inputs, account/transaction information,
  private URLs and executable code from navigation indexes and logs. Do not upload browsing history or learned paths without consent.
- Users perform actual clicks and sensitive actions. Do not prove guidance by remotely operating the site for them.
- Test public banking navigation first. Authenticated views need an authorized test environment.
- Block a release on critical privacy/permission issues or unsafe/confidently wrong navigation.

Participants and test environments are not booked. Seek availability by Dec 18. Store review,
marketplace invitations and rankings are outside these dates. The 1,000-profile assumption model
does not replace human usability, demand or concurrent-user load testing.
Optional local/cloud AI may be evaluated later using real failure cases; Gemini's built-in panel
integration and universal website support are not promised in this release.
