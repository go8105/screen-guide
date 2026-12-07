# Screen Guide

**Visible cursor guidance for AI agents.** Show people where to click and how to drag on the webpage they are already using.

[한국어 안내](README.ko.md) · [Download Windows beta](https://github.com/go8105/screen-guide/releases/tag/v0.3.0-beta.1) · [Agent skill](SKILL.md) · [Security](SECURITY.md)

> **0.3.0 beta · Windows + desktop Chrome.** This is a guidance tool: it draws demonstrations. Real clicks, file selection and saving stay with the user. It is not a standalone chatbot or an automatic website operator.

![Screen Guide interface illustration](assets/preview.svg)

## What changed

- A small guidance card replaces the manual selector, coordinate, speed and JSON controls.
- Drag the title to move the card; use arrow keys while the title is focused for keyboard movement. The extension remembers the position.
- Collapse the card, stop with Escape, or close it to revoke the tab connection.
- Keep the card inside the viewport after resizing. Move it out of the way only when it covers the target.
- Existing point, click, drag and user-click-gated sequences remain available to the agent.

## Try it without installing

Download and extract the release ZIP, then open `extension/playground.html` in Chrome. Choose **Start guided practice** / **따라 하기** or the drag demonstration. No account, model key, helper registration or network connection is needed for this local practice.

## Connect your AI agent

1. Download the **Windows ZIP** from [Releases](https://github.com/go8105/screen-guide/releases/tag/v0.3.0-beta.1). Extract the entire ZIP into a folder you will keep.
2. In Chrome, open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select the extracted `extension` folder.
3. Run `install-native.cmd` once. It registers the bundled helper for the current Windows account. No administrator account, background service or open network port is required. If you use a source checkout, run `build-native.cmd` first, or let the installer build the helper using the installed .NET Framework compiler.
4. Open the webpage you want help with. Click the extension icon, then **이 탭을 AI 에이전트에 연결**. Approve the optional local-program connection permission if you choose to use agent control.
5. In an AI agent that can execute local Windows commands, ask it to read the extracted folder's `SKILL.md` and guide you on the connected tab.

Example request:

> Read the Screen Guide folder's SKILL.md. On the connected page, show me where to upload a file. Guide me one step at a time and wait for my clicks. I will select files and save changes myself.

The extension does not contain a language model or require its own model API key. Your agent uses its own supported authentication and billing. A website's built-in chat requires a separate integration before it can send Screen Guide commands.

## Agent interface

Resolve the actual folder path, then use the bundled CLI:

```powershell
.\agent\ScreenGuide.exe status
.\agent\ScreenGuide.exe inspect --filter "Upload"
.\agent\ScreenGuide.exe point --text "Upload" --label "The upload button is here."
.\agent\ScreenGuide.exe run .\examples\practice.json
.\agent\ScreenGuide.exe stop
```

Use targets returned by `inspect`. Add `--session ID` after the subcommand if multiple tabs are connected. `click` and `drag` animate; they do not dispatch real page actions. A guide step with `"waitFor":"click"` waits for the user's trusted click. See [the skill](SKILL.md) for limits, page selection and recovery.

## Site knowledge and support

The engine works with visible top-level HTML controls. The agent needs verified site instructions for hidden menus, company-specific rules and upload formats; a visible button alone does not establish a correct business process. A FEMS production-upload example is included as a limited reference, not universal website knowledge.

Not supported: macOS/Linux native helper, mobile browsers, automatic semantic lookup inside canvas/iframes/site shadow roots, automatic form correction, file-content inspection, or built-in FEMS chat integration. The interface is currently Korean. This beta is unsigned and is not in the Chrome Web Store; do not bypass browser or Windows security warnings.

## Build and check

```powershell
.\build-native.cmd
node tests/check_core.cjs
node tests/check_native_background.cjs
node tests/check_panel.cjs
python tests/check_native.py
```

Python and Node are development/test tools only. End users of the release ZIP do not need them. The native test uses an isolated extension identity and does not modify the registry. Open `tests/renderer-check.html`, `tests/workflow-check.html` and `tests/panel-check.html` in Chrome for browser checks. [Validation details](docs/validation.md).

## Uninstall and updates

Run `uninstall-native.cmd` from the registered folder and remove the extension in Chrome. Only this folder's matching helper registration is removed. No Windows service, startup item, scheduled task or firewall rule is installed.

For updates, stop active guidance, replace the files, reload the extension in Chrome, reload the webpage and connect that tab again. If the folder moves, register it again. Only one Chrome profile can own the helper at a time. The beta uses a stable development extension ID; do not install two copies simultaneously.

## Contributing

Use a local test page or demo account. Do not attach credentials, customer data or production screenshots to issues. Include browser/version, steps, expected result and actual result. Keep page actions in the user's control and preserve explicit per-tab authorization. Security issues: follow [SECURITY.md](SECURITY.md).

[MIT License](LICENSE) · Made by [go8105](https://github.com/go8105).
