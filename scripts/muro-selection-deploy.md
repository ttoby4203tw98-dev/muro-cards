# MURO 選品池 v1 上線驗收

此功能為獨立私有資料集，**不得**把建議、樣品、進度或員工身份存進公開 GitHub。前端不保存帳號密碼、權杖、資料表 ID，也不以本機資料冒充共用同步。

## 部署（正式前端合併前）
1. 確認「暮若工作日誌團隊同步」Apps Script 的現行 doPost、部署 ID 與 work-log.html 目前 teamEndpoint 相符。備份程式碼及目前部署版本。
2. 在該專案新增 muro-selection.gs（本分支 scripts/muro-selection.gs）。不要覆蓋原程式碼。在已解析的 JSON body 後、既有鎖或其他寫入前，新增：
   `if (body.action === 'muroSelectionV1') return muroSelectionV1Route(body);`
   若既有實際變數不是 body，依現有名稱調整。不要移除其他路由或原有驗證。
3. 建立管理者私有的 Google 試算表，勿給員工直接編輯權限。在 Script Properties 設 MURO_SELECTION_SHEET_ID 為該私有表 ID，MURO_APPROVAL_URL 為已驗證的現有 MURO 登入審核 web app /exec URL。勿將其寫入 GitHub。由思維本人首次讀取時自動建立專用「MURO 選品池」頁籤。驗證 Google Apps Script 所需權限（Sheets、UrlFetch）；維持既有執行身份及 Web App 存取設定。
4. 建立新版本並更新**既有**工作日誌部署；不新建第二個正式 URL。測試原日誌同步、出貨／運營、登入仍可用。
5. 真實測試：有效員工可推薦及讀取；另一員工可看到相同資料；職員或共用帳號即使自行改 JSON 也不能更新；思維可以分流至 1688 或訂製、記錄樣品、下一步、歷程；登入過期不能讀／寫；同筆舊版更新被拒絕；手機和桌面側欄正常。真實測試只用明確標記的測試資料，測試完由管理者處理。
6. 前端語法及 Node 後端模擬測試：
   `node scripts/muro-selection.test.cjs`
   UI 自動測試需可用 Playwright Chromium：
   `npm install --no-save playwright`、`npx playwright install chromium`、`node scripts/muro-selection-ui.test.cjs`
   或使用 CHROMIUM_PATH 指向既有 Chromium。這些測試不碰正式資料。
7. 所有真實測試成功再合併正式分支、確認 GitHub Pages 網站部署及實際登入後手機/電腦操作。若有問題，還原 Apps Script 舊版本與前端新增入口（不要刪除資料）。

## 設計決策
- 全員推薦，思維管理者可單獨新增產品規劃與修改進度；共用帳號不可當管理者。推薦人以登入身份記錄。
- 三個工作視圖：推薦池、1688 現成採購、訂製開發。推薦可轉入任一路線，產品規劃直接加入路線。
- 不更改現有管理者舊選品日誌、運營分工、商品庫或出貨流程。
- 不以自訂進度繞過權限，不做採購付款、樣品訂單或商品上架。樣品照片以已授權分享連結呈現；不代為調整任何 Drive 分享設定。
