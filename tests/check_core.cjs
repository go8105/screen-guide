"use strict";
const assert = require("node:assert/strict");
const {command} = require("../extension/core.js");
const {femsSteps} = require("../extension/core.js");
assert.equal(femsSteps()[0].target.text, "생산·운영 관리");
assert.equal(femsSteps({menuOpen: true})[0].target.text, "생산·작업지시 현황");
assert.equal(femsSteps({onPage: true})[0].target.text, "생산계획");
assert.equal(femsSteps({onPage: true, upload: true})[1].target.text, "엑셀 업로드");
assert(femsSteps({dialogOpen: true, upload: true})[0].target.selector.includes('input[type="file"]'));
for (const options of [{}, {menuOpen: true, upload: true}, {onPage: true, upload: true}, {dialogOpen: true, upload: true}]) command({action: "guide", steps: femsSteps(options)});
console.log("PASS: closed/open menu, current page and upload dialog route planning");
assert.equal(command({action: "point", target: {text: "  신규 등록  "}}).target.text, "신규 등록");
assert.equal(command({action: "click", target: {selector: "#save"}, waitFor: "click"}).waitFor, "click");
assert.equal(command({action: "drag", from: {selector: "#a"}, to: {text: "내일"}}).to.text, "내일");
assert.equal(command({action: "guide", steps: [{action: "point", target: {text: "생산관리"}}]}).steps.length, 1);
for (const value of [null, [], {action: "eval", code: "alert(1)"}, {action: "point", target: {}}, {action: "point", target: {text: "a", selector: "#a"}}, {action: "drag", from: {text: "a"}, to: {text: "b"}, waitFor: "click"}, {action: "guide", steps: []}, {action: "guide", steps: [{action: "stop"}]}]) assert.throws(() => command(value));
console.log("PASS: guide command validation, ambiguity, unsupported actions, invalid sequences");
assert.deepEqual(command({action: "drag", from: {selector: "#helper"}, to: {point: {x: .65, y: .55}}}).to, {point: {x: .65, y: .55}});
assert.deepEqual(command({action: "point", target: {point: {x: 0, y: 1}}}).target.point, {x: 0, y: 1});
for (const value of [
  {action: "point", target: {point: {x: NaN, y: 0}}},
  {action: "point", target: {point: {x: "0.5", y: 0}}},
  {action: "point", target: {point: {x: -.1, y: 0}}},
  {action: "point", target: {point: {x: 1.1, y: 0}}},
  {action: "point", target: {selector: "#a", point: {x: .5, y: .5}}},
  {action: "click", target: {point: {x: .5, y: .5}}, waitFor: "click"}
]) assert.throws(() => command(value));
console.log("PASS: normalized point targets, bounds, non-numeric/ambiguous point denial");
