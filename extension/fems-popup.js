"use strict";
const status = document.getElementById("status"), connect = document.getElementById("connect");
async function openPage(ai) {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
  const ownPractice = tab?.url === chrome.runtime.getURL("playground.html");
  if (!tab?.id || !ownPractice && !/^https?:/.test(tab.url || "")) throw Error("안내할 일반 웹페이지를 열어주세요. Chrome 설정·스토어·PDF·파일 페이지에는 연결하지 않습니다.");
  const response = await chrome.runtime.sendMessage({type: "sg-authorize", tabId: tab.id, ai});
  if (!response?.ok) throw Error(response?.error || "페이지 연결 실패");
  if (!ownPractice) await chrome.scripting.executeScript({target: {tabId: tab.id}, files: ["core.js", "search.js", "content.js"]});
  await chrome.tabs.sendMessage(tab.id, {type: "sg-open", agent: ai});
  window.close();
}
document.getElementById("practice").onclick = () => chrome.tabs.create({url: chrome.runtime.getURL("playground.html")});
document.getElementById("open").onclick = async () => {
  const button = document.getElementById("open"); button.disabled = true;
  try {await openPage(false);} catch (error) {status.textContent = error.message;}
  finally {button.disabled = false;}
};
connect.onclick = async () => {
  connect.disabled = true; status.textContent = "이 탭의 연결을 확인하고 있습니다…";
  try {
    if (!(await chrome.permissions.request({permissions: ["nativeMessaging"]}))) throw Error("연결 권한을 허용하지 않았습니다. 체험 페이지는 사용할 수 있습니다.");
    await openPage(true);
  } catch (error) {status.textContent = error.message + " 설치 안내에서 install-native.cmd 등록 방법을 확인하세요.";}
  finally {connect.disabled = false;}
};
document.getElementById("disconnect").onclick = async () => {
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    if (!tab?.id) throw Error("현재 탭을 찾지 못했습니다.");
    const response = await chrome.runtime.sendMessage({type: "sg-authorize", tabId: tab.id, ai: false});
    if (!response?.ok) throw Error(response?.error || "연결 해제 실패");
    status.textContent = "이 탭의 AI 연결을 해제했습니다.";
  } catch (error) {status.textContent = error.message;}
};
