"use strict";
const get = id => document.getElementById(id);
get("bounds").onclick = () => {
  const {panel} = __screenGuide.inspect().guide;
  const inside = panel.x >= 0 && panel.y >= 0 && panel.x + panel.width <= innerWidth && panel.y + panel.height <= innerHeight;
  get("result").textContent = (inside ? "PASS" : "FAIL") + ": " + innerWidth + "×" + innerHeight + " 패널 경계";
};
get("show").onclick = () => __screenGuide.show();
get("point").onclick = () => __screenGuide.execute({action: "click", target: {selector: "#target"}, waitFor: "click", label: "표시한 대상을 직접 클릭하면 완료됩니다."}).then(() => {get("result").textContent = "PASS: 실제 클릭 후 안내 완료";}, error => {get("result").textContent = error.name === "AbortError" ? "PASS: 안내 중지" : "FAIL: " + error.message;});
get("stop-test").onclick = () => __screenGuide.execute({action: "stop"});
setInterval(() => {get("state").textContent = JSON.stringify(__screenGuide.inspect().guide, null, 2);}, 250);
