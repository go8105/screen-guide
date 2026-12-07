"use strict";
let clicked = 0;
document.getElementById("target").onclick = () => {clicked++; document.getElementById("counter").textContent = "실제 클릭: " + clicked;};
document.getElementById("run-check").onclick = async () => {
  const result = document.getElementById("result"), lines = [];
  const check = (condition, description) => {if (!condition) throw Error(description); lines.push("PASS: " + description); result.textContent = lines.join("\n");};
  try {
    result.textContent = "검사 중…";
    const guide = globalThis.__screenGuide, inspected = guide.inspect();
    const text = JSON.stringify(inspected);
    check(!text.includes("FAKE_INPUT_VALUE") && !text.includes("FAKE_PASSWORD") && !text.includes("FAKE_TEXTAREA"), "입력값·비밀번호·textarea 본문 제외");
    check(!text.includes("#private-password"), "비밀번호 입력란 목록 제외");
    check(inspected.elements.some(item => item.selector === "#target"), "실제 버튼 식별");
    const before = clicked;
    await guide.execute({action: "click", target: {selector: "#target"}, label: "<img src='data:image/png,invalid' onerror='window.__sgInjected=1'>"});
    check(clicked === before, "클릭 시연은 실제 클릭을 발생시키지 않음");
    check(!window.__sgInjected, "안내 문구를 HTML로 실행하지 않음");
    await guide.execute({action: "drag", from: {selector: "#target"}, to: {point: {x: .65, y: .55}}, label: "선택한 지점으로 드래그 시연"});
    check(clicked === before && document.getElementById("target").parentElement === document.body, "지점 드래그 시연 후 원본 유지");
    await guide.execute({action: "stop"});
    check(document.getElementById("private-input").value === "FAKE_INPUT_VALUE_NOT_FOR_INSPECT", "폼 입력값 변경 없음");
    result.textContent = lines.join("\n") + "\n검사 완료";
  } catch (error) {result.textContent = lines.join("\n") + "\nFAIL: " + error.message;}
};
