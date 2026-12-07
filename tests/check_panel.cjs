"use strict";
// Event-model checks, not a substitute for real browser layout/accessibility testing.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
async function page(saved = {x: .25, y: .4}) {
  const nodes = new Map(), events = {}, storage = [], messages = [], targets = new Map(), queries = new Map(), documentEvents = new Map(), frames = new Map();
  let frameId = 0;
  let context, openMessage, interval;
  function node(key = "") {
    const classes = new Set(), attributes = {}, listeners = {};
    const element = {style: {}, hidden: false, dataset: {}, isConnected: false, listeners, children: [],
      classList: {add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name), toggle(name, force) {const value = force ?? !classes.has(name); if (value) classes.add(name); else classes.delete(name); return value;}},
      addEventListener: (name, fn) => {listeners[name] = fn;}, removeEventListener() {},
      setAttribute(name, value) {attributes[name] = value; if (name === "hidden") this.hidden = true;},
      removeAttribute(name) {delete attributes[name]; if (name === "hidden") this.hidden = false;},
      getAttribute: name => attributes[name] ?? null,
      focus() {}, setPointerCapture() {}, contains: () => false, closest: () => null, querySelectorAll: () => [], getClientRects() {return this.hidden ? [] : [{}];},
      append(...children) {this.children.push(...children);}, replaceChildren(...children) {this.children = children;},
      matches() {return Boolean(this.opened);}, showPopover() {this.opened = true;}, hidePopover() {this.opened = false;},
      getBoundingClientRect() {
        const width = key === ".panel" ? Math.min(classes.has("compact") ? 260 : 340, context.innerWidth - 28) : 0;
        const height = key === ".panel" ? classes.has("compact") ? 52 : 240 : 0;
        const x = this.style.left && this.style.left !== "auto" ? parseFloat(this.style.left) : context.innerWidth - width - 20;
        const y = this.style.top && this.style.top !== "auto" ? parseFloat(this.style.top) : context.innerHeight - height - 20;
        return {x, y, left: x, top: y, right: x + width, bottom: y + height, width, height};
      }
    };
    return element;
  }
  const lookup = key => {if (!nodes.has(key)) nodes.set(key, node(key)); return nodes.get(key);};
  const host = node("host"); host.attachShadow = () => ({querySelector: lookup});
  const document = {createElement: tag => tag === "screen-guide-overlay" ? host : Object.assign(node(tag), {tagName: tag.toUpperCase()}), querySelectorAll: selector => queries.get(selector) || (targets.has(selector) ? [targets.get(selector)] : []),
    addEventListener(name, fn) {if (!documentEvents.has(name)) documentEvents.set(name, new Set()); documentEvents.get(name).add(fn);},
    removeEventListener(name, fn) {documentEvents.get(name)?.delete(fn);},
    documentElement: {dataset: {screenGuidePlayground: "true"}, append(value) {value.isConnected = true;}}};
  context = vm.createContext({document, CSS: {escape: value => value}, crypto: require("node:crypto").webcrypto, TextEncoder, AbortController, DOMException, performance, innerWidth: 1100, innerHeight: 800, location: {hostname: "example.test", protocol: "https:", host: "example.test", pathname: "/practice"},
    setTimeout, clearTimeout, setInterval(fn) {interval = fn;}, requestAnimationFrame(fn) {frames.set(++frameId, fn); return frameId;}, cancelAnimationFrame(id) {frames.delete(id);}, matchMedia: () => ({matches: false}), getComputedStyle: () => ({visibility: "visible"}), addEventListener: (name, fn) => {events[name] = fn;}, visualViewport: {addEventListener() {}}, ResizeObserver: class {observe() {}},
    chrome: {runtime: {id: "test", sendMessage: async value => {messages.push(value); return {ok: true, disabled: true};}, onMessage: {addListener(fn) {openMessage = fn;}}}, storage: {local: {get: async () => ({panelPosition: saved}), set: async value => {storage.push(structuredClone(value));}}}}
  });
  for (const file of ["core.js", "search.js", "content.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../extension", file), "utf8"), context);
  await new Promise(resolve => setImmediate(resolve));
  return {context, nodes, events, storage, messages, host, guide: context.__screenGuide, openMessage, interval, frames, queries, document,
    target(id, title = id) {const el = node(id); Object.assign(el, {id: id.slice(1), isConnected: true, tagName: "BUTTON", innerText: title, textContent: title}); el.getBoundingClientRect = () => ({x: 50, y: 50, left: 50, top: 50, right: 150, bottom: 90, width: 100, height: 40}); targets.set(id, el); return el;},
    dispatch(name, value) {for (const fn of [...documentEvents.get(name) || []]) fn(value);},
    frame() {for (const [id, fn] of [...frames]) {frames.delete(id); fn(performance.now() + 1000);}}
  };
}
const event = (extra = {}) => ({button: 0, pointerId: 7, clientX: 200, clientY: 200, isTrusted: true, preventDefault() {}, stopPropagation() {}, ...extra});
(async () => {
  const test = await page(), {guide, nodes, context} = test;
  const handle = nodes.get("#handle"), before = guide.inspect().guide.panel;
  test.openMessage({type: "sg-open", agent: false}, {id: "test"}); await test.interval();
  assert.equal(test.messages.length, 0, "Basic mode started native polling");
  test.openMessage({type: "sg-open", agent: true}, {id: "another-extension"}); await test.interval();
  assert.equal(test.messages.length, 0, "Another sender enabled agent mode");
  assert(nodes.get("#status").textContent.length > 0, "Opening guidance left a blank message");
  assert.equal(before.x, 197, "Saved position was not restored");
  handle.listeners.pointerdown(event({isTrusted: false})); handle.listeners.pointermove(event({clientX: 600}));
  assert.equal(guide.inspect().guide.panel.x, before.x, "Untrusted pointer event moved the panel");
  handle.listeners.pointerdown(event()); handle.listeners.pointermove(event({clientX: 300, clientY: 260})); handle.listeners.pointerup(event());
  assert.equal(guide.inspect().guide.panel.x, before.x + 100);
  assert.equal(guide.inspect().guide.panel.y, before.y + 60);
  const afterDrag = guide.inspect().guide.panel;
  handle.listeners.keydown(event({key: "ArrowRight"}));
  assert.equal(guide.inspect().guide.panel.x, afterDrag.x + 10);
  handle.listeners.keydown(event({key: "ArrowDown", shiftKey: true}));
  assert.equal(guide.inspect().guide.panel.y, afterDrag.y + 40);
  assert(test.storage.length >= 3 && Object.keys(test.storage.at(-1)).join() === "panelPosition");
  const stored = test.storage.at(-1).panelPosition;
  assert([stored.x, stored.y].every(value => value >= 0 && value <= 1));
  nodes.get("#collapse").onclick(); assert.equal(guide.inspect().guide.collapsed, true);
  nodes.get("#collapse").onclick(); assert.equal(guide.inspect().guide.collapsed, false);
  for (const [width, height] of [[800, 600], [420, 640], [320, 480]]) {
    context.innerWidth = width; context.innerHeight = height; test.events.resize(); const p = guide.inspect().guide.panel;
    assert(p.x >= 0 && p.y >= 0 && p.x + p.width <= width && p.y + p.height <= height, "Panel escaped the viewport");
  }
  nodes.get("#close").onclick(); assert.equal(test.host.hidden, true); guide.show(); assert.equal(test.host.hidden, false);
  await new Promise(resolve => setImmediate(resolve)); assert(test.messages.some(value => value.type === "sg-revoke"));
  const reloaded = await page(stored);
  assert(Math.abs(reloaded.guide.inspect().guide.panel.x - (14 + stored.x * 732)) < .001);
  const clicks = await page(), first = clicks.target("#first"), second = clicks.target("#second");
  const shown = () => [".cursor", ".bubble", ".highlight", ".ghost", ".trail"].filter(key => !clicks.nodes.get(key).hidden);
  const click = (target, extra = {}) => clicks.dispatch("click", event({composedPath: () => [{}, target], ...extra}));
  async function nextFrame() {const deadline = performance.now() + 2000; while (!clicks.frames.size) {assert(performance.now() < deadline, "Animation did not start"); await new Promise(resolve => setTimeout(resolve, 5));}}
  let running = clicks.guide.execute({action: "point", target: {selector: "#first"}});
  await nextFrame(); clicks.frame(); await running;
  assert(shown().includes(".cursor")); assert.equal(clicks.nodes.get("#stop").disabled, false);
  click(first, {isTrusted: false}); click(second); assert(shown().length, "Untrusted or unrelated click dismissed guidance");
  click(first); assert.deepEqual(shown(), [], "Clicking a target's child left stale marks");
  assert.equal(clicks.nodes.get("#stop").disabled, true);
  running = clicks.guide.execute({action: "point", target: {selector: "#first"}});
  await nextFrame(); click(first); assert.deepEqual(shown(), []); clicks.frame(); await running;
  assert.deepEqual(shown(), [], "Animation resurrected marks after an early click");
  running = clicks.guide.execute({action: "guide", steps: [first, second].map((_, i) => ({action: "click", target: {selector: i ? "#second" : "#first"}, waitFor: "click"}))});
  await nextFrame(); click(first); clicks.frame(); assert.deepEqual(shown(), []);
  await nextFrame(); assert(shown().length, "Next step did not appear"); click(first); assert(shown().length, "Previous target dismissed the next step");
  click(second); clicks.frame(); await running; assert.deepEqual(shown(), [], "Completed guide left stale marks");
  running = clicks.guide.execute({action: "point", target: {selector: "#first"}});
  await nextFrame(); clicks.frame(); await running;
  clicks.dispatch("keydown", event({key: "Escape"})); assert.deepEqual(shown(), [], "Esc did not clear a completed point command");
  // A hidden DOM submenu has an explicit aria-controls owner. No page clicks are synthesized.
  const menus = await page(), parent = menus.target("#account-menu", "계좌 관리"), leaf = menus.target("#history", "거래내역"), group = menus.target("#accounts"), nav = {parentElement: menus.document.documentElement, getAttribute: () => null};
  const menuSelector = 'nav button,nav a[href],nav [role="button"],nav [role="menuitem"],aside button,aside a[href],[role="navigation"] button,[role="navigation"] a[href],[role="menu"] [role="menuitem"],[role="tab"]';
  parent.setAttribute("aria-expanded", "false"); parent.setAttribute("aria-controls", "accounts");
  leaf.hidden = true; leaf.parentElement = group; group.parentElement = nav; group.tagName = "DIV";
  menus.queries.set(menuSelector, [parent, leaf]); menus.queries.set('[aria-controls][aria-expanded]', [parent]);
  parent.closest = leaf.closest = selector => selector.startsWith("form,") ? null : nav;
  const search = (test, query) => {if (!test.nodes.has("#goal")) test.openMessage({type: "sg-open", agent: false}, {id: "test"}); test.nodes.get("#goal").value = query; test.nodes.get("#search-form").listeners.submit(event()); return test.nodes.get("#results").children;};
  let results = search(menus, "거래내역 어디서 봐"); assert.equal(results.length, 1, menus.nodes.get("#status").textContent); assert(results[0].children[1].textContent.includes("계좌 관리 → 거래내역"));
  async function menuFrame(test) {const deadline = performance.now() + 2000; while (!test.frames.size) {assert(performance.now() < deadline, test.nodes.get("#status").textContent); await new Promise(resolve => setTimeout(resolve, 5));}}
  const menuClick = (test, target) => test.dispatch("click", event({composedPath: () => [target]}));
  running = results[0].listeners.click(); await menuFrame(menus); assert(menus.nodes.get(".bubble").textContent.includes("계좌 관리"));
  menuClick(menus, parent); parent.setAttribute("aria-expanded", "true"); leaf.hidden = false; menus.frame();
  await menuFrame(menus); assert(menus.nodes.get(".bubble").textContent.includes("거래내역")); menuClick(menus, leaf); menus.frame(); await running;
  assert(menus.nodes.get(".cursor").hidden);
  leaf.hidden = true; parent.setAttribute("aria-expanded", "false"); parent.disabled = true;
  assert.equal(search(menus, "거래내역").length, 0, "Disabled parent exposed a hidden route");
  parent.disabled = false; menus.queries.set('[aria-controls][aria-expanded]', []);
  assert.equal(search(menus, "거래내역").length, 0, "Unowned hidden controls became guessed routes");
  // FEMS removes children from the DOM. Its registered path still finds the parent first.
  const fems = await page(), energy = fems.target("#energy", "에너지 분석"), analysis = fems.target("#analysis", "에너지 분석");
  fems.context.location.hostname = "nextcarbon.net"; energy.setAttribute("aria-expanded", "false");
  let children = [energy]; energy.parentElement = {querySelectorAll: () => children}; analysis.hidden = true;
  fems.queries.set('nav button[aria-expanded],aside button[aria-expanded],[role="navigation"] [aria-expanded]', [energy]);
  results = search(fems, "에너지 분석"); const result = results.find(button => button.children[0].textContent === "에너지 분석"); assert(result);
  running = result.listeners.click(); await menuFrame(fems); assert.equal(fems.nodes.get(".highlight").hidden, false);
  menuClick(fems, energy); analysis.hidden = false; energy.setAttribute("aria-expanded", "true"); children = [energy, analysis]; fems.frame();
  await menuFrame(fems); assert.equal(fems.guide.inspect().guide.step, 2); menuClick(fems, analysis); fems.frame(); await running;
  assert(fems.nodes.get(".cursor").hidden, "Same-named parent/child route did not finish");
  energy.disabled = true; assert.equal(search(fems, "에너지 분석").length, 0, "Unavailable FEMS group remained searchable");
  console.log("PASS: panel drag, trusted pointer guard, keyboard movement, position persistence, compact mode, resize bounds and close revocation (event-model checks)");
  console.log("PASS: trusted target/child click cleanup, early-click animation guard, click-gated next step, completion and Esc cleanup");
  console.log("PASS: hidden DOM submenu search, parent-first guidance, disabled/unowned exclusions and unmounted FEMS same-name parent/child routing");
})().catch(error => {console.error(error); process.exitCode = 1;});
