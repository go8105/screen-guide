(function () {
  "use strict";
  if (globalThis.__screenGuide) {if (globalThis.__screenGuide.version !== "0.3.0") throw Error("페이지를 새로고침한 뒤 다시 여세요."); return;}
  const hasRuntime = typeof chrome !== "undefined" && chrome.runtime?.id;
  const Core = globalThis.ScreenGuideCore;
  if (!Core) return;
  const host = document.createElement("screen-guide-overlay");
  host.style.cssText = "all:initial;position:fixed;inset:0;width:100vw;height:100dvh;margin:0;padding:0;border:0;background:transparent;pointer-events:none;z-index:2147483647;overflow:visible;color-scheme:light";
  host.setAttribute("popover", "manual");
  const shadow = host.attachShadow({mode: "closed"});
  shadow.innerHTML = `<style>
    :host::backdrop{background:transparent;pointer-events:none}*{box-sizing:border-box}[hidden]{display:none!important}
    .panel{position:fixed;right:20px;bottom:20px;width:340px;max-width:calc(100vw - 28px);max-height:calc(100dvh - 28px);overflow:auto;pointer-events:auto;background:#fff;color:#192339;border:1px solid #e0e4ed;border-radius:18px;box-shadow:0 8px 36px #17213b20;font:14px/1.6 system-ui,sans-serif}
    .panel.compact{width:226px}header{display:flex;align-items:center;gap:3px;padding:10px 10px 10px 8px;border-bottom:1px solid #edf0f5}.compact header{border-bottom:0}
    button{font:inherit;cursor:pointer;color:inherit}button:focus-visible{outline:3px solid #a48be8;outline-offset:2px}button:disabled{opacity:.5;cursor:default}.handle{display:flex;align-items:center;gap:8px;flex:1;min-width:0;border:0;background:transparent;text-align:left;padding:5px 8px;cursor:grab;touch-action:none;user-select:none}.dragging .handle{cursor:grabbing}.grip{color:#9aa4b7;font-size:18px;letter-spacing:-4px;padding-right:4px}.logo{display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:#7048cf;color:#fff;font-size:21px;font-weight:700}.handle strong{font-size:13px;white-space:nowrap;letter-spacing:-.1px}.icon{border:0;background:transparent;border-radius:7px;min-width:30px;height:32px;font-size:16px;color:#7c8598}.icon:hover{background:#f3f0fb;color:#6840b9}
    .body{padding:16px 18px 18px}.meta{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}.eyebrow{font-size:11px;font-weight:700;letter-spacing:.08em;color:#8390a6}.connection{font-size:11px;padding:3px 9px;border-radius:20px;background:#f1f3f7;color:#627086;white-space:nowrap}.connection[data-state=connected]{background:#e8f7f1;color:#18785d}.connection[data-state=error]{background:#fff0ed;color:#a34b3b}.status{margin:0;font-size:15px;line-height:1.7;font-weight:550;overflow-wrap:anywhere;min-height:52px}.bridge{margin:10px 0 0;font-size:12px;line-height:1.7;color:#7c879c;overflow-wrap:anywhere}.actions{display:flex;gap:8px;margin-top:16px}.stop,.example{border:1px solid #e2e6ef;background:#fff;border-radius:9px;padding:8px 12px;font-size:12px;min-height:36px}.stop{flex:1;color:#7b5662}.stop:hover:not(:disabled){background:#fff2f4;border-color:#edcdd5}.example{background:#f3eefc;color:#6840b9;border-color:#e5dcf5}.note{margin:12px 0 0;color:#9aa3b3;font-size:10px}.sr{position:absolute;clip:rect(0,0,0,0);width:1px;height:1px;overflow:hidden}
    .cursor{position:fixed;left:0;top:0;width:34px;height:38px;pointer-events:none;color:#7048cf;filter:drop-shadow(0 2px 2px #0004)}.cursor svg{display:block;width:34px;height:38px}.pressed:after{content:"";position:absolute;width:32px;height:32px;border:3px solid #9264db;background:#9264db25;border-radius:50%;left:-12px;top:-12px}
    .bubble{position:fixed;max-width:min(270px,calc(100vw - 28px));padding:11px 14px;border-radius:11px;background:#7048cf;color:#fff;font:13px/1.7 system-ui,sans-serif;box-shadow:0 4px 16px #35206425;overflow-wrap:anywhere;pointer-events:none}
    .highlight{position:fixed;pointer-events:none;border:2px solid #8c60d7;border-radius:8px;background:#a47be515;box-shadow:0 0 0 3px #a47be519}.ghost{position:fixed;left:0;top:0;max-width:220px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:11px 14px;border:2px solid #8c60d7;border-radius:10px;background:#f3edffed;color:#60359e;font:13px/1.6 system-ui,sans-serif;box-shadow:0 6px 18px #52208c20;pointer-events:none}.trail{position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none}.trail path{fill:none;stroke:#9264db;stroke-width:2;stroke-dasharray:6 7}
    @media(pointer:coarse){.icon{min-width:42px;height:42px}.stop,.example{min-height:44px}}
  </style>
  <svg class="trail" aria-hidden="true" hidden><path/></svg><div class="highlight" hidden></div><div class="ghost" hidden></div>
  <div class="cursor" aria-hidden="true" hidden><svg viewBox="0 0 34 38"><path d="M3 2 L3 29 L10 23 L16 35 L22 32 L16 21 L27 21 Z" fill="currentColor" stroke="white" stroke-width="2" stroke-linejoin="round"/></svg></div>
  <div class="bubble" role="status" aria-live="polite" hidden></div>
  <section class="panel" aria-label="Screen Guide 안내 패널">
    <header><button class="handle" id="handle" type="button" aria-label="가이드 패널 이동" aria-describedby="move-hint" title="끌어서 이동 · 방향키로 위치 조절"><span class="grip" aria-hidden="true">⠿</span><span class="logo" aria-hidden="true">↗</span><strong>Screen Guide</strong></button><button class="icon" type="button" id="collapse" aria-label="안내 패널 접기" aria-expanded="true" title="접기">−</button><button class="icon" type="button" id="close" aria-label="안내 닫기 및 연결 해제" title="닫기·연결 해제">×</button></header>
    <span class="sr" id="move-hint">제목을 끌어 이동하거나, 제목에 초점을 두고 방향키로 이동하세요. Shift와 함께 누르면 크게 이동합니다.</span>
    <div class="body" id="guide-content"><div class="meta"><span class="eyebrow" id="progress">화면 안내</span><span class="connection" id="connection" data-state="waiting">연결 대기</span></div>
      <p class="status" id="status" role="status" aria-live="polite">AI 에이전트에 원하는 작업을 말해주세요.</p><p class="bridge" id="bridge">확장 아이콘에서 이 탭을 연결하면 화면 위에 안내가 나타납니다.</p>
      <div class="actions"><button id="fems-upload" class="example" type="button" hidden>업로드 안내 체험</button><button id="stop" class="stop" type="button" disabled>안내 중지 · Esc</button></div><p class="note">실제 클릭·파일 선택·저장은 직접 진행합니다.</p>
    </div>
  </section>`;
  const $ = selector => shadow.querySelector(selector);
  const panel = $(".panel"), cursor = $(".cursor"), bubble = $(".bubble"), ring = $(".highlight"), ghost = $(".ghost");
  const trail = $(".trail"), path = $(".trail path");
  let current = {x: Math.round(innerWidth * .4), y: Math.round(innerHeight * .4)};
  let controller = null, panelDrag = null, panelAnchor = null;
  let stepIndex = 0, stepCount = 0, phase = "ready", connected = false;
  let pollBusy = false, agentRunning = 0, visible = false;
  let internalScroll = false;
  const documentNonce = crypto.randomUUID();
  const candidateSelector = 'button,a[href],input:not([type="hidden"]):not([type="password"]),select,textarea,[role="button"],[role="tab"],[role="menuitem"],[draggable="true"],[data-guide]';
  const say = text => {$("#status").textContent = text; updateState();};
  function updateState() {
    $("#progress").textContent = controller && stepCount ? `단계 ${stepIndex} / ${stepCount}` : phase === "done" ? "안내 완료" : phase === "error" ? "화면 확인 필요" : phase === "stopped" ? "안내 중지" : "화면 안내";
    $("#stop").disabled = !controller;
    $("#fems-upload").disabled = Boolean(controller);
  }
  function connection(state, detail) {$("#connection").dataset.state = state; $("#connection").textContent = state === "connected" ? "AI 연결됨" : state === "practice" ? "연습 모드" : state === "error" ? "연결 확인" : "연결 대기"; $("#bridge").textContent = detail;}

  const name = el => Core.normalize(el.getAttribute("aria-label") || (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? el.labels?.[0]?.innerText : el.innerText) || el.getAttribute("placeholder") || el.getAttribute("title") || el.getAttribute("alt") || el.tagName).slice(0, 120);
  const rendered = el => el !== host && !host.contains(el) && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  const inView = el => {const r = el.getBoundingClientRect(); return r.top >= 4 && r.left >= 4 && r.bottom <= innerHeight - 4 && r.right <= innerWidth - 4;};
  const candidates = () => Array.from(document.querySelectorAll(candidateSelector)).filter(rendered);
  function selectorFor(el) {
    if (el.id && document.querySelectorAll("#" + CSS.escape(el.id)).length === 1) return "#" + CSS.escape(el.id);
    for (const attribute of ["data-testid", "aria-label"]) {
      const value = el.getAttribute(attribute);
      if (value) {const selector = el.tagName.toLowerCase() + "[" + attribute + "=" + CSS.escape(value) + "]"; if (selector.length < 1000 && document.querySelectorAll(selector).length === 1) return selector;}
    }
    const parts = [];
    for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
      const siblings = Array.from(node.parentElement?.children || []).filter(child => child.tagName === node.tagName);
      parts.unshift(node.tagName.toLowerCase() + (siblings.length > 1 ? ":nth-of-type(" + (siblings.indexOf(node) + 1) + ")" : ""));
      const selector = parts.join(" > ");
      if (document.querySelectorAll(selector).length === 1) return selector;
    }
    throw Error("이 요소의 위치를 고정할 수 없습니다. 다른 요소를 선택하세요.");
  }
  function resolve(target) {
    let matches;
    if (target.selector) {
      try { matches = Array.from(document.querySelectorAll(target.selector)).filter(rendered); }
      catch { throw Error("CSS 선택자가 올바르지 않습니다."); }
    } else {
      const text = Core.normalize(target.text).toLocaleLowerCase();
      const items = candidates();
      matches = items.filter(el => name(el).toLocaleLowerCase() === text);
      if (!matches.length) matches = items.filter(el => name(el).toLocaleLowerCase().includes(text));
    }
    if (!matches.length) throw Object.assign(Error("화면에서 대상을 찾지 못했습니다. 상위 메뉴를 펼치거나 현재 화면을 에이전트에 알려주세요."), {code: "TARGET_MISSING"});
    if (matches.length > 1) throw Error("같은 이름의 대상이 " + matches.length + "개 있습니다. 에이전트가 현재 화면에서 대상을 다시 확인해야 합니다.");
    return matches[0];
  }
  function inspect(filter = "") {
    const query = filter.toLocaleLowerCase();
    const items = candidates().filter(el => !query || name(el).toLocaleLowerCase().includes(query));
    const elements = []; let bytes = 0;
    // ponytail: 160 controls / 45KB; use inspect --filter for dense pages.
    for (const el of items.slice(0, 160)) {
      const entry = {text: name(el), selector: selectorFor(el), tag: el.tagName.toLowerCase(), inViewport: inView(el), disabled: Boolean(el.disabled)};
      bytes += new TextEncoder().encode(JSON.stringify(entry)).length;
      if (bytes > 45000) break;
      elements.push(entry);
    }
    const r = panel.getBoundingClientRect();
    return {url: location.protocol + "//" + location.host + location.pathname, viewport: {width: innerWidth, height: innerHeight}, guide: {version: "0.3.0", running: Boolean(controller), phase, step: stepIndex, total: stepCount, collapsed: panel.classList.contains("compact"), message: $("#status").textContent, panel: {x: r.x, y: r.y, width: r.width, height: r.height}}, truncated: elements.length < items.length, elements};
  }
  function clearMarks() {for (const el of [cursor, bubble, ring, ghost, trail]) el.setAttribute("hidden", ""); cursor.classList.remove("pressed");}
  function stop(message = "안내를 중지했습니다. 다시 시작하려면 AI 에이전트에 요청해주세요.") {controller?.abort(); controller = null; phase = message ? "stopped" : "ready"; clearMarks(); say(message);}
  function show() {
    if (!host.isConnected) document.documentElement.append(host);
    visible = true; host.hidden = false;
    setCollapsed(false);
    try {if (!host.matches(":popover-open")) host.showPopover();} catch {host.removeAttribute("popover");}
    applyAnchor();
  }
  function hide() {stop("안내를 닫았습니다."); visible = false; try {host.hidePopover();} catch {} host.hidden = true; if (hasRuntime) runtimeMessage({type: "sg-revoke"}).catch(() => {});}
  function check(signal) {if (signal.aborted) throw new DOMException("안내 중지", "AbortError");}
  function pause(ms, signal) {
    return new Promise((resolvePause, reject) => {
      check(signal);
      const onAbort = () => {clearTimeout(timer); reject(new DOMException("안내 중지", "AbortError"));};
      const timer = setTimeout(() => {signal.removeEventListener("abort", onAbort); resolvePause();}, ms);
      signal.addEventListener("abort", onAbort, {once: true});
    });
  }
  async function scrollToElement(el, signal) {
    internalScroll = true;
    try {if (!inView(el)) el.scrollIntoView({block: "center", inline: "nearest", behavior: "instant"}); await pause(100, signal);} finally {internalScroll = false;}
    if (!el.isConnected || !rendered(el)) throw Error("대상이 변경되었습니다. 다시 선택하세요.");
  }
  const center = el => {const r = el.getBoundingClientRect(); return {x: Math.min(innerWidth - 30, Math.max(8, r.left + r.width / 2)), y: Math.min(innerHeight - 40, Math.max(8, r.top + r.height / 2))};};
  function mark(el) {const r = el.getBoundingClientRect(); Object.assign(ring.style, {left: r.left - 4 + "px", top: r.top - 4 + "px", width: r.width + 8 + "px", height: r.height + 8 + "px"}); ring.hidden = false;}
  const viewportPoint = ref => ({x: ref.point.x * (innerWidth - 1), y: ref.point.y * (innerHeight - 1)});
  function markPoint(at) {Object.assign(ring.style, {left: at.x - 17 + "px", top: at.y - 17 + "px", width: "34px", height: "34px"}); ring.hidden = false;}
  function fitPanel() {
    if (!visible) return;
    const r = panel.getBoundingClientRect();
    Object.assign(panel.style, {left: Math.max(14, Math.min(r.left, innerWidth - r.width - 14)) + "px", top: Math.max(14, Math.min(r.top, innerHeight - r.height - 14)) + "px", right: "auto", bottom: "auto"});
  }
  function avoidPanel(points) {
    const r = panel.getBoundingClientRect();
    if (points.every(at => at.x < r.left - 35 || at.x > r.right + 35 || at.y < r.top - 35 || at.y > r.bottom + 35)) return;
    const {width, height} = r;
    const corners = [{x: innerWidth - width - 14, y: 14}, {x: 14, y: 14}, {x: innerWidth - width - 14, y: innerHeight - height - 14}, {x: 14, y: innerHeight - height - 14}];
    const corner = corners.find(p => points.every(at => at.x < p.x - 35 || at.x > p.x + width + 35 || at.y < p.y - 35 || at.y > p.y + height + 35)) || corners[0];
    Object.assign(panel.style, {left: corner.x + "px", top: corner.y + "px", right: "auto", bottom: "auto"});
    fitPanel();
  }
  function caption(text, at) {
    bubble.textContent = text; bubble.hidden = false;
    const r = bubble.getBoundingClientRect();
    bubble.style.left = Math.max(10, at.x + 24 + r.width < innerWidth - 10 ? at.x + 24 : at.x - r.width - 24) + "px";
    bubble.style.top = Math.max(10, at.y + 42 + r.height < innerHeight - 10 ? at.y + 42 : at.y - r.height - 22) + "px";
  }
  function draw(at, dragging = false) {
    cursor.style.transform = `translate(${at.x}px,${at.y}px)`; cursor.hidden = false;
    if (dragging) ghost.style.transform = `translate(${Math.max(10, Math.min(innerWidth - ghost.offsetWidth - 10, at.x + 14))}px,${Math.max(10, Math.min(innerHeight - ghost.offsetHeight - 10, at.y - 30))}px)`;
  }
  function move(to, signal, dragging = false) {
    check(signal);
    const from = {...current};
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 850;
    return new Promise((resolveMove, reject) => {
      let frame, started = performance.now();
      const onAbort = () => {cancelAnimationFrame(frame); reject(new DOMException("안내 중지", "AbortError"));};
      signal.addEventListener("abort", onAbort, {once: true});
      const tick = now => {
        if (signal.aborted) {onAbort(); return;}
        const t = Math.min(1, (now - started) / duration), ease = t * t * (3 - 2 * t);
        current = {x: from.x + (to.x - from.x) * ease, y: from.y + (to.y - from.y) * ease};
        draw(current, dragging);
        if (t < 1) frame = requestAnimationFrame(tick);
        else {signal.removeEventListener("abort", onAbort); resolveMove();}
      };
      frame = requestAnimationFrame(tick);
    });
  }
  function waitForClick(el, signal) {
    return new Promise((resolveClick, reject) => {
      check(signal);
      const cleanup = () => {clearTimeout(timer); document.removeEventListener("click", clicked, true); signal.removeEventListener("abort", aborted);};
      const clicked = event => {if (event.isTrusted && event.composedPath().includes(el)) {cleanup(); resolveClick();}};
      const aborted = () => {cleanup(); reject(new DOMException("안내 중지", "AbortError"));};
      const timer = setTimeout(() => {cleanup(); reject(Error("클릭 대기 시간이 지났습니다. 다시 실행하세요."));}, 120000);
      document.addEventListener("click", clicked, true); signal.addEventListener("abort", aborted, {once: true});
    });
  }
  async function resolveReady(target, signal, wait) {
    const deadline = performance.now() + (wait ? 7000 : 0);
    for (;;) {try {return resolve(target);} catch (error) {if (error.code !== "TARGET_MISSING" || performance.now() >= deadline) throw error; await pause(100, signal);}}
  }
  async function animateStep(step, signal, waitForRender) {
    if (step.action === "drag") {
      clearMarks();
      const from = step.from.point ? null : await resolveReady(step.from, signal, waitForRender);
      const to = step.to.point ? null : await resolveReady(step.to, signal, waitForRender);
      if (from) await scrollToElement(from, signal);
      if (from && !inView(from) || to && !inView(to)) throw Error("드래그의 시작점과 도착점이 함께 보이도록 스크롤이나 배율을 조정하세요.");
      const origin = from ? center(from) : viewportPoint(step.from), destination = to ? center(to) : viewportPoint(step.to);
      avoidPanel([origin, destination]);
      if (from) mark(from); else markPoint(origin);
      caption(step.label || "이 위치에서 누른 채로 끌어주세요.", origin);
      await move(origin, signal); cursor.classList.add("pressed");
      ghost.textContent = from ? name(from) : "선택한 시작 지점"; ghost.hidden = false; draw(current, true);
      path.setAttribute("d", `M ${current.x} ${current.y} L ${destination.x} ${destination.y}`); trail.removeAttribute("hidden");
      await pause(380, signal); bubble.hidden = true; if (to) mark(to); else markPoint(destination);
      await move(destination, signal, true); await pause(450, signal);
      cursor.classList.remove("pressed"); ghost.hidden = true;
      caption(step.label || "여기에 놓으세요. 직접 드래그해 보세요.", destination);
    } else {
      let el = step.target.point ? null : await resolveReady(step.target, signal, waitForRender);
      if (el?.disabled && step.waitFor === "click") {
        say(step.label || "선행 작업을 마쳐 버튼이 활성화되면 다음 위치를 안내합니다.");
        const deadline = performance.now() + 120000;
        while (el.disabled) {
          check(signal);
          if (performance.now() > deadline) throw Error("버튼 활성화 대기 시간이 지났습니다. 파일 선택·확정 여부를 확인하고 다시 안내를 요청해주세요.");
          await pause(200, signal); el = await resolveReady(step.target, signal, true);
        }
      }
      clearMarks();
      if (el) await scrollToElement(el, signal);
      const at = el ? center(el) : viewportPoint(step.target);
      avoidPanel([at]); if (el) mark(el); else markPoint(at);
      const waiting = step.waitFor === "click" ? waitForClick(el, signal) : null;
      if (waiting) waiting.catch(() => {});
      caption(step.label || (step.action === "click" ? "여기를 클릭하세요." : "찾는 위치는 여기입니다."), at);
      await move(at, signal);
      if (step.action === "click") {cursor.classList.add("pressed"); await pause(500, signal); cursor.classList.remove("pressed");}
      if (waiting) {say(step.label || "표시한 대상을 직접 클릭하면 다음 단계로 이동합니다."); await waiting; await pause(100, signal);}
    }
  }
  async function execute(raw) {
    if (new TextEncoder().encode(JSON.stringify(raw)).length > 32768) throw Error("안내 명령은 32KB 이내로 등록하세요.");
    const command = Core.command(raw);
    if (command.action === "inspect") return inspect(command.filter);
    if (command.action === "hide") {hide(); return {message: "안내 닫힘"};}
    if (command.action === "stop") {stop(); return {message: "안내 중지됨"};}
    stop(""); show();
    setCollapsed(false);
    const own = new AbortController(); controller = own;
    try {
      const steps = command.action === "guide" ? command.steps : [command];
      stepCount = steps.length; phase = "running";
      for (let i = 0; i < steps.length; i++) {stepIndex = i + 1; say(`${i + 1}/${steps.length} · ${steps[i].label || "보조 커서 시연 중"}`); await animateStep(steps[i], own.signal, command.action === "guide"); if (i < steps.length - 1) await pause(500, own.signal);}
      phase = "done"; say("안내를 마쳤습니다. 실제 작업 결과는 해당 사이트에서 확인해주세요."); return {message: "시연 완료", steps: steps.length};
    } finally {if (controller === own) {controller = null; updateState();}}
  }
  async function run(raw) {
    try {return await execute(raw);} catch (error) {if (error.name !== "AbortError") {phase = "error"; clearMarks(); say(error.message);} throw error;}
  }
  function setCollapsed(value) {
    panel.classList.toggle("compact", value); $("#guide-content").hidden = value;
    $("#collapse").textContent = value ? "+" : "−";
    $("#collapse").setAttribute("aria-label", value ? "안내 패널 펼치기" : "안내 패널 접기");
    $("#collapse").setAttribute("aria-expanded", String(!value)); fitPanel();
  }
  function rememberPosition() {
    const r = panel.getBoundingClientRect();
    panelAnchor = {x: Math.max(0, Math.min(1, (r.left - 14) / Math.max(1, innerWidth - r.width - 28))), y: Math.max(0, Math.min(1, (r.top - 14) / Math.max(1, innerHeight - r.height - 28)))};
    if (hasRuntime) chrome.storage.local.set({panelPosition: panelAnchor}).catch(() => {});
  }
  function applyAnchor() {
    if (panelAnchor && visible) {const r = panel.getBoundingClientRect(); Object.assign(panel.style, {left: 14 + panelAnchor.x * Math.max(0, innerWidth - r.width - 28) + "px", top: 14 + panelAnchor.y * Math.max(0, innerHeight - r.height - 28) + "px", right: "auto", bottom: "auto"});}
    fitPanel();
  }
  function movePanel(left, top) {Object.assign(panel.style, {left: left + "px", top: top + "px", right: "auto", bottom: "auto"}); fitPanel();}
  const handle = $("#handle");
  handle.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isTrusted) return;
    const r = panel.getBoundingClientRect(); panelDrag = {id: event.pointerId, x: event.clientX, y: event.clientY, left: r.left, top: r.top};
    handle.setPointerCapture(event.pointerId); handle.focus(); panel.classList.add("dragging"); event.preventDefault(); event.stopPropagation();
  });
  handle.addEventListener("pointermove", event => {if (panelDrag?.id === event.pointerId) {movePanel(panelDrag.left + event.clientX - panelDrag.x, panelDrag.top + event.clientY - panelDrag.y); event.preventDefault();}});
  function endPanelDrag(event) {if (panelDrag?.id !== event.pointerId) return; panelDrag = null; panel.classList.remove("dragging"); rememberPosition();}
  handle.addEventListener("pointerup", endPanelDrag);
  handle.addEventListener("pointercancel", endPanelDrag);
  handle.addEventListener("lostpointercapture", endPanelDrag);
  handle.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault(); event.stopPropagation(); const r = panel.getBoundingClientRect(), distance = event.shiftKey ? 40 : 10;
    movePanel(r.left + (event.key === "ArrowRight" ? distance : event.key === "ArrowLeft" ? -distance : 0), r.top + (event.key === "ArrowDown" ? distance : event.key === "ArrowUp" ? -distance : 0)); rememberPosition();
  });
  $("#collapse").onclick = () => setCollapsed(!panel.classList.contains("compact"));
  $("#close").onclick = hide; $("#stop").onclick = () => stop();
  $("#fems-upload").hidden = location.hostname !== "nextcarbon.net";
  $("#fems-upload").onclick = () => {
    try {
      const present = target => {try {resolve(target); return true;} catch (error) {if (error.code === "TARGET_MISSING") return false; throw error;}};
      run({action: "guide", steps: Core.femsSteps({menuOpen: present({text: "생산·작업지시 현황"}), onPage: present({text: "생산계획"}), dialogOpen: present({selector: 'div:has(> input[type="file"][accept=".xlsx,.xls"])'}), upload: true})}).catch(() => {});
    } catch (error) {say(error.message);}
  };
  document.addEventListener("keydown", event => {if (visible && event.key === "Escape" && controller) {event.preventDefault(); stop();}}, true);
  const resized = () => {if (controller) stop("화면 크기·배율이 바뀌어 안내를 멈췄습니다. 현재 화면에서 다시 안내를 요청해주세요."); else clearMarks(); current = {x: Math.min(current.x, innerWidth - 30), y: Math.min(current.y, innerHeight - 40)}; applyAnchor();};
  addEventListener("resize", resized);
  visualViewport?.addEventListener("resize", resized);
  new ResizeObserver(() => fitPanel()).observe(panel);
  addEventListener("scroll", event => {if (event.composedPath?.().includes(host) || internalScroll) return; if (controller) stop("화면이 스크롤되어 안내를 멈췄습니다. 다시 시연하세요."); else clearMarks();}, {passive: true, capture: true});
  async function runtimeMessage(message) {if (!hasRuntime) throw Error("직접 시연 모드 · AI 연결은 Chrome 확장에서 지원합니다."); return chrome.runtime.sendMessage({...message, document: documentNonce});}
  async function poll() {
    if (!visible || pollBusy || !hasRuntime) return;
    pollBusy = true;
    try {
      const response = await runtimeMessage({type: "sg-poll", ready: agentRunning === 0});
      if (!response?.ok) throw Error(response?.error || "연결 응답 없음");
      if (response.disabled) {if (connected) stop("이 탭의 AI 연결을 해제했습니다."); connected = false; connection("waiting", "확장 아이콘에서 이 탭을 연결한 뒤, AI 에이전트에 원하는 작업을 말해주세요."); return;}
      connected = true; connection("connected", "연결된 AI 에이전트의 채팅에서 작업을 요청하세요.");
      if (response.job) {
        const job = response.job;
        agentRunning++;
        run(job.command).then(result => runtimeMessage({type: "sg-ack", id: job.id, result: {ok: true, data: result}}), error => runtimeMessage({type: "sg-ack", id: job.id, result: {ok: false, error: error.name === "AbortError" ? "사용자가 안내를 중지했습니다." : error.message}})).catch(() => {}).finally(() => {agentRunning--;});
      }
    } catch (error) {connected = false; connection("error", error.message);}
    finally {pollBusy = false;}
  }
  if (hasRuntime) {chrome.runtime.onMessage.addListener(message => {if (message?.type === "sg-open") {stop(""); show(); poll();}}); setInterval(poll, 1000);}
  if (hasRuntime) chrome.storage.local.get("panelPosition").then(value => {const p = value.panelPosition; if (!panelDrag && p && [p.x, p.y].every(n => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 1)) {panelAnchor = p; applyAnchor();}}).catch(() => {});
  globalThis.__screenGuide = {version: "0.3.0", show, hide, execute: run, inspect};
  if (document.documentElement.dataset.screenGuidePlayground === "true") {show(); if (!hasRuntime) connection("practice", "설치 없이 체험 중입니다. 연습 페이지에서 안내를 시작해보세요."); else poll();}
})();
