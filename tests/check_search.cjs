"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const {rank,routes}=require("../extension/search.js");
assert.equal(routes("nextcarbon.net").length,15);
for(const route of routes("nextcarbon.net")) assert.equal(rank(route.title,[],"nextcarbon.net")[0].id,route.id);
assert.equal(rank("생산계획 어디로 가",[],"nextcarbon.net")[0].title,"생산·작업지시 현황");
assert.equal(rank("수집 현황",[],"nextcarbon.net")[0].steps[0],"데이터·수집 관리");
assert.equal(routes("nextcarbon.net.evil.test").length,0);
assert.equal(rank("현황", [], "nextcarbon.net", route => route.steps[0] === "데이터·수집 관리")[0].title,"데이터 수집 현황");
const denied = Array.from({length:5},(_,i)=>({id:"denied-"+i,title:"에너지 "+i,kind:"route"}));
assert.equal(rank("에너지", [...denied,{id:"allowed",title:"에너지 도움말",kind:"menu"}], "", () => false)[0].id,"allowed","Unavailable routes consumed the five-result limit");
assert.equal(rank("설비별 예측하는 화면 어디로가?",[],"nextcarbon.net")[0].id,"fems-equipment");
assert.equal(rank("장비별 예측 알려줘",[],"nextcarbon.net")[0].id,"fems-equipment");
assert.equal(rank("설비별 예측",[],"fake-nextcarbon.net").length,0);
assert.equal(rank("없는 기능 신청",[],"nextcarbon.net").length,0);
for(const query of ["", "가", "x".repeat(121), null, "설비예측 말고 거래내역"]) assert.equal(rank(query,[],"nextcarbon.net").length,0);
const candidates=[{id:"a",title:"입출금 거래내역",kind:"menu"},{id:"b",title:"한전 전력 수요예측",kind:"menu"}];
assert.equal(rank("통장내역 어디서 봐",candidates)[0].id,"a");
assert.equal(rank("예측",candidates,"nextcarbon.net").length,2,"Ambiguous goals should remain separate candidates");
assert.equal(rank("설비 예측 학습 현황",[{id:"live",title:"설비 예측 학습 현황",kind:"menu"}],"nextcarbon.net").length,1);
assert.equal(rank("내역",Array.from({length:10},(_,i)=>({id:String(i),title:"거래내역 "+i,kind:"menu"}))).length,5);
assert.deepEqual(rank("내역",[{id:"a",title:"입출금 거래내역",kind:"menu"},{id:"b",title:"입출금 거래내역",kind:"menu"}]).map(r=>r.id),["a","b"]);

async function popup(url="https://nextcarbon.net/dashboard") {
  const nodes=new Map(["open","connect","practice","disconnect","status"].map(id=>[id,{disabled:false,textContent:""}]));
  const calls=[];const context={document:{getElementById:id=>nodes.get(id)},window:{close:()=>calls.push(["close"])},chrome:{
    tabs:{query:async()=>[{id:101,url}],sendMessage:async(...args)=>calls.push(["page",...args]),create:async()=>{}},
    runtime:{getURL:name=>"chrome-extension://test/"+name,sendMessage:async value=>{calls.push(["grant",value]);return {ok:true};}},
    scripting:{executeScript:async value=>calls.push(["inject",value])},permissions:{request:async()=>{calls.push(["permission"]);return true;}}
  }};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../extension/fems-popup.js"),"utf8"),context);
  return {nodes,calls};
}
(async()=>{
  const local=await popup();await local.nodes.get("open").onclick();
  assert(!local.calls.some(c=>c[0]==="permission"),"Basic mode must not request nativeMessaging");
  assert.equal(local.calls.find(c=>c[0]==="grant")[1].ai,false);
  assert.equal(local.calls.find(c=>c[0]==="page")[2].agent,false);
  assert(local.calls.find(c=>c[0]==="inject")[1].files.includes("search.js"));
  const agent=await popup();await agent.nodes.get("connect").onclick();
  assert(agent.calls.some(c=>c[0]==="permission"));
  assert.equal(agent.calls.find(c=>c[0]==="grant")[1].ai,true);
  assert.equal(agent.calls.find(c=>c[0]==="page")[2].agent,true);
  const blocked=await popup("chrome://extensions/");await blocked.nodes.get("open").onclick();
  assert.equal(blocked.calls.length,0);assert(blocked.nodes.get("status").textContent.includes("일반 웹페이지"));
  console.log("PASS: Korean goal/alias matching, exact-host route scope, ambiguity/no-hit limits and local-vs-agent permission separation");
})().catch(error=>{console.error(error);process.exitCode=1;});
