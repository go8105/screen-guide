/* Shared validation. No page code, selectors or instructions are evaluated as JavaScript. */
(function (scope) {
  "use strict";
  const normalize = text => String(text ?? "").replace(/\s+/g, " ").trim();
  function target(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("대상은 selector 또는 text를 가진 객체여야 합니다.");
    const keys = ["selector", "text", "point"].filter(key => Object.hasOwn(value, key));
    if (keys.length !== 1) throw Error("대상은 selector, text, point 중 하나로 지정하세요.");
    if (keys[0] === "point") {
      const p = value.point;
      if (!p || ![p.x, p.y].every(number => typeof number === "number" && Number.isFinite(number) && number >= 0 && number <= 1)) throw Error("지점은 0~1 범위의 화면 비율 x,y로 지정하세요.");
      return {point: {x: p.x, y: p.y}};
    }
    if (typeof value[keys[0]] !== "string" || !value[keys[0]].trim()) throw Error("대상 이름이나 선택자가 비어 있습니다.");
    const key = keys[0], text = value[key].trim();
    if (text.length > 1000) throw Error("대상 설명이 너무 깁니다.");
    return {[key]: text};
  }
  function step(value) {
    if (!value || typeof value !== "object") throw Error("안내 단계가 올바르지 않습니다.");
    if (!["point", "click", "drag"].includes(value.action)) throw Error("지원 동작: point, click, drag");
    const result = {action: value.action, label: normalize(value.label).slice(0, 200)};
    if (value.action === "drag") { result.from = target(value.from); result.to = target(value.to); }
    else result.target = target(value.target);
    if (value.waitFor !== undefined && value.waitFor !== "click") throw Error("waitFor는 click만 지원합니다.");
    if (value.waitFor === "click") {
      if (value.action === "drag" || result.target?.point) throw Error("실제 요소의 클릭만 기다릴 수 있습니다.");
      result.waitFor = "click";
    }
    return result;
  }
  function command(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("명령은 JSON 객체여야 합니다.");
    if (["stop", "hide"].includes(value.action)) return {action: value.action};
    if (value.action === "inspect") return {action: "inspect", filter: normalize(value.filter).slice(0, 100)};
    if (value.action === "guide") {
      if (!Array.isArray(value.steps) || value.steps.length < 1 || value.steps.length > 30) throw Error("안내 단계는 1~30개로 등록하세요.");
      return {action: "guide", steps: value.steps.map(step)};
    }
    return step(value);
  }
  function femsSteps({menuOpen = false, onPage = false, dialogOpen = false, upload = false} = {}) {
    const steps = [];
    const click = (text, label) => steps.push({action: "click", target: {text}, label, waitFor: "click"});
    if (!dialogOpen) {
      if (!onPage) {
        if (!menuOpen) click("생산·운영 관리", "먼저 생산·운영 관리 메뉴를 직접 눌러 펼쳐주세요.");
        click("생산·작업지시 현황", "생산·작업지시 현황을 눌러 이동해주세요.");
      }
      if (!upload) {steps.push({action: "point", target: {text: "생산계획"}, label: "생산계획 탭은 여기입니다."}); return steps;}
      click("생산계획", "생산계획 탭을 눌러주세요. 도입기업·공장·대상 월도 확인해주세요.");
      click("엑셀 업로드", "엑셀 업로드를 눌러 파일 선택 창을 열어주세요. 확정된 월에는 사용할 수 없습니다.");
    }
    steps.push({action: "point", target: {selector: 'div:has(> input[type="file"][accept=".xlsx,.xls"])'}, label: "이 영역에 엑셀 파일을 놓거나 눌러 선택해주세요. 보조 커서는 파일을 전송하지 않습니다."});
    click("검증 시작 →", "파일 선택을 기다립니다. 버튼이 활성화되면 검증 시작을 직접 눌러주세요. 선택한 파일이 FEMS로 전송됩니다.");
    steps.push({action: "point", target: {text: "적재 →"}, label: "검증 결과의 오류·경고와 대상 월을 확인해주세요. 실제 저장은 이 적재 버튼입니다. 최종 확인 후 직접 결정하세요."});
    return steps;
  }
  const api = {normalize, target, command, femsSteps};
  scope.ScreenGuideCore = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
