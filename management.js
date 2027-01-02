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
let extras=null,extrasBusy=false,extrasNotice='尚未載入本機補充資料',extrasTried=false;
let costMode='single',costLimit='22',filterQuery='',filterCategory='全部',target=20,active='管理待辦',data=null,seq=0,monitor=null,loading=false,plans=[],search='';
const pages=['管理待辦','直播排品','直播監控紀錄','選品決策','樣品管理',...(u.admin?['智庫管理']:[])];
async function api(action,body={}){
 const session=window.muroSession?.();if(!session)throw Error('登入已失效');
 const headers={'X-Muro-Owner':'1','Content-Type':'application/json'};
 if(['sampleSave','customSave','watchAdd','watchStop'].includes(action))headers['X-Muro-Owner-Update']='manual-v1';
 const r=await fetch('http://127.0.0.1:18648/owner/v1',{method:'POST',headers,body:JSON.stringify({...body,session,action}),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(60000)});
 if(!r.ok||window.muroSession?.()!==session)throw Error(r.status===403?'無管理權限':'資料服務暫不可用');
 return r.json()
}


const TEAM_ENDPOINT='https://script.google.com/macros/s/AKfycbwQjvOneAmzGMLxYqpIc62z1_09Nx4lN2E7_6-8y5ADUfYN-FnO4OsKoFXQnQesRJaH8g/exec';
const dayText=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date());
function datePlus(d,n){const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
function weekStart(d){const t=new Date(d+'T12:00:00Z');return datePlus(d,-((t.getUTCDay()+6)%7))}
let planOffers=[];
let planMode='week',planShift='早班',planDate=weekStart(dayText()),eventName='',eventCoupon='',cloudPlan=null,cloudLoaded=false,cloudBusy=false,cloudNotice='';
function planTitle(){return (planMode==='week'?'MURO週主推｜'+weekStart(planDate):'MURO活動日｜'+planDate)+'｜'+planShift}
async function planRequest(writes=[]){const token=window.muroSession?.();if(!token||!canManageBoard())throw Error('登入或管理權限已失效');const r=await fetch(TEAM_ENDPOINT,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({session:token,operator:u.operator,cursor:0,writes}),signal:AbortSignal.timeout(45000)});const d=await r.json();if(!r.ok||!d.ok||d.error||!Array.isArray(d.rows)||window.muroSession?.()!==token)throw Error(d.error==='forbidden'?'此帳號沒有發布共用優惠活動權限':'雲端同步失敗');return d.rows}
function findCloud(rows,title){return rows.filter(r=>r.value?.role==='offer'&&r.value?.offer?.title===title).sort((a,b)=>b.rev-a.rev)[0]||null}
function parsePlan(conditions){const lines=String(conditions||'').split('\n');return {items:lines.map(l=>l.match(/^([A-Z]{1,5}\d{3,9}(?:-[A-Z0-9]+)?)｜(.+)$/)).filter(Boolean).map(m=>({sku:m[1],note:m[2]})),offers:lines.map(l=>l.match(/^本期(優惠券|贈品)｜([^｜]+)｜(.+)$/)).filter(Boolean).map(m=>({type:m[1],title:m[2],conditions:m[3]})),name:lines.find(l=>l.startsWith('活動｜'))?.slice(3)||'',coupon:lines.find(l=>l.startsWith('優惠券｜'))?.slice(4)||''}}
async function readPlan(){if(cloudBusy)return;cloudBusy=true;cloudNotice='正在讀取雲端主推…';render();try{cloudPlan=findCloud(await planRequest(),planTitle());cloudLoaded=true;cloudNotice=cloudPlan?'已讀取雲端主推，可載入編輯。':'目前尚未發布此期間的主推。'}catch(e){cloudLoaded=false;cloudNotice=e.message}finally{cloudBusy=false;render()}}
function loadPlan(){const saved=parsePlan(cloudPlan?.value?.offer?.conditions);plans=saved.items.map(x=>({sku:x.sku,note:x.note}));eventName=saved.name;eventCoupon=saved.coupon;planOffers=saved.offers;render()}
async function publishPlan(){if(cloudBusy||(!plans.length&&!planOffers.length&&planMode==='week'))return;const title=planTitle(),start=planMode==='week'?weekStart(planDate):planDate,end=planMode==='week'?datePlus(start,6):start;
 if(planMode==='event'&&!eventName.trim()){cloudNotice='請填活動名稱。';render();return}
 if(planOffers.some(o=>!o.title.trim()||!o.conditions.trim())){cloudNotice='請填妥優惠券／贈品的名稱及使用條件。';render();return}
 const clean=s=>s.replace(/[\r\n｜]/g,' ').trim();
 const lines=plans.map(p=>p.sku+'｜'+(p.note||'優先展示並說清楚適用場景與尺碼。').replace(/[\r\n｜]/g,' ').trim());
 lines.push(...planOffers.map(o=>'本期'+o.type+'｜'+clean(o.title)+'｜'+clean(o.conditions)));
 if(planMode==='event')lines.unshift('活動｜'+eventName.replace(/[\r\n｜]/g,' '),'優惠券｜'+eventCoupon.replace(/[\r\n｜]/g,'；'));
 const conditions=lines.join('\n');if(!conditions||conditions.length>600){cloudNotice='請填商品或活動內容，總字數需在600字內。';render();return}
 cloudBusy=true;cloudNotice='發布中…';render();
 try{const actual=findCloud(await planRequest(),title);if(cloudLoaded&&((actual?.rev||0)!==(cloudPlan?.rev||0)||actual?.k!==cloudPlan?.k))throw Error('雲端已有新版本，請重新讀取後再發布');
 if(actual?.value?.offer?.conditions===conditions&&actual.value.offer.active){cloudPlan=actual;cloudLoaded=true;cloudNotice='清單已發布，內容相同，無須重複發布。';return}
 if(actual&&!data&&!plans.length&&parsePlan(actual.value.offer.conditions).items.length){cloudPlan=actual;cloudLoaded=true;cloudNotice='此期間已有主推商品，請先載入已發布清單，再新增優惠，避免覆蓋商品。';return}
 if(actual&&!confirm('這個期間及班別已有發布清單，確定用目前草稿更新？')){cloudPlan=actual;cloudLoaded=true;cloudNotice='保留已發布版本，草稿未發布。';return}
 const id=actual?.value?.offer?.id||crypto.randomUUID(),logId=JSON.stringify(['offer610',id]);const offer={type:'coupon',title,conditions,sku:'',price:null,starts:start,ends:end,updated:dayText(),id,active:true};
 const record={id:logId,role:'offer',person:'team-offer',date:offer.updated,updated:new Date().toISOString(),offer};
 await planRequest([{k:JSON.stringify(['logs',logId]),uid:crypto.randomUUID(),rev:actual?.rev||0,value:record}]);
 const saved=findCloud(await planRequest(),title);if(saved?.value?.offer?.conditions!==conditions||!saved.value.offer.active)throw Error('尚未驗證發布結果，請重新讀取');
 cloudPlan=saved;cloudLoaded=true;cloudNotice='已發布並讀回核對；主播及中控同步後可查看。'
 }catch(e){cloudLoaded=false;cloudNotice=e.message}finally{cloudBusy=false;render()}}
function planControls(p){const c=add(p,'div','','controls'),m=add(c,'select');for(const [v,t] of [['week','每週主推'],['event','活動日專屬']])add(m,'option',t).value=v;m.value=planMode;
 function reset(){plans=[];planOffers=[];eventName='';eventCoupon='';cloudLoaded=false;cloudPlan=null;cloudNotice='';render()}
 m.onchange=()=>{if((plans.length||planOffers.length||eventName||eventCoupon)&&!confirm('切換期間會清除尚未發布的草稿，繼續？')){m.value=planMode;return}planMode=m.value;planDate=planMode==='week'?weekStart(dayText()):dayText();reset()};
 const shift=add(c,'select');for(const v of ['早班','晚班'])add(shift,'option',v).value=v;shift.value=planShift;shift.onchange=()=>{if((plans.length||planOffers.length||eventName||eventCoupon)&&!confirm('切換班別會清除尚未發布的草稿，繼續？')){shift.value=planShift;return}planShift=shift.value;reset()};const d=add(c,'input');d.type='date';d.value=planDate;d.onchange=()=>{if(!d.value)return;if((plans.length||planOffers.length||eventName||eventCoupon)&&!confirm('切換日期會清除尚未發布的草稿，繼續？')){d.value=planDate;return}planDate=planMode==='week'?weekStart(d.value):d.value;reset()};
 add(c,'b',planShift+' · '+(planMode==='week'?planDate+' ～ '+datePlus(planDate,6):planDate));add(p,'small',planShift==='早班'?'早班可優先測試日常搭配、通勤、久坐或家務情境；實際偏好以數據驗證。':'晚班可優先測試外出搭配、穿搭比較或居家放鬆情境；實際偏好以數據驗證。');
 if(planMode==='event'){const n=add(add(p,'label','活動名稱'),'input');n.value=eventName;n.maxLength=60;n.oninput=()=>eventName=n.value;const q=add(add(p,'label','活動及商品優惠券（門檻、貨號、折扣、使用條件）'),'textarea');q.value=eventCoupon;q.maxLength=250;q.rows=3;q.style.width='100%';q.oninput=()=>eventCoupon=q.value}
 const buttons=add(p,'div','','controls');btn(buttons,'讀取已發布主推',readPlan).disabled=cloudBusy;if(cloudPlan)btn(buttons,'載入已發布清單',()=>{if((!plans.length&&!planOffers.length&&!eventName&&!eventCoupon)||confirm('以已發布清單取代草稿？'))loadPlan()});
 add(p,'small',cloudNotice||'可讀取該期間的已發布版本；請在目前已加入主推區塊核對並發布。成本資料不會同步。');
}

function section(title){const p=add(root,'section');add(p,'h2',title);return p}
function tile(p,title,body,action,fn){const c=add(p,'article','','decision');add(c,'h3',title);add(c,'p',body);if(action)btn(c,action,fn);return c}
function link(p,label,url){const a=add(p,'a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function go(page){active=page;render();if(['樣品管理','直播監控紀錄'].includes(page)&&!extrasTried)loadExtras();if((page==='管理待辦'||page==='直播監控紀錄')&&!monitor.state().loading)monitor.sync()}
function products(){return data?.catalog?.products||[]}
function eligible(p){return p?.status==='已上架'&&p.cost>0&&!/組合|套組|福袋|混搭|任選|多件組/.test([p.kind,p.style,p.live?.name].join(' '))}
function usable(p){return eligible(p)&&p.livePrice>0}
function journalSignal(sku){const start=new Date(Date.now()-30*86400000).toISOString().slice(0,10);return (monitor?.state().history||[]).filter(x=>x.source==='中控下播封存'&&x.date>=start).flatMap(x=>x.items||[]).some(x=>x.sku===sku&&!x.partial&&x.orders>0)}
function evidence(p){const recent=Math.max(Number.isFinite(p.live?.units)?p.live.units:0,Number.isFinite(p.sheetLive?.[1])?p.sheetLive[1]:0);return (recent>0?2*recent:0)+(data?.catalog?.sales?.complete&&Number.isFinite(p.sold)&&p.sold>0?p.sold:0)+(journalSignal(p.sku)?1:0)}

function rateValue(v){if(typeof v==='number')return Number.isFinite(v)&&v>=0?v:null;const m=String(v??'').trim().match(/^(\d+(?:\.\d+)?)%$/);return m?Number(m[1])/100:null}
function costFilter(p,mode,limit){const single=rateValue(p.rate),bundle=rateValue(p.bundleRate);const r=mode==='bundle'?bundle:mode==='both'?(single===null||bundle===null?null:Math.max(single,bundle)):single;return limit==='all'||(limit==='unknown'?r===null:r!==null&&r<=Number(limit)/100)}
function shiftSample(p){const st=typeof monitor==='undefined'?null:monitor?.state?.();if(!st?.lastSuccess||st.err)return null;const start=datePlus(dayText(),-29),seen=new Set();let sessions=0,clicks=0,cart=0,orders=0;for(const x of st.history||[]){if(x.source!=='中控下播封存'||x.date<start||x.date>dayText()||!Number.isFinite(x.start)||x.start<=0)continue;const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',hourCycle:'h23'}).format(new Date(x.start)));if(hour<6||(hour<14?'早班':'晚班')!==planShift)continue;const r=(x.items||[]).find(r=>r.sku===p.sku&&!r.partial&&[r.clicks,r.cart,r.orders].every(v=>Number.isFinite(v)&&v>=0));if(!r||r.clicks<10)continue;const id=x.sid||x.date+'|'+x.start+'|'+x.host;if(seen.has(id))continue;seen.add(id);sessions++;clicks+=r.clicks;cart+=r.cart;orders+=r.orders}return sessions>=3&&clicks>=50?{sessions,clicks,cart,orders,units:null,source:planShift+' · 近30天中控封存'}:null}
function sampleFor(p,mode='auto'){if(mode!=='all'){const s=shiftSample(p);if(s||mode==='shift')return s}const row=(data?.catalog?.samples||[]).find(r=>Array.isArray(r)&&r[0]===p.sku);if(!row)return null;const val=v=>v!==''&&v!=null&&/^\d[\d,]*$/.test(String(v))?Number(String(v).replaceAll(',','')):null;const [sessions,clicks,cart,orders,units]=row.slice(3,8).map(val);return {sessions,clicks,cart,orders,units,source:'全班別 · 直播樣品'}}
function demonstration(p){const tag=[p.kind,p.style,p.tags].filter(Boolean).join(' ');if(/塑身褲/.test(tag))return '實穿坐下、起身及走動，近拍腰頭與褲腳；對照腰臀尺寸選碼';if(/連身塑身衣/.test(tag))return '示範穿脫、坐下及肩帶貼合，說明適合的場合與尺碼';if(/塑身上衣|BraTop|背心/.test(tag))return '展示內搭和外搭效果、抬手及下襬位置；核對杯型或胸腰尺碼';if(/內衣/.test(tag))return '近拍罩杯、肩帶及側翼，依胸圍與杯型說明選碼';if(/內褲/.test(tag))return '展示腰高、褲緣及面料，依臀圍說明選碼';if(/壓力襪|襪/.test(tag))return '示範穿脫和襪口貼合，說明襪長、尺寸與日常使用場合';if(/裙|下身/.test(tag))return '示範坐立、走動和搭配上衣，對照腰臀圍及裙褲長';if(/外套|上衣|套裝|連裝/.test(tag))return '展示單穿、疊穿與活動幅度，對照版型和尺寸';if(/居家|睡衣|枕|毛毯|眼罩/.test(tag))return '展示尺寸、材質及實際使用場景，解答清潔或收納疑問';return '以實物近拍及使用情境展示確定的特色，回答規格與搭配疑問'}
function advice(p){const s=sampleFor(p),demo=demonstration(p),base=s&&s.clicks!==null&&s.clicks>0&&s.cart!==null&&s.orders!==null;
 if(!base||s.sessions===null||s.sessions<3||s.clicks<50)return {label:'補足有效測試',owner:'主播＋中控',body:demo+'；安排至少3次有效展示，記錄點擊、加購及訂單，再判斷瓶頸。',s};
 const cart=s.cart/s.clicks,ord=s.orders/s.clicks;
 const peers=products().filter(q=>q.category===p.category).map(q=>sampleFor(q,s.source.includes('中控封存')?'shift':'all')).filter(q=>q&&q.sessions>=3&&q.clicks>=50&&q.cart!==null&&q.orders!==null);
 const median=a=>{const m=a.sort((a,b)=>a-b),i=Math.floor(m.length/2);return m.length%2?m[i]:(m[i-1]+m[i])/2};
 const ca=peers.length>=3?median(peers.map(q=>q.cart/q.clicks)):null,oa=peers.length>=3?median(peers.map(q=>q.orders/q.clicks)):null;
 if(ca!==null&&cart<ca)return {label:'加購改善',owner:'主播＋中控',body:demo+'；先問一個生活痛點再展示實品；中控確認掛品、規格與加購入口，比較下一次加購率。',s};
 if(s.orders===0||oa!==null&&ord<oa)return {label:'下單改善',owner:'主播',body:demo+'；優先回答未下單的尺碼、穿感或價格疑慮，示範選碼和結帳流程，說清實際優惠，不急著降價。',s};
 return {label:'維持有效內容',owner:'主播＋中控',body:demo+'；保留有效展示，測試一個新場景或搭配，觀察點擊及訂單率是否提升。',s}}

function lineupRate(p){if(!p)return null;const bundle=rateValue(p.bundleRate);if(bundle!==null)return bundle;if(typeof p.bundle==='string'&&p.bundle.trim())return null;return rateValue(p.rate)}
function suggestions(){return products().filter(p=>p.status==='已上架'&&lineupRate(p)!==null&&lineupRate(p)<=target/100&&evidence(p)>0).sort((a,b)=>evidence(b)-evidence(a)||lineupRate(a)-lineupRate(b))}
function lineupRates(){const out={under:0,over:0,unknown:0};for(const x of plans){const r=lineupRate(products().find(p=>p.sku===x.sku));if(r===null)out.unknown++;else if(r<=target/100)out.under++;else out.over++}return out}
function comboText(p){return typeof p?.bundle!=='string'?'組合價待資料服務重新載入':p.bundle.trim()||'未設定組合價'}
function addPlan(p){if(!p||p.status!=='已上架'||plans.some(x=>x.sku===p.sku))return;plans.push({sku:p.sku,note:demonstration(p)});render()}
function sampleStatus(){const d=data?.catalog;if(!d?.assets)return null;const a=d.assets||{},tracked=new Set((d.samples||[]).map(x=>x[0]));const items=products().filter(p=>p.sample||tracked.has(p.sku)||a[p.sku]);let pending=0,orphan=0,bag=0,known=0,uncounted=0;for(const p of items){const rows=a[p.sku]?.rows;if(!rows?.length){uncounted++;continue}for(const r of rows){if(r.decision==='已處置')continue;if(r.decision==='孤品待下架'&&r.qty>0)orphan++;if(r.decision==='福袋候選'&&r.qty>0)bag++;if(['待評估','待觀察','待盤點'].includes(r.decision)&&r.qty>0)pending++;if(p.cost>0&&r.qty>0)known+=p.cost*r.qty}}return {pending,orphan,bag,known,uncounted}}
function gapList(){return (data?.catalog?.categories||[]).filter(x=>Array.isArray(x)&&x[4]>0).sort((a,b)=>b[4]-a[4])}
function showTasks(){
 const p=section('現在要做的事'),sum=lineupRates(),st=monitor.state();
 if(!data){tile(p,'商品庫成本資料'+(loading?'讀取中':'未連線'),'連線後才能給出排品、選品與樣品處置建議。','重新讀取',refresh)}
 else{
  const candidates=suggestions(),recent=(data.live?.sessions||[]).find(s=>s.covered>0&&s.revenue>0);
  tile(p,plans.length?'檢查本場排品':'準備下一場直播',plans.length?(sum.unknown?'有 '+sum.unknown+' 款成本待核對。':sum.over?'有 '+sum.over+' 款組合／單件成本超過目標，請核對。':'已排商品的成本率皆在目標內，可確認主推順序。'):(candidates.length?'依近期銷售及成本篩出 '+Math.min(candidates.length,5)+' 個適合優先測試的商品。':'目前沒有同時符合成本目標與需求證據的商品；先核對商品成本或直播價格。')+(recent&&recent.cost/recent.covered>target/100?' 最近一個可核對場次的估計成本率高於目標。':''),'開始排品',()=>go('直播排品'));
  const gaps=gapList();if(gaps.length)tile(p,'檢視選品缺口',gaps[0][0]+' 為現有配置最大缺口，先確認需求再決定要不要補款。','查看切入建議',()=>go('選品決策'));
  const s=sampleStatus();if(!s&&products().some(x=>x.sample))tile(p,'檢視直播間樣品','商品庫樣品數量已連線；詳細盤點及處置紀錄可另行讀取。','查看樣品',()=>go('樣品管理'));if(s&&(s.uncounted||s.pending||s.orphan||s.bag))tile(p,'處理直播間樣品',[s.orphan?'孤品待下架 '+s.orphan+' 筆':'',s.uncounted?'待盤點 '+s.uncounted+' 款':'',s.pending?'待評估 '+s.pending+' 筆':'',s.bag?'福袋候選 '+s.bag+' 筆':''].filter(Boolean).join('；')+'。','處理樣品',()=>go('樣品管理'));
 }
 const m=section('直播狀態');const activePulses=st.pulses.filter(x=>x.fresh&&!st.err),issues=st.pulses.filter(x=>!x.fresh||st.err);
 if(st.err)add(m,'p','中控雲端同步未完成，狀態未知。','bad');else if(st.loading||!st.lastSuccess)add(m,'p','正在確認中控回報…','muted');else if(!st.pulses.length)add(m,'p','目前沒有收到進行中的監控回報。','muted');
 for(const x of activePulses){const p=products().find(y=>y.sku===x.sku),rate=rateValue(p?.rate);const c=add(m,'div','','status-row');add(c,'b',(x.host||'未指定主播')+' · '+(x.sku||'待辨識'));add(c,'small',rate!==null&&rate>target/100?'目前商品定價成本高於目標；留意本場組合。':'監控正常',rate!==null&&rate>target/100?'bad':'good')}
 for(const x of issues){const c=add(m,'div','','status-row');add(c,'b',x.host||'未指定主播');add(c,'small',x.state==='wait'?'等待開播':x.state==='tabs'?'待指定直播分頁':x.state==='empty'?'等待辨識商品':'回報中斷或逾時 · 請中控確認','muted')}
 const tools=add(m,'div','','controls');btn(tools,'更新監控狀態',()=>monitor.sync());if(st.checked)add(tools,'small','最後同步 '+MuroMonitorRead.timestamp(st.checked));if(st.lastSuccess&&st.history.length)add(m,'small','近期已封存的中控成交反應亦納入排品參考。');
}
function planPhoto(parent,p){const sku=String(p?.sku||'');if(!/^[A-Z]{1,5}\d{3,9}(?:-[A-Z0-9]+)?$/.test(sku))return;const box=add(parent,'span','','plan-photo');const img=add(box,'img');img.alt=sku+' 商品圖片';img.loading='lazy';img.decoding='async';img.src='img/'+encodeURIComponent(sku)+'.jpg';const fallback=window.MuroPrepCatalog?.photos?.[sku];img.onerror=()=>{if(typeof fallback==='string'&&(/^(?:img\/[A-Z0-9-]+\.jpg|https:\/\/(?:[a-z0-9-]+\.)?(?:img\.susercontent\.com|shopee\.tw)\/)/i.test(fallback))&&!img.dataset.fallback){img.dataset.fallback='1';img.src=fallback;return}box.replaceChildren();add(box,'small','無圖片')};}
function renderPlanOffers(parent){
 const p=add(parent,'div','','decision');add(p,'h3','優惠券與贈品設定');add(p,'small','僅套用所選週／活動日及班別，與商品清單一起發布。既有常駐優惠不受影響。');
 const controls=add(p,'div','','controls');
 for(const type of ['優惠券','贈品'])btn(controls,'＋ 新增'+type,()=>{planOffers.push({type,title:'',conditions:''});render()});
 for(const [i,o] of planOffers.entries()){
  const row=add(p,'article','','decision');add(row,'b',o.type);
  const title=add(add(row,'label','名稱'),'input');title.value=o.title;title.maxLength=60;title.style.width='100%';title.oninput=()=>o.title=title.value;
  const q=add(add(row,'label','使用條件及適用商品'),'textarea');q.value=o.conditions;q.rows=2;q.maxLength=180;q.style.width='100%';q.oninput=()=>o.conditions=q.value;
  btn(row,'移除'+o.type,()=>{planOffers.splice(i,1);render()})
 }
 if(!planOffers.length)add(p,'small','本期尚未新增優惠券或贈品。')
}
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
let salesRows={},salesSync=false;
async function refreshSales(){
 if(salesSync||!canManageBoard())return;salesSync=true;
 try{const session=window.muroSession();const res=await fetch(TEAM_ENDPOINT,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'liveKpi',session,operator:u.operator}),signal:AbortSignal.timeout(45000)});const result=await res.json();if(!res.ok||!result.ok||!Array.isArray(result.table)||window.muroSession()!==session)throw Error('同步失敗');
 const header=result.table.find(r=>r.some(v=>String(v||'').trim()==='直播場次'));if(!header)throw Error('找不到表頭');const c=header.findIndex(v=>String(v||'').trim()==='直播場次'),s=header.findIndex(v=>String(v||'').trim()==='銷售額'),t=header.findIndex(v=>String(v||'').trim()==='開播時間');if(s<0)throw Error('找不到銷售額');
 const next={};for(const r of result.table){const match=String(r[c]||'').trim().match(/^(\d{2})(\d{2})(\d{2})$/);if(!match)continue;const date=result.year+'-'+match[1]+'-'+match[2],v=r[s],n=Number(String(v??'').replace(/^NT\$/i,'').replace(/[,$\s]/g,''));next[date+'|'+match[3]+'|'+r[t]]={date,fromLiveSheet:true,sales:v!=null&&String(v).trim()&&Number.isFinite(n)&&n>=0?n:null}}salesRows=next;
 }catch{}finally{salesSync=false;if((active==='直播排品'||active==='管理待辦')&&!cloudBusy&&!document.activeElement?.matches('input,select,textarea'))render()}
}
function showSales(){
 const stats=janSales(salesRows,active==='直播排品'?planDate:dayText(),dayText()),p=section('1 月直播銷售目標');const cells=add(p,'div','','controls');
 for(const [label,value] of [['全月目標','NT$2,200,000'],['目前全月銷售',janSalesLabel(stats.month)],['每人月目標','NT$550,000'],['平均單場目標','NT$'+Math.round(stats.perSession).toLocaleString('zh-TW')],['選定週目標','NT$'+Math.round(stats.weekGoal).toLocaleString('zh-TW')],['選定週銷售',janSalesLabel(stats.week)]]){const c=add(cells,'div','','decision');add(c,'small',label);add(c,'b',value)}
 add(p,'small','4 位主播 × 21 場＝84 場；選定週 '+stats.weekSlots+' 場。暫按週一至週五、每日每人一場；實績來自直播場次表已同步銷售額。');
}
function showPlan(){
 const p=section('直播排品 · 主推設定');planControls(p);const ctl=add(p,'div','','controls'),l=add(ctl,'label','商品成本目標 %'),goal=add(l,'input');goal.type='number';goal.min=1;goal.max=100;goal.step=1;goal.value=target;goal.onchange=()=>{const n=Number(goal.value);if(n>=1&&n<=100){target=n;render()}};
 if(!data){add(p,'p','成本資料暫未連線；仍可讀取已發布主推、設定優惠券與贈品。');btn(p,'重新連線',refresh)}
 const sum=lineupRates();const summary=add(p,'div','','decision-summary');add(summary,'b','已排商品成本率｜'+sum.under+' 款符合目標 · '+sum.over+' 款超過目標 · '+sum.unknown+' 款待核對');add(summary,'small','有組合時依商品庫組合最高成本率；無組合依單件成本率。不預測整場銷量。');
 const actual=section('目前已加入主推 · '+plans.length+' 款');add(actual,'p','核對草稿商品、順序及展示重點，再發布給主播與中控。','muted');const controls=add(actual,'div','','controls'),select=add(controls,'select');select.setAttribute('aria-label','選擇商品');add(select,'option','找其他商品').value='';for(const x of products().filter(p=>p.status==='已上架')){const o=add(select,'option',x.sku+' · '+(x.kind||x.category));o.value=x.sku}btn(controls,'加入商品',()=>addPlan(products().find(x=>x.sku===select.value)));
 if(!plans.length)add(actual,'p','尚未排品。先加入主推商品。','muted');
 for(const [i,x] of plans.entries()){const p=products().find(p=>p.sku===x.sku),r=add(actual,'article','','plan-row');const item=add(r,'div','','plan-product');planPhoto(item,p||x);add(item,'b',(i+1)+'. '+x.sku+' · '+(p?.kind||'待核對'));const fields=add(r,'div','','controls');const prices=add(fields,'div','','plan-prices');add(prices,'small','商品庫組合價');add(prices,'b',comboText(p));add(prices,'small','單件成本率 '+pct(rateValue(p?.rate))+' · 組合最高成本率 '+pct(rateValue(p?.bundleRate)));const note=add(add(r,'label','給團隊的展示重點'),'input');note.value=x.note||'';note.maxLength=100;note.style.width='100%';note.oninput=()=>x.note=note.value;btn(fields,'移除',()=>{plans.splice(i,1);render()});if(i>0)btn(fields,'上移',()=>{[plans[i-1],plans[i]]=[plans[i],plans[i-1]];render()});if(i<plans.length-1)btn(fields,'下移',()=>{[plans[i+1],plans[i]]=[plans[i],plans[i+1]];render()})}
 if(plans.length){const b=btn(actual,'複製排品給中控（不含成本數字）',async()=>{const text='MURO 下場直播排品順序\n'+plans.map((x,i)=>(i+1)+'. '+x.sku+' '+(products().find(y=>y.sku===x.sku)?.kind||'')).join('\n');try{await navigator.clipboard.writeText(text);b.textContent='已複製排品'}catch{const f=add(actual,'textarea');f.value=text;f.select();}});add(actual,'small','排品未發布前只在本頁暫存；複製及發布皆不含成本率、成本金額或獲利。')}
 renderPlanOffers(actual);
 const actions=add(actual,'div','','controls');const publish=btn(actions,'一鍵發布給主播＆中控',publishPlan);publish.classList.add('primary');publish.disabled=cloudBusy||(!plans.length&&!planOffers.length&&planMode==='week');add(actual,'small',cloudNotice||'發布時會先核對雲端版本；已發布清單有變更時需確認。');
 if(!data)return;
 const picks=suggestions().slice(0,5);
 const candidates=section('建議優先排入');add(candidates,'small','依商品庫成本與已知近30天銷售需求篩選，非預測銷量。');
 if(!picks.length)add(candidates,'p','目前無同時符合目標成本與近期需求證據的已上架商品。請核對成本／直播定價，或手動排品。','muted');
 for(const x of picks){const c=add(candidates,'div','','status-row');const left=add(c,'div','','plan-product');planPhoto(left,x);const t=add(left,'div');add(t,'b',x.sku+' · '+(x.kind||x.category));add(t,'small',(journalSignal(x.sku)?'中控有已記錄成交反應':x.sheetLive?.[1]>0?'商品庫近30天直播有成交':x.live?.units>0?'近期直播有成交':'近期全渠道有銷量')+' · '+(rateValue(x.bundleRate)!==null?'組合最高成本率 ':'單件成本率 ')+pct(lineupRate(x)));btn(c,plans.some(p=>p.sku===x.sku)?'已加入':'加入',()=>addPlan(x)).disabled=plans.some(p=>p.sku===x.sku)}
 const browse=section('商品成本篩選');const controlsFilter=add(browse,'div','','controls');
 const mode=add(add(controlsFilter,'label','成本口徑'),'select');for(const [v,t] of [['single','單件成本率'],['bundle','組合最高成本率'],['both','單件及組合皆符合']]){const o=add(mode,'option',t);o.value=v}mode.value=costMode;mode.onchange=()=>{costMode=mode.value;render()};
 const lim=add(add(controlsFilter,'label','成本率'),'select');for(const [v,t] of [['20','≤20%'],['22','≤22%'],['25','≤25%'],['30','≤30%'],['all','全部'],['unknown','待核對']]){const o=add(lim,'option',t);o.value=v}lim.value=costLimit;lim.onchange=()=>{costLimit=lim.value;render()};
 const cat=add(add(controlsFilter,'label','分類'),'select');for(const v of ['全部',...new Set(products().filter(x=>x.status==='已上架').map(x=>x.category))])add(cat,'option',v).value=v;cat.value=filterCategory;cat.onchange=()=>{filterCategory=cat.value;render()};
 const inp=add(add(controlsFilter,'label','搜尋'),'input');inp.placeholder='貨號／品類';inp.value=filterQuery;inp.onchange=()=>{filterQuery=inp.value.trim();render()};
 const rows=products().filter(x=>x.status==='已上架'&&(filterCategory==='全部'||x.category===filterCategory)&&(!filterQuery||[x.sku,x.kind,x.style,x.tags].join(' ').toLowerCase().includes(filterQuery.toLowerCase()))&&costFilter(x,costMode,costLimit)).sort((a,b)=>{const r=p=>costMode==='bundle'?rateValue(p.bundleRate):costMode==='both'?Math.max(rateValue(p.rate)??Infinity,rateValue(p.bundleRate)??Infinity):rateValue(p.rate);return (r(a)??Infinity)-(r(b)??Infinity)||evidence(b)-evidence(a)});
 add(browse,'small','共 '+rows.length+' 款 · 成本率直接採用商品庫；空白與待核對不視為零。轉化優先用該班近30天中控封存（至少3場、50次點擊）；不足時明確標示全班別樣品資料，不把全班別數據當作班別特性。');
 for(const x of rows){const c=add(browse,'article','','decision');const line=add(c,'div','','plan-product');planPhoto(line,x);const detail=add(line,'div');add(detail,'b',x.sku+' · '+[x.kind,x.style].filter(Boolean).join('／'));add(detail,'small','單件 '+(rateValue(x.rate)===null?'待核對':pct(rateValue(x.rate)))+' · 組合 '+(rateValue(x.bundleRate)===null?'未提供／待核對':pct(rateValue(x.bundleRate))));
 const a=advice(x);add(c,'p',a.label+'｜'+a.owner+'：'+a.body);if(a.s)add(c,'small',a.s.source+' '+(a.s.source.includes('中控封存')?'':(data.catalog.period||''))+' · 有效場 '+qty(a.s.sessions)+' · 點擊 '+qty(a.s.clicks)+' · 加購率 '+pct(a.s.clicks>0&&a.s.cart!==null?a.s.cart/a.s.clicks:null)+' · 訂單/點擊 '+pct(a.s.clicks>0&&a.s.orders!==null?a.s.orders/a.s.clicks:null));
 else add(c,'small','尚無樣品追蹤資料；商品庫近30天 '+(x.sheetLive?x.sheetLive.join('場／')+'件':'待核對'));
 btn(c,plans.some(p=>p.sku===x.sku)?'已加入':'加入主推',()=>addPlan(x)).disabled=plans.some(p=>p.sku===x.sku);if(!eligible(x))add(c,'small','商品成本待核對，可發布主推。','muted')}
 if(!rows.length)add(browse,'p','沒有符合篩選的商品。','muted');

}
const directions={'A-塑身':'以版型與強度缺口為起點，先驗證久坐、通勤及日常穿搭需求。','B-貼身層':'優先補舒適支撐、尺碼及內褲搭配需求。','C-外穿層':'以 BraTop、通勤搭配、季節使用場景作為測試。','D-配件':'優先搭配已經成交的主力商品，不為補數量採購。','E-居家':'從睡眠、換季及實際需求驗證，不盲目增加款式。'};
function showSelection(){const p=section('值得優先研究的選品方向');if(!data){add(p,'p','等待商品庫的配置與近30天銷售數據。');return}
 const gaps=gapList().slice(0,3);if(!gaps.length)add(p,'p','目前未發現已設定配置的缺口。可改從顧客需求與成本改善挑款。');
 for(const [name,targetQty,live,pending,gap] of gaps){const peers=products().filter(x=>x.category===name&&x.status==='已上架').sort((a,b)=>evidence(b)-evidence(a)),best=peers.find(x=>evidence(x)>0);const t=tile(p,name+' · 配置缺口 '+gap+' 款',directions[name]||'優先查證現有需求。');if(best)add(t,'small','有近期需求證據的同類商品：'+best.sku+'；不代表新款需求已驗證。');if(name==='A-塑身'){const shape=data.catalog.shape||[];const opportunities=[];for(const g of shape)for(const s of g.styles||[]){const empty=['中塑','強塑'].filter(k=>!s.slots?.[k]?.length);if(!empty.length)continue;const unknown=(s.unrated?.length||0)+(g.unknown?.live?.length||0)+(g.unknown?.pending?.length||0);opportunities.push({s,empty,unknown})}for(const o of opportunities.slice(0,3))add(t,'p',o.s.name+' '+o.empty.join('／')+' · '+(o.unknown?'先核對未標強度商品':'可研究的版型需求')+'。'+(o.s.scene||''))}
 }
 add(p,'small','缺口來自已設定配置目標，並不代表市場已存在需求；新款仍需成本、試穿與需求驗證。');
 const more=section('下一步');link(more,'開啟選品池／試穿審核','work-log.html?open=selection');add(more,'p','中控與主播可在一般版回報需求、加入候選商品及試穿；管理版才看成本。','muted');
}
function showSamples(){const p=section('樣品去留');if(!data){add(p,'p','等待雲端商品庫。');return}if(data.catalog.assets){if(window.MuroSampleAssets){window.MuroSampleAssets(p,data.catalog,api)}else window.MuroSelection(p,true,api);return}
add(p,'p','商品庫樣品標記與數量（Google Sheet 即時唯讀）。詳細盤點、孤品與福袋處置紀錄仍為原本的本機補充資料，不代表未盤點或數量為零。');add(p,'small',extrasNotice);btn(p,'載入詳細盤點紀錄',loadExtras).disabled=extrasBusy;
const table=add(add(p,'div','','tableWrap'),'table'),head=add(table,'thead'),hr=add(head,'tr');for(const t of ['貨號','品類','直播間樣品','數量','每件成本 NT$'])add(hr,'th',t);const body=add(table,'tbody');for(const x of products().filter(x=>x.sample||x.sampleQuantity!==null)){const r=add(body,'tr');for(const v of [x.sku,x.kind||x.category,x.sample?'有':'未標記',qty(x.sampleQuantity),Number.isFinite(x.cost)?'NT$ '+x.cost.toFixed(2):'待核對'])add(r,'td',v)}}

const auditOpen=new Set();
function monitorCoverage(segs,start,end){if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return null;const ranges=(segs||[]).filter(x=>Array.isArray(x)&&Number.isFinite(x[1])&&Number.isFinite(x[2])&&x[2]>x[1]).map(x=>[Math.max(x[1],start),Math.min(x[2],end)]).filter(x=>x[1]>x[0]).sort((a,b)=>a[0]-b[0]);let total=0,last=start;for(const [l,r] of ranges){if(r>last){total+=r-Math.max(l,last);last=r}}return Math.min(1,total/(end-start))}
function auditStatus(archive,source,ready){if(!ready)return {label:'同步待確認',tone:'muted',coverage:null};if(!archive)return {label:'無監控封存',tone:'bad',coverage:null};const start=source?.start,end=Number.isFinite(start)&&source?.duration>0?start+source.duration:null,coverage=monitorCoverage(archive.segments,start,end);if(archive.source!=='中控下播封存')return {label:'日誌備份 · 完整度未知',tone:'muted',coverage};if(coverage===null)return {label:'有封存 · 完整度待核對',tone:'muted',coverage};const samples=archive.items.filter(r=>r.times>0);const valid=samples.length>0&&samples.every(r=>!r.partial&&[r.clicks,r.cart,r.orders].every(Number.isFinite));return coverage>=.95&&valid?{label:'完整監控',tone:'good',coverage}:{label:'部分監控',tone:'bad',coverage}}
function auditPlan(arch,source,plans){if(Array.isArray(arch?.planSnapshot))return {items:arch.planSnapshot,label:'下播時發布主推清單'};const day=source?.date?.slice(0,10)||arch?.date;const start=source?.start||arch?.start;if(!day||!Number.isFinite(start))return {items:[],label:'主推版本待核對'};const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',hourCycle:'h23'}).format(new Date(start)));if(hour<6)return {items:[],label:'班別待核對'};const shift=hour<14?'早班':'晚班',titles=['MURO週主推｜'+weekStart(day)+'｜'+shift,'MURO活動日｜'+day+'｜'+shift];const items=[];for(const [i,t] of titles.entries()){const p=plans.find(x=>x.title===t);if(p&&p.updated<=day)for(const x of parsePlan(p.conditions).items)items.push({sku:x.sku,mode:i?'event':'week'})}return {items,label:'現存主推版本（未保留當場快照，不作缺講判定）'}}
function auditRows(data,st){const sources=data?.audit?.sessions?.length?data.audit.sessions:(data?.live?.sessions||[]).map(x=>({...x,start:Date.parse(x.date),duration:null}));const hist=st.history||[],byId=new Map();for(const x of hist)if(x.sid&&!byId.has(x.sid))byId.set(x.sid,x);const used=new Set();const rows=sources.map(source=>{const arch=byId.get(String(source.id));if(arch)used.add(arch);return {source,arch}});for(const arch of hist)if(!used.has(arch)&&(!arch.sid||!rows.some(x=>x.arch?.sid===arch.sid)))rows.push({source:null,arch});return rows.sort((a,b)=>String(b.source?.date||b.arch?.date||'').localeCompare(String(a.source?.date||a.arch?.date||''))||((b.source?.start||b.arch?.start||0)-(a.source?.start||a.arch?.start||0)))}
function showAudit(){const p=section('直播監控紀錄'),st=monitor.state();const controls=add(p,'div','','controls');btn(controls,'同步監控紀錄',()=>{monitor.sync();refresh();loadExtras()}).disabled=st.loading;add(p,'small',st.err||(!st.lastSuccess?'尚未確認雲端封存狀態。':'監控：商品展示取樣覆蓋達全場95%且取樣數據完整，才標示完整。展示紀錄不等於主播實際口述。'));if(!data?.audit?.sessions?.length){add(p,'p','完整蝦皮場次及點擊率資料待本機補充；目前以已取得場次和封存顯示。'+extrasNotice,'muted');btn(controls,'載入本機場次補充',loadExtras).disabled=extrasBusy;}else add(p,'small','蝦皮場次資料更新：'+String(data.audit.updated||'待核對'));
 const rows=auditRows(data,st);if(!rows.length){add(p,'p','尚無可核對的直播紀錄。');return}
 const people=['番茄','安琪','Naby','小美','阿琳','小安'];
 for(const {source,arch} of rows){const d=(source?.date||arch?.date||'日期待核對').slice(0,10),id=String(source?.id||arch?.sid||arch?.start||'未配對'),key=d+'-'+id,match=people.filter(n=>String(source?.title||'').toLowerCase().includes(n.toLowerCase())),host=arch?.host&&arch.host!=='未指定主播'?arch.host:match.length===1?match[0]+'（標題辨識）':'主播待核對',status=auditStatus(arch,source,st.lastSuccess&&!st.err);const card=add(p,'details','','audit-row'),sum=add(card,'summary');add(sum,'b',d.replaceAll('-','')+'-'+id);add(sum,'span',host);add(sum,'strong',status.label,status.tone);const body=add(card,'div','','audit-detail');let built=false;
 const open=()=>{if(built)return;built=true;add(body,'p',(source?.title||'未配對蝦皮場次')+' · '+MuroMonitorRead.timestamp(source?.start||arch?.start));add(body,'p','監控覆蓋率 '+pct(status.coverage)+' · '+(arch?.source||'尚未取得監控封存'));const planned=auditPlan(arch,source,st.plans||[]);add(body,'small',planned.label);
 const official=source?.items||[],sample=arch?.items||[],ids=[...new Set([...planned.items.map(x=>x.sku),...sample.map(x=>x.sku),...official.filter(x=>x.sku).map(x=>x.sku)])];const table=add(add(body,'div','','tableWrap'),'table'),head=add(table,'thead'),hr=add(head,'tr');for(const v of ['商品','主推','展示時間','展示次數','商品點擊率（全場）','點擊（展示）','加購率（展示）','加購／訂單（展示）'])add(hr,'th',v);const tbody=add(table,'tbody');for(const sku of ids){const r=sample.find(x=>x.sku===sku),o=official.filter(x=>x.sku===sku),plan=planned.items.filter(x=>x.sku===sku),row=add(tbody,'tr');const p=products().find(x=>x.sku===sku);add(row,'td',sku+' '+(p?.kind||''));add(row,'td',plan.length?plan.map(x=>x.mode==='event'?'活動':'本週').join('＋'):'—');const shown=r?.times>0;add(row,'td',shown&&Number.isFinite(r.minutes)?r.minutes.toFixed(1)+' 分':status.label==='完整監控'?'未見展示':'待確認');add(row,'td',shown?qty(r.times):'—');add(row,'td',o.length===1?pct(o[0].ctr):'待核對');add(row,'td',shown?qty(r.clicks):'—');add(row,'td',shown&&!r.partial&&r.clicks>0&&Number.isFinite(r.cart)?pct(r.cart/r.clicks):'待核對');add(row,'td',shown?qty(r.cart)+'／'+qty(r.orders)+(r.partial?'（部分）':''):'—')}
 if(!ids.length)add(body,'p','無可配對貨號。');if(official.some(x=>!x.sku))add(body,'small','另有 '+official.filter(x=>!x.sku).length+' 筆蝦皮商品尚未對應 MURO 貨號。');
 add(body,'small','商品點擊率來自蝦皮全場商品原值；展示加購率＝展示期間加購次數÷點擊次數。缺值不視為零。');};card.ontoggle=()=>{if(card.open){auditOpen.add(key);open()}else auditOpen.delete(key)};if(auditOpen.has(key)){card.open=true;open()}
 }
}
function showQuiz(){const p=section('智庫管理');if(!u.admin||!window.MuroQuizAdmin){add(p,'p','無法載入智庫管理。');return}const nav=add(p,'div','','controls'),quizPane=add(p,'div'),answersPane=add(p,'div'),previewPane=add(p,'div');previewPane.hidden=true;let tab='quiz';const session=window.muroSession();const ui=window.MuroQuizAdmin.mount({quizPane,answersPane,previewPane,active:()=>canManageBoard()&&window.muroUser?.admin&&window.muroSession()===session&&p.isConnected,visible:()=>tab});const controls=[];for(const [key,label,pane] of [['quiz','題庫',quizPane],['answers','答題積分',answersPane]]){const b=btn(nav,label,()=>{tab=key;for(const [k,c,e] of controls){c.setAttribute('aria-pressed',String(k===tab));e.hidden=k!==tab}ui?.open(tab)});controls.push([key,b,pane])}controls[0][1].click()}
function render(){root.replaceChildren();for(const b of nav.querySelectorAll('button[data-page]'))b.setAttribute('aria-pressed',String(b.dataset.page===active));if(active==='管理待辦'){showSales();showTasks()}else if(active==='直播排品'){showSales();showPlan();if(cloudBusy)root.querySelectorAll('button,input,select,textarea').forEach(e=>e.disabled=true)}else if(active==='選品決策')showSelection();else if(active==='直播監控紀錄')showAudit();else if(active==='智庫管理')showQuiz();else showSamples()}
const CATALOG_ENDPOINT="https://script.google.com/macros/s/AKfycbyMpQKn9Cdf76ICxsGZNUCW1WGrzQAaxl3wYlw0qG84TzeOpZXtXCRKJXDUUwqwTXlAgA/exec";
let baseCatalog=null,authorizedSession=null,pendingRender=false;
function safeRender(){if(!cloudBusy&&!document.activeElement?.matches('input,select,textarea')&&active!=='智庫管理'){pendingRender=false;render()}else pendingRender=true}
function assemble(){if(!baseCatalog){data=null;return}const local=extras?.catalog,bySku=new Map((local?.products||[]).map(x=>[x.sku,x]));data={...(extras||{}),catalog:{...baseCatalog,products:baseCatalog.products.map(p=>{const l=bySku.get(p.sku);return {...p,sold:l?.sold??null,live:l?.live??null}}),shape:local?.shape||baseCatalog.shape||[],assets:local?.assets||null,sales:local?.sales||baseCatalog.sales||{complete:false}},live:extras?.live||null}}
async function loadExtras(){if(extrasBusy||!canManageBoard())return;const token=window.muroSession();extrasTried=true;extrasBusy=true;extrasNotice='正在讀取本機補充資料…';safeRender();try{const d=await api('management');if(window.muroSession()!==token||!canManageBoard()||!d.catalog?.products)throw Error('本機補充暫不可用');extras=d;extrasNotice='本機補充已載入（成本、價格及組合仍以 Google Sheet 為準）'}catch{extras=null;extrasNotice='本機補充暫無法取得，不影響商品庫雲端連線。'}finally{extrasBusy=false;assemble();safeRender()}}
async function refresh(){if(loading)return;const token=window.muroSession?.(),n=++seq;loading=true;if(!token||!canManageBoard()){baseCatalog=null;extras=null;data=null;loading=false;status.textContent='無管理權限';render();return}if(authorizedSession!==token){baseCatalog=null;extras=null;data=null;authorizedSession=token}status.textContent='正在從 Google Sheet 讀取商品庫…';if(!data)safeRender();try{const r=await fetch(CATALOG_ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'catalog',session:token}),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(45000)});const d=await r.json();if(n!==seq||window.muroSession()!==token||!canManageBoard())throw Error('登入已失效');if(!r.ok||!d.ok||!Array.isArray(d.catalog?.products))throw Error(d.error==='forbidden'?'無管理權限':'雲端回應異常');baseCatalog=d.catalog;assemble();status.textContent='商品庫已連線 Google Sheet · '+d.catalog.asof.replace('T',' ').slice(0,19)+' · 每分鐘自動同步';safeRender()}catch(e){if(n!==seq)return;baseCatalog=null;extras=null;data=null;status.textContent='商品庫雲端暫未連線；'+(e.message==='無管理權限'?'請確認管理者登入權限。':'將自動重試。')+' 中控狀態仍可獨立讀取。';if(active!=='智庫管理')render()}finally{loading=false}}
document.addEventListener('focusout',()=>{if(pendingRender)setTimeout(()=>{if(pendingRender)safeRender()},150)});
for(const page of pages){const b=btn(nav,page,()=>go(page));b.dataset.page=page}nav.hidden=false;
monitor=MuroMonitorRead.create({session:()=>window.muroSession?.(),allowed:canManageBoard,onChange:()=>{if(active==='管理待辦'||active==='直播監控紀錄'||active==='直播排品'&&!cloudBusy&&!monitor?.state().loading&&!document.activeElement?.matches('input,select,textarea'))render()}});
btn(nav,'更新資料',()=>{refresh();monitor.sync();refreshSales();if(['直播監控紀錄','樣品管理'].includes(active))loadExtras()});const links=add(document.querySelector('main'),'details');add(links,'summary','原始 Google Sheet 數據');const refs=add(links,'div','','controls');for(const [name,url] of [['商品庫','https://docs.google.com/spreadsheets/d/1WJcHeXKPIrPa95JcyditMIP1fNI-ot1GvJb096Ly-Qc/edit'],['2027 直播數據','https://docs.google.com/spreadsheets/d/1RbRmnUoFxEc-SVFFmFrC4f2ATmpEMoNDklMlugPd3YU/edit'],['2027 營運數據','https://docs.google.com/spreadsheets/d/1caHVyP2Cj0SHphmmg7Frxx8_tWr8PEUeUHq2OJSqgEg/edit'],['2027 財務','https://docs.google.com/spreadsheets/d/1Fb2XjjwKWQkxsE0tR2Z_2Rxib8MFIcE8NNKT4twBQZc/edit']])link(refs,name,url);
setInterval(()=>{if(active==='管理待辦'&&!document.hidden)monitor.sync()},30000);setInterval(()=>{if(!document.hidden)refreshSales()},300000);setInterval(()=>{if(!document.hidden&&!loading&&!cloudBusy)refresh()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!loading&&!cloudBusy)refresh()});refresh();monitor.sync();refreshSales();
})();