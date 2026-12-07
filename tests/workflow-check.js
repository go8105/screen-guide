"use strict";
const byId = id => document.getElementById(id);
let commits = 0;
byId("parent").onclick = () => {byId("submenu").hidden = !byId("submenu").hidden;};
byId("child").onclick = () => {byId("production").hidden = false;};
byId("plan").onclick = () => {};
byId("upload").onclick = () => {byId("dialog").hidden = false;};
byId("fake-file").onclick = () => {byId("validate").disabled = false;};
byId("validate").onclick = () => {byId("validate").hidden = true; byId("dropzone").hidden = true; byId("commit").hidden = false;};
byId("commit").onclick = () => {commits++;};
byId("begin").onclick = async () => {
  try {
    await __screenGuide.execute({action: "guide", steps: ScreenGuideCore.femsSteps({upload: true})});
    if (commits !== 0) throw Error("실제 저장 버튼이 실행됨");
    byId("result").textContent = "PASS: 닫힌 메뉴 → 사용자 클릭 → 페이지 → 업로드 창 → 파일 선택 대기 → 검증 버튼 → 적재 위치. 실제 저장 0회.";
    document.body.dataset.workflowPassed = "true";
  } catch (error) {byId("result").textContent = "중지/실패: " + error.message;}
};
byId("bounds").onclick = () => {
  const {panel} = __screenGuide.inspect().guide;
  const inside = panel.x >= 0 && panel.y >= 0 && panel.x + panel.width <= innerWidth && panel.y + panel.height <= innerHeight;
  byId("result").textContent = (inside ? "PASS" : "FAIL") + ": " + innerWidth + "×" + innerHeight + " 패널 화면 안쪽 유지";
};
setInterval(() => {byId("state").textContent = JSON.stringify(__screenGuide.inspect().guide, null, 2);}, 400);
