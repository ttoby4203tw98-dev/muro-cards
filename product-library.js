(()=>{
'use strict';
const user=window.muroUser,btn=document.getElementById('library-tab'),box=document.getElementById('product-library');
if(!user||!btn||!box)return;
const root=box.attachShadow({mode:'open'}), $=id=>root.getElementById(id);
const url='http://127.0.0.1:18647/journal/v1',canEdit=user.can('assistant')||user.can('control'),canTalk=user.can('control');
const cats={A:'塑身',B:'貼身層',C:'外穿層',D:'配件',E:'居家','?':'待核對'};
const cut={A:[.1337,.0181,.1045],B:[.1487,.0218,.1002],C:[.1069,.0117,.0926]};
const stocks=['待盤點','無樣品','採購中','在庫','待退回','已退回'];
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const day=t=>new Date(t+28800000).toISOString().slice(0,10),clock=t=>new Date(t+28800000).toISOString().slice(0,16).replace('T',' ');
const pct=v=>Number.isFinite(v)?(v*100).toFixed(2)+'%':'—';
const options=(a,v)=>a.map(k=>'<option '+(v===k?'selected':'')+'>'+esc(k)+'</option>').join('');
let db,items=[],filter='全部',live=[],offline=false,loading=false,source='',attempt=0;
root.innerHTML=`<style>
:host{display:block;color:#462d39;font:15px/1.55 system-ui,sans-serif}*{box-sizing:border-box}button,input,select,textarea{font:inherit;padding:9px 12px;border:1px solid #eadde0;border-radius:11px;color:inherit;background:white;min-width:0;max-width:100%}button{cursor:pointer}button:hover,.on{background:#67334b;color:white}button:disabled{opacity:.55}h2,p,h3{margin:5px 0}small,#status{color:#795e67;font-size:13px}.flex{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.flex>*:first-child{flex:1}.panel,details{background:#fff;border:1px solid #eee0df;border-radius:17px;margin:10px 0;padding:16px}#filters{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}#filters button{font-size:14px;padding:7px 10px}.entry{display:grid;grid-template-columns:58px 1fr auto;gap:12px;align-items:center;background:white;width:100%;text-align:left;margin:7px 0;padding:12px}.entry:hover{background:#fff6f4;color:#462d39}.entry img,.ph{width:58px;height:66px;object-fit:cover;border-radius:9px;background:#f7eeea}.label{font-size:13px;color:#1c655b;background:#e1f2e9;border-radius:9px;padding:5px 9px;display:inline-block}.warn,#warn{color:#974617;background:#fff0da}.warn{padding:6px;border-radius:9px}#warn:not(:empty){padding:9px;margin-top:7px}.name{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.metrics{font-size:13px;color:#6b5760;display:block}.scroll{max-height:270px;overflow:auto}table{width:100%;white-space:nowrap;text-align:right;font-size:14px;border-collapse:collapse}th,td{padding:7px;border-bottom:1px solid #f2e8e6}th{position:sticky;top:0;background:#fff6f4}td:first-child,th:first-child{text-align:left}dialog{width:min(700px,96vw);max-height:92dvh;overflow:auto;border:0;border-radius:20px;color:inherit;padding:18px}dialog::backdrop{background:#37182d88}label{font-size:13px;display:grid;gap:3px}form .flex>*{flex:1 1 140px}fieldset{border:0;margin:0;padding:0}summary{cursor:pointer}#pulse:not(:empty){padding:9px 12px;background:#e1f2e9;border-radius:12px;margin:10px 0;color:#185744}input[type=checkbox]{width:19px;height:19px}#list{max-height:none}.entry>span{min-width:0}#sticky{position:sticky;bottom:0;background:white;padding:8px 0} @media(max-width:550px){.entry{grid-template-columns:48px minmax(0,1fr);gap:7px}.entry img,.ph{width:48px;height:56px}.entry>span:last-child{grid-column:2}.panel{padding:10px}#q{flex-basis:100%}.metrics{font-size:12px}}
</style>
<div class="panel"><div class="flex"><h2>商品庫</h2><button id="sync">重新讀取</button></div>
<div id="status" role="status"></div><div id="warn"></div><div id="pulse"></div>
<div id="filters"></div><div class="flex"><input id="q" type="search" placeholder="搜尋貨號、品名、位置"><select id="cat" aria-label="分類"><option value="">全分類</option>${Object.entries(cats).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select><select id="stock" aria-label="樣品"><option value="">樣品狀態</option>${options(stocks)}</select></div>
<div id="count"></div></div><div id="list"></div>
<details><summary>判定依據與資料來源</summary><p>近 30 天已結束的直播，含零單、零點擊。點擊、加購、商品訂單按款累計。比率分母是點擊次數。單場達 10 次點擊只作初篩，展示不等於講解。</p><p>初篩需要 3 場且累計 100 次點擊。加購中位數／成交中位數／加購下四分位</p><p>塑身　13.37%／1.81%／10.45%<br>貼身　14.87%／2.18%／10.02%<br>外穿　10.69%／1.17%／9.26%</p><p>依 2026 年 12 月首版基準。配件、居家另行評估。完成 3 場確認講解後，需再有一次已確認、達 10 點擊的調整後複測，且在庫、已核對歷史銷售不超過 15 件，才列入退樣複核，系統不會自動退樣或下架。</p></details>
<details><summary>其他裝置查閱</summary>同步電腦由每日排程更新。其他裝置可載入該電腦的私人快照，僅供查閱，不會覆蓋資料。<br><button id="export">匯出私人快照</button><input id="file" type="file" accept=".json"></details>
<dialog id="detail"></dialog>`;
async function call(b){
 const r=await fetch(url,{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json','X-Muro-Journal':'1'},body:JSON.stringify(b),signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error(r.status===409?'此款已有更新，請關閉後重新讀取。':'連線失敗，請檢查商品庫服務。');
 return r.json()
}
function monitors(){
 const map=new Map();
 function add(sid,k,ms){
 if(!sid||!k||!(ms>0))return;
 const id=String(sid)+'|'+k;
 map.set(id,(map.get(id)||0)+ms)
 }
 for(const row of Object.values(read().logs||{})){
 const f=row.live74;
 if(f)for(const [k,a,b] of f.segments||[])add(f.sid,k,b-a)
 }
 for(const f of live)if(!readCache.has(String(f.sid)))for(const x of f.monitor?.log||[])add(f.sid,x.k,x.end-x.start)
 return map
}
let readCache=new Set();
function analyze(p,ms){
 const r=db.records?.[p.k]||{},stock=r.stock||'待盤點',present=stock==='在庫',ev=p.events;
 const [c,a,o,u]=[1,2,3,4].map(i=>ev.reduce((n,x)=>n+x[i],0)),ar=a/c,cr=o/c;
 const shown=s=>ms.get(s+'|'+p.k)||0;
 const confirmed=ev.filter(x=>r.talk?.[x[0]]===true).length;
 const proxy=ev.filter(x=>x[1]>=10).length,threshold=cut[p.g];
 const due=(present||stock==='待退回')&&r.due&&r.due<=day(Date.now()+2*86400000);
 const stale=db.failed||Date.now()-db.updated>36*3600000;
 let action='保留觀察',why='成交比達同類基準。';
 if(p.status!=='已上架'){action=p.status||'待核對';why='先核對商品主檔與直播貨號。'}
 else if(!threshold){action=p.g==='D'?'搭配觀察':'分款評估';why='同類樣本不足，不自動建議退樣。'}
 else if(Math.max(proxy,confirmed)<3||c<100){action=o?'已成交待觀察':'補測';why='流量或講解場數仍不足。'}
 else if(!o&&ar<threshold[2]){
 action='優先複測';why='零單且加購低於同類下四分位，請調整展示後再試。';
 const after=ev.filter(x=>r.talk?.[x[0]]&&r.retry&&day(db.sessions[x[0]])>=r.retry&&x[1]>=10);
 if(!stale&&present&&confirmed>=4&&after.some(x=>ev.filter(y=>r.talk?.[y[0]]&&db.sessions[y[0]]<db.sessions[x[0]]).length>=3)&&r.note&&r.historyChecked&&p.hist&&parseInt(p.hist,10)<=15&&p.enabled){
 action='退樣複核';why='已確認講解、調整及歷史銷售，複測後仍無訂單。請主管核對期限後決定。'
 }
 }else if(cr<threshold[1]){action=ar>=threshold[0]?'測價與優惠':'優化展示';why=ar>=threshold[0]?'有加購意願，先核對優惠、尺寸及成交價。':'試穿展示與規格說明可再調整。'}
 if(r.choice==='人工保留'||r.choice==='退樣待辦'){action=r.choice;why=r.note||'主管決定'}
 if(stock==='已退回'||stock==='待退回'){action=stock;why='依盤點紀錄'}
 const todo=p.status==='已上架'&&p.enabled&&present&&confirmed<3&&!['人工保留','退樣待辦'].includes(action);
 return {...p,r,stock,c,a,o,u,ar,cr,shown,confirmed,proxy,action,why,todo,due}
}

function draw(){
 if(!db)return;
 readCache=new Set(Object.values(read().logs||{}).map(x=>String(x.live74?.sid)));
 const ms=monitors();
 items=db.products.map(p=>analyze(p,ms)).sort((a,b)=>Number(!!b.due)-Number(!!a.due)||Number(b.todo)-Number(a.todo)||b.c-a.c);
 const q=$('q').value.trim().toLowerCase();
 if(source==='網站清單'){ $('status').textContent='此裝置無法連線至同步電腦。請允許本機網路存取，或載入私人快照。';$('warn').textContent='目前僅顯示貨號與品名，業績及盤點狀態無法取得。';$('filters').innerHTML='';$('list').innerHTML=items.filter(p=>(!$('cat').value||p.g===$('cat').value)&&(p.k+' '+p.name).toLowerCase().includes(q)).map(p=>'<p>'+esc(p.k)+'　'+esc(p.name)+'</p>').join('');return }
 const rows=items.filter(p=>(!$('cat').value||p.g===$('cat').value)&&(!$('stock').value||p.stock===$('stock').value)&&[p.k,p.name,p.r.location,p.action].join(' ').toLowerCase().includes(q));
 const all={'全部':()=>true,'待講':p=>p.todo,'待確認':p=>p.events.some(x=>p.shown(x[0])&&p.r.talk?.[x[0]]===undefined),'有樣品':p=>['在庫','待退回'].includes(p.stock),'無樣品':p=>['無樣品','已退回'].includes(p.stock),'待盤點':p=>p.stock==='待盤點','快到期':p=>p.due,'複測':p=>p.action==='優先複測','測價':p=>p.action==='測價與優惠','退樣':p=>['退樣複核','待退回','退樣待辦'].includes(p.action),'零單':p=>p.events.length&&!p.o};
 $('filters').innerHTML=Object.entries(all).map(([k,f])=>`<button class="${filter===k?'on':''}" data-f="${k}">${k} ${rows.filter(f).length}</button>`).join('');
 const pick=rows.filter(all[filter]);
 $('count').textContent=pick.length+' 款 · 依到期日提醒、待講和點擊排序';
 $('list').innerHTML=pick.map(p=>`<button class="entry" data-key="${esc(p.k)}"><img alt="" loading="lazy" src="img/${encodeURIComponent(p.k)}.jpg"><span><b>${esc(p.k)}　${esc(cats[p.g])}</b><span class="name">${esc(p.name)}</span><span class="metrics">${p.c} 點擊 · ${p.a} 加購 · ${p.o} 單 · ${p.u} 件</span><span class="metrics">${esc(p.stock)} ${esc(p.r.location)} · 確認講解 ${p.confirmed} 場 ${p.todo?' · 待講':''}</span></span><span><span class="${p.due||/複|退/.test(p.action)?'warn':'label'}">${esc(p.action)}</span><br><small>${p.due?'期限 '+esc(p.r.due):'成交 '+pct(p.cr)}</small></span></button>`).join('')||'<p>沒有符合條件的商品。待講只列已盤點在庫、已上架並勾選直播間的款式。</p>';
 $('status').textContent=source+' · '+db.start+' 至 '+db.end+' · '+Object.keys(db.sessions).length+' 場 · 更新 '+clock(db.updated);
 $('warn').textContent=[offline?'離線快照，僅供查看。':'',db.failed||Date.now()-db.updated>36*3600000?'同步異常或超過 36 小時，沿用上次數據，請檢查蝦皮登入。':'',items.every(p=>p.stock==='待盤點')?'請先盤點樣品，待講清單才會依庫存產生。':''].join(' ').trim();
}
function detail(k){
 const p=items.find(x=>x.k===k),r=p.r,d=$('detail'),t=cut[p.g];
 const edit=!offline&&canEdit,approve=!offline&&user.admin;
 d.innerHTML=`<form><div class="flex"><h2>${esc(k)}</h2><button type="button" id="close">關閉</button></div><b>${esc(p.name)}</b><p><span class="label">${esc(p.action)}</span> ${esc(p.why)}</p>
 <p>${p.c} 點擊　${p.a} 加購　${p.o} 單　${p.u} 件</p>
 <small>加購比 ${pct(p.ar)}　成交比 ${pct(p.cr)} ${t?'｜同類 '+pct(t[0])+'、'+pct(t[1]):''}<br>達 10 點擊 ${p.proxy} 場 · 已確認講解 ${p.confirmed} 場 · 歷史銷售 ${esc(p.hist||'待核對')} · ${p.enabled?'直播間':'未勾選直播間'}</small>
 <h3>樣品盤點</h3><fieldset ${edit?'':'disabled'}><div class="flex">
 <label>樣品狀態<select id="st">${options(stocks,p.stock)}</select></label><label>存放位置<input id="loc" maxlength="60" value="${esc(r.location)}"></label>
 <label>退樣截止<input type="date" id="due" value="${esc(r.due)}"></label><label>調整後複測日<input type="date" id="retry" max="${day(Date.now())}" value="${esc(r.retry)}"></label></div>
 <label>調整內容／保留理由<textarea maxlength="200" id="note">${esc(r.note)}</textarea></label>
 <div class="flex"><label><span><input type="checkbox" id="hc" ${r.historyChecked?'checked':''}> 已核對歷史銷售</span></label><label>主管決定<select id="choice" ${approve?'':'disabled'}>${options(['依系統','人工保留','退樣待辦'],r.choice)}</select></label></div></fieldset>
 <h3>逐場商品表現</h3><small>中控展示時間來自已同步場次，勾選代表確認有講解。每場只算一次。</small>
 <div class="scroll"><table><thead><tr><th>開播／場次</th><th>展示</th><th>已講</th><th>點擊</th><th>加購</th><th>訂單</th><th>件數</th><th>CTR</th></tr></thead><tbody>
 ${p.events.map(([s,c,a,o,u,ctr])=>`<tr><td>${clock(db.sessions[s]).slice(5)}<br><small>${esc(s)}</small></td><td>${p.shown(s)?Math.round(p.shown(s)/1000)+'秒':'—'}</td><td><input type="checkbox" data-sid="${esc(s)}" aria-label="確認 ${esc(s)} 已講" ${r.talk?.[s]?'checked':''} ${edit&&canTalk?'':'disabled'}></td><td>${c}</td><td>${a}</td><td>${o}</td><td>${u}</td><td>${pct(ctr)}</td></tr>`).join('')}</tbody></table></div>
 <div id="sticky"><small>${r.time?'上次儲存 '+esc(r.who)+' '+clock(r.time):''}</small><div id="feedback" role="alert"></div>${edit?'<button class="on" type="submit">儲存盤點與講解</button>':'僅供查閱'}</div></form>`;
 $('close').onclick=()=>d.close();d.showModal();d.scrollTop=0;
 d.querySelector('form').onsubmit=async e=>{
 e.preventDefault();if(!edit)return;
 const talk={...r.talk};
 for(const cb of d.querySelectorAll('[data-sid]'))if(!cb.disabled&&cb.checked!==cb.defaultChecked)talk[cb.dataset.sid]=cb.checked;
 const record={talk,stock:$('st').value,location:$('loc').value,due:$('due').value,retry:$('retry').value,note:$('note').value.trim(),historyChecked:$('hc').checked,choice:approve?$('choice').value:r.choice||'依系統',who:user.name};
 if(!approve&&['待退回','已退回'].includes(p.stock)&&record.stock!==p.stock&&record.stock!=='已退回'){$('feedback').textContent='退樣狀態請由主管調整';return}
 if(record.choice!=='依系統'&&!record.note){$('feedback').textContent='請填寫主管決定原因';return}
 if(['待退回','已退回'].includes(record.stock)&&record.stock!==p.stock&&!approve&&record.choice!=='退樣待辦'){$('feedback').textContent='請主管先確認退樣待辦';return}
 const save=e.target.querySelector('[type=submit]');save.disabled=true;
 try{db=await call({op:'save',sku:k,rev:r.rev||0,record});d.close();draw();$('status').textContent='已儲存 '+k+' · '+$('status').textContent}
 catch(err){$('feedback').textContent=err.message;save.disabled=false}
 }
}
async function refresh(){
 if(loading||$('detail').open)return;
 loading=true;$('status').textContent='載入商品庫…';
 try{db=await call({op:'read'});source='同步電腦';offline=false}
 catch{
 offline=true;
 if(!db){source='網站清單';db={updated:Date.now(),start:'尚未連線',end:'尚未連線',sessions:{},products:(window.MuroJournalProducts||[]).map(([k,,title,style])=>({k,g:k[0],name:[title,style].join(' '),events:[],status:'尚未同步'}))}}
 }
 finally{loading=false;draw();if(offline&&source!=='私人快照'){$('status').textContent='無法連線至同步電腦。請允許本機網路存取，或載入私人快照。';if(source==='網站清單')$('list').querySelectorAll('.metrics').forEach(n=>n.hidden=true)}}
}
$('filters').onclick=e=>{if(e.target.dataset.f){filter=e.target.dataset.f;draw()}};
$('list').onclick=e=>{const k=e.target.closest('button')?.dataset.key;if(k)detail(k)};
$('list').addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.replaceWith(Object.assign(document.createElement('div'),{className:'ph'}))},true);
for(const id of ['q','stock','cat'])$(id).oninput=draw;
$('sync').onclick=refresh;
$('export').hidden=!user.admin;
$('export').onclick=()=>{if(!db||offline)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='MURO-'+db.end+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
$('file').onchange=async e=>{try{
 const x=JSON.parse(await e.target.files[0].text());
 if(x.schema!==1||!Number.isFinite(x.updated)||!x.products.every(p=>/^[A-Z0-9]+$/.test(p.k)&&p.events.every(v=>v.slice(1,5).every(Number.isFinite)&&Number.isFinite(x.sessions[v[0]]))))throw Error();
 source='私人快照';offline=true;db=x;draw()
 }catch{$('warn').textContent='無法讀取快照，請確認檔案'}};
document.getElementById('muro-journal6')?.addEventListener('muro-sessions',e=>{
 try{live=JSON.parse(e.detail);const f=live.find(v=>v.live!==false&&Date.now()-v.last<12000),x=f?.monitor.log.at(-1);
 $('pulse').textContent=x&&!x.closed?'中控展示中 · '+x.k+'　'+Math.round((x.end-x.start)/1000)+' 秒'+(x.diff?' · +'+x.diff[0]+' 點擊　+'+x.diff[1]+' 加購　+'+x.diff[2]+' 單':''):''
 }catch{}
});
let lastPulse=0;
document.getElementById('muro-journal6')?.addEventListener('muro-sessions',()=>{lastPulse=Date.now()});
setInterval(()=>{if(Date.now()-lastPulse>12000)$('pulse').textContent=''},4000);
btn.addEventListener('click',refresh);
setInterval(()=>{if(!box.hidden&&!document.hidden&&!$('detail').open&&source!=='私人快照')refresh()},120000);
})();
