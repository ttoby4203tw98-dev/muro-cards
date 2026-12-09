(() => {
  "use strict";
  const status = document.getElementById("brief-status");
  const content = document.getElementById("brief-content");
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const timeZone = "Asia/Taipei";
  const dateFormat = new Intl.DateTimeFormat("sv-SE",{timeZone});
  const stamp = new Intl.DateTimeFormat("zh-TW",{timeZone,month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  function monday(now) {
    const day = new Date(dateFormat.format(now) + "T00:00:00Z");
    day.setUTCDate(day.getUTCDate() - (day.getUTCDay()+6)%7);
    return day.toISOString().slice(0,10);
  }
  function addList(label, rows) {
    const heading = document.createElement("h3");
    heading.textContent = label;
    const list = document.createElement("ul");
    for (const row of rows) {
      const item = document.createElement("li");
      item.textContent = typeof row === "string" ? row : row.text;
      if (typeof row === "object" && row.url) {
        try {
          const target = new URL(row.url);
          if (target.protocol === "https:") {
            const link = document.createElement("a");
            link.href = target.href;
            link.textContent = "來源";
            item.append(" · ",link);
          }
        } catch { /* 文字照常顯示。 */ }
      }
      list.append(item);
    }
    content.append(heading,list);
  }
  async function showBrief() {
    try {
      const remote = "https://raw.githubusercontent.com/ttoby4203tw98-dev/muro-cards/main/weekly-brief.json";
      let response = await fetch(remote,{cache:"no-cache"}).catch(() => null);
      if (!response?.ok) response = await fetch("weekly-brief.json",{cache:"no-cache"});
      if (!response.ok) throw new Error("週報讀取失敗");
      const report = await response.json();
      const updated = new Date(report.updatedAt);
      const sections = ["ops","market","trials"];
      const validRow = row => typeof row === "string" ? row.trim() : row && typeof row.text === "string" && row.text.trim();
      if (report.version !== 1 || !datePattern.test(report.weekOf) || !datePattern.test(report.through) || !Number.isFinite(+updated) ||
          !sections.every(key => Array.isArray(report[key]) && report[key].length > 0 && report[key].every(validRow))) throw new Error("週報格式錯誤");
      const old = report.weekOf !== monday(new Date());
      status.textContent = (old ? "本週尚未更新，顯示最近一期。 " : "") + report.weekOf + " 週｜資料截至 " + report.through + "｜更新 " + stamp.format(updated) + "（台灣時間）";
      addList("營運會",report.ops);
      addList("市場訊號",report.market);
      addList("候選試品",report.trials);
    } catch {
      status.textContent = "目前無法載入週報。請稍後重試，其他資訊可照常查看。";
    }
  }
  showBrief();
})();
