/* Local goal matching only. No model, network, page code or stored queries. */
(function (scope) {
  "use strict";
  const key = value => String(value ?? "").normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const requestWords = /어디로\s*가(?:야\s*(?:해|하나요))?|어디(?:에서|로|서|에)?|알려\s*(?:주세요|줘)|찾아\s*(?:주세요|줘)|보여\s*(?:주세요|줘)|확인(?:하고|할)\s*싶(?:어요|어)|화면|메뉴|페이지|하는|해주세요|해줘|어떻게|가나요|있나요|좀/gu;
  const synonyms = [
    ["거래내역", "입출금내역", "통장내역", "입출금거래내역"],
    ["이용내역", "사용내역"],
    ["고객센터", "문의하기", "도움말"]
  ];
  const equipment = {
    id: "fems-equipment", title: "설비 예측 학습 현황", kind: "route",
    aliases: ["설비별예측", "설비예측", "장비별예측", "장비예측", "설비전력예측", "설비별전력예측"],
    trail: "AI 예측 관리 → 설비 예측 학습 현황", verified: "2026-12-07",
    steps: ["AI 예측 관리", "설비 예측 학습 현황"],
    pathname: "/equipment_forecast_learning", heading: "설비 예측 학습 현황"
  };
  // Menu labels and parent groups observed in the FEMS navigation on 2026-12-07.
  // These describe navigation only; they do not grant access or imply a verified destination URL.
  const femsMenus = [
    ["모니터링", [["통합 모니터링", "대시보드"], ["공장별 설비별 모니터링", "설비별 모니터링"], ["알람 이력 관리", "알람 이력", "알림 이력"]]],
    ["에너지 분석", [["기간별 에너지 사용량", "기간별 사용량"], ["에너지 통계"], ["에너지 분석"], ["피크 분석 리포트", "피크 분석"], ["SEC 개선율", "원단위 개선율"]]],
    ["AI 예측 관리", [["한전 전력 수요예측", "한전 예측", "전력 수요예측"], [equipment.title]]],
    ["생산·운영 관리", [["생산·작업지시 현황", "생산계획", "생산 계획", "작업지시"], ["생산 실적 관리", "생산실적"], ["지출 내역 관리", "지출 내역"], ["품목 기준 정보 관리", "품목 정보", "품목 기준정보"]]],
    ["데이터·수집 관리", [["데이터 수집 현황", "수집 현황"]]]
  ];
  const femsRoutes = femsMenus.flatMap(([parent, menus]) => menus.map(([title, ...aliases], index) => title === equipment.title ? equipment : ({
    id: "fems-" + parent + "-" + index, title, aliases, kind: "route", steps: [parent, title], trail: parent + " → " + title, verified: "2026-12-07"
  })));
  function routes(hostname) {return hostname === "nextcarbon.net" ? femsRoutes : [];}
  function rank(query, entries, hostname = "", routeAvailable = () => true) {
    if (typeof query !== "string" || query.length > 120 || /말고|제외|아니라|하지\s*마/u.test(query)) return [];
    const cleaned = query.replace(requestWords, " ").trim(), q = key(cleaned);
    if (q.length < 2) return [];
    const alternatives = new Set([q]);
    for (const group of synonyms) if (group.some(word => q.includes(word))) for (const word of group) alternatives.add(word);
    const terms = cleaned.split(/\s+/u).map(key).filter(word => word.length >= 2);
    const found = [], seen = new Set();
    // ponytail: 300 navigation controls; index the site's menu sections separately if this ceiling is reached.
    for (const item of [...routes(hostname), ...entries.slice(0, 300)]) {
      if (!item || typeof item.title !== "string") continue;
      if (item.kind === "route" && !routeAvailable(item)) continue;
      const title = key(item.title), aliases = (item.aliases || []).map(key), words = [title, ...aliases];
      let score = 0;
      for (const alternative of alternatives) {
        if (words.includes(alternative)) score = Math.max(score, 100);
        else if (words.some(word => word.includes(alternative))) score = Math.max(score, 85);
        else if (words.some(word => word.length >= 3 && alternative.includes(word))) score = Math.max(score, 75);
      }
      if (!score && terms.length && terms.every(term => words.some(word => word.includes(term)))) score = 60;
      if (!score) continue;
      // A verified route replaces the same live menu label; different live locations remain separate candidates.
      if (item.kind !== "route" && seen.has(title)) continue;
      if (item.kind === "route") seen.add(title);
      found.push({...item, score});
    }
    return found.sort((a, b) => b.score - a.score).slice(0, 5);
  }
  const api = {key, rank, routes};
  scope.ScreenGuideSearch = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
