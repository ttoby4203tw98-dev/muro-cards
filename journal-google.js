(()=>{
const by=id=>document.getElementById(id),mount=document.createElement('div');
mount.id='muro-journal6';
const root=mount.attachShadow({mode:'open'});
root.innerHTML="<style>\n*{box-sizing:border-box}:host{display:block;margin:0;color:#372c33;font:15px/1.6 \"Microsoft JhengHei\",system-ui,sans-serif;background:#f8f6f3;--plum:#522f40;--line:#e9e1de;--dim:#776d70;--green:#256350}button,input,select,textarea{font:inherit;color:inherit;border:1px solid #ded3d3;background:white;border-radius:9px;padding:8px 13px;max-width:100%}button,select,summary{cursor:pointer}button{font-weight:600;font-size:14px;white-space:nowrap;transition:background .15s}button:hover{background:#f6eeee;border-color:#b9a4ad}button:disabled{cursor:default;opacity:.48}button:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #b990a5;outline-offset:2px}button.main{color:white;background:var(--plum);border-color:transparent}button.main:hover{background:#754659}button.link{color:#724256;border:0;background:transparent;padding:6px 4px}button.link:hover{text-decoration:underline}button.icon{border:0;background:transparent;font-size:20px;padding:3px 9px;color:#85767a}button.icon:hover{background:#f7efef}\nheader{background:#fff;border-bottom:1px solid var(--line)}.wrap{max-width:1160px;margin:auto;padding:0 32px}header .wrap,.flex,.between,.row,.tag,.line{display:flex;align-items:center;gap:10px}.between,header .wrap{justify-content:space-between}header .wrap{min-height:78px}.brand{font: bold 25px Georgia;letter-spacing:3px;color:var(--plum)}.brand span{font:600 14px system-ui;letter-spacing:2px;padding-left:12px;border-left:1px solid #dbcfd0}\nnav{display:flex;background:#f5f2f1;padding:4px;border-radius:12px;gap:2px}nav button{padding:8px 20px;color:var(--dim);background:none;border:0}nav .on{background:white;color:var(--plum);box-shadow:0 1px 5px #44233319}\nsmall,.muted{color:var(--dim);font-size:13px}small{display:block}h1,h2,h3,p{margin:0}h1{font-size:28px;letter-spacing:.5px;color:var(--plum)}h2{font-size:18px}h3{font-size:16px}.heading{margin:28px 0 20px}.heading select{font-weight:600}.heading input{font-size:14px}.heading .flex{gap:8px}\n.layout{display:grid;grid-template-columns:minmax(0,1fr) 322px;gap:20px;align-items:start}.panel,.goal{background:white;border:1px solid var(--line);border-radius:18px;box-shadow:0 3px 9px #36212c03;overflow:hidden}.pad{padding:20px 22px}.steps{display:grid;grid-template-columns:repeat(2,1fr);gap:0;background:#fcfaf9;border-bottom:1px solid var(--line)}.steps button{position:relative;border:0;background:none;border-radius:0;padding:18px 0;color:var(--dim)}.steps button.on{background:#fff;color:var(--plum);box-shadow:inset 0 -3px var(--plum)}.num{display:inline-grid;place-items:center;width:23px;height:23px;background:#eee9e8;color:#786a6f;border-radius:50%;margin-right:8px;font:600 13px system-ui}.on .num{background:var(--plum);color:white}.num.ok{background:#e6f3eb;color:var(--green)}\n.track{height:6px;background:#f0ebea;border-radius:8px;overflow:hidden;margin:13px 0 3px}.track div{background:#508672;height:100%;border-radius:8px}.list{padding:0 22px}.row{gap:14px;border-top:1px solid #eee8e5;padding:14px 0;min-width:0}.row img,.photo{width:58px;height:68px;border-radius:9px;object-fit:cover;background:#f6efea}.info{flex:1;min-width:0;overflow-wrap:anywhere}.info strong{font-size:16px}.sku{font:600 12px/1.6 system-ui;letter-spacing:.6px;color:#84727b}.tag{display:inline-flex;font-size:12px;line-height:1.6;gap:4px;padding:2px 8px;border-radius:6px;font-weight:600;white-space:nowrap;background:#f1eeed;color:#756d70;vertical-align:middle}.company{color:#82465e;background:#f6e6ed}.amber{color:#91601e;background:#fff2dc}.good{color:var(--green);background:#e7f4ed}.actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.bar{background:#fdfbf9;padding:16px 22px;border-top:1px solid var(--line)}.aside{display:grid;gap:16px}.goal{background:radial-gradient(ellipse at top right,#805267 0%,transparent 70%),#4a2939;color:white;padding:21px 23px;border:0}.goal small{color:#eedbe2}.goal .value{font:bold 34px/1.5 Georgia;letter-spacing:.5px}.goal .value span{font:14px system-ui}.goal hr{border:0;border-top:1px solid #ffffff38;margin:14px 0}.goal p{font-size:14px;color:#fceff2;margin-top:5px}.tip{border:1px solid #eadfd5;background:#fcf5ed;color:#704c37;padding:12px 14px;border-radius:11px;margin:14px 0;font-size:14px;overflow-wrap:anywhere}.task{padding-top:14px}.task+.task{border-top:1px solid var(--line);margin-top:14px}.task p{margin:5px 0;font-size:14px}.count{color:#86556a;font-weight:bold}.bottom{padding:21px 0 35px}.bottom small{max-width:85%}dialog{width:min(570px,96vw);border:0;border-radius:18px;padding:0;color:inherit;max-height:90dvh;box-shadow:0 18px 60px #30152542}dialog::backdrop{background:#2c172565;backdrop-filter:blur(2px)}dialog .head,dialog .bar{position:sticky;top:0;background:white;z-index:1}dialog .head{border-bottom:1px solid var(--line);padding:14px 20px}dialog .bar{bottom:0}.field{display:block;font-weight:600;margin:15px 0 7px}textarea{display:block;width:100%;resize:vertical}.chip{margin:0 6px 7px 0;font-weight:500;white-space:normal}.chip.selected{border-color:#906079;color:#6a334d;background:#faedf3}.grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}.no-img{display:grid;place-items:center;width:48px;min-width:48px;height:57px;font-size:12px;background:#f7efee;color:#725969;border-radius:6px}.grid button{white-space:normal;text-align:left;display:flex;align-items:center;gap:10px}.grid img{width:48px;height:57px;object-fit:cover;border-radius:6px}.check{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:12px;padding:16px;margin:16px 0;cursor:pointer}.check input{width:21px;height:21px;accent-color:var(--plum)}.stat{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:16px 0}.stat>div{padding:15px;background:#f8f5f3;border-radius:10px}.stat b{font-size:20px}.box{background:#f7f5f3;border-radius:10px;padding:14px;margin:12px 0}.error{color:#a33639;font-size:14px}.nudge{color:#774a61;font-weight:600}.pick{background:#f9f3f6;border-color:#b2849a}.grow{flex:1}#toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#392633;border-radius:10px;color:white;max-width:92vw;width:max-content;padding:10px 20px;z-index:4}summary{font-weight:600}.mini{font-size:13px}.row .link{font-size:13px}.stack{display:grid;gap:16px}.manager .row{flex-wrap:wrap}.itemnote{font-size:13px;overflow-wrap:anywhere}.green{color:var(--green)}.hint{background:#edf5f0;color:var(--green);border-radius:11px;padding:13px;margin:12px 0}.wrapline{flex-wrap:wrap}\n@media(max-width:930px){.layout{grid-template-columns:1fr}.aside{grid-template-columns:1fr 1fr}.wrap{padding:0 20px}.heading{flex-wrap:wrap}.brand span{display:none}}\n@media(max-width:620px){body{font-size:14px}.wrap{padding:0 12px}.brand{font-size:19px}header .wrap{min-height:62px;gap:4px}nav button{padding:7px 9px;font-size:13px}header small{display:none}.heading{margin:18px 0 12px}.heading .flex{width:100%}.heading input{min-width:0;flex:1}.heading select{max-width:36%}h1{font-size:23px}h2{font-size:16px}.aside{grid-template-columns:1fr}.steps button{font-size:13px;padding:14px 0}.num{margin-right:4px;width:18px;height:18px}.pad,.bar{padding:14px}.list{padding:0 14px}.row{gap:8px;flex-wrap:wrap}.row img{width:48px;height:57px}.row .info{flex-basis:calc(100% - 65px)}.row .actions{width:100%;justify-content:flex-end}.row .actions .tag{margin-right:auto}.info strong{font-size:15px}.stat>div{padding:9px}.stat b{font-size:16px}.grid{grid-template-columns:1fr}.between{flex-wrap:wrap}.tag{padding:2px 6px}.actions button{padding:7px 10px}.bottom small{max-width:100%}.bottom button{margin-left:auto}.goal{padding:16px}.heading small{font-size:12px}}\n.goal button{color:var(--plum)}.goal .between{flex-wrap:wrap}.goal h2{color:white}.stack{display:grid;gap:16px;align-content:start;min-width:0}@media(max-width:650px){header .wrap{flex-wrap:wrap;height:auto;padding:8px 0}nav button{padding:6px 8px!important;font-size:13px}header .brand{font-size:17px}header .brand span{display:none}}.wrap{max-width:none;width:100%;padding:0}.heading{margin:8px 0 14px}.heading h1{font-size:21px}.layout{grid-template-columns:minmax(0,1fr);gap:14px}.heading,.flex,.actions,.between{flex-wrap:wrap}.aside{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}.aside>*{align-self:start}.goal b,.goal h2{color:white}.panel{min-width:0} .bottom{margin:8px 0 16px}#toast{z-index:9999}</style>\n<div id=\"nav\" hidden></div>\n<main class=\"wrap\" id=\"app\"></main><dialog id=\"modal\"></dialog><div id=\"toast\" hidden role=\"status\"></div>\n";
const mobileStyle=document.createElement('style');
mobileStyle.textContent=`@media(max-width:899px),(pointer:coarse){
 dialog{
 inset:var(--safe-t) var(--safe-r) var(--safe-b) var(--safe-l);margin:auto;
 max-width:calc(100vw - var(--safe-l) - var(--safe-r) - 20px);
 max-height:calc(100vh - var(--safe-t) - var(--safe-b) - 20px);
 max-height:calc(100dvh - var(--safe-t) - var(--safe-b) - 20px);
 overflow:auto;overscroll-behavior:contain;}
 #toast{bottom:calc(92px + var(--safe-b));max-width:calc(92vw - var(--safe-l) - var(--safe-r))}
 input,select,textarea,fieldset{min-width:0;max-width:100%}
}`;
root.append(mobileStyle);
const user=window.muroUser;
const roster6=()=>{const list=peopleFor('host');if(!user.admin&&user.can('host')&&!list.some(([id])=>user.same(id)))list.push(myEntry('host'));return list},idOf=h=>roster6().find(x=>x[1]===h)?.[0]||h;
const people=roster6().map(x=>x[1]),products={};
const titles={"AU1003":"高腰塑身褲 2.0","AT1006":"帶杯保暖塑身背心","CT1004":"保暖打底上衣","AT1002":"塑形背心","BT1007":"全罩杯內衣","AU1002":"短版塑身褲","AU1008":"長版塑身褲","AF1001":"連身塑身衣","CT2001":"休閒外套","CT1002":"罩衫","CU1002":"長褲","BT2005":"長袖 BraTop","AU2001":"壓力襪","CT2002":"風衣大衣","BT2003":"背心 BraTop","CU1001":"短褲"},ideas={"AU1003":"坐下再起身，近拍腰頭，說明自己的穿著感受。","AT1006":"穿上外套再脫下，讓觀眾看領口與側邊。","CT1004":"示範單穿和內搭，對比領口與袖口。","AT1002":"正面、側面各停三秒，讓觀眾看腰線。","BT1007":"近拍肩帶和背扣，示範怎麼調整。","AU1002":"搭短裙，示範坐下時的褲腳位置。","AU1008":"和短版並排，比較褲長。","AF1001":"展示穿脫方式與尺寸選擇。","CT2001":"示範敞開與拉上後的版型。","CT1002":"搭兩種內搭，近拍布料透光度。","CU1002":"報身高與實穿尺碼，展示褲腳落點。","BT2005":"抬手再放下，展示下襬位置。","AU2001":"展示襪口及穿法。","CT2002":"穿上厚內搭展示肩寬與活動空間。","BT2003":"比較兩種下身搭配。","CU1001":"側面展示褲長和坐下後的版型。"};
const catalog=window.MuroPrepCatalog;
for(const [k,[code]] of Object.entries(catalog.goods)){
 if(!/^[A-Z0-9-]+$/.test(k))continue;
 products[k]={title:titles[k]||catalog.classifications[code]?.[3]||k,img:catalog.photos[k]||'',idea:ideas[k]||'示範一次實際使用方式，回答顧客最常問的問題。'}
}
const $=id=>root.getElementById(id),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;"),money=n=>'NT$'+Number(n).toLocaleString('zh-TW');
const skuFormat=/^[A-Z]{1,5}\d{3,9}(?:-[A-Z0-9]+)?$/;
const listed=new Set(),namesByOld={B0007:'CT3007',...Object.fromEntries([1,2,3,4,5,6,7,8,9].map(i=>['BT200'+i,'CT300'+i]))};
const normalizeSku=k=>namesByOld[catalog.aliases?.[k]||k]||catalog.aliases?.[k]||k;
function ensureProduct(k){
 if(!skuFormat.test(k))return;
 products[k]??={title:'待補品名',img:'',idea:'展示實品，回答顧客常見疑問。'}
}
function applyCatalog(rows){
updateLookupCatalog(rows);
listed.clear();
for(const [k,day,category,style] of rows){
 if(!skuFormat.test(k)||listed.has(k))continue;
 listed.add(k);
 const known=products[k],kind=String(category||''),part=String(style||'');
 const name=kind==='外套'&&part?part+'外套':kind==='BraTop'&&part?part+' BraTop':[kind,part].filter(Boolean).join(' · ');
 products[k]={title:titles[k]||esc(name||k),day:/^\d{4}-\d\d-\d\d$/.test(day)?day:'',keywords:kind+part,img:'img/'+k+'.jpg',fallback:known?.fallback||catalog.photos[k],idea:known?.idea||'示範穿搭和細節，說明尺寸選擇。'}
}
}
function goodsStatus(note){
 by('goods67').textContent='網站上架清單 · '+listed.size+' 款 · '+note;
}
applyCatalog(window.MuroJournalProducts||[]);
goodsStatus('尚未檢查新版');refreshPrepSales();
const time67=t=>new Date(t).toLocaleTimeString('zh-TW',{hour12:false,timeZone:'Asia/Taipei'});
async function syncProducts(){
 by('goods67').textContent='網站上架清單 · 讀取中…';
 try{
  const res=await fetch('journal-products.js?refresh='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(20000)});
  if(!res.ok)throw Error();
  const match=(await res.text()).trim().match(/^window\.MuroJournalProducts\s*=\s*(\[[\s\S]*\])\s*;?$/);
  const rows=JSON.parse(match[1]);
  if(!Array.isArray(rows)||!rows.length||!rows.every(r=>Array.isArray(r)&&r.length===4&&r.every(v=>typeof v==='string')&&skuFormat.test(r[0]))||new Set(rows.map(r=>r[0])).size!==rows.length)throw Error();
  const before=new Set(listed),changed=JSON.stringify(rows)!==JSON.stringify(window.MuroJournalProducts);
  applyCatalog(rows);
  window.MuroJournalProducts=rows;
  const diff=(label,keys)=>keys.length?label+keys.slice(0,4).join('、')+(keys.length>4?' 等 '+keys.length+' 款':''):'';
  const note=[diff('新增 ',[...listed].filter(k=>!before.has(k))),diff('移除 ',[...before].filter(k=>!listed.has(k)))].filter(Boolean).join('，');
  goodsStatus(time67(Date.now())+' 已檢查 · '+(note||(changed?'商品資料已變更':'網站清單無變動'))+'（非即時讀取 Google 原表）');
 }catch{by('goods67').textContent='網站上架清單 · 同步失敗，保留原有 '+listed.size+' 款'}
}
by('team-retry').onclick=by('now67').onclick=async ()=>{
 const top=by('now67'),bottom=by('team-retry'),summary=by('sync-summary');
 if(top.disabled)return;
 window.journalPresence?.retry();
 top.disabled=bottom.disabled=true;top.textContent=bottom.textContent='同步中…';
 summary.textContent='讀取直播場次表與網站上架清單…';
 try{await Promise.allSettled([refreshPrepSales(),syncProducts(),syncGoogleKpis(),team?.sync()])}
 finally{
  top.disabled=bottom.disabled=false;top.textContent='立即同步';bottom.textContent='全部同步';
  summary.textContent=by('live67').textContent+'　／　'+by('goods67').textContent;
 }
};
const emptyPhoto=()=>'<span class="no-img">暫無圖</span>';
root.addEventListener('error',e=>{
 if(e.target.tagName!=='IMG'||!e.target.hasAttribute('data-product-photo'))return;
 const alt=products[e.target.dataset.productPhoto]?.fallback;
 if(alt&&!e.target.dataset.retried){e.target.dataset.retried='1';e.target.src=alt}else e.target.outerHTML=emptyPhoto()
},true);
let role='host',date=today(),host=people[0],step=0,db={},temp,timer,offset=0;

const weekPanel=document.createElement('section');weekPanel.id='muro-week-prep';weekPanel.style.cssText='margin:0;color:#372c33';
let weekMode='week',weekShift='',weekDay=today(),weekHost='',weekSig='';
const prepShiftOverrides=new Map(); // Separate host/week choices; do not write or move preparation records.
const verifiedShiftDefaults={'安琪':'早班','番茄':'早班','Naby':'晚班','阿琳':'晚班'}; // Confirmed by the administrator.
let attendanceShifts={},attendanceShiftReadAt=0,attendanceShiftBusy=false;
async function refreshAttendanceShifts(){if(!user.admin||attendanceShiftBusy||Date.now()-attendanceShiftReadAt<60000)return;const token=window.muroSession?.();if(!token)return;attendanceShiftBusy=true;attendanceShiftReadAt=Date.now();try{const res=await fetch('https://script.google.com/macros/s/AKfycbxujluuIzHbqtxJJtssliT1bOiU8Q8J0NWhAbYJzGTueqUWaEKFhzraBMapcGLBq95QMg/exec',{method:'POST',headers:{'Content-Type':'text/plain'},credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',body:JSON.stringify({action:'attendanceManagerLogin',managerToken:token}),signal:AbortSignal.timeout(20000)});const result=await res.json();if(!res.ok||!result.ok||window.muroSession()!==token||!result.schedules)return;const next={};for(const [id,name] of roster6()){const record=result.schedules[id]||result.schedules[name]||Object.entries(result.schedules).find(([key])=>kpiName(key)===kpiName(name))?.[1];const v=String(record?.start||'').match(/^(\d{1,2}):(\d{2})$/);if(v&&+v[1]<24&&+v[2]<60)next[name]=+v[1]>=6&&+v[1]<14?'早班':'晚班'}if(JSON.stringify(next)!==JSON.stringify(attendanceShifts)){attendanceShifts=next;renderWeekly()}}catch{}finally{attendanceShiftBusy=false}}
function prepHostShift(h,start,live){const override=prepShiftOverrides.get(h+'|'+start);if(override)return override;if(attendanceShifts[h])return attendanceShifts[h];if(verifiedShiftDefaults[h])return verifiedShiftDefaults[h];if(live?.h===h&&live.shift&&typeof live.date==='string'&&wStart(live.date)===start)return live.shift;return ''}
function wPlus(d,n){const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
function wStart(d){const t=new Date(d+'T12:00:00Z');return wPlus(d,-((t.getUTCDay()+6)%7))}
function weeklyPlan(d,mode,shift=weekShift){const title=(mode==='event'?'MURO活動日｜'+d:'MURO週主推｜'+wStart(d))+'｜'+shift;const r=teamOffers(read()).filter(o=>o.active&&o.title===title).sort((a,b)=>String(b.updated).localeCompare(String(a.updated)))[0];const lines=String(r?.conditions||'').split('\n');return {items:lines.map(l=>l.match(/^([A-Z]{1,5}\d{3,9}(?:-[A-Z0-9]+)?)｜(.+)$/)).filter(Boolean).map(m=>({sku:m[1],note:m[2]})),offers:lines.map(l=>l.match(/^本期(優惠券|贈品)｜([^｜]+)｜(.+)$/)).filter(Boolean).map(m=>({type:m[1],title:m[2],conditions:m[3]})),name:lines.find(l=>l.startsWith('活動｜'))?.slice(3)||'',coupon:lines.find(l=>l.startsWith('優惠券｜'))?.slice(4)||'',published:!!r}}
function weeklyData(h,d,mode,shift=weekShift){const base=mode==='event'?d:wStart(d),work=read().logs[hostDayId(idOf(h),base)]?.hostWork;return work?.[(mode==='event'?'eventPrep':'weeklyPrep')+(shift==='晚班'?'Late':'Early')]||{items:[],prep:{}}}
function updateWeekly(h,d,mode,mutate,shift=weekShift){if(!user.admin&&!user.same(idOf(h)))return false;const base=mode==='event'?d:wStart(d),field=(mode==='event'?'eventPrep':'weeklyPrep')+(shift==='晚班'?'Late':'Early');return change(next=>{const current=next.logs[hostDayId(idOf(h),base)]?.hostWork?.[field]||{items:[],prep:{}};const value=structuredClone(current);mutate(value);writeHostDay(next,idOf(h),base,{[field]:value})},'週備播已儲存，等待團隊同步。')}
const openWeeklyMain=new Set();
function weeklySelection(shared,own){const pins=[...new Set(shared.items.map(x=>x.sku))],items=Array.isArray(own.items)?own.items:[],prep=own.prep||{};return [...new Set([...items,...(own.selectionExplicit?[]:pins.filter(k=>prep[k]))])]}
function weeklySelectionReady(shared,own,mode){return mode!=='week'||!shared.published||weeklySelection(shared,own).filter(k=>shared.items.some(x=>x.sku===k)).length>=3}
function toggleWeeklySelection(h,day,mode,shift,shared,k,add){return updateWeekly(h,day,mode,v=>{v.items=weeklySelection(shared,v).filter(x=>x!==k);if(add)v.items.push(k);v.selectionExplicit=true},shift)}
function wEl(parent,tag,txt=''){const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e}
function wBtn(parent,txt,cb){const b=wEl(parent,'button',txt);b.type='button';b.onclick=cb;b.style.margin='4px';return b}
function weeklyShiftOf(t){if(!Number.isFinite(t)||t<=0)return '';const h=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',hourCycle:'h23'}).format(new Date(t)));return h<6?'':h<14?'早班':'晚班'}
const weeklyMetricValid=r=>!!r&&!r.partial&&Number.isFinite(r.minutes)&&r.minutes>0&&[r.clicks,r.cart].every(v=>Number.isFinite(v)&&v>=0);
function weeklyHistorical(logs,sku,shift,anchor){const start=wPlus(anchor,-30),seen=new Set();let sessions=0,minutes=0,clicks=0,cart=0;for(const x of Object.values(logs||{})){const a=x.live74;if(!a||x.date<start||x.date>=anchor||weeklyShiftOf(a.start)!==shift||!a.sid||seen.has(a.sid))continue;const r=a.live?.find?.(r=>r.k===sku);if(!weeklyMetricValid(r)||r.minutes<1)continue;seen.add(a.sid);sessions++;minutes+=r.minutes;clicks+=r.clicks;cart+=r.cart}return {sessions,minutes,clicks,cart,pace:sessions>=3&&minutes>=15&&clicks>=50?clicks/minutes:null,conversion:sessions>=3&&minutes>=15&&clicks>=50?cart/clicks:null}}
function weeklyLiveContext(){if(role!=='ctrl')return null;if(autoMode()&&run){const f=selectedFeed();if(!f||!f.monitor?.log)return null;const h=['7.4.0','7.5.0','7.5.1'].includes(mount.dataset.muroVersion)?presenter74(f):hostBind===refFor(f)?host:'';const shift=weeklyShiftOf(f.start),latest=f.monitor.log.at(-1);return {h,shift,date:f.date,stale:f.live===false||!Number.isFinite(f.last)||Date.now()-f.last>12000,rows:aggregate({items:[],monitor:f.monitor}),sku:latest&&!latest.closed?latest.k:'',last:f.last,ctr:f.ctr||{}}}
 if(active&&!autoMode()&&!resume&&active.monitor?.real){const start=active.monitor.log[0]?.start,latest=active.monitor.log.at(-1);return {h:active.h,shift:weeklyShiftOf(start),date:active.date,stale:!active.last||Date.now()-active.last>12000,rows:aggregate({items:[],monitor:active.monitor}),sku:latest&&!latest.closed?latest.k:'',last:active.last}}return null}
function weeklyLiveMatch(live,h,d,mode,shift){return !!live&&!!live.h&&live.h===h&&live.shift===shift&&typeof live.date==='string'&&(mode==='event'?live.date===d:wStart(live.date)===wStart(d))}
function weeklyMeasure(r,base,stale=false){const valid=weeklyMetricValid(r),pace=valid?r.clicks/r.minutes:null,conversion=valid&&r.clicks>0?r.cart/r.clicks:null;let status='待展示',hint='尚未取得本場有效展示數據。',tone='muted';if(stale){status='取樣暫停';hint='最後取樣僅供參考，先檢查直播後台連線。';tone='warn'}else if(r?.times&&!valid){status='資料不完整';hint='核對商品與即時分析欄位，不以缺值判定低轉化。';tone='warn'}else if(valid){if(r.minutes<3){status='累積樣本';hint='先觀察至少 3 分鐘，再比較點擊速度。'}else if(base.pace===null){status='歷史樣本不足';hint='先累積同班別有效場次，不直接判定好壞。'}else if(pace<base.pace*.7){status='點擊偏低';hint='先確認掛品、畫面與開場吸引力，再觀察下一段點擊。';tone='warn'}else if(r.clicks<10){status='點擊速度正常 · 加購樣本少';hint='保留展示，累積至少 10 次點擊再判斷加購。';tone='good'}else if(base.conversion===null){status='加購基準不足';hint='記錄顧客疑問與加購反應。'}else if(conversion<base.conversion*.7){status='加購偏低';hint='提醒主播對照尺寸、呈現實穿差異並說清加購方式。';tone='warn'}else{status='暫時正常';hint='維持目前節奏，觀察新增點擊與加購。';tone='good'}}return {pace,conversion,status,hint,tone}}
function weeklyOfficialCTR(live,sku,matched){const x=matched&&!live.stale?live.ctr?.[sku]:null;return x&&Number.isFinite(x.rate)&&x.rate>=0&&x.rate<=1&&Number.isFinite(x.at)&&Math.abs(live.last-x.at)<=15000&&Date.now()-x.at<=15000&&Date.now()-x.at>=-1000?x.rate:null}
function weeklyMetricCell(parent,r,base,matched,live,sku){const m=weeklyMeasure(r,base,!!matched&&live.stale),official=weeklyOfficialCTR(live,sku,matched);const fmt=(v,d=1)=>v==null?'—':v.toFixed(d),pct=v=>v==null?'—':(v*100).toFixed(1)+'%';const grid=wEl(parent,'div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:8px;margin:8px 0';for(const [label,value,ref] of [['商品點擊數',r?.clicks!=null&&!r.partial?r.clicks:'—','展示期間新增'],['每分鐘點擊',fmt(m.pace),'同班基準 '+fmt(base.pace)],['加購轉化率',pct(m.conversion),'加購 '+(r?.cart!=null&&!r.partial?r.cart:'—')+' · 基準 '+pct(base.conversion)],['商品點擊率',pct(official),official===null?'待蝦皮指標取樣':'蝦皮本場累計']]){const cell=wEl(grid,'div');cell.style.cssText='padding:8px;background:#f7f4f1;border-radius:8px';wEl(cell,'small',label);const b=wEl(cell,'strong',String(value));b.style.cssText='display:block;font-size:18px';wEl(cell,'small',ref)}const status=wEl(parent,'p',(matched?m.status:'待本場監控')+' · '+(matched?m.hint:'選擇對應主播、班別並開始監控後，自動帶入本場數據。'));status.style.cssText='margin:5px 0;font-size:13px;color:'+(m.tone==='warn'?'#9b5c24':m.tone==='good'?'#24684f':'#776d70');wEl(parent,'small','近30天歷史：'+base.sessions+' 場 · '+base.clicks+' 次點擊'+(base.pace==null?'（不足以判斷）':''))}
function janSales(rows,day,asOf){
 const first='2027-01-01',last='2027-01-31',goal=2200000,hosts=4,planned=84;
 const format=d=>d.toISOString().slice(0,10),base=new Date(day+'T00:00:00Z'),start=new Date(base);start.setUTCDate(start.getUTCDate()-((start.getUTCDay()+6)%7));
 const dates=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setUTCDate(d.getUTCDate()+i);return d});
 const weekDates=dates.map(format),weekSlots=dates.filter(d=>format(d)>=first&&format(d)<=last&&d.getUTCDay()>=1&&d.getUTCDay()<=5).length*hosts;
 const jan=Object.values(rows||{}).filter(r=>r.date>=first&&r.date<=last&&r.date<=asOf&&r.fromLiveSheet===true);
 const sum=xs=>{const vals=xs.filter(r=>Number.isFinite(r.sales));return {amount:vals.length?vals.reduce((n,r)=>n+r.sales,0):null,count:vals.length,missing:xs.length-vals.length}};
 return {goal,planned,perHost:goal/hosts,perSession:goal/planned,weekGoal:goal*weekSlots/planned,weekSlots,weekStart:weekDates[0],weekEnd:weekDates[6],month:sum(jan),week:sum(jan.filter(r=>weekDates.includes(r.date)))}
}
function janSalesLabel(s){return s.amount===null?'待同步': 'NT$'+Math.round(s.amount).toLocaleString('zh-TW')+(s.missing?'（部分）':'')}
function renderSalesTarget(panel,stats){
 const box=wEl(panel,'section');box.style.cssText='padding:12px;margin:0 0 12px;background:#f2eae8;border-radius:10px';
 wEl(box,'h2','1 月全店銷售目標');
 const a=wEl(box,'div');a.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px';
 for(const [label,val] of [['全月目標','NT$2,200,000'],['目前全店銷售','待串接蝦皮即時數據'],['每人月分攤目標','NT$550,000'],['平均單場分攤目標','NT$'+Math.round(stats.perSession).toLocaleString('zh-TW')],['選定週目標','NT$'+Math.round(stats.weekGoal).toLocaleString('zh-TW')],['選定週全店銷售','待串接蝦皮即時數據']]){
 const c=wEl(a,'div');wEl(c,'small',label);wEl(c,'strong',val).style.cssText='display:block;font-size:18px'
 }
 wEl(box,'small','4 位主播 · 每位 21 場 · 全月 84 場；選定週 '+stats.weekSlots+' 場（只計 1 月工作日）。暫按週一至週五、每日每人一場。全店實績須以蝦皮店舖銷售額為準，尚未串接即時資料。');
}
function renderWeekly(force=false){
 const page=document.querySelector('[data-page][aria-pressed=true]')?.dataset.page;
 weekPanel.hidden=!['host','control'].includes(page)||!isTeam||(page==='host'&&step!==0);if(weekPanel.hidden)return;refreshAttendanceShifts();
 const roster=roster6().map(x=>x[1]),h=page==='host'?host:(weekHost&&roster.includes(weekHost)?weekHost:host||roster[0]);if(!h)return;
 const start=wStart(weekDay),live=page==='control'?weeklyLiveContext():null,shiftCode=prepHostShift(h,start,live);weekShift=shiftCode;const canEdit=page==='host'&&(user.admin||user.same(idOf(h))),history=page==='control'?read().logs:{};
 const offers=teamOffers(read()).filter(o=>o.active&&!/^MURO(?:週主推|活動日)｜/.test(o.title||'')&&(!o.starts||o.starts<=wPlus(start,6))&&(!o.ends||o.ends>=start));
 const scopes=shiftCode?[{day:start,mode:'week',shared:weeklyPlan(start,'week',shiftCode)},...Array.from({length:7},(_,i)=>{const day=wPlus(start,i);return {day,mode:'event',shared:weeklyPlan(day,'event',shiftCode)}}).filter(x=>x.shared.published)].map(x=>{const own=weeklyData(h,x.day,x.mode,shiftCode),anchor=x.mode==='event'?x.day:start===wStart(today())?today():start;return {...x,own,refs:page==='control'?Object.fromEntries([...new Set([...x.shared.items.map(y=>y.sku),...own.items])].map(k=>[k,weeklyHistorical(history,k,shiftCode,anchor)])):{}}}):[];
 const salesStats=janSales({},start,today());
 const sig=JSON.stringify([page,h,start,shiftCode,scopes,offers,salesStats,[...listed],live&&[live.h,live.date,live.shift,live.stale,live.sku,live.rows,Object.entries(live.ctr||{}).map(([k,v])=>[k,v.rate,Date.now()-v.at<=15000])],date]);
 if(!force&&(sig===weekSig||weekPanel.contains(document.activeElement)||weekPanel.contains(weekPanel.getRootNode()?.activeElement)))return;weekSig=sig;weekPanel.replaceChildren();renderSalesTarget(weekPanel,salesStats);
 const header=wEl(weekPanel,'div');header.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap';
 wEl(header,'h2',page==='control'?h+'主播商品備播與監控':h+'主播商品備播');
 wBtn(header,'‹ 上週',()=>{weekDay=wPlus(start,-7);renderWeekly(true)});wBtn(header,'本週',()=>{weekDay=today();renderWeekly(true)});wBtn(header,'下週 ›',()=>{weekDay=wPlus(start,7);renderWeekly(true)});
 const shift=wEl(header,'select');shift.setAttribute('aria-label','備播班別');wEl(shift,'option','請選班別').value='';for(const v of ['早班','晚班'])wEl(shift,'option',v).value=v;shift.value=shiftCode;shift.onchange=()=>{if(shift.value)prepShiftOverrides.set(h+'|'+start,shift.value);else prepShiftOverrides.delete(h+'|'+start);renderWeekly(true)};
 if(page==='control'){const sel=wEl(header,'select');for(const name of roster)wEl(sel,'option',name).value=name;sel.value=h;sel.onchange=()=>{weekHost=sel.value;renderWeekly(true)}}
 if(page==='control'&&live?.h&&live.shift)wBtn(header,'跟隨本場',()=>{weekHost=live.h;weekDay=live.date;prepShiftOverrides.set(live.h+'|'+wStart(live.date),live.shift);renderWeekly(true)});
 if(offers.length){const panel=wEl(weekPanel,'section');panel.style.cssText='margin:10px 0;padding:12px;border:1px solid #e9e1de;border-radius:8px;background:#faf7f2';wEl(panel,'h3','本週優惠、贈品與引流款');for(const o of offers){const row=wEl(panel,'div');row.style.cssText='padding:6px 0;border-top:1px solid #e9e1de';wEl(row,'b',o.title+' · '+(offerTypes[o.type]||'優惠'));wEl(row,'small',!o.starts&&!o.ends?'常駐':(o.starts||'不限')+' ～ '+(o.ends||'不限'));if(o.type==='traffic'&&o.sku)wEl(row,'p','貨號 '+o.sku+(Number.isFinite(o.price)?' · 直播價 NT$'+o.price:''));if(o.conditions)wEl(row,'p',o.conditions)}}
 if(!shiftCode){wEl(weekPanel,'p','這位主播尚無可確認的班別，請先選擇早班或晚班。');return}for(const x of scopes){const box=wEl(weekPanel,'section');box.style.cssText='margin-top:10px;padding:12px;border:1px solid #e9e1de;border-radius:8px;'+(x.mode==='event'?'background:#faf4ee':'');if(x.mode==='event')wEl(box,'h3','活動日專屬');renderPrepBlock(box,page,h,x.day,x.mode,shiftCode,x.shared,x.own,live,x.refs,canEdit)}
}
function renderPrepBlock(container,page,h,day,mode,shiftCode,shared,own,live,refs,canEdit){
 const matched=weeklyLiveMatch(live,h,day,mode,shiftCode);
 wEl(container,'p',(mode==='week'?wStart(day)+' ～ '+wPlus(wStart(day),6):day)+' · '+shiftCode+' · '+h);
 if(mode==='event'){wEl(container,'strong',shared.name||'尚未發布活動');if(shared.coupon)wEl(container,'p','活動與商品優惠券：'+shared.coupon)}
 if(shared.offers?.length){const panel=wEl(container,'div');panel.style.cssText='padding:10px;margin:8px 0;background:#faf7f2;border-radius:8px';wEl(panel,'h3',mode==='event'?'本活動優惠券與贈品':'本週優惠券與贈品');for(const o of shared.offers){wEl(panel,'b',o.title+' · '+o.type);wEl(panel,'p',o.conditions)}}
 if(page==='control'){wEl(container,'p',live?(matched?(live.stale?'本場取樣暫停':'本場即時取樣')+' · '+(live.sku?'目前展示 '+live.sku:'等待展示'):'目前監控 '+(live.h||'未配對主播')+' · '+(live.shift||'班別待確認')+' · '+live.date+'；此清單不套用該場即時數據。'):'尚未取得本機本場商品數據。歷史基準按班別與貨號分開。');wEl(container,'small','判斷基準：近30天同班同商品至少3場、15分鐘及50次點擊；本場至少3分鐘、加購至少10次點擊，低於歷史基準70%才提示。商品點擊率直接讀取蝦皮的本場商品累計百分比（需 7.5.1 擴充功能及商品點擊率欄位）；加購轉化率＝展示期間加購次數÷商品點擊數。')}
 const pins=[...new Set(shared.items.map(x=>x.sku))],chosen=weeklySelection(shared,own),selectedMain=chosen.filter(k=>pins.includes(k)),ids=page==='control'?[...new Set([...pins,...chosen])]:chosen,ready=weeklySelectionReady(shared,own,mode);wEl(container,'small','主推已選 '+selectedMain.length+'/'+pins.length+' 款'+(mode==='week'&&shared.published?'（至少3款）':'')+' · 自選 '+chosen.filter(k=>!pins.includes(k)).length+' 款 · 已備妥 '+chosen.filter(k=>own.prep?.[k]).length+'/'+chosen.length+' 款');
 if(page==='host'&&shared.published){const key=[h,day,mode,shiftCode].join('|'),details=wEl(container,'details');details.open=openWeeklyMain.has(key);details.ontoggle=()=>{if(details.open)openWeeklyMain.add(key);else openWeeklyMain.delete(key)};details.style.cssText='margin:10px 0;padding:10px;border:1px solid #e9e1de;border-radius:8px';wEl(details,'summary',(mode==='week'?'展開本週主推商品':'展開活動主推商品')+'（'+pins.length+' 款；已選 '+selectedMain.length+' 款）').style.cursor='pointer';for(const x of shared.items){ensureProduct(x.sku);const line=wEl(details,'div');line.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid #e9e1de';const label=wEl(line,'div');wEl(label,'b',x.sku+' · '+nameOf(x.sku));if(x.note)wEl(label,'small',x.note).style.display='block';const already=selectedMain.includes(x.sku);if(canEdit)wBtn(line,already?'取消選擇':'加入備播',()=>{openWeeklyMain.add(key);if(toggleWeeklySelection(h,day,mode,shiftCode,shared,x.sku,!already))renderWeekly(true)});else wEl(line,'small',already?'已選':'尚未選擇')}if(mode==='week'&&pins.length<3)wEl(details,'p','本週主推不足3款，請管理者補足後再套用本場。');if(!ready)wEl(container,'p','請先從主推商品選至少 3 款，再套用至本場。').style.color='#946027';if(!chosen.length)wEl(container,'p','尚未加入備播商品。');else wEl(container,'h3','已選備播商品')}

 if(!shared.published)wEl(container,'p','管理者尚未發布這個期間的主推，可先自行選品。');
 let priorGroup='';for(const k of ids){const group=pins.includes(k)?(mode==='week'?'本週主推':'活動日主推'):'主播自選';if(page==='control'&&group!==priorGroup){wEl(container,'h3',group);priorGroup=group}ensureProduct(k);const r=wEl(container,'div');r.style.cssText='padding:9px 0;border-top:1px solid #e9e1de'+(matched&&live.sku===k&&!live.stale?';background:#f2eae8;padding:9px;border-radius:8px':'');wEl(r,'b',k+' · '+nameOf(k)+(pins.includes(k)?' ★ '+(mode==='week'?'本週主推':'活動主推'):page==='control'?' · 主播自選':''));if(matched&&live.sku===k&&!live.stale)wEl(r,'strong','　● 正在展示');const pin=shared.items.find(x=>x.sku===k);if(pin)wEl(r,'p',pin.note);
 const p=chosen.includes(k)?own.prep?.[k]:null;if(page==='control'&&pins.includes(k))wEl(r,'small',chosen.includes(k)?' · 主播已選':' · 主播尚未選擇');if(p)wEl(r,'small','展示：'+p.way+'｜顧客疑問：'+p.question);wEl(r,'p','互動環節：'+(p?.interaction?.trim()||'尚未填寫'));
 if(page==='control')weeklyMetricCell(r,matched?live.rows.find(x=>x.k===k):null,refs[k],matched,live,k);
 if(canEdit){const edit=wBtn(r,p?'編輯備播':'填寫備播',()=>{edit.disabled=true;const form=wEl(r,'div');form.style.cssText='display:grid;gap:6px;margin:6px 0';const fields=[['way','展示方式'],['question','顧客疑問'],['interaction','互動環節（選填）']].map(([key,label])=>{const l=wEl(form,'label',label);const q=wEl(l,'textarea');q.style.width='100%';q.rows=2;q.maxLength=150;if(key==='interaction')q.placeholder='自行填寫這款商品的互動內容';q.value=p?.[key]||'';if(key!=='interaction'){const choices=[...new Set([...personalPrepOptions(db.sessions,h,day)[key],...ownPrepHistory(h,day,key)])].slice(0,12);if(choices.length){const select=wEl(l,'select');select.setAttribute('aria-label','沿用自己的'+label);wEl(select,'option','沿用自己的'+label+'（選填）').value='';for(const v of choices)wEl(select,'option',v).value=v;select.onchange=()=>{if(select.value){q.value=[q.value.trim(),select.value].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join('、').slice(0,150);select.value=''}}}}return [key,q]});
 wBtn(form,'儲存備播',()=>{const value=Object.fromEntries(fields.map(([key,q])=>[key,q.value.trim()]));if(!value.way||!value.question){toast('請完成展示方式與顧客疑問');return}if(updateWeekly(h,day,mode,v=>{v.prep[k]={...v.prep[k],...value,wayList:[value.way],questionList:[value.question]}},shiftCode))renderWeekly(true)});
 wBtn(form,'取消',()=>renderWeekly(true))});wBtn(r,pins.includes(k)?'移除主推':'移除自選',()=>{if(toggleWeeklySelection(h,day,mode,shiftCode,shared,k,false))renderWeekly(true)})}
 }
 if(canEdit){const bar=wEl(container,'div');const s=wEl(bar,'select');wEl(s,'option','選擇自選商品').value='';for(const k of listed){if(pins.includes(k)||chosen.includes(k))continue;wEl(s,'option',k+' · '+nameOf(k)).value=k}wBtn(bar,'＋ 自選商品',()=>{if(s.value&&toggleWeeklySelection(h,day,mode,shiftCode,shared,s.value,true))renderWeekly(true)});
 const applyBtn=wBtn(bar,'套用至本場（'+date+'）',()=>{if(!ready)return toast('請先從本週主推商品選至少3款');if(locked(current()))return toast('本場監控中或已覆盤，不能覆蓋');if(mode==='week'&&wStart(date)!==wStart(day)||mode==='event'&&date!==day)return toast('請先將直播日期切換到所選週／活動日');const a=current();if(a.weeklyShift&&a.weeklyShift!==shiftCode)return toast('本場已綁定'+a.weeklyShift+'，不可混入'+shiftCode+'商品；兩班週備播仍獨立保存。');if(!a.weeklyShift&&a.items.length&&!confirm('本場已有商品，確認這些商品均屬'+shiftCode+'？確認後本場將綁定該班，避免混入其他班別。'))return;a.weeklyShift=shiftCode;const scope=mode+'|'+day+'|'+shiftCode;a.weeklyApplied=a.weeklyApplied||{};const previous=a.weeklyApplied[scope]||{pins:mode==='week'?(a.weeklyPins||[]):[],added:[]},other=new Set(Object.entries(a.weeklyApplied).filter(([s])=>s!==scope).flatMap(([,v])=>v.selected||v.pins||[]));for(const k of previous.pins)if(!selectedMain.includes(k)&&!other.has(k))delete a.pins[k];for(const k of previous.added)if(!chosen.includes(k)&&!other.has(k)&&!has(a,k))a.items=a.items.filter(x=>x!==k);const added=[...new Set([...previous.added.filter(k=>chosen.includes(k)),...chosen.filter(k=>!a.items.includes(k))])];const autoPins=selectedMain.filter(k=>previous.pins.includes(k)||!has(a,k));for(const x of shared.items)if(selectedMain.includes(x.sku)){a.pins[x.sku]=x.note}a.weeklyApplied[scope]={pins:autoPins,added,selected:chosen};a.weeklyPins=[...new Set(Object.values(a.weeklyApplied).flatMap(v=>v.pins))];a.items=[...new Set([...selectedMain,...a.items,...chosen])];for(const k of chosen)if(own.prep[k]){if(!a.prep[k])a.prep[k]=structuredClone(own.prep[k]);else if(!a.prep[k].interaction&&own.prep[k].interaction)a.prep[k].interaction=own.prep[k].interaction}a.confirmed=false;if(save()){draw();toast('已套用主播選定商品；既有備播與覆盤保留')}});applyBtn.disabled=!ready||!chosen.length}
}
let resume=false,active=null,last='',recorded='',legacy=false;
const cacheKey=isTeam?'muro-live-v6:'+user.id:'muro-demo-live-v6';
function loadDB(){
 const data=read();db={sessions:{},shared:{}};
 for(const row of Object.values(data.logs)){
 const v=row.hostWork?.journal6,h=roster6().find(x=>x[0]===row.person)?.[1];
 if(Array.isArray(v?.items))for(const k of v.items)if(typeof k==='string')ensureProduct(k);
 if(v?.goal&&!Number.isFinite(v.goal))continue;
 if(!v||!h||!v.pins||!v.prep||!Array.isArray(v.items)||v.items.some(k=>!Object.hasOwn(products,k))||!/^\d{4}-\d\d-\d\d$/.test(row.date))continue;
 if(Object.keys(v.pins).some(k=>!v.items.includes(k))||v.live?.some(x=>!/^[-A-Z0-9]+$/.test(x.k)||['minutes','times','gmv','clicks','orders','cart'].some(f=>x[f]!=null&&!Number.isFinite(x[f]))))continue;
 db.sessions[row.date+'|'+h]=v;
 for(const k of v.shared||[])if(Object.hasOwn(products,k)&&prepShare(v.prep[k]))(db.shared[k]??=[]).push({date:row.date,h,note:prepShare(v.prep[k])})
 }
 recorded=JSON.stringify(db.sessions[date+'|'+host]||null)
}
function save(){
 if(!user.admin&&role==='host'&&!user.same(idOf(host)))return false;
 const a=current(),id=idOf(host);
 const ok=change(next=>{
 const old=next.logs[hostDayId(id,date)]?.hostWork?.journal6;
 if(JSON.stringify(old||null)!==recorded)return false;
 writeHostDay(next,id,date,{journal6:a});
 },'已儲存 '+host+' 的工作日誌。');
 if(!ok){loadDB();draw();toast('未儲存，資料可能剛更新，請核對後再試。');return false}
 if(role==="host")refreshHistory68(id);
 recorded=JSON.stringify(a);return true
}
function prev(){
 const older=Object.keys(db.sessions).filter(k=>k.endsWith('|'+host)&&k.slice(0,10)<date&&db.sessions[k].items.length).sort().pop();
 return older?db.sessions[older]:{items:[],prep:{}}
}
function session(h=host,d=date){return db.sessions[d+'|'+h]??={items:[],pins:{},prep:{},goal:0,confirmed:false,live:null,feedback:null}}
const monitorPage=new URLSearchParams(location.search).get('monitor');
const viewer=()=>monitorPage==='watch'||monitorPage!=='control'&&!mount.dataset.reader&&(navigator.userAgentData?.mobile||matchMedia('(max-width: 760px)').matches||/Android|iPhone|iPad/.test(navigator.userAgent));
function refresh(force=false){
 const page=document.querySelector('[data-page][aria-pressed=true]')?.dataset.page;
 document.body.classList.toggle('watch69',page==='control'&&viewer());
 mount.hidden=!page||page==='assistant'||by('staff').hidden&&by('manager').hidden;
 document.body.classList.toggle('v6simple',!mount.hidden&&!legacy&&page!=='manager');
 if(mount.hidden)return;
 const nextRole=page==='manager'?'mgr':page==='control'?'ctrl':'host';
 const selected=roster6().find(x=>x[0]===by('person').value)?.[1];
 const context=page+'|'+by('person').value;
 if(context!==last||force){
 role=nextRole;last=context;step=0;result='';
 if(role==='host'&&selected)host=selected;
 if(role==='ctrl'&&run&&autoMode())date=run.date;
 if(role==='ctrl'&&active&&!autoMode()){host=active.h;date=active.date}
 loadDB();draw()
 }
}
function switchTo(r){
 if(!user.can(({ctrl:'control',host:'host',mgr:'manager'})[r])){refresh(true);return}
 const tab=by(({ctrl:'control',host:'host',mgr:'manager'})[r]+'-tab'),h=host,d=date;
 tab.click();if(r==='host'&&by('person').value!==idOf(h)){by('person').value=idOf(h);by('person').dispatchEvent(new Event('change'))}
 date=d;host=h;refresh(true)
}
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3000)}
const btn=(txt,cmd,cls='',dis=false)=>'<button type="button" class="'+cls+'" data-do="'+cmd+'" '+(dis?'disabled':'')+'>'+txt+'</button>';
const tag=(txt,cls='')=>'<span class="tag '+cls+'">'+txt+'</span>',pic=k=>products[k].img?'<img data-product-photo="'+k+'" loading="lazy" src="'+esc(products[k].img)+'" alt="'+products[k].title+'">':emptyPhoto(),has=(a,k)=>Object.hasOwn(a.pins,k);
const picked=a=>a.items.filter(k=>a.prep[k]).length,locked=a=>!!a.live||!!active&&!autoMode()&&active.h===host&&active.date===date;
const focus=a=>[...new Set([...Object.keys(a.pins),...(a.items.includes('CT1004')?['CT1004']:[]),...a.items.filter(k=>!prev().prep[k]),...a.items])].slice(0,2);
const plan=(k,a)=>a.pins[k]||(k==='CT1004'?'試穿後講清楚選碼方式，帶觀眾走一次結帳流程。':!prev().prep[k]?'第一次準備，記下實穿感受和展示動作。':'換一個展示方式，觀察商品點擊有沒有增加。');
const current=()=>session(),stage=a=>a.feedback?'已完成':a.live?'待覆盤':active&&!autoMode()&&active.h===host&&active.date===date?'監控中':a.items.length>=5&&picked(a)===a.items.length?'已備妥':a.items.length?'備播中':'尚未選款';
function pop(title,body,foot=''){
 const m=$('modal');m.innerHTML='<div class="head between"><h2>'+title+'</h2>'+btn('×','close','icon')+'</div><div class="pad">'+body+'</div>'+(foot?'<div class="bar between"><span class="error" id="err"></span>'+foot+'</div>':'');
 if(!m.open)m.showModal();m.scrollTop=0
}
const close=()=>$('modal').close();
const aliases74={'小安':'安琪','小新':'Naby','大美':'阿琳','小美':'Joanne'};
function titleHost74(value){
 const title=String(value||'').normalize('NFKC').replace(/^[\s\p{P}\p{S}\uFE0F]+/u,'').replace(/^(?:20\d{2}[-/.年])?\d{1,2}[-/.月]\d{1,2}日?|^\d{4}(?!\d)/,'').replace(/^[\s\p{P}\p{S}\uFE0F]+/u,'').toLowerCase();
 const matches=new Set();
 for(const [alias,name] of [...people.map(h=>[h,h]),...Object.entries(aliases74)]){
  if(people.includes(name)&&title.startsWith(alias.toLowerCase())&&(!/^[a-z]+$/i.test(alias)||!/[a-z]/i.test(title[alias.length]||'')))matches.add(name)
 }
 return matches.size===1?[...matches][0]:''
}
let nextHost74='',receipt74=null,stopping74=false;
const overrideKey74=at=>cacheKey+'-presenter-'+at;
function presenter74(f){
 if(!run)return '';
 const choice=sessionStorage.getItem(overrideKey74(run.at));
 if(choice!==null)return people.includes(choice)?choice:'';
 const key74=overrideKey74(run.at)+'-title',found=titleHost74(f?.title);
 if(found)sessionStorage.setItem(key74,found);
 const cached=sessionStorage.getItem(key74);
 return people.includes(cached)?cached:''
}
function syncStatus74(id){
 const state=read().teamSync,k=JSON.stringify(['logs',id]);
 return !isTeam?'本機試用':state?.conflicts?.[k]?'同步衝突，紀錄已保留':state?.pending?.[k]?'等待 Google 同步':state?.versions?.[k]?'已同步 Google':'等待同步確認'
}
function saveEnded74(f){
 if(!run||stopping74||!f?.endedAt||f.live!==false||f.sid!==run.sid||run.at!==f.start||!requested68&&!['7.4.0','7.5.0','7.5.1'].includes(mount.dataset.muroVersion))return;
 const h=presenter74(f),person=h?idOf(h):null,d=f.date;
 const archive=JSON.stringify(['live74',f.sid]),daily=person&&hostDayId(person,d);
 const segments=f.monitor.log.map(x=>[x.k,x.start,x.end,0]);
 const ok=change(next=>{
  if(next.logs[archive])return;
  const old=daily&&next.logs[daily]?.hostWork?.journal6;
  const projection=!!daily&&!old?.live&&segments.length>0;
  const shift=weeklyShiftOf(f.start),planSnapshot=shift?[...weeklyPlan(d,'week',shift).items.map(x=>({sku:x.sku,mode:'week'})),...weeklyPlan(d,'event',shift).items.map(x=>({sku:x.sku,mode:'event'}))]:null;
  const summary={sid:f.sid,host:h,start:f.start,end:f.endedAt,planSnapshot,live:aggregate({items:[],monitor:f.monitor}),segments,projection};
  next.logs[archive]={id:archive,role:'monitor',person:'monitor67',session:f.sid,date:d,updated:new Date().toISOString(),live74:summary};
  if(projection){
   const v=old||{items:[],pins:{},prep:{},goal:0,confirmed:false,feedback:null};
   writeHostDay(next,person,d,{journal6:{...v,live:aggregate({...v,monitor:f.monitor}),segments,liveSid:f.sid,operator:''}})
  }
 },'正式下播，場次已儲存。');
 if(!ok){toast('儲存失敗，保留場次並自動重試。');notice='儲存失敗，保留場次並自動重試。';return}
 receipt74={id:archive,h:h||'未指定主播',sid:f.sid};
 stopping74=true;requested68=false;run=null;hostBind='';feeds=[];sourceList=[];
 loadDB();mount.dispatchEvent(new CustomEvent('muro-command',{detail:'finish74'}));
 if(!mount.hidden)draw()
}
setInterval(()=>{
 if(!receipt74||!team||navigator.onLine===false)return;
 const k=JSON.stringify(['logs',receipt74.id]),state=read().teamSync;
 if(state?.pending?.[k]&&!state.conflicts?.[k])team.schedule()
},30000);
function extra74(data,rows){
 return Object.values(data.logs).filter(x=>x.date===date&&x.live74&&Array.isArray(x.live74.live)).map(x=>{
  const s=x.live74;
  if(s.projection&&rows.some(([h,v])=>h===s.host&&v.liveSid===s.sid))return '';
  if(!s.live.every(r=>/^[A-Z]{2,5}\d{4,8}[A-Z0-9-]*$/.test(r.k)&&['times','minutes','gmv','clicks','orders','cart'].every(k=>r[k]==null||Number.isFinite(r[k]))))return '';
  return '<div class="task"><b>'+esc(s.host||'未指定主播')+' · 場次 '+esc(s.sid)+'</b> '+tag(syncStatus74(x.id))+(s.live.length?report({items:[],pins:{},live:s.live}):'<p>未辨識到展示商品。</p>')+'</div>'
 }).join('')
}
let hostBind='';
const refFor=f=>date+'|'+(f?f.sid+'|'+f.start:'none');
const skipKey=f=>cacheKey+'-skip-'+refFor(f);
const anonymous=()=>({items:[],pins:{},prep:{},goal:0,live:null});
function positionMonitor(){
 const syncBlock=by('now67').closest('section'),staff=by('staff');
 if(role==='ctrl'&&!viewer()&&syncBlock){
  if(syncBlock.previousElementSibling!==mount)syncBlock.before(mount);
  if(syncBlock.nextElementSibling!==weekPanel)syncBlock.after(weekPanel);
 }else{
  if(staff.previousElementSibling!==mount)staff.before(mount);
  if(role==='ctrl'&&mount.previousElementSibling!==weekPanel)mount.before(weekPanel);
 }
}
function draw(){
 positionMonitor();
 if(role==='ctrl'&&viewer()){renderWeekly();$('app').innerHTML='';return}
 const auto=role==='ctrl'&&autoMode(),feed=auto?selectedFeed():null,ref=refFor(feed);
 if(auto&&run&&['7.4.0','7.5.0','7.5.1'].includes(mount.dataset.muroVersion)){const h=presenter74(feed);hostBind=h?ref:'';if(h)host=h}
 if(auto&&hostBind!==ref){if(hostBind===date+'|none'&&feed&&run)hostBind=ref;else hostBind=''}
 const blank=auto&&!hostBind;
 const a=blank?anonymous():current(),mgr=role==='mgr';

 $('app').innerHTML='<div class="heading between"><div><h1>'+(mgr?'公司指定主推商品':role==='ctrl'?'直播商品監控':'今日例行工作')+'</h1><small>'+(mgr?'指定當天要推的商品，其餘款式交給主播。':(role==='ctrl'?'商品監控　／　':'主播工作日誌　／　')+(blank?'未指定主播':host+'　·　'+stage(a)))+'</small></div><div class="flex"><input aria-label="直播日期" type="date" id="date" value="'+date+'"><select id="person" aria-label="主播">'+(auto?'<option value="" '+(blank?'selected':'')+'>未指定主播</option>':'')+people.map(p=>'<option '+(!blank&&p===host?'selected':'')+'>'+p+'</option>').join('')+'</select></div></div>'+(mgr?manager(a):role==='ctrl'?control(a):journal(a))+'<div class="bottom between"><small>V6.26 · 擴充功能 7.4.0 起支援下播自動儲存。</small>'+btn(legacy?'收起舊表單':'展開舊表單','legacy','link')+'</div>';
 if(role==='host'&&step===0&&$('weekly-prep-slot'))$('weekly-prep-slot').append(weekPanel);renderWeekly();
 if(role==='host'&&step===0)$('date').hidden=true;
 if(!user.admin&&role==='host'){$('person').disabled=true;$('person').hidden=true}
 if($('interact68')){
  const el=$('interact68');
  el.update=interactionEditor(el,idOf(host),date,true);
  el.update(read());
 }
 if(auto&&run)$('date').disabled=true;
 if(active&&role==='ctrl'&&!autoMode()){$('date').disabled=true;$('person').disabled=true;root.querySelectorAll('[data-do^="who:"],[data-do=reset]').forEach(b=>b.disabled=true)}
 $('date').onchange=e=>{if(e.target.value){date=e.target.value;if(role!=='host')step=0;loadDB();draw()}};$('person').onchange=e=>{if(auto){if(ref!==refFor(selectedFeed())){draw();return toast('場次已更新，請重新選擇')}hostBind=e.target.value?ref:'';if(run)sessionStorage.setItem(overrideKey74(run.at),e.target.value)}if(!e.target.value){draw();return}host=e.target.value;step=0;if(role==='host'){by('person').value=idOf(host);by('person').dispatchEvent(new Event('change'))}loadDB();draw()};
}

function journal(a){
 const count=picked(a),n=a.items.length,target=Math.max(5,n),done=count===target,go=a.goal||(date.startsWith('2027-01')?Math.round(2200000/84):0);
 return '<div class="layout"><section class="panel"><div class="steps">'+[esc(host)+'主播商品備播','播後覆盤'].map((x,i)=>{let ok=[done,a.feedback][i];return btn('<span class="num '+(ok?'ok':'')+'">'+(ok?'✓':i+1)+'</span>'+x,'s:'+i,step===i?'on':'')}).join('')+'</div>'+
 (step===0?'<div class="pad"><div id="weekly-prep-slot"></div></div><details style="margin:0 18px 8px"><summary style="cursor:pointer">本場商品調整（選填）</summary><div class="pad"><div class="between"><h2>本場商品　<span class="count">已儲存 '+count+'/'+target+' 款</span></h2><div class="actions">'+btn('沿用上場','reuse','',locked(a))+btn('＋ 選商品','add','main',locked(a))+'</div></div><div class="track"><div style="width:'+(count/target*100)+'%"></div></div><small>'+ (Object.keys(a.pins).length?'公司指定 '+Object.keys(a.pins).length+' 款 · 主播自選 '+(n-Object.keys(a.pins).length)+' 款':'今天沒有指定款，全部由你自選。')+'　建議約 5 款</small></div><div class="list">'+
 (a.items.map(k=>{const p=a.prep[k],pin=has(a,k);
 return '<div class="row">'+pic(k)+'<div class="info"><div class="sku">'+k+'　'+(pin?tag('★ 公司指定','company'):!prev().prep[k]?tag('首次備播','amber'):'')+'</div><strong>'+products[k].title+'</strong><small>'+esc(pin?a.pins[k]:p?p.way+' · '+p.question:plan(k,a))+'</small></div><div class="actions">'+(p?tag('✓ 已備妥','good'):tag('待準備','amber'))+btn(p?(locked(a)?'查看':'編輯'):'備播','edit:'+k,p?'':'main')+(pin||locked(a)?'':btn('移除','del:'+k,'link'))+'</div></div>'}).join('')||'<div class="box">可沿用上場或選商品，未選款也能直接監控。</div>')+'</div></details><div class="bar between"><small>'+(done?'商品已備妥。':'已選 '+n+' 款 · 距備播目標還差 '+(target-count)+' 款')+'</small>'+btn('查看中控 →','ctrl','main')+'</div>':
 review(a))+'</section><aside class="aside"><div class="goal"><div class="between"><b>單場銷售目標</b><small>'+(a.goal?'主管設定':go?'1 月平均場目標':'待設定')+'</small></div><div class="value"><span>NT$</span> '+(go?go.toLocaleString('zh-TW'):'—')+'</div><small>以客單 $1,700 估算，約需 '+(go?Math.ceil(go/1700):'—')+' 單</small><hr><b>本場策略</b><p>'+ (Object.keys(a.pins).length?'優先示範 '+Object.keys(a.pins).join('、')+'，請中控同步掛品。依觀眾反應決定要不要繼續講。':'先講最熟悉的主推款，觀察點擊和提問，再決定下一款。')+'</p></div><section class="panel pad"><div class="between"><h2>今日改善任務</h2><span class="count">'+focus(a).filter(k=>a.prep[k]?.way).length+' / '+focus(a).length+'</span></div>'+
 (focus(a).map(k=>'<div class="task"><b>'+k+'　'+products[k].title+'</b><p>'+esc(plan(k,a))+'</p>'+(a.prep[k]?.way?tag('✓ 已有展示計畫','good'):btn('準備這款 →','edit:'+k,'link'))+'</div>').join('')||'<small>選款後帶出 1–2 個準備重點。</small>')+'</section><div class="panel pad"><h3>共用商品心得</h3><small>查看其他主播留下的有效做法。</small>'+btn('開啟商品庫 →','library','link')+'</div></aside></div>'
}
function review(a){
 if(!a.live)return '<div class="pad"><h2>等待本場直播紀錄</h2><p class="box">請到中控頁開始展示，結束後即可查看覆盤。</p>'+btn('查看中控','ctrl','main')+'</div>';
 const rows=a.live,used=rows.filter(r=>r.times||r.minutes),weak=used.find(x=>!x.partial&&x.cart&&!x.orders),sum=used.reduce((s,r)=>s+r.gmv,0);
 return '<div class="pad"><div class="between"><h2>本場數據覆盤</h2>'+tag(a.manual?'手動覆盤':'展示取樣 · 規則分析','company')+'</div><div class="stat"><div><small>展示期間銷售額</small><b>'+(used.some(r=>r.gmv!=null)?(used.some(r=>r.partial)?'部分 ':'')+money(sum):'—')+'</b></div><div><small>占單場目標</small><b>'+(!a.goal||!used.length||used.some(r=>r.partial)?'—':Math.round(sum/(a.goal||1)*100)+'%')+'</b></div><div><small>有展示紀錄</small><b>'+(a.items.length?used.filter(x=>a.items.includes(x.k)).length+' / '+a.items.length:used.length+' 款')+'</b></div></div>'+
 report(a)+
 '<div class="hint"><b>下場試一件事</b><p>'+ (used.every(r=>r.partial)?'數據不足，請先核對展示紀錄。':weak?weak.k+' 有加購但尚未成交。下次試穿後立刻回答尺寸疑慮，再示範領券結帳，觀察 6 分鐘新增訂單。':'保留表現好的展示方式，下一場先講主推款，對照 6 分鐘的新增點擊。')+'</p></div><small>有商品紀錄不代表已執行展示。做法由主播回報，主管可抽查。</small>'+
 (a.feedback?'<div class="box"><b class="green">✓ 今日工作已完成</b><p>'+esc(a.feedback.result)+'　'+esc(a.feedback.note)+'</p></div>'+btn('查看主管總覽','mgr','main'):
 '<h3 style="margin-top:15px">今天的改善方式有用上嗎？</h3><small>選一項就好，確認後會留在本場紀錄。</small><div id="results" style="margin-top:10px">'+['有，效果好','有，效果普通','有，效果不好','沒有機會使用'].map(v=>btn(v,'result:'+v,'chip')).join('')+'</div><div id="publish" hidden><small>勾選要分享的有效做法（選填）</small>'+focus(a).filter(k=>prepShare(a.prep[k])&&used.some(r=>r.k===k)).map(k=>'<label class="check"><input type="checkbox" value="'+k+'">'+k+'　'+esc(prepShare(a.prep[k]))+'</label>').join('')+'</div><textarea id="memo" placeholder="可選填一句心得或換款原因" maxlength="180"></textarea><div class="bar between"><small>確認後儲存至團隊日誌</small>'+btn('確認覆盤，完成今日工作','finish','main',true)+'</div>')+'</div>'
}
function teamResults(){
 const data=read(),state=data.teamSync;
 const rows=people.map(h=>[h,session(h)]).filter(([,v])=>v.live?.some(r=>r.times));
 return '<section class="panel pad"><div class="between"><h2>團隊商品展示成效</h2>'+btn('全部同步','sync6','')+'</div><small>'+date+'　依主播彙整，包含臨場選款</small>'+
 (extra74(data,rows)+rows.map(([h,v])=>{
 const k=JSON.stringify(['logs',hostDayId(idOf(h),date)]);
 const status=!isTeam?'本機試用':state?.conflicts?.[k]?'同步有衝突':state?.pending?.[k]?'等待同步':state?.versions?.[k]?'已同步':'待確認';
 const time=t=>new Date(t).toLocaleTimeString('zh-TW',{timeZone:'Asia/Taipei',hour12:false});
 const parts=Array.isArray(v.segments)?v.segments.filter(x=>Array.isArray(x)&&Number.isFinite(x[1])&&Number.isFinite(x[2])):[];
 return '<div class="task"><div class="between"><h3>'+esc(h)+'</h3>'+tag(status,status==='已同步'?'good':'amber')+'</div>'+report(v)+
 (parts.length?'<details><summary>逐段展示時間 · '+parts.length+' 次</summary>'+parts.map(([sku,start,end,manual])=>'<p>'+esc(sku)+'　'+time(start)+' – '+time(end)+'　'+duration((end-start)/60000)+(manual?'（手動）':'')+'</p>').join('')+'</details>':'')+'</div>'
 }).join('')||'<p>這天尚無已儲存的場次。</p>')+'</section>'
}
function manager(a){
 const pins=Object.keys(a.pins);
 return '<div class="layout manager"><div class="stack">'+teamResults()+'<section class="panel pad"><div class="between"><h2>'+host+' · '+date+'</h2>'+tag(stage(a),a.feedback?'good':'')+'</div><div class="tip">'+(pins.length?'已指定 '+pins.length+' 款。主播可以自由搭配其他商品，不能自行移除指定款。':'本場沒有指定商品，全部由主播自由選擇。')+'</div>'+
 pins.map(k=>'<div class="row">'+pic(k)+'<div class="info"><b>'+k+'　'+products[k].title+'</b><small>'+esc(a.pins[k])+'</small></div><div class="actions">'+btn('編輯','pin:'+k,'',locked(a))+btn('取消指定','unpin:'+k,'link',locked(a))+'</div></div>').join('')+
 '<div class="between wrapline">'+btn('＋ 指定主推商品','assign','main',locked(a))+btn('查看主播畫面 →','host','link')+'</div><div class="field">本場銷售額目標</div><div class="flex"><input class="grow" id="goal" type="number" min="1" max="99999999" value="'+(a.goal||'')+'" placeholder="輸入目標金額">'+btn('儲存目標','goal','',locked(a))+'</div><small>修改只套用在選定日期和主播。取消指定會保留已選商品，主播可以自行移除。</small></section><section class="panel pad"><h2>備播與上場核對</h2><p class="muted">'+(a.manual?'手動覆盤 · ':'')+'展示時間依商品狀態估算，實際講解依主播回報。</p>'+
 (a.items.map(k=>{const p=a.prep[k],r=a.live?.find(r=>r.k===k);return '<div class="row"><div class="info"><b>'+k+'　'+products[k].title+'</b> '+(has(a,k)?tag('指定','company'):'')+'<small>'+esc(p?[p.way,p.question,p.interaction?'互動：'+p.interaction:''].filter(Boolean).join(' · '):'尚未準備')+'</small></div><div class="actions">'+(p?tag('備妥','good'):tag('待準備','amber'))+(r?tag(r.minutes?duration(r.minutes)+' · '+(r.orders??'—')+' 單':'未見紀錄',r.minutes?'good':'amber'):tag('待開播'))+'</div></div>'}).join('')||'<div class="box">主播尚未選款。</div>')+(a.feedback?'<p class="hint">主播回報　'+esc(a.feedback.result)+'　'+esc(a.feedback.note)+'</p>':'')+'</section></div><aside class="aside"><section class="panel pad"><h2>今日團隊進度</h2><small>點選主播可查看準備內容</small>'+people.map(h=>{const b=session(h);return '<div class="task"><div class="between">'+btn(h,'who:'+h,h===host?'main':'link')+tag(stage(b),b.feedback?'good':'')+'</div><small>指定 '+Object.keys(b.pins).length+' 款　·　備妥 '+picked(b)+' / '+b.items.length+' 款</small></div>'}).join('')+'</section><div class="panel pad"><h3>指定說明</h3><p class="muted">未開播的場次可以更改指定款。新指定會保留主播原有選款，避免覆蓋已完成的準備。</p></div></aside></div>'
}

function choose(mode){
 const a=current(),dateNow=today();
 const recent=k=>products[k].day&&products[k].day<=dateNow&&(Date.parse(dateNow)-Date.parse(products[k].day))<14*86400000;
 const keys=(listed.size?[...listed]:Object.keys(products)).sort((a,b)=>(products[b].day||'').localeCompare(products[a].day||'')||a.localeCompare(b));
 const n=keys.filter(recent).length;
 pop(({add:'選擇本場商品',assign:'選擇公司主推款',library:'共用商品心得'})[mode],'<input id="query" style="width:100%;margin-bottom:10px" placeholder="搜尋貨號、品名或款式"><div class="actions" style="margin-bottom:14px"><button id="allPick" class="main">全部 '+keys.length+'</button><button id="newPick">新品 '+n+'</button><small>近 14 天 · 最新優先</small></div><div id="choices" class="grid"></div>');
 let onlyNew=false;
 function filter(){
 const q=$('query').value.trim().normalize('NFKC').toUpperCase().replace(/\s/g,''),exact=normalizeSku(q);
 const matches=keys.filter(k=>(!onlyNew||recent(k))&&(k===exact||(k+products[k].title+(products[k].keywords||'')).toUpperCase().replace(/\s/g,'').includes(q)));
 let previous='';
 $('choices').innerHTML=matches.map(k=>{
 const chosen=mode==='add'?a.items.some(x=>normalizeSku(x)===k):mode==='assign'?Object.keys(a.pins).some(x=>normalizeSku(x)===k):false;
 const p=products[k],fresh=recent(k),group=fresh?'新品':'其他商品',head=previous!==group&&!q&&n?'<b style="grid-column:1/-1">'+group+'</b>':'';
 previous=group;
 return head+btn(pic(k)+'<span><small>'+k+(fresh?'　'+tag('新品','company'):'')+'</small>'+p.title+'<small>'+(p.day?p.day.slice(5).replace('-','/'):'')+(chosen?'　已選擇':'')+'</small></span>',({add:'pick',assign:'pin',library:'lib'})[mode]+':'+k,'',chosen)
 }).join('')||'<p style="grid-column:1/-1">找不到符合的商品。'+(onlyNew?'可切回「全部」查詢。':'請確認貨號或品名。')+'</p>';
 if(mode!=='library'&&!onlyNew&&skuFormat.test(q)&&!listed.has(exact)&&!catalog.goods[q]&&!a.items.includes(q)){
 $('choices').innerHTML+=btn('商品庫尚無此款，直接使用 '+q, 'custom:'+q,'')
 }
 }
 $('allPick').onclick=()=>toggle(false);$('newPick').onclick=()=>toggle(true);
 function toggle(flag){onlyNew=flag;$('allPick').classList.toggle('main',!flag);$('newPick').classList.toggle('main',flag);filter()}
 $('query').oninput=filter;filter()
 if(mode!=='library')$('choices').addEventListener('click',e=>{
 const b=e.target.closest('[data-do^="custom:"]');if(!b)return;
 const k=b.dataset.do.slice(7);if(!skuFormat.test(k))return;
 e.stopPropagation();ensureProduct(k);handle((mode==='add'?'pick:':'pin:')+k,b)
 })
}
function library(k){
 const extra=(db.shared[k]||[]).map(x=>'<div class="box"><small>'+esc(x.h)+'　'+esc(x.date)+' · 主播自評有效</small>'+esc(x.note)+'</div>').join('');
 return '<div class="box"><small>展示靈感 · 試用範例</small>'+products[k].idea+'</div>'+extra
}
const legacyPrepDefaults={
 way:['實穿對比','搭配展示','細節近拍','尺寸示範','價格與優惠'],
 question:['尺寸怎麼挑','怎麼搭配','活動價格','穿起來舒服嗎','材質與洗護']
};
function prepValues(record,field){
 const values=record?.[field+'List'];
 return Array.isArray(values)?values.filter(v=>typeof v==='string'&&v.trim()):record?.[field]?[record[field]]:[];
}
function personalPrepOptions(sessions,h,d){
 const key=Object.keys(sessions).filter(k=>k.slice(11)===h&&k.slice(0,10)<=d&&sessions[k].prepOptions).sort().pop();
 const record=sessions[key],bank=record?.prepOptions||{};
 return Object.fromEntries(['way','question'].map(f=>[f,(Array.isArray(bank[f])?bank[f]:[]).filter(v=>typeof v==='string'&&v.trim()&&(record?.personalPrepOptions===true||!legacyPrepDefaults[f].includes(v)))]));
}
function ownPrepHistory(h,d,field){const id=idOf(h),rows=Object.values(read().logs).filter(r=>r.person===id&&r.date<=d).sort((a,b)=>String(b.date).localeCompare(String(a.date)));const values=[];for(const row of rows){for(const k of ['weeklyPrepEarly','weeklyPrepLate','eventPrepEarly','eventPrepLate'])for(const p of Object.values(row.hostWork?.[k]?.prep||{}))for(const v of prepValues(p,field))if(typeof v==='string'&&v.trim()&&!values.includes(v))values.push(v)}return values.slice(0,12)}
function prepShare(p){return p?.note||[p?.way,p?.interaction].filter(Boolean).join(' · ')}
function prepChoices(field,title,last){
 const box=$(field+'Choices'),pool=temp.options[field],selected=temp[field];
 const make=(tag,text,parent,style='')=>{
  const n=document.createElement(tag);n.textContent=text;n.className=style;parent.append(n);return n
 };
 function action(parent,label,fn,style='link'){
  const button=make('button',label,parent,style);button.type='button';button.onclick=fn;return button
 }
 const head=make('div','',box,'between field');
 make('b',title,head);
 const count=make('small','',head);
 const list=make('div','',box);
 const tools=make('div','',box,'actions');
 let editing=false;
 function paint(){
  count.textContent=editing?'點選要修改的選項':'可複選 · 已選 '+selected.size;
  list.replaceChildren();
  for(const [i,text] of pool.entries()){
   const on=selected.has(text);
   const b=action(list,text,()=>{
    if(editing)return begin(i);
    if(on)selected.delete(text);else selected.add(text);
    $('err').textContent='';paint();list.children[i].focus({preventScroll:true});
   },'chip '+(on?'selected':''));
   b.setAttribute('aria-pressed',String(on));
   b.style.overflowWrap='anywhere';
   if(editing)b.textContent='✎ '+text;else if(on)b.textContent='✓ '+text;
  }
 }
 const editor=make('div','',box,'box');editor.hidden=true;
 const input=make('input','',editor);input.maxLength=48;input.style.width='100%';input.setAttribute('aria-label',title+'選項');
 const warn=make('div','',editor,'error');warn.setAttribute('role','status');
 let index=-1;
 function begin(i){
  index=i;editor.hidden=false;input.value=pool[i]||'';warn.textContent='';
  input.placeholder='輸入你自己的選項';
  apply.textContent=i<0?'新增並選用':'套用修改';input.focus();input.select();
 }
 function finish(){editor.hidden=true;editing=false;toggle.textContent='編輯選項';paint()}
 const apply=action(editor,'套用修改',()=>{
  const text=input.value.trim();
  if(!text||pool.some((v,i)=>i!==index&&v===text)){warn.textContent=text?'已有相同選項':'請輸入選項內容';return}
  if(index<0){pool.push(text);selected.add(text)}
  else{const old=pool[index];pool[index]=text;if(selected.delete(old))selected.add(text)}
  $('err').textContent='';finish()
 },'main');
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();apply.click()}};
 action(editor,'取消',finish);
 if(last&&field==='way')action(tools,'沿用上次',()=>{
  for(const v of prepValues(last,field)){if(!pool.includes(v))pool.push(v);selected.add(v)}
  paint()
 });
 action(tools,'＋ 新增',()=>begin(-1));
 const toggle=action(tools,'編輯選項',()=>{
  if(editing)return finish();
  editing=true;toggle.textContent='返回複選';paint()
 });
 paint();if(!pool.length){editor.hidden=false;input.placeholder='輸入你自己的選項';apply.textContent='新增並選用'}
}
function edit(k){
 const a=current(),last=prev().prep[k],p=a.prep[k];
 const bank=personalPrepOptions(db.sessions,host,date);
 temp={k,options:{}};
 for(const field of ['way','question']){
  temp[field]=new Set(prepValues(p,field));
  temp.options[field]=[...new Set([...bank[field],...ownPrepHistory(host,date,field),...temp[field]])];
 }
 pop(esc(host)+'主播商品備播','<div class="flex">'+pic(k)+'<div><small>'+k+'</small><h2>'+products[k].title+'</h2></div></div>'+
 (has(a,k)?'<div class="tip"><b>公司指定</b>　'+esc(a.pins[k])+'</div>':'')+
 '<details><summary>查看商品庫展示靈感</summary>'+library(k)+'</details>'+
 (locked(a)?'<div class="hint">'+esc([p?.way,p?.question,p?.interaction?'互動：'+p.interaction:''].filter(Boolean).join(' · '))+'</div>':'<div id="wayChoices"></div><div id="questionChoices"></div><small>新增的選項僅保留在你自己的備播中。</small><label class="field" for="product-interaction">互動環節（選填）</label><textarea id="product-interaction" rows="3" maxlength="150" placeholder="自行填寫這款商品的互動內容">'+esc(p?.interaction||'')+'</textarea>'),
 locked(a)?btn('返回','close','main'):btn('確認備播','commit','main'));
 if(!locked(a)){prepChoices('way','今天準備怎麼展示？',last);prepChoices('question','主要回答哪些疑問？',last)}
}
function pin(k){
 const a=current();temp={k};
 pop('公司指定主推商品','<div class="row">'+pic(k)+'<div><small>'+k+'</small><h2>'+products[k].title+'</h2></div></div><p>'+date+'　／　'+host+'</p><label class="field" for="reason">希望主播怎麼介紹？</label><textarea id="reason" maxlength="150" rows="3" placeholder="選填，例如：先展示背心單穿，再示範外搭。">'+esc(a.pins[k]||'')+'</textarea><small>只會指定給這位主播當天的場次。</small>',btn('確認指定','pinok','main'))
}
function markChanged(a){
 a.confirmed=false;
}
let result='';
const fields=['clicks','cart','orders','gmv'],blank=()=>[0,0,0,0];let warning='';
function track(a,k,t,totals){
 const m=a.monitor,old=m.log.at(-1);
 if(old&&!old.closed){
 if(m.real&&t-old.end>12000)old.closed=true;
 else{
 old.end=t;
 const now=totals[old.k];
 if(now&&old.base&&now.every((v,i)=>v>=old.base[i]))old.diff=now.map((v,i)=>Math.round((v-old.base[i])*100)/100);
 else if(!old.base&&now)old.base=now;
 else if(!now||!old.base)old.partial=true;
 else {old.partial=true;old.base=null;old.diff=null}
 if(old.k!==k)old.closed=true
 }}
 if(k&&(!old||old.closed))m.log.push({k,start:t,end:t,base:totals[k],partial:!totals[k],diff:totals[k]?blank():null});
 checkpoint()
}
function aggregate(a){
 const m=a.monitor;
 return [...new Set([...a.items,...m.log.map(x=>x.k)])].map(k=>{
 const list=m.log.filter(x=>x.k===k),seconds=list.reduce((s,x)=>s+(x.end-x.start)/1000,0);
 const r={k,times:list.length,minutes:seconds/60,partial:list.some(x=>x.partial||!x.diff)};
 fields.forEach((f,i)=>r[f]=list.some(x=>x.diff)?Math.round(list.reduce((s,x)=>s+(x.diff?.[i]||0),0)*100)/100:null);
 return r})
}
const duration=n=>Math.floor(n)+' 分 '+String(Math.floor(n*60+.001)%60).padStart(2,'0')+' 秒';
function suggest(r){
 if(!r||!r.times)return '等待辨識到展示商品。';
 if(r.partial||r.clicks==null)return '商品數據不完整，請確認即時分析已切到總數，並顯示商品與銷售額等欄位。';
 if(r.orders>0)return '已有成交，可再示範另一種搭配，觀察是否持續出單。';
 if(r.cart>=2)return '有加購還沒成交，試著說明尺寸、優惠與結帳方式。';
 if(r.clicks>=5)return '有點擊，先補充材質和實穿細節。';
 return r.minutes>=6?'反應較少，試換展示角度或換款。':'樣本還少，先觀察觀眾反應。'
}
const nameOf=k=>products[k]?.title||'臨場商品';
function metric(r){
 return r.times?duration(r.minutes)+' · '+Number(r.times)+' 次<br>點擊 '+(r.clicks??'—')+'　加購 '+(r.cart??'—')+'　訂單 '+(r.orders??'—')+(r.partial?' · 部分缺值':''):'未見展示紀錄'
}
function report(a){
 const rows=a.live||aggregate(a);
 return rows.map(r=>'<div class="row"><div class="info"><b>'+r.k+'　'+nameOf(r.k)+'</b> '+(has(a,r.k)?tag('公司指定','company'):!a.items.includes(r.k)?tag('臨場選款','amber'):'')+'<small>'+metric(r)+'</small></div><div>'+(r.times?(r.gmv==null?'—':money(r.gmv))+(r.minutes&&!r.partial&&r.gmv!=null?'<small>每分鐘 '+money(Math.round(r.gmv/r.minutes))+'</small>':''):tag('待確認','amber'))+'</div></div>').join('')
}
let links71=null,requested68=false,otherOwner=false;
let run=null,sourceList=[],notice='',busy65=false;
const direct=()=>mount.dataset.switch65==='1';
function applyRun(){
 feeds=[];
 if(!run)return;
 let f=sourceList.find(x=>run.sid?x.sid===run.sid:x.last>=run.at);
 if(!f||f.last<run.at)return;
 if(!run.sid){run.sid=f.sid;}
 let log=f.monitor.log.filter(x=>x.end>=run.at).map(x=>{
 if(x.start>=run.at)return x;
 const base=run.baseline;
 if(!base||base.start!==x.start||!base.diff||!x.diff)return {...x,start:run.at,diff:null,partial:true};
 return {...x,start:run.at,diff:x.diff.map((n,i)=>Math.max(0,n-base.diff[i]))}
 });
 feeds=[{...f,date:run.date,start:run.at,monitor:{...f.monitor,log}}]
}
function switchMonitor(start){
 if(busy65)return;
 requested68=start;stopping74=false;if(start)receipt74=null;
 if(start&&date!==today()){date=today();loadDB()}
 const t=Date.now(),prior=sourceList.find(f=>t-f.last<12000);

 const preselected=start&&hostBind?host:'';hostBind='';chosenSid='';notice='';if(preselected)nextHost74=preselected;else nextHost74='';
 if(direct()){
 busy65=true;draw();
 mount.dispatchEvent(new CustomEvent('muro-command',{detail:start?'start':'cancel'}));
 setTimeout(()=>{if(busy65){busy65=false;notice='擴充功能未回應，請重新整理工作日誌。';draw()}},6500);return
 }
 run=start?{at:t,date:today(),baseline:prior?.monitor.log.at(-1)||null}:null;
 if(!start)notice='已取消，本次不會寫入日誌。可以重新開始。';
 applyRun();draw()
}
mount.addEventListener('muro-state',e=>{
 const data=JSON.parse(e.detail);
 const prev=run?.at,prior=notice,changed=JSON.stringify(links71)!==JSON.stringify(data.links||null);
 links71=data.links||null;
 if(data.reply)busy65=false;
 if(data.error){notice=data.error;if(role==='ctrl')draw();return}
 otherOwner=!!data.otherOwner;
 if(data.run&&!requested68&&!['6.8.0','7.0.0','7.1.0','7.2.0','7.3.0','7.4.0','7.5.0','7.5.1'].includes(mount.dataset.muroVersion)){
  notice='舊版擴充功能保有先前的場次。請更新至 7.5.1。';
  if(role==='ctrl'&&prior!==notice)draw();
  return
 }
 run=data.run;notice=data.message||'';if(run&&nextHost74){sessionStorage.setItem(overrideKey74(run.at),nextHost74);nextHost74=''}if(!run)stopping74=false;
 if(prev!==run?.at){hostBind='';}
 applyRun();
 if(role==='ctrl'&&(prev!==run?.at||changed||data.reply||prior!==notice))draw()
});
let feeds=[],chosenSid='',lastReply=0,legacyView=false;
const autoMode=()=>mount.dataset.auto==='620'&&!legacyView;
function useAutomatic(){
 if(!autoMode())return;
 resume=!!active;
 if(active&&!active.monitor?.log?.length){
  active=null;resume=false;
 }
 if(role==='ctrl'&&date!==today()&&active?.date===date)date=today();
}
function oldLink(){
 if(!active?.monitor?.log?.length)return '';
 return '<div class="box">保留舊版監控紀錄 · '+esc(active.h)+' · '+esc(active.date)+'　'+btn('查看舊紀錄','oldview','link')+'</div>'
}
function selectedFeed(){
 const matches=feeds.filter(f=>f.date===date);
 return matches.find(f=>f.sid===chosenSid)||matches[0]
}
mount.addEventListener('muro-sessions',e=>{
 const items=JSON.parse(e.detail);
 if(!Array.isArray(items))return;
 const reconnect=!lastReply||Date.now()-lastReply>12000;lastReply=Date.now();
 const before=JSON.stringify(feeds);
 sourceList=items.filter(f=>/^[-a-zA-Z0-9_]{1,96}$/.test(f.sid)&&/^\d{4}-\d{2}-\d{2}$/.test(f.date)&&Array.isArray(f.monitor?.log)&&f.monitor.log.every(x=>/^[A-Z]{2,5}\d{4,8}[A-Z0-9-]*$/.test(x.k)&&Number.isFinite(x.start)&&Number.isFinite(x.end)));
 applyRun();
 if(feeds[0]?.title&&run)presenter74(feeds[0]);if(feeds[0]?.endedAt){saveEnded74(feeds[0]);return}
 if(role==='ctrl'&&!mount.hidden&&(reconnect||before!==JSON.stringify(feeds))&&!root.activeElement?.matches('input,select'))draw()
});
function connections71(f,stale){
 if(!['7.1.0','7.2.0','7.3.0','7.4.0','7.5.0','7.5.1'].includes(mount.dataset.muroVersion))return '<small>更新至 7.5.1 可查看兩個後台的連線狀態。</small>';
 const line=(name,text)=>'<span>'+name+'　<b style="color:'+(/已連接|已讀到/.test(text)?'#19664e':'#865129')+'">'+esc(text||'檢查中')+'</b></span>';
 const v=f?.values;
 return '<div class="between" style="gap:6px;flex-wrap:wrap;font-size:14px;margin-top:10px">'+line('蝦皮直播後台',links71?.live)+line('即時分析中心',links71?.dash)+'</div>'+
 (!stale&&f?.lastSku&&links71?.ok&&Array.isArray(v)&&v.length===4&&v.every(Number.isFinite)?'<p style="font-size:14px">'+esc(f.lastSku)+' 本場累計　點擊 '+v[0]+'　加購 '+v[1]+'　訂單 '+v[2]+'　NT$'+v[3].toLocaleString('zh-TW')+'</p>':'')
}
function monitorButton(){
 return busy65?btn(requested68?'啟動中…':'取消中…',run?'cancel65':'begin65','main',true):run?btn('取消監控','cancel65','main'):btn('開始監控','begin65','main',otherOwner);
}
function automatic(a){
 const f=selectedFeed(),m=f?.monitor,stale=f&&(f.live===false||Date.now()-f.last>12000),log=m?.log||[],seg=log.at(-1),show=seg&&!seg.closed&&!stale;
 const rows=f?aggregate({...a,monitor:m}):[],seen=rows.filter(x=>x.times).length;
 const clock=t=>new Date(t).toLocaleTimeString('zh-TW',{hour12:false,timeZone:'Asia/Taipei'});
 const connected=lastReply&&Date.now()-lastReply<12000;
 const blocked=/只保留一個.*直播後台/.test((f?.err||'')+notice);
 const waiting=/多款|多個貨號/.test(f?.err||'')?'偵測到多款商品，暫停計時。系統會自動重試。':/顯示 0 款|已取消展示/.test(f?.err||'')?'目前沒有商品展示。下一款出現時會自動辨識。':'系統辨識到展示貨號後會自動計時。';
 const autoEnd=['7.4.0','7.5.0','7.5.1'].includes(mount.dataset.muroVersion);
 const waitingForLive=run&&!f&&notice.includes('等待直播開始');
 const info=waitingForLive?'尚未偵測到直播計時。'+(mount.dataset.muroVersion==='7.4.0'?'已開播請更新擴充功能至 7.5.0。':'系統會持續檢查。')+'':!run&&receipt74?'場次 '+receipt74.sid+' · '+receipt74.h+' 已儲存 · '+syncStatus74(receipt74.id):f?.endSince?'確認下播中，若恢復直播會繼續記錄。':run&&f&&!stale&&!show?"正在自動辨識展示商品…":blocked?'舊版擴充功能無法選擇分頁，請更新至 7.5.1。':notice||(run?(!connected?'等待擴充功能回應，請確認同一個 Chrome 設定檔。':!f?'已開始，等待蝦皮直播場次。':stale?'取樣中斷，系統正在重新連線。':!show?(f?.err||'已收到直播場次，等待辨識商品。'):'正在記錄 '+seg.k):'只查看不會啟動監控。'+(['6.8.0','7.0.0','7.1.0','7.2.0','7.3.0','7.4.0','7.5.0','7.5.1'].includes(mount.dataset.muroVersion)?'先切到要記錄的直播，再回來按「開始監控」。'+(['7.1.0','7.2.0','7.3.0','7.4.0','7.5.0','7.5.1'].includes(mount.dataset.muroVersion)?'會連接兩個後台，只有一個場次時會在背景補開缺少的分頁。':'請更新至 7.5.1 以讀取商品資料。')+'':'多開後台請先更新擴充功能至 7.5.0。')+'');
 return '<div class="stack"><section class="panel pad"><div class="between"><h2>商品監控</h2>'+tag(busy65?'處理中':!run?(receipt74?'監控已完成':notice.includes('已取消')?'已取消':'尚未開始'):f?.endSince?'確認下播中':!f?'等待直播計時':stale?'已暫停':show?'監控中':'等待商品',!run&&receipt74||run&&show?'good':'')+'</div><div class="actions" style="margin:12px 0">'+monitorButton()+'</div><p role="status">'+esc(info)+'</p><small>'+(run?'取消不會寫入本次日誌。'+(autoEnd?'正式下播確認後會自動完成並儲存。':''):receipt74?'下一場直播可重新開始監控。':'按開始後自動監控；'+(autoEnd?'下播後自動完成並儲存。':'下播後請儲存覆盤。'))+'</small>'+connections71(f,stale)+
 (hostBind?btn('取消主播選擇','unselect','link'):'')+
 (autoEnd&&run?'<small>標題辨識 · '+esc(!f?'待開播':titleHost74(f?.title)||'尚未配對')+'</small>':'')+(!run&&hostBind&&a.live?btn('查看已儲存的覆盤','post','main'):'')+'</section>'+
 (f?'<div class="goal"><b>'+esc(f.sid)+' 場次 · '+clock(f.start)+' 起 · 最後取樣 '+clock(f.last)+' · '+(stale?'已暫停':show?'監控中':'等待辨識')+' · 已展示 '+seen+' 款</b><h2 style="margin:10px 0">'+(show?seg.k+'　'+nameOf(seg.k)+'　'+duration((seg.end-seg.start)/60000):'等待展示商品')+'</h2><p>'+esc(stale?'已保留這場紀錄。':!show?waiting:(!f.err||/請|手動/.test(f.err)?'已自動記錄展示時間。':f.err))+'</p></div>'+'<section class="panel pad"><h2>展示期間新增 · '+(hostBind?'待儲存給 '+host:'尚未歸屬主播')+'</h2>'+report({...a,live:rows})+'<p>展示時間不等於實際講解時間。</p>'+(autoEnd?'<p>正式下播確認 20 秒後自動儲存並同步。請保留直播及工作日誌分頁。'+(hostBind?'':'未配對的場次會存入團隊總覽。')+'</p>':a.live?'<p>這位主播當天已有覆盤，請先核對主播與日期。</p>':btn(hostBind?'結束並儲存給 '+host:'請先選擇主播','savefeed:'+f.sid,'main',!seen||!hostBind))+'</section>':'')+'</div>'
}
function control(a){
 if(!mount.dataset.reader&&!active)return '<section class="panel pad"><div class="between"><h2>商品監控</h2>'+tag('尚未連接')+'</div><div class="actions" style="margin:12px 0">'+btn('開始監控','begin65','main',true)+btn('重新連接擴充功能','relink69')+'</div><p>尚未收到中控擴充功能回應。請先連接這台直播電腦，成功連接後即可開始監控。</p><small>若已安裝，重新連接會重新載入工作日誌，蝦皮直播頁保持開啟。仍未連上請在 chrome://extensions/ 確認 MURO 已啟用。</small>'+'</section>';
 if(autoMode())return automatic(a)+oldLink();
 const running=active&&active.h===host&&active.date===date,ext=mount.dataset.reader==='6',m=running?active.monitor:null;
 const rows=a.live||(m?aggregate({...a,monitor:m}):[]),cur=m?.log.at(-1),k=cur&&!cur.closed?cur.k:null,r=rows.find(x=>x.k===k);
 const todo=Object.keys(a.pins).filter(id=>!rows.some(x=>x.k===id&&x.times));
 return '<div class="layout"><div class="stack"><section class="panel pad"><h2>今日例行工作</h2><div class="task">①　商品備播（選填）　'+btn('查看備播','host','link')+'</div><div class="task">②　'+(a.live?'已結束':running?'商品監控中':ext?'商品監控已連接':'本機未連接 V6 擴充功能')+'</div><div class="task">③　'+(a.live?btn('查看主播覆盤 →','post','main'):'播後核對展示成效')+'</div>'+
 (!a.live&&!running?'<p class="muted">可直接開啟監控，不需選款。要查看成效，請另開同場即時分析，商品列表選總數。</p>'+btn('開始監控','real','main',!ext||date!==today()||!!active):'')+'</section>'+
 (running?'<div class="goal"><div class="between"><b>舊版監控紀錄</b>'+(legacyView?btn('返回自動監控','autoview',''):resume?btn('繼續監控','resume','',!ext):'') +btn('取消監控','cancelOld','')+btn('結束並覆盤','endshow','')+'</div><h2 style="margin:16px 0">'+(k?k+'　'+nameOf(k):'尚未辨識商品')+'</h2><p>'+(k?'本次 '+duration((cur.end-cur.start)/60000)+'　累計 '+metric(r)+'　'+(r.gmv==null?'—':money(r.gmv)):'')+'</p><hr>'+esc(warning||suggest(r))+'</div>':'')+
 (rows.length?'<section class="panel pad"><h2>各款展示成效</h2>'+report({...a,live:rows})+'<small>只統計展示區間內同款新增數據，不代表實際口述或成交原因。</small></section>':'')+'</div><aside class="aside"><section class="panel pad"><h2>備播核對</h2><p class="muted">'+a.items.length+' 款備播 · '+rows.filter(x=>x.times&&a.items.includes(x.k)).length+' 款已展示</p>'+ (todo.length?'<p class="tip">指定款待展示　'+todo.join('、')+'</p>':'')+a.items.map(id=>'<div class="row">'+pic(id)+'<div class="info"><b>'+id+'</b><small>'+nameOf(id)+'</small></div>'+tag(rows.some(x=>x.k===id&&x.times)?'已展示':'待確認',rows.some(x=>x.k===id&&x.times)?'good':'')+'</div>').join('')+'</section></aside></div>'
}
function checkpoint(){
 try{localStorage.setItem(cacheKey,JSON.stringify(active))}catch{warning='本機儲存空間不足，請保持此頁開啟。'}
}
function sample(){
 if(autoMode()||!active||resume)return;
 if(!active.last||Date.now()-active.last>12000){warning='手動模式尚未收到資料。已安裝 V6.3 請重新整理工作日誌，確認顯示「自動」。';const x=active.monitor.log.at(-1);if(x)x.closed=true}
 mount.dispatchEvent(new Event('muro-read'))
}
mount.addEventListener('muro-frame',e=>{
 if(autoMode()||!active)return;
 const {sku,totals,sid,err}=JSON.parse(e.detail);
 const same=sid&&(!active.sid||active.sid===sid);
 if(same)active.sid=sid;
 const k=same&&/^[A-Z]{2,5}\d{4,8}[A-Z0-9-]*$/.test(sku)?sku:null;
 warning=err||(!same?'請核對場次，已暫停計時。':!k?'讀不到唯一貨號，已暫停計時。':'');
 active.last=Date.now();track(active,k,active.last,same?totals||{}:{});
 if(role==='ctrl'&&!$('modal').open)draw()
});
mount.addEventListener('muro-connected',()=>{
 const label=by('extension-version'),link=label.parentElement.querySelector('a[download]');
 const latest=link?.getAttribute('href')?.match(/MURO-Control-([0-9.]+)\.zip$/)?.[1],local=mount.dataset.muroVersion;
 if(latest)link.textContent='↓ 下載中控擴充功能 '+latest;
 label.textContent=local?'本機版本 '+local+(latest===local?' · 已是最新版':latest&&local.localeCompare(latest,'en',{numeric:true})<0?' · 請更新至 '+latest:''):'本機已連接舊版';
 refresh();useAutomatic();if(role==='ctrl'){loadDB();draw()}});
setInterval(sample,3000);
function endLive(a){
 if(!active||!active.monitor.log.length){active=null;checkpoint();mount.dispatchEvent(new Event('muro-stop'));draw();return toast('無展示紀錄，已停止監控。可使用手動覆盤。')}
 a.live=aggregate({...a,monitor:active.monitor});a.segments=active.monitor.log.map(x=>[x.k,x.start,x.end,0]);a.operator='';
 if(save()){legacyView=false;active=null;checkpoint();mount.dispatchEvent(new Event('muro-stop'));switchTo('host');step=1;draw()}
}
function handle(cmd,el){
 const [op,k]=cmd.split(':'),a=current();
 if(op==='close')return close();
 if(['host','mgr','ctrl','post'].includes(op)){switchTo(op==='post'?'host':op);if(op==='post'){step=1;draw()}return}
 if(op==='who'){host=k;loadDB()}if(op==='legacy'){legacy=!legacy;refresh(true);return}
 if(op==='s'){step=+k;if(role==='host'&&step===0&&date!==today()){date=today();loadDB()}draw();return}
 if(['assign','add','library'].includes(op))return choose(op);
 if(op==='lib')return pop(k+'　'+products[k].title,library(k),btn('返回商品庫','library','main'));
 if(op==='edit')return edit(k);
 if(op==='pin')return pin(k);
 if(op==='pinok'){
 const id=temp.k;
 a.pins[id]=$('reason').value.trim()||'本場優先展示，依觀眾反應調整講解時間。';
 a.items=[...Object.keys(a.pins),...a.items.filter(x=>!has(a,x))];delete a.prep[id];markChanged(a);close();toast('已指定給 '+host+'，請主播確認備播')
 }
 if(op==='unpin'){delete a.pins[k];markChanged(a);toast('已取消指定，商品改為自選')}
 if(op==='pick'){if(!a.items.includes(k))a.items.push(k);markChanged(a);close();toast('已加入 '+k)}
 if(op==='del'&&!has(a,k)&&!locked(a)){a.items=a.items.filter(x=>x!==k);delete a.prep[k];markChanged(a)}
 if(op==='reuse'){if(!prev().items.length)return toast('尚無上一場商品紀錄');
 const prior=prev(),items=[...new Set([...Object.keys(a.pins),...prior.items])];
 temp={items};return pop('沿用上場商品','<p>保留公司指定款及相同商品已完成的備播，其他自選款會換成上場清單。</p><div class="box">'+items.map(k=>k+'　'+products[k].title).join('<br>')+'</div><small>建議約 5 款，加入指定款後可以自行移除其他商品。</small>',btn('套用清單','apply','main'))
 }
 if(op==='apply'){a.items=temp.items;a.prep=Object.fromEntries(Object.entries(a.prep).filter(([k])=>a.items.includes(k)));markChanged(a);close()}
 if(op==='commit'){
 if(locked(a))return;
 const pending=$('modal').querySelector('#wayChoices .box:not([hidden]) input,#questionChoices .box:not([hidden]) input');
 if(pending){$('err').textContent='請先套用或取消選項修改';pending.focus();return}
 const {k:id}=temp,interaction=$('product-interaction')?.value.trim()||'';
 const wayList=[...temp.way],questionList=[...temp.question],way=wayList.join('、'),question=questionList.join('、');
 if(!way||!question){ $('err').textContent=!way?'請新增或選擇展示方式':'請新增或選擇客人疑問';return}
 a.prepOptions=temp.options;a.personalPrepOptions=true;
 a.prep[id]={...a.prep[id],way,question,wayList,questionList,interaction};a.confirmed=false;close();if(save()){draw();toast(id+' 已儲存 '+picked(a)+'/'+Math.max(5,a.items.length)+' 款')}return
 }
 if(op==='goal'){const v=Number($('goal').value);if(!Number.isInteger(v)||v<1||v>99999999)return toast('請填入正整數目標');a.goal=v;toast('已儲存 '+host+' 的單場目標')}
 if(op==='resume'){resume=false;sample();draw();return}
 if(op==='oldview'&&active){legacyView=true;host=active.h;date=active.date;resume=true;loadDB();draw();return}
 if(op==='autoview'){legacyView=false;useAutomatic();loadDB();draw();return}
 if(op==='sync6'){by('team-retry').click();toast('正在全部同步');return}
 if(op==='relink69'){const url=new URL(location.href);url.searchParams.set('monitor','control');url.searchParams.set('reload',Date.now());location.replace(url);return}
 if(op==='begin65'||op==='cancel65'){switchMonitor(op==='begin65');return}
 if(op==='unselect'){if(run)sessionStorage.setItem(overrideKey74(run.at),'');hostBind='';draw();return}
 if(op==='feed'){chosenSid=k;draw();return}
 if(op==='savefeed'){
 const f=selectedFeed();if(!f||k!==f.sid||hostBind!==refFor(f)||a.live||!f.monitor.log.length)return;
 if(!confirm('結束這場監控，將 '+date+' 的商品展示成效儲存給 '+host+'？'))return;
 a.live=aggregate({...a,monitor:f.monitor});a.segments=f.monitor.log.map(x=>[x.k,x.start,x.end,x.manual?1:0]);a.operator='';
 if(save()){requested68=false;run=null;feeds=[];if(direct())mount.dispatchEvent(new CustomEvent('muro-command',{detail:'cancel'}));switchTo('host');step=1;draw()}
 return
 }
 if(op==='real'){resume=false;active={h:host,date,monitor:{real:true,log:[]}};warning='等待蝦皮資料';checkpoint();sample();draw();return}
 if(op==='cancelOld'){active=null;resume=false;legacyView=false;checkpoint();mount.dispatchEvent(new Event('muro-stop'));draw();return}
 if(op==='endshow'){if(confirm('停止監控並將各款展示成效儲存到團隊工作日誌？'))endLive(a);return}
 if(op==='result'){result=k;$('publish').hidden=k!=='有，效果好';for(const b of $('results').children)b.classList.toggle('selected',b===el);root.querySelector('[data-do=finish]').disabled=false;return}
 if(op==='finish'&&a.live&&result){
 a.feedback={result,note:$('memo').value.trim()};
 a.shared=result==='有，效果好'?[...root.querySelectorAll('#publish input:checked')].map(i=>i.value):[];for(const k of a.shared)if(prepShare(a.prep[k])&&a.live.some(x=>x.k===k&&x.minutes))(db.shared[k]??=[]).push({date,h:host,note:prepShare(a.prep[k])});
 result='';toast('已完成本場日誌')
 }
 if(!['s','who'].includes(op))save();draw()
}
root.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled)handle(b.dataset.do,b)});

const look=document.createElement('style');
look.textContent='#interact68 .interaction-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:7px;margin:10px 0}#interact68 .interaction-choices button{white-space:normal;text-align:left;font-size:13px;font-weight:400;overflow-wrap:anywhere}#interact68 button[aria-pressed=true]{background:#e5f4ec;border-color:#528472;color:#215740}#interact68 button[aria-pressed=true]::before{content:"✓ "}#interact68 textarea{width:100%}#interact68 .muted{font-size:13px;color:#776d70}';
root.append(look);
const css=document.createElement('style');
css.textContent='body.v6simple #staff>:is(#routine-form,#today-work,#ai-improvement,#livestream-kpi,#person-bar,#muro-shift,#muro-v4){display:none!important}body:has(#control-tab[aria-pressed=true]) #person-bar{display:none!important} #team-panel{padding:6px;background:none;border:none;font-size:12px} #team-retry{font-size:12px;min-height:30px;padding:4px 10px} #team-panel .actions{justify-content:flex-end} #muro-journal6[hidden]{display:none!important}';
css.textContent+='body.watch69 #staff,body.watch69 #muro-journal6{display:none!important} #remote67{white-space:normal!important;overflow-wrap:anywhere} #remote67 summary{cursor:pointer;font-size:13px;line-height:28px;color:#674853;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} #remote67 summary::marker{color:#84435e} #remote67 article{padding:14px 16px;margin:10px 0;border:1px solid #e7dcd7;border-radius:12px;background:#faf7f5;color:#50333e} #remote67 article.live69{background:#eaf6f0;color:#195644;border-color:#c9e5db} #remote67 strong{font-size:17px} #remote67 .product69{font-size:19px;font-weight:650;margin:8px 0} #remote67 small{display:block;margin:5px 0;font-size:13px;color:inherit}';
document.head.append(css);
by('staff').before(mount);mount.before(weekPanel);by('manager').after(by('team-panel'));by('team-retry').textContent='全部同步';
new MutationObserver(()=>{if(role==='mgr'&&!mount.hidden&&!$('modal').open&&!root.activeElement?.matches('input,textarea,select')){loadDB();draw()}}).observe(by('team-state'),{subtree:true,childList:true,characterData:true});
const ob=new MutationObserver(()=>refresh());
for(const b of document.querySelectorAll('[data-page]'))ob.observe(b,{attributes:true,attributeFilter:['aria-pressed']});
by('person').addEventListener('change',()=>refresh(true));
try{active=JSON.parse(localStorage.getItem(cacheKey));resume=!!active;if(active?.monitor.log.length)active.monitor.log.at(-1).closed=true}catch{}
// Separate from saved work logs. A silent or stale browser is never labelled active.
function installPresence(){
 const storage='muro-monitor-device67:'+user.id;
 const device=localStorage.getItem(storage)||crypto.randomUUID();
 localStorage.setItem(storage,device);
 const id=JSON.stringify(['monitor67',device]),k=JSON.stringify(['logs',id]);
 let pending=null,failed=false,unreachable=false,checked=0,prior='',sent=0,wasOn=false,lastPoll=0;
 const panel=by('remote67');
 const viewing=()=>by('control-tab').getAttribute('aria-pressed')==='true';
 const fold=document.createElement('details'),caption=document.createElement('summary'),body=document.createElement('div');
 fold.append(caption,body);panel.append(fold);
 function show(){
  panel.hidden=!viewing();
  if(panel.hidden)return;
  const now=Date.now(),lines=[],cards=[];
  for(const [name,p] of Object.entries(read().teamSync?.presence||{}).sort((a,b)=>b[1].at-a[1].at)){
   if(!Number.isFinite(p?.at)||p.state==='off'||now-p.at>105000||p.at>now+15000)continue;
   const local=name===id,age=now-p.at;
   if(local&&role==='ctrl'&&autoMode()&&!viewer())continue;
   const fresh=!unreachable&&age>=-15000&&age<=105000&&checked&&now-checked<105000;
   const label=unreachable?'同步失敗，狀態未知':!fresh?'回報逾時，狀態未知':p.state==='off'?'已停止':p.state==='wait'?'已開始，等待直播':p.state==='lost'?'取樣中斷':p.state==='tabs'?'已啟動，等待指定直播分頁':now-p.sample>105000||!Number.isFinite(p.sample)?'取樣逾時':p.state==='item'?'監控中 · '+p.sku:'等待商品辨識';
   const activeItem=fresh&&label.startsWith('監控中')&&skuFormat.test(p.sku);
   const stamp=new Date(p.at+28800000).toISOString().slice(0,10)===today()?'':new Date(p.at+28800000).toISOString().slice(5,10)+' ';
   const title=(local?'本機':'其他電腦')+' · '+(activeItem?'監控中':label);
   cards.push({title,activeItem,host:p.state==='off'?'':p.host||'未指定主播',local,stamp:stamp+time67(p.at),
     product:activeItem?p.sku+' '+nameOf(p.sku):'',time:activeItem&&Number.isFinite(p.elapsed)?duration(p.elapsed/60000):'',
     count:p.state==='off'?null:p.count,manual:p.manual,issue:fresh?p.issue:''});

  }
  if(!cards.some(x=>!x.local)&&(!autoMode()||role!=='ctrl'||viewer()))lines.push('其他電腦 · '+(checked?'尚未收到監控回報':'等待團隊同步'));
  if(checked&&!unreachable)lines.push('團隊狀態更新於 '+time67(checked)+' · 每 30 秒查詢');
  if(unreachable)lines.push('團隊同步失敗，請按立即同步重試');
  if(failed)lines.push('團隊未接受監控回報，請按「立即同步」重試。本機仍可記錄。');
  else if(pending&&now-pending.since>60000)lines.push('監控狀態等待同步超過 1 分鐘，請確認團隊連線。');
  const delayed=pending&&now-pending.since>60000;
  if(!cards.length&&!viewer()&&!unreachable&&!failed&&!delayed){panel.hidden=true;return}
  const summary=JSON.stringify([lines,cards]);
  if(summary===panel.last69)return;
  panel.last69=summary;body.replaceChildren();
  const live=cards.filter(c=>c.activeItem),lost=cards.filter(c=>/中斷|逾時/.test(c.title));
  const status=unreachable?'同步失敗':failed||delayed?'回報異常':live.length===1?live[0].host+' · '+live[0].product.split(' ')[0]+' 監控中':live.length?live.length+' 台監控中':lost.length?lost.length+' 台取樣異常':cards.length?cards.length+' 台等待中':checked?'尚無回報':'等待同步';
  caption.textContent='中控監控狀態 · '+status+(live.length&&lost.length?' · '+lost.length+' 台異常':'');
  caption.title=caption.textContent;
  function put(parent,tag,text){const node=document.createElement(tag);node.textContent=text;parent.append(node);return node}

  for(const card of cards.sort((a,b)=>Number(b.activeItem)-Number(a.activeItem))){
   const box=put(body,'article','');
   if(card.activeItem)box.className='live69';
   put(box,'strong',card.title);
   if(card.host)put(box,'small',card.host+(Number.isInteger(card.count)?'　已展示 '+card.count+' 款':''));
   if(card.product){
    put(box,'div',card.product).className='product69';
    put(box,'div',(card.manual?'手動計時':'本次展示')+' · '+(card.time||'等待時間回報'));
   }
   if(card.issue)put(box,'small',card.issue);
   put(box,'small','最後回報 '+card.stamp);
  }
  for(const text of lines)put(body,'small',text);
  if(!cards.length&&!mount.dataset.reader)put(body,'small','請在直播電腦開啟新版工作日誌，按「開始監控」並保留中控分頁。');

 }
 window.journalPresence={
  outgoing:()=>failed||!pending?null:{k,uid:pending.uid,value:pending.value},
  retry(){if(failed){failed=false;sent=0;prior='';tick()}},
  reject(){failed=true;show()},
  offline(){unreachable=true;show()},
  received(state){
   checked=Date.now();unreachable=false;if((role==='mgr'||receipt74&&role==='ctrl'&&!run)&&!mount.hidden&&!root.activeElement?.matches('input,textarea,select')){loadDB();draw()}
   if(pending&&state.presence?.[id]?.at===pending.value.pulse.at)pending=null;
   show();
  }
 };
 function tick(){
  const now=Date.now();
  if(autoMode()&&(run||wasOn)){
   const f=feeds[0],seg=f?.monitor.log.at(-1);
   const status=!run?'off':!lastReply?(now-run.at>15000?'lost':'wait'):now-lastReply>15000?'lost':/只保留一個.*直播後台|多個直播分頁/.test(notice+(f?.err||''))?'tabs':!f?'wait':f.live===false||!Number.isFinite(f.last)||now-f.last>15000?'lost':seg&&!seg.closed?'item':'empty';
   const issue=status==='lost'?(now-lastReply>15000?'工作日誌未收到擴充功能回應，請在直播電腦開啟中控頁。':'直播頁取樣中斷，等待重新連線。'):status==='empty'?'系統正在自動辨識商品。':status==='tabs'?'請在直播後台點 MURO 擴充功能指定分頁。':'';
   const p={state:status,issue,sku:status==='item'?seg.k:'',host:run&&f&&['7.4.0','7.5.0','7.5.1'].includes(mount.dataset.muroVersion)?presenter74(f):run&&f&&hostBind===refFor(f)?host:''};
   const sig=JSON.stringify(p);
   if(!failed&&(now-sent>=30000||sig!==prior&&(!run||now-sent>4500))){
    prior=sig;sent=now;lastPoll=now;
    pending={k,since:pending?.since||now,uid:crypto.randomUUID(),value:{id,role:'monitor',person:'monitor67',date:today(),updated:new Date().toISOString(),pulse:{...p,at:now,sample:f?.last||0,elapsed:status==='item'?Math.max(0,seg.end-seg.start):null,manual:false,count:new Set(f?.monitor.log.map(x=>x.k)||[]).size}}};
    team?.schedule();
   }
   wasOn=!!run;
  }
  if(!document.hidden&&viewing()&&now-lastPoll>=30000){lastPoll=now;team?.schedule()}
  show();
 }

 setInterval(tick,2500);
 for(const i of ['control-tab','manager-tab','host-tab','assistant-tab'])by(i).addEventListener('click',()=>setTimeout(tick,0));
 mount.addEventListener('muro-state',()=>setTimeout(tick,0));
 root.addEventListener('click',()=>setTimeout(tick,0));
 tick();
}
if(['watch','control'].includes(monitorPage))by('control-tab').click();
useAutomatic();refresh(true);installPresence();
matchMedia('(max-width: 760px)').addEventListener('change',()=>{refresh();if(role==='ctrl')draw()});
setInterval(()=>{
 renderWeekly();
 if($('modal').open||root.activeElement?.matches('input,textarea,select')||mount.hidden)return;
 if((role==='ctrl'||role==='host')&&$('results')&&result)return;
 $('interact68')?.update(read());
 const snapshot=()=>JSON.stringify(Object.entries(db.sessions).filter(([k,v])=>v.items.length||v.goal||v.live).sort());const before=snapshot();loadDB();
 if(before!==snapshot()||role==='ctrl'&&autoMode()&&lastReply&&(Date.now()-lastReply>12000||selectedFeed()&&Date.now()-selectedFeed().last>12000))draw()
},2500)
})();
