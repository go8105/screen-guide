# Security and privacy

Screen Guide 0.3.0 is an unsigned Windows/Chrome beta. It is not a Chrome Web Store build or an external security certification. Do not bypass Windows or browser warnings.

## Boundaries

- The extension has `activeTab`, `scripting` and `storage`. `nativeMessaging` is optional. There are no always-on content scripts, broad host permissions or external model endpoints.
- Only the extension popup can grant a tab connection. Requests are bound to the extension, tab, origin and document. A changed document or another origin cannot reuse the grant.
- The native host accepts its fixed development extension origin. Its local named pipe is limited to the current Windows SID and denies the network SID. No HTTP server, network listener, service, startup task or firewall rule is installed.
- Current-user local processes are inside the trust boundary: the helper intentionally supports local terminal agents. This is not isolation from malware running as the same user.
- The stable development extension key is public and is not a secret signing credential. Avoid installing duplicate development copies. Store distribution/signing is not implemented.

## Data

`inspect` returns visible control names, selectors, viewport flags and guide state (including panel bounds). It excludes password inputs, input values, textarea contents, option lists, cookies, web storage, whole-page HTML and screenshots. URL queries and fragments are removed. A control name or path can still contain business data. What the connected AI agent sends to a model is governed by that agent's configuration and your organization policy.

The extension stores tab/document grants in session storage. It stores only the panel's normalized UI position in extension local storage. It has no model API key field, analytics endpoint or cloud database. Do not put model keys in extension code or public issues.

## Execution and limits

Supported commands: inspect, point, click, drag, guide, stop, hide. No arbitrary JavaScript or shell-execution command is exposed by the helper. Text is rendered with `textContent`. Click/drag instructions draw animations, not page actions. The user performs real clicks and uploads.

Limits: 32KB commands, 64KB frames, 30 steps, 16 sessions, 100 in-memory jobs; inspection is limited to 160 controls / roughly 45KB. Inactive native sessions expire after three minutes without a poll. Explicit revocation is immediate. Each enable/click wait is limited to two minutes; CLI guide result waiting is limited to fifteen minutes. The OS can suspend background pages, so long inactive sessions may need reconnection.

## Installation and removal

The installer writes a generated manifest containing this folder's helper path and this HKCU default value:

`Software\Google\Chrome\NativeMessagingHosts\com.screen_guide.bridge`

The generated manifest is not committed to the repository. The uninstaller removes the registration only when it points to this folder. Moving the folder requires re-registration. Removing the extension clears its stored UI preferences. Do not remove another application's native host key.

## Reporting

Do not post credentials, customer data, production screenshots, private file paths or exploit details publicly. Use the repository's Security → Advisories private-reporting interface if the owner has enabled it; otherwise request a private contact without publishing sensitive details. There is no guaranteed response SLA. Public distribution should add signing/store review and independent testing.
