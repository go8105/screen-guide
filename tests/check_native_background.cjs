"use strict";
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
let handler, messages = [], saved = {}, connections = 0, allowed = true, nativeMessage, updated;
const extension = "test-extension", base = "chrome-extension://" + extension + "/";
const nativePort = {
  onMessage: {addListener: fn => {nativeMessage = fn;}}, onDisconnect: {addListener() {}},
  postMessage(message) {messages.push(message); queueMicrotask(() => nativeMessage({ok: true, job: null, requestId: message.requestId}));}
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../extension/native-background.js"), "utf8"), {
  URL, crypto: require("node:crypto").webcrypto, setTimeout, clearTimeout,
  chrome: {
    runtime: {id: extension, getURL: name => base + name, onMessage: {addListener: fn => {handler = fn;}}, connectNative: host => {assert.equal(host, "com.screen_guide.bridge"); connections++; return nativePort;}},
    storage: {session: {get: async () => structuredClone(saved), set: async value => {saved = structuredClone(value);}}},
    permissions: {contains: async () => allowed},
    tabs: {get: async id => ({id, url: "https://nextcarbon.net/work-order?secret=removed#private"}), onRemoved: {addListener() {}}, onUpdated: {addListener: fn => {updated = fn;}}}
  }
});
const popup = {id: extension, url: base + "fems-popup.html"};
const page = {id: extension, frameId: 0, documentId: "doc-1", tab: {id: 101, url: "https://nextcarbon.net/work-order?secret=removed#private"}, url: "https://nextcarbon.net/work-order"};
const send = (message, sender) => new Promise(resolve => {if (!handler(message, sender, resolve)) resolve(undefined);});
(async () => {
  assert.equal((await send({type: "sg-poll"}, page)).disabled, true);
  assert.equal(connections, 0, "Native host started before user permission");
  assert.equal(await send({type: "sg-authorize", tabId: 101, ai: true}, page), undefined);
  assert.equal(await send({type: "sg-poll"}, {...page, id: "other"}), undefined);
  allowed = false;
  assert.equal((await send({type: "sg-authorize", tabId: 101, ai: false}, popup)).ok, true);
  assert.equal(connections, 0, "Basic mode must work without a native host or nativeMessaging permission");
  assert.equal((await send({type: "sg-authorize", tabId: 101, ai: true}, popup)).ok, false);
  allowed = true;
  assert.equal((await send({type: "sg-authorize", tabId: 101, ai: true}, popup)).ok, true);
  assert.equal((await send({type: "sg-poll", ready: true, page: {url: "https://forged.example/"}}, page)).ok, true);
  const poll = messages.find(message => message.type === "poll");
  assert.equal(poll.page.url, "https://nextcarbon.net/work-order");
  assert.equal(poll.page.title, "nextcarbon.net");
  assert.equal(poll.session, "test-extension:101");
  assert.equal(poll.document, "doc-1");
  assert(!JSON.stringify(poll).includes("secret="));
  updated(101, {status: "loading", url: "https://nextcarbon.net/dashboard"});
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal((await send({type: "sg-poll", ready: true}, {...page, tab: {...page.tab, url: "https://nextcarbon.net/dashboard"}, url: "https://nextcarbon.net/dashboard"})).ok, true, "Same-document SPA navigation revoked the guide");
  assert.equal(await send({type: "sg-poll", ready: true}, {...page, frameId: 1}), undefined);
  assert.equal((await send({type: "sg-poll", ready: true}, {...page, documentId: "doc-2"})).ok, false);
  assert.equal((await send({type: "sg-poll", ready: true}, page)).disabled, true);
  assert(messages.some(message => message.type === "revoke"));
  await send({type: "sg-authorize", tabId: 101, ai: true}, popup);
  updated(101, {url: "https://other.example/"});
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal((await send({type: "sg-poll", ready: true}, page)).disabled, true, "Cross-origin navigation did not revoke");
  console.log("PASS: native opt-in, popup-only approval, tab/document binding, authoritative URL, metadata minimization, iframe denial, revocation");
})().catch(error => {console.error(error); process.exitCode = 1;});
