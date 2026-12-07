"use strict";
// Event-model checks, not a substitute for real browser layout/accessibility testing.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
async function page(saved = {x: .25, y: .4}) {
  const nodes = new Map(), events = {}, storage = [], messages = [];
  let context;
  function node(key = "") {
    const classes = new Set(), attributes = {}, listeners = {};
    const element = {style: {}, hidden: false, dataset: {}, isConnected: false, listeners,
      classList: {add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name), toggle(name, force) {const value = force ?? !classes.has(name); if (value) classes.add(name); else classes.delete(name); return value;}},
      addEventListener: (name, fn) => {listeners[name] = fn;}, removeEventListener() {},
      setAttribute(name, value) {attributes[name] = value; if (name === "hidden") this.hidden = true;},
      removeAttribute(name) {delete attributes[name]; if (name === "hidden") this.hidden = false;},
      getAttribute: name => attributes[name] ?? null,
      focus() {}, setPointerCapture() {}, contains: () => false,
      matches() {return Boolean(this.opened);}, showPopover() {this.opened = true;}, hidePopover() {this.opened = false;},
      getBoundingClientRect() {
        const width = key === ".panel" ? Math.min(classes.has("compact") ? 226 : 340, context.innerWidth - 28) : 0;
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
  const document = {createElement: () => host, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, documentElement: {dataset: {screenGuidePlayground: "true"}, append(value) {value.isConnected = true;}}};
  context = vm.createContext({document, crypto: require("node:crypto").webcrypto, TextEncoder, AbortController, DOMException, performance, innerWidth: 1100, innerHeight: 800, location: {hostname: "example.test", protocol: "https:", host: "example.test", pathname: "/practice"},
    setTimeout, clearTimeout, setInterval() {}, getComputedStyle: () => ({visibility: "visible"}), addEventListener: (name, fn) => {events[name] = fn;}, visualViewport: {addEventListener() {}}, ResizeObserver: class {observe() {}},
    chrome: {runtime: {id: "test", sendMessage: async value => {messages.push(value); return {ok: true, disabled: true};}, onMessage: {addListener() {}}}, storage: {local: {get: async () => ({panelPosition: saved}), set: async value => {storage.push(structuredClone(value));}}}}
  });
  for (const file of ["core.js", "content.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../extension", file), "utf8"), context);
  await new Promise(resolve => setImmediate(resolve));
  return {context, nodes, events, storage, messages, host, guide: context.__screenGuide};
}
const event = (extra = {}) => ({button: 0, pointerId: 7, clientX: 200, clientY: 200, isTrusted: true, preventDefault() {}, stopPropagation() {}, ...extra});
(async () => {
  const test = await page(), {guide, nodes, context} = test;
  const handle = nodes.get("#handle"), before = guide.inspect().guide.panel;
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
  console.log("PASS: panel drag, trusted pointer guard, keyboard movement, position persistence, compact mode, resize bounds and close revocation (event-model checks)");
})().catch(error => {console.error(error); process.exitCode = 1;});
