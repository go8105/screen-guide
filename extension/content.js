(function () {
  "use strict";
  if (globalThis.__screenGuide) {if (globalThis.__screenGuide.version !== "0.4.0-preview.4") throw Error("페이지를 새로고침한 뒤 다시 여세요."); return;}
  const hasRuntime = typeof chrome !== "undefined" && chrome.runtime?.id;
  const Core = globalThis.ScreenGuideCore;
  const Finder = globalThis.ScreenGuideSearch;
  if (!Core) return;
  const host = document.createElement("screen-guide-overlay");
  host.style.cssText = "all:initial;position:fixed;inset:0;width:100vw;height:100dvh;margin:0;padding:0;border:0;background:transparent;pointer-events:none;z-index:2147483647;overflow:visible;color-scheme:light";
  host.setAttribute("popover", "manual");
  const shadow = host.attachShadow({mode: "closed"});
  shadow.innerHTML = `<style>
    :host::backdrop{background:transparent;pointer-events:none}*{box-sizing:border-box}[hidden]{display:none!important}
    .panel{position:fixed;right:20px;bottom:20px;width:340px;max-width:calc(100vw - 28px);max-height:calc(100dvh - 28px);overflow:auto;pointer-events:auto;background:#fff;color:#192339;border:1px solid #e0e4ed;border-radius:18px;box-shadow:0 8px 36px #17213b20;font:14px/1.6 system-ui,sans-serif}
    .panel.compact{width:260px}header{display:flex;align-items:center;gap:3px;padding:10px 10px 10px 8px;border-bottom:1px solid #edf0f5}.compact header{border-bottom:0}
    button{font:inherit;cursor:pointer;color:inherit}button:focus-visible,input:focus-visible{outline:3px solid #a48be8;outline-offset:2px}button:disabled{opacity:.5;cursor:default}.handle{display:flex;align-items:center;gap:8px;flex:1;min-width:0;border:0;background:transparent;text-align:left;padding:5px 8px;cursor:grab;touch-action:none;user-select:none}.dragging .handle{cursor:grabbing}.grip{display:block;width:8px;height:16px;color:#9aa4b7}.logo{display:block;width:26px;height:26px}.grip svg,.logo svg{display:block;width:100%;height:100%}.handle strong{font-size:13px;white-space:nowrap;letter-spacing:-.1px;overflow:hidden;text-overflow:ellipsis}.grip,.logo,.icon{flex-shrink:0}.icon{display:grid;place-items:center;border:0;background:transparent;border-radius:7px;min-width:30px;height:32px;padding:6px;color:#7c8598}.icon svg{display:block;width:20px;height:20px}.expand-stroke{display:none}.compact .expand-stroke{display:block}.icon:hover{background:#f3f0fb;color:#6840b9}
    .body{padding:16px 18px 18px}.meta{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}.eyebrow{font-size:11px;font-weight:700;letter-spacing:.08em;color:#8390a6}.connection{font-size:11px;padding:3px 9px;border-radius:20px;background:#f1f3f7;color:#627086;white-space:nowrap}.connection[data-state=connected]{background:#e8f7f1;color:#18785d}.connection[data-state=error]{background:#fff0ed;color:#a34b3b}.status{margin:0;font-size:15px;line-height:1.7;font-weight:550;overflow-wrap:anywhere;min-height:52px}.bridge{margin:10px 0 0;font-size:12px;line-height:1.7;color:#7c879c;overflow-wrap:anywhere}.actions{display:flex;gap:8px;margin-top:16px}.stop,.example{border:1px solid #e2e6ef;background:#fff;border-radius:9px;padding:8px 12px;font-size:12px;min-height:36px}.stop{flex:1;color:#7b5662}.stop:hover:not(:disabled){background:#fff2f4;border-color:#edcdd5}.example{background:#f3eefc;color:#6840b9;border-color:#e5dcf5}.note{margin:12px 0 0;color:#9aa3b3;font-size:10px}.sr{position:absolute;clip:rect(0,0,0,0);width:1px;height:1px;overflow:hidden}
    .cursor{position:fixed;left:0;top:0;width:34px;height:38px;pointer-events:none;color:#7048cf;filter:drop-shadow(0 2px 2px #0004)}.cursor svg{display:block;width:34px;height:38px}.pressed:after{content:"";position:absolute;width:32px;height:32px;border:3px solid #9264db;background:#9264db25;border-radius:50%;left:-12px;top:-12px}
    .bubble{position:fixed;max-width:min(270px,calc(100vw - 28px));padding:11px 14px;border-radius:11px;background:#7048cf;color:#fff;font:13px/1.7 system-ui,sans-serif;box-shadow:0 4px 16px #35206425;overflow-wrap:anywhere;pointer-events:none}
    .highlight{position:fixed;pointer-events:none;border:2px solid #8c60d7;border-radius:8px;background:#a47be515;box-shadow:0 0 0 3px #a47be519}.ghost{position:fixed;left:0;top:0;max-width:220px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:11px 14px;border:2px solid #8c60d7;border-radius:10px;background:#f3edffed;color:#60359e;font:13px/1.6 system-ui,sans-serif;box-shadow:0 6px 18px #52208c20;pointer-events:none}.trail{position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none}.trail path{fill:none;stroke:#9264db;stroke-width:2;stroke-dasharray:6 7}
    @media(pointer:coarse){.icon{min-width:42px;height:42px}.stop,.example{min-height:44px}}
    .search-label{display:block;font-size:14px;font-weight:600;margin-bottom:8px}.search-row{display:flex;gap:6px}.search-row input{min-width:0;flex:1;font:inherit;border:1px solid #dce1eb;border-radius:9px;padding:10px;color:#192339;background:#fff}.search-row button{border:0;border-radius:9px;padding:9px 13px;background:#7048cf;color:#fff;flex-shrink:0}.search-note{font-size:11px;color:#79859a;margin:8px 0 14px}.results{display:grid;gap:7px;margin:0 0 14px}.result{width:100%;text-align:left;border:1px solid #e3def0;background:#faf8fe;border-radius:10px;padding:10px 12px}.result strong,.result small{display:block;overflow-wrap:anywhere}.result strong{font-size:13px}.result small{font-size:11px;color:#737d91;margin-top:3px}.connection[data-state=local]{background:#f1edfb;color:#6840b9}.status{min-height:0}
  </style>
  <svg class="trail" aria-hidden="true" hidden><path/></svg><div class="highlight" hidden></div><div class="ghost" hidden></div>
  <div class="cursor" aria-hidden="true" hidden><svg viewBox="0 0 34 38"><path d="M3 2 L3 29 L10 23 L16 35 L22 32 L16 21 L27 21 Z" fill="currentColor" stroke="white" stroke-width="2" stroke-linejoin="round"/></svg></div>
  <div class="bubble" role="status" aria-live="polite" hidden></div>
  <section class="panel" aria-label="Screen Guide 안내 패널">
    <header><button class="handle" id="handle" type="button" aria-label="가이드 패널 이동" aria-describedby="move-hint" title="끌어서 이동 · 방향키로 위치 조절"><span class="grip"><svg viewBox="0 0 8 16" fill="currentColor" aria-hidden="true"><circle cx="2" cy="3" r="1"/><circle cx="2" cy="8" r="1"/><circle cx="2" cy="13" r="1"/><circle cx="6" cy="3" r="1"/><circle cx="6" cy="8" r="1"/><circle cx="6" cy="13" r="1"/></svg></span><span class="logo"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect width="24" height="24" rx="7" fill="#7048cf"/><path d="M7.5 16.5L16.5 7.5M7.5 7.5H16.5V16.5" stroke="white" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/></svg></span><strong>Screen Guide</strong></button><button class="icon" type="button" id="collapse" aria-label="안내 패널 접기" aria-expanded="true" title="접기"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M5 10H15"/><path class="expand-stroke" d="M10 5V15"/></svg></button><button class="icon" type="button" id="close" aria-label="안내 닫기 및 연결 해제" title="닫기·연결 해제"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6L14 14M14 6L6 14"/></svg></button></header>
    <span class="sr" id="move-hint">제목을 끌어 이동하거나, 제목에 초점을 두고 방향키로 이동하세요. Shift와 함께 누르면 크게 이동합니다.</span>
    <div class="body" id="guide-content"><div class="meta"><span class="eyebrow" id="progress">화면 찾기</span><span class="connection" id="connection" data-state="local">기기 내 검색</span></div>
      <form id="search-form"><label class="search-label" for="goal">어떤 화면을 찾으세요?</label><div class="search-row"><input id="goal" type="text" maxlength="120" autocomplete="off" placeholder="예: 설비별 예측 어디로 가?"><button type="submit" id="search-submit">찾기</button></div></form><p class="search-note">메뉴 이름과 등록 경로를 검색합니다. AI 대화·API 호출 없이 동작합니다.</p>
      <div class="results" id="results" aria-label="찾은 화면 후보"></div>
      <p class="status" id="status" role="status" aria-live="polite">찾을 화면을 입력하면 후보와 이동 위치를 보여드립니다.</p><p class="bridge" id="bridge">현재 페이지의 메뉴부터 확인합니다.</p>
      <div class="actions"><button id="stop" class="stop" type="button" disabled>안내 중지 · Esc</button></div><p class="note">실제 클릭·파일 선택·저장은 직접 진행합니다.</p>
    </div>
  </section>`;
  const $ = selector => shadow.querySelector(selector);
  const panel = $(".panel"), cursor = $(".cursor"), bubble = $(".bubble"), ring = $(".highlight"), ghost = $(".ghost");
  const trail = $(".trail"), path = $(".trail path");
  let current = {x: Math.round(innerWidth * .4), y: Math.round(innerHeight * .4)};
  let controller = null, panelDrag = null, panelAnchor = null, markedTarget = null, marksVersion = 0;
  let stepIndex = 0, stepCount = 0, phase = "ready", connected = false;
  let pollBusy = false, agentRunning = 0, visible = false, agentEnabled = false;
  let internalScroll = false;
  const documentNonce = crypto.randomUUID();
  const candidateSelector = 'button,a[href],input:not([type="hidden"]):not([type="password"]),select,textarea,[role="button"],[role="tab"],[role="menuitem"],[draggable="true"],[data-guide]';
  const say = text => {$("#status").textContent = text; updateState();};
  function updateState() {
    $("#progress").textContent = controller && stepCount ? `단계 ${stepIndex} / ${stepCount}` : phase === "done" ? "안내 완료" : phase === "error" ? "화면 확인 필요" : phase === "stopped" ? "안내 중지" : "화면 찾기";
    $("#stop").disabled = !controller && cursor.hidden;
  }
  function connection(state, detail) {$("#connection").dataset.state = state; $("#connection").textContent = state === "connected" ? "에이전트 연결됨" : state === "local" ? "기기 내 검색" : state === "practice" ? "연습 모드" : state === "error" ? "연결 확인" : "연결 대기"; $("#bridge").textContent = detail;}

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
    return {url: location.protocol + "//" + location.host + location.pathname, viewport: {width: innerWidth, height: innerHeight}, guide: {version: "0.4.0-preview.4", running: Boolean(controller), phase, step: stepIndex, total: stepCount, collapsed: panel.classList.contains("compact"), message: $("#status").textContent, panel: {x: r.x, y: r.y, width: r.width, height: r.height}}, truncated: elements.length < items.length, elements};
  }
  function clearMarks() {markedTarget = null; marksVersion++; for (const el of [cursor, bubble, ring, ghost, trail]) el.setAttribute("hidden", ""); cursor.classList.remove("pressed");}
  function stop(message = "안내를 중지했습니다. 찾을 화면을 다시 입력할 수 있습니다.") {controller?.abort(); controller = null; phase = message ? "stopped" : "ready"; clearMarks(); say(message || "찾을 화면을 입력하면 후보와 이동 위치를 보여드립니다.");}
  function show() {
    if (!host.isConnected) document.documentElement.append(host);
    visible = true; host.hidden = false;
    setCollapsed(false);
    try {if (!host.matches(":popover-open")) host.showPopover();} catch {host.removeAttribute("popover");}
    applyAnchor();
    if (!agentEnabled) connection("local", "현재 페이지의 메뉴와 등록 경로를 기기 안에서 검색합니다.");
  }
  function hide() {stop("안내를 닫았습니다."); visible = false; agentEnabled = false; try {host.hidePopover();} catch {} host.hidden = true; if (hasRuntime) runtimeMessage({type: "sg-revoke"}).catch(() => {});}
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
    const from = {...current}, version = marksVersion;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 850;
    return new Promise((resolveMove, reject) => {
      let frame, started = performance.now();
      const onAbort = () => {cancelAnimationFrame(frame); reject(new DOMException("안내 중지", "AbortError"));};
      signal.addEventListener("abort", onAbort, {once: true});
      const tick = now => {
        if (signal.aborted) {onAbort(); return;}
        if (version !== marksVersion) {signal.removeEventListener("abort", onAbort); resolveMove(); return;}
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
      markedTarget = el;
      const version = marksVersion;
      const waiting = step.waitFor === "click" ? waitForClick(el, signal) : null;
      if (waiting) waiting.catch(() => {});
      caption(step.label || (step.action === "click" ? "여기를 클릭하세요." : "찾는 위치는 여기입니다."), at);
      await move(at, signal);
      if (step.action === "click" && version === marksVersion) {cursor.classList.add("pressed"); await pause(500, signal); cursor.classList.remove("pressed");}
      if (waiting) {say(step.label || "표시한 대상을 직접 클릭하면 다음 단계로 이동합니다."); await waiting; await pause(100, signal);}
    }
  }
  async function execute(raw, arrival, prepare) {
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
      for (let i = 0; i < steps.length; i++) {
        stepIndex = i + 1; say(`${i + 1}/${steps.length} · ${steps[i].label || "보조 커서 시연 중"}`);
        const step = prepare ? await prepare(steps[i], i, own.signal) : steps[i];
        await animateStep(step, own.signal, command.action === "guide");
        if (i < steps.length - 1) await pause(500, own.signal);
      }
      const arrived = arrival ? await arrival(own.signal) : null;
      phase = "done"; say(arrived || (cursor.hidden ? "선택한 위치의 안내를 마쳤습니다. 열린 화면을 확인해주세요." : "위치를 표시했습니다. 실제 클릭과 작업은 직접 진행해주세요.")); return {message: "시연 완료", steps: steps.length};
    } finally {if (controller === own) {controller = null; updateState();}}
  }
  async function run(raw, arrival, prepare) {
    try {return await execute(raw, arrival, prepare);} catch (error) {if (error.name !== "AbortError") {phase = "error"; clearMarks(); say(error.message);} throw error;}
  }
  function setCollapsed(value) {
    panel.classList.toggle("compact", value); $("#guide-content").hidden = value;
    $("#collapse").setAttribute("aria-label", value ? "안내 패널 펼치기" : "안내 패널 접기");
    $("#collapse").setAttribute("aria-expanded", String(!value)); $("#collapse").title = value ? "펼치기" : "접기"; fitPanel();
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
  const navigationRegion = 'nav,aside,[role="navigation"],[role="menu"],[role="tablist"]';
  const menuName = el => Core.normalize(el.getAttribute("aria-label") || el.innerText || el.textContent).slice(0, 120);
  function menuParents(el) {
    const parents = [];
    const toggles = Array.from(document.querySelectorAll('[aria-controls][aria-expanded]')).filter(toggle => toggle.closest(navigationRegion));
    for (let node = el.parentElement; node && node !== document.documentElement; node = node.parentElement) {
      const controls = node.id ? toggles.filter(toggle => (toggle.getAttribute("aria-controls") || "").split(/\s+/).includes(node.id)) : [];
      if (node.tagName === "DETAILS") {const summary = Array.from(node.children).find(child => child.tagName === "SUMMARY"); if (summary) controls.push(summary);}
      if (controls.length > 1) return []; // Ambiguous ownership must not become a guessed path.
      if (controls[0] && !parents.includes(controls[0])) parents.push(controls[0]);
    }
    return parents.reverse();
  }
  function menuEntries() {
    const selector = 'nav button,nav a[href],nav [role="button"],nav [role="menuitem"],aside button,aside a[href],[role="navigation"] button,[role="navigation"] a[href],[role="menu"] [role="menuitem"],[role="tab"]';
    const seen = new Set(), entries = [];
    for (const el of document.querySelectorAll(selector)) {
      if (el.disabled || el.getAttribute("aria-disabled") === "true" || el.closest('form,input,textarea,[contenteditable="true"]')) continue;
      const visible = rendered(el), parents = visible ? [] : menuParents(el);
      if (!visible && (!parents.length || parents.some(parent => parent.disabled || parent.getAttribute("aria-disabled") === "true"))) continue;
      const closed = parents.filter(parent => parent.tagName === "SUMMARY" ? !parent.parentElement.open : parent.getAttribute("aria-expanded") === "false");
      if (!visible && (!closed.length || closed.length >= 30 || !rendered(closed[0]))) continue;
      const title = menuName(el); if (!title || title.length > 100) continue;
      const href = el.getAttribute("href");
      if (href) {try {const url = new URL(href, location.href); if (!/^https?:$/.test(url.protocol) || url.origin !== location.origin) continue;} catch {continue;}}
      const target = selectorFor(el); if (seen.has(target)) continue; seen.add(target);
      const region = el.closest(navigationRegion);
      entries.push(closed.length ? {id: target, title, kind: "submenu", steps: [...closed.map(parent => ({selector: selectorFor(parent), title: menuName(parent)})), {selector: target, title}], trail: [...closed.map(menuName), title].join(" → ")} : {id: target, title, kind: "menu", selector: target, trail: region?.getAttribute("aria-label") || "현재 화면의 메뉴·링크"});
      if (entries.length >= 300) break;
    }
    return entries;
  }
  function routeHeading(route) {
    if (!route.pathname) return null;
    if (location.pathname !== route.pathname) return null;
    return Array.from(document.querySelectorAll('h1,[role="heading"][aria-level="1"]')).find(el => rendered(el) && Core.normalize(el.textContent) === route.heading) || null;
  }
  function routeParent(route) {
    const parents = Array.from(document.querySelectorAll('nav button[aria-expanded],aside button[aria-expanded],[role="navigation"] [aria-expanded]')).filter(el => rendered(el) && !el.disabled && el.getAttribute("aria-disabled") !== "true" && name(el) === route.steps[0]);
    if (parents.length > 1) throw Error("같은 이름의 상위 메뉴가 여러 개입니다. 메뉴 구조를 확인해주세요.");
    return parents[0] || null;
  }
  function routeChild(route) {
    const parent = routeParent(route);
    if (!parent) throw Error("현재 화면·계정에서 상위 메뉴를 확인할 수 없습니다. 메뉴 표시와 접근 권한을 확인해주세요.");
    const children = Array.from(parent.parentElement.querySelectorAll('button,a[href],[role="menuitem"]')).filter(el => el !== parent && rendered(el) && !el.disabled && el.getAttribute("aria-disabled") !== "true" && name(el) === route.title);
    if (children.length > 1) throw Error("이 상위 메뉴 안에 같은 이름의 항목이 여러 개입니다. 다시 확인해주세요.");
    return children[0] || null;
  }
  async function chooseResult(result) {
    $("#results").replaceChildren();
    try {
      if (result.kind === "submenu") {
        const steps = result.steps.map(step => ({action: "click", target: {selector: step.selector}, label: step.title + "을(를) 직접 눌러주세요.", waitFor: "click"}));
        await run({action: "guide", steps}, null, async (step, index, signal) => {
          const el = await resolveReady(step.target, signal, true);
          if (menuName(el) !== result.steps[index].title) throw Error("메뉴 구조가 변경되었습니다. 다시 검색해주세요.");
          return step;
        }); return;
      }
      if (result.kind !== "route") {await run({action: "point", target: {selector: result.selector}, label: result.title + "은(는) 여기입니다. 직접 클릭해주세요."}); return;}
      const heading = routeHeading(result);
      if (heading) {say("이미 " + result.title + " 화면에 있습니다."); return;}
      const parent = routeParent(result), child = routeChild(result);
      const steps = (child ? [result.title] : result.steps).map((text, index) => ({action: "click", target: !child && index === 0 ? {selector: selectorFor(parent)} : {text}, label: text + "을(를) 직접 눌러주세요.", waitFor: "click"}));
      await run({action: "guide", steps}, result.pathname ? async signal => {
        say("목적 화면이 열렸는지 확인하고 있습니다.");
        const deadline = performance.now() + 7000;
        while (!routeHeading(result)) {check(signal); if (performance.now() > deadline) throw Error("클릭했지만 목적 화면 도착을 확인하지 못했습니다. 현재 권한과 메뉴를 확인한 뒤 다시 찾아주세요."); await pause(100, signal);}
        return result.title + " 화면에 도착했습니다.";
      } : null, async (step, index, signal) => {
        if (!child && index === 0) return step;
        const deadline = performance.now() + 7000;
        let el;
        while (!(el = routeChild(result))) {check(signal); if (performance.now() > deadline) throw Error("상위 메뉴를 눌렀지만 하위 메뉴가 보이지 않습니다. 권한·메뉴 변경 여부를 확인해주세요."); await pause(100, signal);}
        return {...step, target: {selector: selectorFor(el)}};
      });
    } catch (error) {if (error.name !== "AbortError") {phase = "error"; clearMarks(); say(error.message);}}
  }
  $("#search-form").addEventListener("submit", event => {
    event.preventDefault(); stop(""); $("#results").replaceChildren();
    const query = $("#goal").value.trim();
    if (query.length < 2 || query.length > 120) {say("찾을 화면을 2~120자로 입력해주세요."); return;}
    if (!Finder) {say("확장을 새로고침한 뒤 다시 열어주세요."); return;}
    try {
      const results = Finder.rank(query, menuEntries(), location.hostname, route => Boolean(routeParent(route)));
      if (!results.length) {say("확인 가능한 메뉴와 등록 경로에 없습니다. 메뉴 정보가 없는 사이트는 전체 메뉴를 펼친 뒤 다시 검색해주세요."); return;}
      say("찾는 화면을 후보에서 선택하면 보조 커서로 안내합니다.");
      for (const result of results) {
        const button = document.createElement("button"); button.type = "button"; button.className = "result";
        const title = document.createElement("strong"), detail = document.createElement("small");
        title.textContent = result.title; detail.textContent = result.trail + (result.kind === "route" ? " · 등록 경로" : result.kind === "submenu" ? " · 접힌 메뉴" : " · 위치 표시");
        button.append(title, detail); button.addEventListener("click", () => chooseResult(result)); $("#results").append(button);
      }
    } catch (error) {say(error.message);}
  });
  document.addEventListener("click", event => {
    if (!event.isTrusted || !markedTarget || !event.composedPath().includes(markedTarget)) return;
    clearMarks();
    if (!controller) say("선택한 메뉴의 안내를 마쳤습니다.");
    updateState();
  }, true);
  document.addEventListener("keydown", event => {if (visible && event.key === "Escape" && (controller || !cursor.hidden)) {event.preventDefault(); stop();}}, true);
  const resized = () => {if (controller) stop("화면 크기·배율이 바뀌어 안내를 멈췄습니다. 현재 화면에서 다시 안내를 요청해주세요."); else clearMarks(); current = {x: Math.min(current.x, innerWidth - 30), y: Math.min(current.y, innerHeight - 40)}; applyAnchor();};
  addEventListener("resize", resized);
  visualViewport?.addEventListener("resize", resized);
  new ResizeObserver(() => fitPanel()).observe(panel);
  addEventListener("scroll", event => {if (event.composedPath?.().includes(host) || internalScroll) return; if (controller) stop("화면이 스크롤되어 안내를 멈췄습니다. 다시 시연하세요."); else clearMarks();}, {passive: true, capture: true});
  async function runtimeMessage(message) {if (!hasRuntime) throw Error("직접 시연 모드 · AI 연결은 Chrome 확장에서 지원합니다."); return chrome.runtime.sendMessage({...message, document: documentNonce});}
  async function poll() {
    if (!visible || pollBusy || !hasRuntime || !agentEnabled) return;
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
  if (hasRuntime) {chrome.runtime.onMessage.addListener((message, sender) => {if (sender.id === chrome.runtime.id && message?.type === "sg-open") {stop(""); agentEnabled = message.agent === true; show(); if (agentEnabled) poll(); else {connected = false; $("#goal").focus();}}}); setInterval(poll, 1000);}
  if (hasRuntime) chrome.storage.local.get("panelPosition").then(value => {const p = value.panelPosition; if (!panelDrag && p && [p.x, p.y].every(n => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 1)) {panelAnchor = p; applyAnchor();}}).catch(() => {});
  globalThis.__screenGuide = {version: "0.4.0-preview.4", show, hide, execute: run, inspect};
  if (document.documentElement.dataset.screenGuidePlayground === "true") {show(); connection("local", "연습 페이지의 메뉴를 기기 안에서 검색합니다.");}
})();
