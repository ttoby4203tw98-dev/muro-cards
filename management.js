(()=>{
'use strict';
function canManageBoard(){try{const s=window.muroSession?.(),c=JSON.parse(sessionStorage.getItem('muro-verified-session-v2')||'null');if(!s||window.muroUser?.shared||String(c?.me?.email||'').trim().toLowerCase()==='murohouse2000@gmail.com')return false;if(window.muroUser?.admin===true)return true;return c?.token===s&&c.me?.state==='active'&&Array.isArray(c.me.roles)&&c.me.roles.some(r=>["job_ebb7cfda-15d1-441d-92b1-85bfb908eb4f","job_0274e71b-e5a1-436f-8aec-f4df8db38473"].includes(r))}catch{return false}}
const u=window.muroUser,nav=document.querySelector('#nav'),status=document.querySelector('#status'),root=document.querySelector('#content');
document.querySelector('#logout').onclick=()=>window.muroLogout?.();
if(!canManageBoard()){status.textContent='此管理中心僅開放已核准的管理者或老闆。';return}
const add=(p,t,s='',c='')=>{const e=document.createElement(t);e.textContent=s;e.className=c;p.append(e);return e};
const btn=(p,s,fn)=>{const b=add(p,'button',s);b.type='button';b.onclick=fn;return b};
const money=v=>Number.isFinite(v)?'NT$ '+Math.round(v).toLocaleString('zh-TW'):'待核對';
const pct=v=>Number.isFinite(v)?(v*100).toFixed(1)+'%':'待核對';
const qty=v=>Number.isFinite(v)?v.toLocaleString('zh-TW'):'待核對';
let target=20,active='獲利總覽',data=null,seq=0;
let plans=[],livePage='即時監控',catalogLoading=false,historyDate='',monitor=null;
const monitorPages=['即時監控','歷史覆盤','排品試算'];
async function api(action,body={}){
 const session=window.muroSession?.();if(!session)throw Error('登入已失效');
 const headers={'X-Muro-Owner':'1','Content-Type':'application/json'};
 if(['sampleSave','customSave','watchAdd','watchStop'].includes(action))headers['X-Muro-Owner-Update']='manual-v1';
 const r=await fetch('http://127.0.0.1:18648/owner/v1',{method:'POST',headers,body:JSON.stringify({...body,session,action}),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(60000)});
 if(!r.ok||window.muroSession?.()!==session)throw Error(r.status===403?'無管理權限':'資料服務暫不可用');
 return r.json()
}
function metrics(p,entries){const g=add(p,'div','','grid');for(const [label,value,cls] of entries){const c=add(g,'div','','metric');add(c,'small',label);add(c,'strong',value,cls||'')}}
function table(p,headers,rows){const w=add(p,'div','','tableWrap'),t=add(w,'table'),tr=add(add(t,'thead'),'tr');for(const h of headers)add(tr,'th',h);const body=add(t,'tbody');for(const r of rows){const tr=add(body,'tr');for(const v of r)add(tr,'td',String(v??'—'))}return t}
function section(title){const p=add(root,'section');add(p,'h2',title);return p}
function rate(s){return s.covered>0?s.cost/s.covered:null}
function aggregate(sessions){return sessions.reduce((a,s)=>{for(const k of ['revenue','covered','cost','unknown','excluded','incomplete'])a[k]+=s[k]||0;return a},{revenue:0,covered:0,cost:0,unknown:0,excluded:0,incomplete:0})}
function showProfit(){const live=data.live||{},cat=data.catalog,sessions=live.sessions||[],a=aggregate(sessions),r=rate(a);let p=section('獲利與經營總覽');
 add(p,'p','商品成本、直播銷售與財務損益為不同口徑，避免將現金收支視為淨利。','muted');
 const products=cat.products||[],priced=products.filter(x=>x.cost>0&&x.price>0);
 metrics(p,[['商品庫款數',qty(products.length)],['可核對定價成本款',qty(priced.length)],['直播已匹配成本率（估計）',pct(r),r!==null&&r>target/100?'bad':'good'],['直播成本覆蓋率',pct(a.revenue?a.covered/a.revenue:null)]]);
 add(p,'small','逐場資料期間：'+(live.start||'未讀取')+' ～ '+(live.end||'未讀取')+'；用當前商品成本 × 成交件數估算。');
 for(const f of data.finance||[]){p=section(f.period+' 財務與營運');const m=f.metrics||{};metrics(p,[['原財務表損益',money(f.profit),f.profit<0?'bad':''],['實際入帳',money(m['實際入帳'])],['實際支出',money(m['實際支出'])],['現金收支差額',money(m['收支差額'])],['成立銷售額',money(m['成立銷售額'])],['深圳商品成本佔比',pct(m['深圳商品成本占比'])],['平台抽成',money(m['蝦皮平台抽成'])],['廣告費',money(m['廣告費'])],['現貨庫存成本',money(m['現貨庫存成本'])]]);
 add(p,'small',f.error||f.profitSource||'原年度總覽讀取；現金收支不是淨利。')}
 if(!data.finance?.length)add(p,'p','財務表目前無法讀取，未填入示意數據。','bad');
 p=section('商品成本率');add(p,'p','以商品庫現行單件成本／售價估算；不是實際成交成本。');
 table(p,['貨號','品類','單件成本','賣場價','賣場成本率','直播價','直播成本率','近30天銷量'],products.slice().sort((a,b)=>(b.sold||0)-(a.sold||0)).map(x=>[x.sku,x.kind||x.category,money(x.cost),money(x.price),pct(x.cost>0&&x.price>0?x.cost/x.price:null),money(x.livePrice),pct(x.cost>0&&x.livePrice>0?x.cost/x.livePrice:null),qty(x.sold)]))}
function catalogProduct(sku){const matches=(data?.catalog?.products||[]).filter(p=>p.sku===sku);if(matches.length===1)return matches[0];if(matches.length)return null;const alias=(data?.catalog?.products||[]).filter(p=>p.old===sku);return alias.length===1?alias[0]:null}
function itemCost(sku){const p=catalogProduct(sku);return {p,cost:p?.cost>0?p.cost:null,price:p?.livePrice>0?p.livePrice:null,ratio:p?.cost>0&&p?.livePrice>0?p.cost/p.livePrice:null}}
function timeMinutes(v){return Number.isFinite(v)?Math.floor(v)+' 分 '+Math.round((v%1)*60)+' 秒':'—'}
function monitorStatus(p,st){const c=add(p,'div','','controls');add(c,'small',st.loading?'讀取雲端中控回報…':st.err||('雲端日誌最後同步：'+(st.checked?MuroMonitorRead.timestamp(st.checked):'尚未同步')),st.err?'bad':'');btn(c,'更新中控數據',()=>monitor.sync());if(!data)add(p,'p',catalogLoading?'商品庫成本正在讀取，監控狀態不受影響。':'目前無法連接商品庫成本服務，成本欄位留空。','muted')}
function showMonitor(){const p=section('跨電腦即時監控'),st=monitor.state();monitorStatus(p,st);
 add(p,'small','每 30 秒讀取雲端中控狀態；超過 105 秒未回報標記逾時。資料來自實際執行監控的中控電腦。');
 const online=st.err?[]:st.pulses.filter(x=>x.fresh);metrics(p,[['監控中',qty(online.length)],['等待或逾時',qty(st.pulses.length-online.length)]]);
 if(!st.pulses.length)add(p,'p',st.lastSuccess?'目前沒有已同步的直播監控回報。中控電腦開始監控後會自動出現在此。':'尚未確認雲端中控回報，請等候同步。','muted');
 for(const v of st.pulses){const card=add(p,'div','','panel');const live=v.fresh&&!st.err;const statuses={wait:'等待直播',lost:'取樣中斷',tabs:'等待指定直播分頁',empty:'等待辨識商品',item:'監控回報逾時'};
 add(card,'h3',(v.host||'未指定主播')+' · '+(live?'監控中':(statuses[v.state]||'狀態未知')),live?'good':'bad');
 add(card,'small','最後回報 '+MuroMonitorRead.timestamp(v.at)+' · 展示 '+qty(v.count)+' 款');
 const cost=itemCost(v.sku);metrics(card,[['展示貨號',v.sku||'待辨識'],['商品名稱',cost.p?.kind||'待匹配'],['本次展示時間',timeMinutes(Number.isFinite(v.elapsed)?v.elapsed/60000:null)],['商品單件成本',money(cost.cost)],['商品庫直播價',money(cost.price)],['定價成本率',pct(cost.ratio),cost.ratio!==null&&cost.ratio>target/100?'bad':'']]);
 if(v.issue)add(card,'small',v.issue);
 }
 add(p,'p','即時回報尚未包含確認成交件數與成交額，因此不顯示整場實際成本率；單件成本率以商品庫直播定價計算。下播後見歷史覆盤。','muted');
}
function showJournalHistory(){const st=monitor.state(),p=section('中控歷史展示成效');monitorStatus(p,st);
 const c=add(p,'div','','controls');const l=add(c,'label','直播日期'),input=add(l,'input');input.type='date';input.value=historyDate;input.onchange=()=>{historyDate=input.value;render()};btn(c,'全部日期',()=>{historyDate='';render()});add(c,'small','已收到 '+st.history.length+' 筆場次／日誌');
 const list=st.history.filter(x=>!historyDate||x.date===historyDate);
 if(!list.length)add(p,'p',st.lastSuccess?'沒有符合日期的已同步中控紀錄。未同步的場次不會顯示。':'等待雲端日誌回傳…');
 add(p,'p','展示期間新增點擊／加購／訂單／銷售額由中控封存；訂單數不是成交件數，不能與單件成本相乘。若同場有蝦皮確認成交資料，另列估計成本。','muted');
 for(const x of list){const det=add(p,'details'),live=data?.live?.sessions||[],match=x.sid?live.find(s=>String(s.id)===x.sid):null;
 add(det,'summary',x.date+'　'+x.host+'　'+(x.sid?'場次 '+x.sid:'日誌')+'　'+x.items.length+' 款　'+x.source);
 if(match){metrics(det,[['蝦皮確認成交額',money(match.revenue)],['匹配成本估計',money(match.cost)],['匹配成本率',pct(rate(match))],['成本覆蓋率',pct(match.revenue?match.covered/match.revenue:null)]]);}
 else add(det,'small','尚未比對到同一蝦皮場次的確認成交明細。');
 table(det,['貨號','展示時間','次數','點擊','加購','訂單','展示銷售額','單件成本','直播定價','定價成本率','蝦皮成交件數','成交估計成本','成交成本率','資料狀態'],x.items.map(r=>{const cost=itemCost(r.sku),found=match?.items?.filter(y=>y.sku===(cost.p?.sku||r.sku))||[],real=found.length===1?found[0]:null;return [r.sku,timeMinutes(r.minutes),qty(r.times),qty(r.clicks),qty(r.cart),qty(r.orders),money(r.gmv),money(cost.cost),money(cost.price),pct(cost.ratio),qty(real?.qty),money(real?.cost),pct(real?.revenue>0&&Number.isFinite(real?.cost)?real.cost/real.revenue:null),r.partial?'部分缺值':'已記錄']}));
 if(x.segments.length){const sub=add(det,'details');add(sub,'summary','逐段展示時間 '+x.segments.length+' 次');table(sub,['貨號','開始','結束','時間'],x.segments.map(r=>[r[0],MuroMonitorRead.timestamp(r[1]),MuroMonitorRead.timestamp(r[2]),timeMinutes((r[2]-r[1])/60000)]))}
 }
}
function showPlan(){
 if(!data){const p=section('排品成本試算');add(p,'p','等待真實商品庫成本資料；未連線時不進行試算。');return}
 const controls=add(root,'div','','controls'),lab=add(controls,'label','目標商品成本率 %'),inp=add(lab,'input');inp.type='number';inp.min=1;inp.max=100;inp.value=target;inp.onchange=()=>{const n=Number(inp.value);if(n>=1&&n<=100){target=n;render()}};
  const p=section('排品成本試算');add(p,'p','從真實商品庫選品，輸入預計成交件數及價格。試算不更改賣場，亦非實際銷售。','muted');
 const form=add(p,'div','','controls'),product=add(form,'select');add(product,'option','選擇商品').value='';for(const x of data.catalog.products||[]){const o=add(product,'option',x.sku+' · '+(x.kind||x.category));o.value=x.sku}
 const count=add(form,'input');count.type='number';count.min=1;count.value=1;count.setAttribute('aria-label','預計件數');
 const price=add(form,'input');price.type='number';price.min=1;price.placeholder='成交單價';price.setAttribute('aria-label','成交單價');product.onchange=()=>{const x=data.catalog.products.find(x=>x.sku===product.value);price.value=x?.livePrice||x?.price||''};
 const msg=add(p,'p','','bad');btn(form,'加入排品',()=>{const x=data.catalog.products.find(x=>x.sku===product.value);if(!x||!Number.isInteger(+count.value)||+count.value<1||!(+price.value>0)){msg.textContent='請選商品並輸入有效件數及單價。';return}plans.push({sku:x.sku,n:+count.value,price:+price.value,cost:x.cost>0?x.cost:null});render()});
 const sum=plans.reduce((a,x)=>{a.rev+=x.n*x.price;if(x.cost===null)a.missing++;else a.cost+=x.n*x.cost;return a},{rev:0,cost:0,missing:0});
 const rr=sum.rev&&!sum.missing?sum.cost/sum.rev:null;metrics(p,[['預估成交額',money(sum.rev)],['預估成本（已知）',money(sum.cost)],['試算成本率',pct(rr),rr!==null&&rr>target/100?'bad':'good'],['距離成本上限',rr!==null?money(sum.rev*target/100-sum.cost):'待核對']]);
 const tbl=table(p,['貨號','件數','成交單價','單件成本','移除'],plans.map(x=>[x.sku,x.n,money(x.price),money(x.cost),'']));Array.from(tbl.tBodies[0].rows).forEach((tr,i)=>btn(tr.lastChild,'移除',()=>{plans.splice(i,1);render()}));

}
function showShopee(){
 if(!data){const p=section('蝦皮逐場確認成交成本');add(p,'p','本機商品成本及蝦皮成交服務未連線，無法計算成交成本。');return}
 const live=data.live||{},sessions=live.sessions||[],a=aggregate(sessions),r=rate(a);const h=section('近30天蝦皮直播成本');
 metrics(h,[['目標',pct(target/100)],['已匹配成本率',pct(r),r!==null&&r>target/100?'bad':'good'],['確認成交額',money(a.revenue)],['未核對成本成交額',money(a.unknown)],['成本覆蓋率',pct(a.revenue?a.covered/a.revenue:null)]]);
 add(h,'small','來源：'+(live.start||'未讀取')+' ～ '+(live.end||'未讀取')+'；現行成本 × 確認成交件數估算，非結算淨利。');
  const p=section('蝦皮逐場確認成交成本（已完成場次）');if(!sessions.length)add(p,'p',live.error||'尚無可讀取的逐場明細。');
 for(const s of sessions){const det=add(p,'details'),r=rate(s);add(det,'summary',s.date.slice(0,16).replace('T',' ')+'　'+(s.title||'直播')+'　成交 '+money(s.revenue)+'　估計 '+pct(r)+'　覆蓋 '+pct(s.revenue?s.covered/s.revenue:null),r!==null&&r>target/100?'bad':'');add(det,'p','未核對成本成交額 '+money(s.unknown)+'；特殊連結排除 '+money(s.excluded)+'；缺欄筆數 '+s.incomplete);table(det,['貨號','商品','件數','成交額','估計成本'],s.items.map(x=>[x.sku||'待匹配',x.name,qty(x.qty),money(x.revenue),money(x.cost)]))}
}
function showLive(){const n=add(root,'nav');for(const tab of monitorPages){const b=btn(n,tab,()=>{livePage=tab;render();if(tab!=='排品試算'&&!monitor.state().checked)monitor.sync()});b.setAttribute('aria-pressed',String(tab===livePage))}
 if(livePage==='即時監控')showMonitor();else if(livePage==='歷史覆盤'){showJournalHistory();showShopee()}else showPlan();
}

function render(){root.replaceChildren();for(const b of nav.querySelectorAll('button[data-page]'))b.setAttribute('aria-pressed',String(b.dataset.page===active));if(active==='直播管理'){showLive();return}if(!data){const p=section(active);add(p,'p',catalogLoading?'正在讀取商品庫與財務…':'無法讀取本機成本資料服務。可切換直播管理查看雲端中控紀錄。');return}if(active==='獲利總覽')showProfit();else{const p=section(active==='選品'?'選品策略':'直播間樣品');window.qcConnected=true;window.MuroSelection(p,active==='樣品',async(action,body)=>action==='selection'?await api('selection'):await api(action,body))}}
async function refresh(){const n=++seq;status.textContent='正在讀取真實商品庫、直播及財務資料…';catalogLoading=true;if(active!=='直播管理')render();try{const d=await api('management');if(n!==seq)return;if(!d.catalog?.products||!d.live||!Array.isArray(d.finance))throw Error('管理中心資料服務需要更新');data=d;catalogLoading=false;status.textContent='商品庫資料時間：'+d.catalog.asof.replace('T',' ').slice(0,16);render()}catch(e){if(n===seq){data=null;catalogLoading=false;status.textContent='本機商品成本／財務服務未連線：'+e.message+'。雲端中控紀錄仍可獨立查詢。';render()}}}
for(const s of ['獲利總覽','選品','樣品','直播管理']){const b=btn(nav,s,()=>{active=s;render();if(s==='直播管理'&&!monitor.state().checked)monitor.sync()});b.dataset.page=s}btn(nav,'更新數據',()=>{refresh();if(active==='直播管理')monitor.sync()});monitor=MuroMonitorRead.create({session:()=>window.muroSession?.(),allowed:canManageBoard,onChange:()=>{if(active==='直播管理'&&livePage!=='排品試算'&&!root.querySelector('details[open]')&&!root.querySelector('input:focus,select:focus,textarea:focus'))render()}});nav.hidden=false;setInterval(()=>{if(active==='直播管理'&&livePage!=='排品試算'&&!document.hidden)monitor.sync()},30000);refresh();
})();