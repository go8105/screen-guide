"use strict";
const guide = globalThis.__screenGuide;
const feedback = document.getElementById("feedback");
const statusText = text => {feedback.textContent = text;};
async function demo(command) {
  try {guide.show(); await guide.execute(command); statusText("시연 완료. 실제 카드는 그대로입니다. 직접 따라 해보세요.");}
  catch (error) {statusText(error.name === "AbortError" ? "시연을 중지했습니다." : error.message);}
}
document.getElementById("demo-drag").onclick = () => demo({action: "drag", from: {selector: "#job-a"}, to: {selector: "#tomorrow"}, label: "작업 A를 이 영역으로 끌어 놓으세요."});
document.getElementById("demo-guide").onclick = () => {document.getElementById("submenu").hidden = true; document.getElementById("production-menu").setAttribute("aria-expanded", "false"); demo({action: "guide", steps: [
  {action: "click", target: {selector: "#production-menu"}, label: "생산관리 메뉴를 직접 눌러주세요.", waitFor: "click"},
  {action: "click", target: {selector: "#production-plan"}, label: "이제 생산계획을 눌러주세요.", waitFor: "click"},
  {action: "click", target: {selector: "#new-plan"}, label: "등록 버튼을 누르면 입력란이 열립니다.", waitFor: "click"}
]});};
document.getElementById("show-panel").onclick = () => guide.show();
document.getElementById("production-menu").onclick = () => {const menu = document.getElementById("submenu"); menu.hidden = !menu.hidden; document.getElementById("production-menu").setAttribute("aria-expanded", String(!menu.hidden));};
document.getElementById("production-plan").onclick = () => statusText("생산계획 화면입니다. 신규 등록 버튼을 눌러보세요.");
document.getElementById("stock-menu").onclick = () => statusText("재고관리 메뉴를 눌렀습니다. 연습할 화면은 생산계획입니다.");
document.getElementById("new-plan").onclick = () => {document.getElementById("registration").hidden = false; statusText("등록 입력란이 열렸습니다. 연습 데이터만 저장됩니다.");};
document.getElementById("save-plan").onclick = () => {
  const item = document.getElementById("item-name").value.trim(), qty = Number(document.getElementById("quantity").value);
  statusText(item && Number.isInteger(qty) && qty > 0 ? "연습 저장 완료: " + item + " " + qty + "개 (서버 전송 없음)" : "품목과 1 이상의 정수 수량을 입력하세요.");
};
const job = document.getElementById("job-a"), drop = document.getElementById("tomorrow");
job.addEventListener("dragstart", event => event.dataTransfer.setData("text/plain", "screen-guide-job-a"));
drop.addEventListener("dragover", event => event.preventDefault());
drop.addEventListener("drop", event => {event.preventDefault(); if (event.dataTransfer.getData("text/plain") !== "screen-guide-job-a") return; drop.append(job); document.getElementById("drop-hint").hidden = true; document.getElementById("actual-state").textContent = "실제 카드 위치: 내일 생산계획 (사용자가 직접 이동함)"; statusText("직접 드래그를 완료했습니다. 새로고침하면 원래 상태로 돌아갑니다.");});
