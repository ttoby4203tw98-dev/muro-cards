import json
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path

root = Path(__file__).resolve().parents[1]
taipei = timezone(timedelta(hours=8))
now = datetime.now(taipei)
week = now.date() - timedelta(days=now.weekday())

catalog_text = (root / "new-goods.js").read_text(encoding="utf-8-sig")
data = re.search(r"\bvar NEW_GOODS\s*=\s*(\{.*\});", catalog_text)
if not data:
    raise ValueError("無法解析新品來源")
catalog = json.loads(data.group(1))
catalog_date = re.match(r"(\d{4})/(\d{1,2})/(\d{1,2})", catalog["updated"])
if not catalog_date or not isinstance(catalog["cats"], list):
    raise ValueError("新品資料缺少更新日期或分類")

market = (root / "market-intel.html").read_text(encoding="utf-8-sig")
market_date = re.search(r'id="reportdate"[^>]*>[^<]*?(\d{4}/\d{2}/\d{2})', market)
if not market_date:
    raise ValueError("市場頁缺少來源日期")

catalog_day = datetime.strptime(catalog_date[0], "%Y/%m/%d").date()
market_day = datetime.strptime(market_date[1], "%Y/%m/%d").date()
if catalog_day > now.date() or market_day > now.date():
    raise ValueError("來源含未來日期")

base = "https://ttoby4203tw98-dev.github.io/muro-cards"
days = f"{week - timedelta(days=7)} 至 {week - timedelta(days=1)}"
report = {
    "version": 1,
    "weekOf": week.isoformat(),
    "through": max(catalog_day, market_day).isoformat(),
    "updatedAt": now.isoformat(timespec="seconds"),
    "ops": [f"本次會議回顧 {days} 的直播紀錄，實績請用有權限的帳號查看來源。"],
    "market": [{"text": f"現有商品情報的來源日期為 {market_day}。重新查證後再用於本週選品。",
                "url": f"{base}/market-intel.html"}],
    "trials": [{"text": f"商品庫新品來源截至 {catalog_day}。本週候選及試播結果以營運會的試品紀錄為準。",
                "url": f"{base}/weekly.html#weekly-brief"}],
}
destination = root / "weekly-brief.json"
temp = destination.with_suffix(".tmp")
temp.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
temp.replace(destination)
