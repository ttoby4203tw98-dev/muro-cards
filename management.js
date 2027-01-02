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
let target=20,active='管理待辦',data=null,seq=0,monitor=null,loading=false,plans=[],search='';
const pages=['管理待辦','直播排品','選品決策','樣品管理'];
async function api(action,body={}){
 const session=window.muroSession?.();if(!session)throw Error('登入已失效');
 const headers={'X-Muro-Owner':'1','Content-Type':'application/json'};
 if(['sampleSave','customSave','watchAdd','watchStop'].includes(action))headers['X-Muro-Owner-Update']='manual-v1';
 const r=await fetch('http://127.0.0.1:18648/owner/v1',{method:'POST',headers,body:JSON.stringify({...body,session,action}),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(60000)});
 if(!r.ok||window.muroSession?.()!==session)throw Error(r.status===403?'無管理權限':'資料服務暫不可用');
 return r.json()
}

function section(title){const p=add(root,'section');add(p,'h2',title);return p}
function tile(p,title,body,action,fn){const c=add(p,'article','','decision');add(c,'h3',title);add(c,'p',body);if(action)btn(c,action,fn);return c}
function link(p,label,url){const a=add(p,'a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function go(page){active=page;render();if(page==='管理待辦'&&!monitor.state().checked)monitor.sync()}
function products(){return data?.catalog?.products||[]}
function eligible(p){return p.status==='已上架'&&p.cost>0&&!/組合|套組|福袋|混搭|任選|多件組/.test([p.kind,p.style,p.live?.name].join(' '))}
function usable(p){return eligible(p)&&p.livePrice>0}
function journalSignal(sku){const start=new Date(Date.now()-30*86400000).toISOString().slice(0,10);return (monitor?.state().history||[]).filter(x=>x.source==='中控下播封存'&&x.date>=start).flatMap(x=>x.items||[]).some(x=>x.sku===sku&&!x.partial&&x.orders>0)}
function evidence(p){return (Number.isFinite(p.live?.units)&&p.live.units>0?2*p.live.units:0)+(data?.catalog?.sales?.complete&&Number.isFinite(p.sold)&&p.sold>0?p.sold:0)+(journalSignal(p.sku)?1:0)}
function suggestions(){return products().filter(usable).filter(p=>p.cost/p.livePrice<=target/100&&evidence(p)>0).sort((a,b)=>evidence(b)-evidence(a)||a.cost/a.livePrice-b.cost/b.livePrice)}
function estimate(){const s=plans.reduce((a,x)=>{const p=products().find(p=>p.sku===x.sku);a.revenue+=x.n*x.price;if(!p||!(p.cost>0)||!eligible(p)||!(x.price>0))a.unknown++;else a.cost+=x.n*p.cost;return a},{revenue:0,cost:0,unknown:0});s.ratio=s.revenue>0&&!s.unknown?s.cost/s.revenue:null;s.delta=s.ratio!==null?s.revenue*target/100-s.cost:null;return s}
function addPlan(p){if(!p||!eligible(p)){return}const prior=plans.find(x=>x.sku===p.sku);if(prior)prior.n++;else plans.push({sku:p.sku,n:1,price:p.livePrice>0?p.livePrice:p.price>0?p.price:0});render()}
function sampleStatus(){const d=data?.catalog;if(!d)return null;const a=d.assets||{},tracked=new Set((d.samples||[]).map(x=>x[0]));const items=products().filter(p=>p.sample||tracked.has(p.sku)||a[p.sku]);let pending=0,orphan=0,bag=0,known=0,uncounted=0;for(const p of items){const rows=a[p.sku]?.rows;if(!rows?.length){uncounted++;continue}for(const r of rows){if(r.decision==='已處置')continue;if(r.decision==='孤品待下架'&&r.qty>0)orphan++;if(r.decision==='福袋候選'&&r.qty>0)bag++;if(['待評估','待觀察','待盤點'].includes(r.decision)&&r.qty>0)pending++;if(p.cost>0&&r.qty>0)known+=p.cost*r.qty}}return {pending,orphan,bag,known,uncounted}}
function gapList(){return (data?.catalog?.categories||[]).filter(x=>Array.isArray(x)&&x[4]>0).sort((a,b)=>b[4]-a[4])}
function showTasks(){
 const p=section('現在要做的事'),sum=estimate(),st=monitor.state();
 if(!data){tile(p,'商品庫成本資料'+(loading?'讀取中':'未連線'),'連線後才能給出排品、選品與樣品處置建議。','重新讀取',refresh)}
 else{
  const candidates=suggestions(),recent=(data.live?.sessions||[]).find(s=>s.covered>0&&s.revenue>0);
  tile(p,plans.length?'檢查本場排品':'準備下一場直播',plans.length?(sum.ratio===null?'排品仍有缺成本，請先核對':sum.ratio>target/100?'預估商品成本超過目標，請調整商品組合。':'排品預估成本率符合目標，可確認主推順序。'):(candidates.length?'依近期銷售及成本篩出 '+Math.min(candidates.length,5)+' 個適合優先測試的商品。':'目前沒有同時符合成本目標與需求證據的商品；先核對商品成本或直播價格。')+(recent&&recent.cost/recent.covered>target/100?' 最近一個可核對場次的估計成本率高於目標。':''),'開始排品',()=>go('直播排品'));
  const gaps=gapList();if(gaps.length)tile(p,'檢視選品缺口',gaps[0][0]+' 為現有配置最大缺口，先確認需求再決定要不要補款。','查看切入建議',()=>go('選品決策'));
  const s=sampleStatus();if(s&&(s.uncounted||s.pending||s.orphan||s.bag))tile(p,'處理直播間樣品',[s.orphan?'孤品待下架 '+s.orphan+' 筆':'',s.uncounted?'待盤點 '+s.uncounted+' 款':'',s.pending?'待評估 '+s.pending+' 筆':'',s.bag?'福袋候選 '+s.bag+' 筆':''].filter(Boolean).join('；')+'。','處理樣品',()=>go('樣品管理'));
 }
 const m=section('直播狀態');const activePulses=st.pulses.filter(x=>x.fresh&&!st.err),issues=st.pulses.filter(x=>!x.fresh||st.err);
 if(st.err)add(m,'p','中控雲端同步未完成，狀態未知。','bad');else if(st.loading||!st.lastSuccess)add(m,'p','正在確認中控回報…','muted');else if(!st.pulses.length)add(m,'p','目前沒有收到進行中的監控回報。','muted');
 for(const x of activePulses){const p=products().find(y=>y.sku===x.sku),rate=p?.cost>0&&p?.livePrice>0?p.cost/p.livePrice:null;const c=add(m,'div','','status-row');add(c,'b',(x.host||'未指定主播')+' · '+(x.sku||'待辨識'));add(c,'small',rate!==null&&rate>target/100?'目前商品定價成本高於目標；留意本場組合。':'監控正常',rate!==null&&rate>target/100?'bad':'good')}
 for(const x of issues){const c=add(m,'div','','status-row');add(c,'b',x.host||'未指定主播');add(c,'small',x.state==='wait'?'等待開播':x.state==='tabs'?'待指定直播分頁':x.state==='empty'?'等待辨識商品':'回報中斷或逾時 · 請中控確認','muted')}
 const tools=add(m,'div','','controls');btn(tools,'更新監控狀態',()=>monitor.sync());if(st.checked)add(tools,'small','最後同步 '+MuroMonitorRead.timestamp(st.checked));if(st.lastSuccess&&st.history.length)add(m,'small','近期已封存的中控成交反應亦納入排品參考。');
}
function showPlan(){
 const p=section('本場排品');const ctl=add(p,'div','','controls'),l=add(ctl,'label','商品成本目標 %'),goal=add(l,'input');goal.type='number';goal.min=1;goal.max=100;goal.step=1;goal.value=target;goal.onchange=()=>{const n=Number(goal.value);if(n>=1&&n<=100){target=n;render()}};
 if(!data){add(p,'p','等待商品庫及近30天成交數據。');return}
 const sum=estimate();const summary=add(p,'div','','decision-summary');const rating=add(summary,'div');add(rating,'small','預估整場商品成本率');add(rating,'strong',pct(sum.ratio),sum.ratio!==null&&sum.ratio>target/100?'bad':'good');
 add(summary,'div',sum.ratio===null?'加入商品並確認成交件數及價格。':sum.delta>=0?'成本目標內，可確認排品。':'超出成本預算 '+money(-sum.delta)+'，建議調整搭配。',sum.delta<0?'bad':'');
 const picks=suggestions().slice(0,5);
 if(sum.delta!==null&&sum.delta<0){const addOn=picks.filter(p=>p.livePrice*target/100>p.cost).map(p=>({p,n:Math.ceil(-sum.delta/(p.livePrice*target/100-p.cost))})).filter(x=>Number.isFinite(x.n)&&x.n<=999).sort((a,b)=>a.n-b.n)[0];if(addOn)tile(p,'成本平衡建議',addOn.p.sku+' '+(addOn.p.kind||'')+' 按商品庫直播價，約需再成交 '+addOn.n+' 件才能抵銷目前超標金額（試算，非成交預測）。','加入建議件數',()=>{const r=plans.find(x=>x.sku===addOn.p.sku);if(r&&r.price!==addOn.p.livePrice){add(p,'p','此款已有自訂成交價，請手動修改件數。','bad');return}if(r)r.n+=addOn.n;else plans.push({sku:addOn.p.sku,n:addOn.n,price:addOn.p.livePrice});render()})}
 const candidates=section('建議優先排入');add(candidates,'small','依商品庫成本與已知近30天銷售需求篩選，非預測銷量。');
 if(!picks.length)add(candidates,'p','目前無同時符合目標成本與近期需求證據的已上架商品。請核對成本／直播定價，或手動排品。','muted');
 for(const x of picks){const c=add(candidates,'div','','status-row');const t=add(c,'div');add(t,'b',x.sku+' · '+(x.kind||x.category));add(t,'small',(journalSignal(x.sku)?'中控有已記錄成交反應':x.live?.units>0?'近期直播有成交':'近期全渠道有銷量')+' · 定價成本率 '+pct(x.cost/x.livePrice));btn(c,'加入',()=>addPlan(x))}
 const actual=section('編輯排品順序');const controls=add(actual,'div','','controls'),select=add(controls,'select');select.setAttribute('aria-label','選擇商品');add(select,'option','找其他商品').value='';for(const x of products().filter(eligible)){const o=add(select,'option',x.sku+' · '+(x.kind||x.category));o.value=x.sku}btn(controls,'加入商品',()=>addPlan(products().find(x=>x.sku===select.value)));
 if(!plans.length)add(actual,'p','尚未排品。先加入主推商品與成本平衡款。','muted');
 for(const [i,x] of plans.entries()){const p=products().find(p=>p.sku===x.sku),r=add(actual,'article','','plan-row');add(r,'b',(i+1)+'. '+x.sku+' · '+(p?.kind||'待核對'));const fields=add(r,'div','','controls');const q=add(add(fields,'label','預計成交件數'),'input');q.type='number';q.min=1;q.max=99999;q.value=x.n;q.onchange=()=>{let n=Number(q.value);if(Number.isInteger(n)&&n>0){x.n=n;render()}else q.value=x.n};const price=add(add(fields,'label','預計成交單價'),'input');price.type='number';price.min=1;price.step='.01';price.value=x.price;price.onchange=()=>{let n=Number(price.value);if(n>0){x.price=n;render()}else price.value=x.price};add(fields,'small','成本率 '+pct(p?.cost>0?p.cost/x.price:null));btn(fields,'移除',()=>{plans.splice(i,1);render()});if(i>0)btn(fields,'上移',()=>{[plans[i-1],plans[i]]=[plans[i],plans[i-1]];render()})}
 if(plans.length){const b=btn(actual,'複製排品給中控（不含成本數字）',async()=>{const text='MURO 下場直播排品順序\n'+plans.map((x,i)=>(i+1)+'. '+x.sku+' '+(products().find(y=>y.sku===x.sku)?.kind||'')).join('\n');try{await navigator.clipboard.writeText(text);b.textContent='已複製排品'}catch{const f=add(actual,'textarea');f.value=text;f.select();}});add(actual,'small','排品為本頁暫存試算；複製內容不含成本率、成本金額或獲利。')}
}
const directions={'A-塑身':'以版型與強度缺口為起點，先驗證久坐、通勤及日常穿搭需求。','B-貼身層':'優先補舒適支撐、尺碼及內褲搭配需求。','C-外穿層':'以 BraTop、通勤搭配、季節使用場景作為測試。','D-配件':'優先搭配已經成交的主力商品，不為補數量採購。','E-居家':'從睡眠、換季及實際需求驗證，不盲目增加款式。'};
function showSelection(){const p=section('值得優先研究的選品方向');if(!data){add(p,'p','等待商品庫的配置與近30天銷售數據。');return}
 const gaps=gapList().slice(0,3);if(!gaps.length)add(p,'p','目前未發現已設定配置的缺口。可改從顧客需求與成本改善挑款。');
 for(const [name,targetQty,live,pending,gap] of gaps){const peers=products().filter(x=>x.category===name&&x.status==='已上架').sort((a,b)=>evidence(b)-evidence(a)),best=peers.find(x=>evidence(x)>0);const t=tile(p,name+' · 配置缺口 '+gap+' 款',directions[name]||'優先查證現有需求。');if(best)add(t,'small','有近期需求證據的同類商品：'+best.sku+'；不代表新款需求已驗證。');if(name==='A-塑身'){const shape=data.catalog.shape||[];const opportunities=[];for(const g of shape)for(const s of g.styles||[]){const empty=['中塑','強塑'].filter(k=>!s.slots?.[k]?.length);if(!empty.length)continue;const unknown=(s.unrated?.length||0)+(g.unknown?.live?.length||0)+(g.unknown?.pending?.length||0);opportunities.push({s,empty,unknown})}for(const o of opportunities.slice(0,3))add(t,'p',o.s.name+' '+o.empty.join('／')+' · '+(o.unknown?'先核對未標強度商品':'可研究的版型需求')+'。'+(o.s.scene||''))}
 }
 add(p,'small','缺口來自已設定配置目標，並不代表市場已存在需求；新款仍需成本、試穿與需求驗證。');
 const more=section('下一步');link(more,'開啟選品池／試穿審核','work-log.html?open=selection');add(more,'p','中控與主播可在一般版回報需求、加入候選商品及試穿；管理版才看成本。','muted');
}
function showSamples(){const p=section('樣品去留');if(!data){add(p,'p','等待商品庫及樣品盤點資料。');return}if(window.MuroSampleAssets){window.MuroSampleAssets(p,data.catalog,api)}else window.MuroSelection(p,true,api)}
function render(){root.replaceChildren();for(const b of nav.querySelectorAll('button[data-page]'))b.setAttribute('aria-pressed',String(b.dataset.page===active));if(active==='管理待辦')showTasks();else if(active==='直播排品')showPlan();else if(active==='選品決策')showSelection();else showSamples()}
async function refresh(){const n=++seq;loading=true;status.textContent='正在讀取商品庫及決策依據…';if(!data)render();try{const d=await api('management');if(n!==seq)return;if(!d.catalog?.products||!d.live)throw Error('資料服務尚未更新');data=d;loading=false;status.textContent='商品庫已更新 '+d.catalog.asof.replace('T',' ').slice(0,16);render()}catch(e){if(n!==seq)return;loading=false;data=null;status.textContent='商品庫成本暫未連線；中控狀態仍可獨立讀取。';render()}}
for(const page of pages){const b=btn(nav,page,()=>go(page));b.dataset.page=page}nav.hidden=false;
monitor=MuroMonitorRead.create({session:()=>window.muroSession?.(),allowed:canManageBoard,onChange:()=>{if(active==='管理待辦')render()}});
btn(nav,'更新資料',()=>{refresh();monitor.sync()});const links=add(document.querySelector('main'),'details');add(links,'summary','原始 Google Sheet 數據');const refs=add(links,'div','','controls');for(const [name,url] of [['商品庫','https://docs.google.com/spreadsheets/d/1WJcHeXKPIrPa95JcyditMIP1fNI-ot1GvJb096Ly-Qc/edit'],['2027 直播數據','https://docs.google.com/spreadsheets/d/1RbRmnUoFxEc-SVFFmFrC4f2ATmpEMoNDklMlugPd3YU/edit'],['2027 營運數據','https://docs.google.com/spreadsheets/d/1caHVyP2Cj0SHphmmg7Frxx8_tWr8PEUeUHq2OJSqgEg/edit'],['2027 財務','https://docs.google.com/spreadsheets/d/1Fb2XjjwKWQkxsE0tR2Z_2Rxib8MFIcE8NNKT4twBQZc/edit']])link(refs,name,url);
setInterval(()=>{if(active==='管理待辦'&&!document.hidden)monitor.sync()},30000);refresh();monitor.sync();
})();