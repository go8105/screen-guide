"use strict";
const HOST = "com.screen_guide.bridge";
let port = null;
const requests = new Map();
function nativeRequest(message) {
  if (!port) {
    port = chrome.runtime.connectNative(HOST);
    port.onMessage.addListener(response => {
      const pending = requests.get(response?.requestId);
      if (!pending) return;
      clearTimeout(pending.timer); requests.delete(response.requestId);
      if (response.ok) pending.resolve(response); else pending.reject(Error(response.error || "로컬 도구 응답 오류"));
    });
    port.onDisconnect.addListener(() => {
      const detail = chrome.runtime.lastError?.message || "로컬 연결 종료";
      port = null;
      for (const pending of requests.values()) {clearTimeout(pending.timer); pending.reject(Error(detail + " · install-native.cmd 등록과 Chrome 프로필을 확인하세요."));}
      requests.clear();
    });
  }
  return new Promise((resolve, reject) => {
    const requestId = crypto.randomUUID();
    const timer = setTimeout(() => {requests.delete(requestId); reject(Error("로컬 연결 시간이 지났습니다."));}, 5000);
    requests.set(requestId, {resolve, reject, timer});
    try {port.postMessage({...message, requestId});} catch (error) {clearTimeout(timer); requests.delete(requestId); reject(error);}
  });
}
async function grants() {return (await chrome.storage.session.get("grants")).grants || {};}
async function revoke(tabId) {
  const current = await grants(); delete current[tabId]; await chrome.storage.session.set({grants: current});
  if (port) await nativeRequest({type: "revoke", session: chrome.runtime.id + ":" + tabId}).catch(() => {});
}
function publicPage(url) {
  const parsed = new URL(url);
  if (!["https:", "http:", "chrome-extension:"].includes(parsed.protocol)) throw Error("AI 연결은 일반 웹페이지와 확장 연습 페이지에서 지원합니다.");
  if (parsed.protocol === "chrome-extension:" && parsed.hostname !== chrome.runtime.id) throw Error("다른 확장 페이지에는 연결하지 않습니다.");
  return {url: parsed.protocol + "//" + parsed.host + parsed.pathname, title: parsed.hostname};
}
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id || !message || typeof message.type !== "string") return;
  const fromPopup = sender.url === chrome.runtime.getURL("fems-popup.html") && !sender.tab;
  if (message.type === "sg-authorize" && fromPopup) {
    (async () => {
      const tab = await chrome.tabs.get(message.tabId);
      if (message.ai !== true) {await revoke(tab.id); return {ok: true};}
      const page = publicPage(tab.url);
      if (!(await chrome.permissions.contains({permissions: ["nativeMessaging"]}))) throw Error("AI 연결 권한을 먼저 허용하세요.");
      await nativeRequest({type: "ping"});
      const current = await grants(); current[tab.id] = {origin: new URL(page.url).origin, document: null};
      await chrome.storage.session.set({grants: current});
      return {ok: true};
    })().then(reply, error => reply({ok: false, error: error.message}));
    return true;
  }
  if (!["sg-poll", "sg-ack", "sg-revoke"].includes(message.type) || !sender.tab || sender.frameId !== 0) return;
  (async () => {
    const tabId = sender.tab.id;
    if (message.type === "sg-revoke") {await revoke(tabId); return {ok: true};}
    const current = await grants(), grant = current[tabId];
    if (!grant) return {ok: true, disabled: true};
    const page = publicPage(sender.tab.url);
    const documentId = sender.documentId || message.document;
    if (typeof documentId !== "string" || !documentId || documentId.length > 100 || new URL(page.url).origin !== grant.origin || new URL(sender.url).origin !== grant.origin || grant.document && grant.document !== documentId) {
      await revoke(tabId); throw Error("페이지가 바뀌었습니다. 확장 아이콘에서 이 탭을 AI 에이전트에 다시 연결하세요.");
    }
    if (!grant.document) {grant.document = documentId; await chrome.storage.session.set({grants: current});}
    const session = chrome.runtime.id + ":" + tabId;
    return message.type === "sg-poll"
      ? await nativeRequest({type: "poll", session, document: documentId, page, ready: message.ready === true})
      : await nativeRequest({type: "ack", session, id: message.id, result: message.result});
  })().then(reply, error => reply({ok: false, error: error.message}));
  return true;
});
chrome.tabs.onRemoved.addListener(tabId => {revoke(tabId).catch(() => {});});
chrome.tabs.onUpdated.addListener((tabId, change) => {
  // SPA route changes can report loading; documentId remains the authority for same-origin navigation.
  if (change.url) (async () => {const grant = (await grants())[tabId]; if (grant && new URL(change.url).origin !== grant.origin) await revoke(tabId);})().catch(() => {});
});
