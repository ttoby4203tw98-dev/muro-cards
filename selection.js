(()=>{
const add=(p,t,s='',cls='')=>{const n=document.createElement(t);n.textContent=s;n.className=cls;p.append(n);return n};
const button=(p,s,fn)=>{const b=add(p,'button',s);b.type='button';b.onclick=fn;return b};
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date());
async function request(action,body={}){
 const session=window.muroSession?.();
 if(!session)throw Error('請重新登入');
 const headers={'X-Muro-Owner':'1','Content-Type':'application/json'};
 if(['customSave','sampleSave','watchAdd','watchStop'].includes(action))headers['X-Muro-Owner-Update']='manual-v1';
 const res=await fetch('http://127.0.0.1:18648/owner/v1',{method:'POST',headers,body:JSON.stringify({...body,session,action}),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(action==='orderStatus'?60000:30000)});
 if(res.status===409)throw Error('案件已變動，請重新整理再確認。');
 if(!res.ok||window.muroSession()!==session)throw Error('請確認思維帳號與本機數據服務。');
 return res.json()
}
let cache,loading;
function dashboard(root,sample=false,api=request){
 const wrap=add(root,'div','','sel-board');
 const nav=add(wrap,'div','','sel-nav'),panel=add(wrap,'div');
 const live=!sample&&api===request&&!!window.poolBoard;
 const owner=!live&&(api!==request||!!(window.muroSession?.()&&typeof account!=='undefined'&&account.admin&&(account.same('思維')||account.same('思维'))));
 let page=live&&!owner?'選品池':sample?'直播樣品':'選品總覽',seq=0;
 const tabs=live?['選品池','試穿審核']:sample?[page,'1688 品控']:[page,'受眾與藍海','訂製審核','1688 品控'];
 for(const name of tabs)button(nav,name,()=>open(name)).dataset.page=name;
 if(api===request)window.MuroAlerts?.update();
 const refresh=button(nav,live?'↻':'重新整理',()=>open(page,true));refresh.setAttribute('aria-label','重新整理');
 if(live&&owner){
  const tools=add(wrap,'details','','pool-tools');add(tools,'summary','其他工具');
  for(const n of ['1688 品控','受眾與藍海','訂製審核'])button(tools,n,()=>{tools.open=false;open(n)}).dataset.page=n
 }
 function open(name,reload=false){
  const ticket=++seq;page=name;
  for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.page===name));
  panel.replaceChildren();add(panel,'p','讀取中…');
  if(live&&['選品池','試穿審核'].includes(name)){panel.replaceChildren();window.poolBoard(panel,api,name==='試穿審核',open,nav);return}
  if(!owner){panel.replaceChildren();if(sample){add(panel,'p','樣品資產僅開放思維管理帳號。');return}const a=add(panel,'a','查看商品庫選品總覽 ↗');a.href='https://docs.google.com/spreadsheets/d/1WJcHeXKPIrPa95JcyditMIP1fNI-ot1GvJb096Ly-Qc/edit#gid=1117248827';a.target='_blank';a.rel='noopener noreferrer';return}
  if(name==='1688 品控'){window.MuroQC(panel,api,api!==request&&!window.qcConnected);return}
  if(name==='訂製審核'){projects(panel,api,()=>ticket===seq);return}
  const session=api===request?window.muroSession?.():null;
  if(cache?.session!==session){cache=null;loading=null}
  if(reload||!cache||Date.now()-cache.at>300000){
   loading??=api('selection').then(data=>cache={at:Date.now(),data,session}).finally(()=>loading=null)
  }
  Promise.resolve(loading||cache).then(({data:d})=>{
   if(ticket!==seq||(api===request&&window.muroSession?.()!==session))return;
   panel.replaceChildren();
   if(sample){if(!assetBoard(panel,d,api))samples(panel,d);}
   else if(name==='選品總覽')overview(panel,d);
   else audience(panel,d,n=>{page='訂製審核';++seq;for(const b of nav.children)b.setAttribute('aria-pressed',String(b.textContent===page));const id=seq;projects(panel,api,()=>seq===id,n)});
   add(panel,'small','商品庫讀取時間　'+d.asof.slice(0,16).replace('T',' '));
  }).catch(()=>{if(ticket===seq)panel.textContent='商品庫暫時無法讀取。請確認本機數據服務後重新整理，可從下方連結查看原表。'})
 }
 open(page);
 if(!sample&&api===request){
  const timer=setInterval(async()=>{
   if(!wrap.isConnected){clearInterval(timer);return}
   if(document.hidden||page!=='選品總覽'||!wrap.getClientRects().length||loading)return;
   const current=seq;
   try{
    const data=await api('selection');
    if(!wrap.isConnected||current!==seq)return;
    cache={at:Date.now(),data,session:window.muroSession?.()};
    const expanded=Array.from(panel.querySelectorAll('details'),n=>n.open);
    panel.replaceChildren();overview(panel,data);
    panel.querySelectorAll('details').forEach((n,i)=>n.open=!!expanded[i]);
    add(panel,'small','商品庫讀取時間　'+data.asof.slice(0,16).replace('T',' '))
   }catch{if(seq===current&&!panel.querySelector('.refresh-error'))add(panel,'small','自動更新未完成，保留上次結果。','refresh-error')}
  },120000)
 }
}
function overview(p,d){
 strategy(p,d);
 const sum=i=>d.categories.reduce((n,r)=>n+r[i],0);
 const groups=d.shape||[],total=k=>groups.reduce((n,g)=>n+g[k],0);
 const a=d.categories.find(r=>r[0].startsWith('A-'));
 const aligned=groups.length===4&&a&&total('live')===a[2]&&total('pending')===a[3];
 const hero=add(p,'div','','sel-hero goal-strip');
 for(const [title,n] of [['上架目標',sum(1)],['已上架',sum(2)],['距目標',Math.max(0,sum(1)-sum(2))],['本月檢視',d.review]]){
  const cell=add(hero,'div');add(cell,'span',title);add(cell,'strong',n)
 }
 const heading=(title,note)=>{
  const bar=add(p,'div','','plan-heading');add(bar,'b',title);add(bar,'span',note)
 };
 const line=(root,cells,cls='')=>{
  const row=add(root,'div','','plan-row '+cls);
  for(const cell of cells)add(row,'span',cell);
  return row
 };
 heading('全店商品結構','週上新 '+d.week);
 const table=add(p,'div','','plan-table');
 line(table,['分類','目標','在售','待上','尚缺'],'plan-labels');
 for(const [name,target,live,pending,gap] of d.categories)line(table,[name.slice(2),target,live,pending,gap]);
add(p,'small','尚缺已扣待上架。塑身大類是長期配置，選款請看下方版型。');
 if(d.recent){
  const recent=add(p,'details');
  add(recent,'summary','近 7 天上新 · '+d.recent.length+' 款');
  add(recent,'small','依商品庫 A 欄日期、已上架狀態及不重複貨號統計。');
  for(const [sku,date] of d.recent)add(recent,'div',date+'　'+sku)
 }
 if(!aligned||!groups.every(g=>g.styles.every(s=>s.slots))){
  add(p,'p','塑身明細待核對，請查看商品庫或重新整理。')
 }else{
  heading('塑身選款',total('target')/2+' 種版型 · 每型 2 款');
  const cuts=groups.flatMap(g=>g.styles);
  const unknown=groups.flatMap(g=>g.unknown.live.concat(g.unknown.pending));
  const unrated=cuts.flatMap(s=>s.unrated);
  const outside=cuts.flatMap(s=>s.outside);
  add(p,'p','每型中塑、強塑各 1 款。已確認 '+total('filled')+' / '+total('target')+' 款。','plan-note');
  const shape=add(p,'div','','plan-table plan-shape');
  const head=(root,labels,cls)=>{
   const n=add(root,'div','','strength-row '+cls);
   for(const l of labels)add(n,'span',l);
   return n
  };
  head(shape,['點開看版型','中塑','強塑'],'plan-labels');
  for(const g of groups){
   const detail=add(shape,'details');
   const summary=add(detail,'summary');
   const levels=['中塑','強塑'];
   head(summary,[g.name,...levels.map(k=>g.styles.filter(s=>s.slots[k].some(e=>!e.pending)).length+' / '+g.styles.length)],'strength-head');
   const body=add(detail,'div','','cut-list');
   const uncut=g.unknown.live.concat(g.unknown.pending);
   if(uncut.length)add(body,'small','款式待確認 · '+uncut.join('、')+'。先核對再補款。','cut-warn');
   for(const s of g.styles){
    const r=head(body,[s.name,'',''],'');
    add(r.firstChild,'small',s.area+' · '+s.scene);
    levels.forEach((level,i)=>{
     const cell=r.children[i+1],entries=s.slots[level];
     if(entries.length){
      for(const e of entries)add(cell,'span',e.sku+(e.pending?' 待上':''));
      if(entries.length>1)add(cell,'small','同級撞款','cut-warn');
      cell.className='level-ok'
     }else{
      cell.textContent=s.unrated.length||uncut.length?'待核':'缺 1';
      cell.className=cell.textContent==='待核'?'level-check':'level-gap'
     }
    });
    if(s.unrated.length)add(body,'small','強度待核 · '+s.unrated.join('、'),'cut-ids')
   }
  }
  add(p,'small','數字為已確認在售／目標。待上架先占位，待核先不採購。');
  const info=add(p,'details');
  add(info,'summary','待核對 '+(unknown.length+unrated.length)+' 款 · 原輕塑 '+outside.length+' 款');
  if(unknown.length)add(info,'p','先補款式 · '+unknown.join('、'));
  if(unrated.length)add(info,'p','再核強度 · '+unrated.join('、'));
  if(outside.length)add(info,'p','保留原級別，不占本輪名額 · '+outside.join('、'));
  add(info,'small','只讀商品庫現行塑型等級。壓力襪需另核實規格，丹數不自動換算強度。');
 }
 const details=add(p,'details');add(details,'summary',d.month+' 優先檢視 · '+d.review+' 款');add(details,'p',d.codes.join('、')||'請查看商品庫月檢');
}

function audience(p,d,start){
 const [date,n,f,a,am,pm]=d.audience;
 add(p,'h3',date+' 直播買家 · '+n+' 人次');
 add(p,'p','女性 '+f+'，45 歲以上 '+a+'。早班 45+ 占 '+am+'，晚班占 '+pm+'。');
 add(p,'small',d.source);add(p,'p',d.pain);
 add(p,'p','早班試穿看坐下和穿脫，晚班搭配外衣比輪廓。兩班都記錄腰臀尺寸及鬆緊偏好。');
 const r=d.report;
 if(r.date){const box=add(p,'details');add(box,'summary','直播日報 · '+r.date+(r.gaps?' ｜ '+r.gaps+' 項待核對':''));for(const s of r.lines)add(box,'p',s);add(box,'small','班別銷售僅供安排試播參考，買家組成依上方商品庫統計。')}
 else add(p,'small','尚無可讀取的直播日報');
 add(p,'h3','藍海候選 · '+d.ideas.length+' 款');
 add(p,'small','塑身有缺口，且 '+d.listed+' 款在售塑身商品未標齊下列特徵。先核實現款，再查競品、價格與試穿需求，尚未證實市場低競爭。');
 for(const [name,pain,test,tags] of d.ideas){
  const box=add(p,'article');add(box,'b',name);add(box,'p',pain+'。'+test+'。');add(box,'small',tags);button(box,'建立訂製提案',()=>start(name))
 }
}

const money=n=>Number.isFinite(n)?'NT$'+n.toLocaleString('zh-TW',{maximumFractionDigits:2}):'待補';
const qty=n=>Number.isFinite(n)?n.toLocaleString('zh-TW'):'待核';
const decisions=['待評估','保留','待觀察','福袋候選','孤品待下架','報廢','已處置'];
const conditions=['待確認','全新未使用','展示未試穿','已試穿','損壞'];
function grid(p,headers,rows){
 const wrap=add(p,'div');wrap.style.overflowX='auto';
 const t=add(wrap,'table');t.style.cssText='border-collapse:collapse;width:100%;min-width:540px;font-size:13px';
 const head=add(t,'thead'),tr=add(head,'tr');
 for(const h of headers){const c=add(tr,'th',h);c.style.cssText='text-align:left;background:#eee7e2;padding:9px;white-space:nowrap'}
 const body=add(t,'tbody');
 for(const r of rows){const tr=add(body,'tr');for(const v of r){const c=add(tr,'td',String(v??'待核'));c.style.cssText='padding:8px;border-bottom:1px solid #e8e1dc;vertical-align:top'}}
 return wrap
}
function salesNote(p,d){
 const s=d.sales;
 if(!s?.complete){add(p,'p','全渠道30天訂單資料未完整，銷量不視為零；請更新商品數據服務。');return}
 add(p,'small',s.start+' 至 '+s.end+'｜'+s.source+'｜已對應 '+qty(s.matched)+' 件；未對應 '+qty(s.unmatched)+' 件；補單／直播專屬混搭連結 '+qty(s.excluded)+' 個訂單數量單位，不計實體件數。');
}
function strategy(p,d){
 if(!Array.isArray(d.products)){add(p,'p','新版商品數據服務尚未連線；下方僅顯示已取得的商品結構。');return}
 const listed=d.products.filter(x=>x.status==='已上架');
 const sales=d.sales?.complete;
 add(p,'h3','賣場診斷 · 商品缺口');
 salesNote(p,d);
 const directions={
 'A-塑身':'依版型 × 塑型強度找缺口；優先核實同級撞款和未標強度，測試久坐、通勤與穿搭需求。',
 'B-貼身層':'依內衣、內褲與 NewBra 的現有款式找缺口；驗證舒適、支撐及尺碼需求。',
 'C-外穿層':'依 BraTop、上衣、下裝等現款找缺口；測試通勤搭配、日常便利與季節性。',
 'D-配件':'以現有熱銷商品的搭配需求做低成本測試。',
 'E-居家':'依季節、睡眠與居家需求檢視，避免為達款數而採購。'};
 const rows=d.categories.map(([name,target,live,pending,gap])=>{
  const items=listed.filter(x=>x.category===name),known=items.filter(x=>Number.isFinite(x.sold));
  const sold=known.reduce((a,x)=>a+x.sold,0),best=known.sort((a,b)=>b.sold-a.sold)[0];
  return [name,target,live,pending,gap,sales&&known.length?qty(sold)+'（'+known.length+'/'+items.length+'款）':'待核',best&&sales?best.sku+' · '+qty(best.sold)+'件':'待核',directions[name]||'人工評估'];
 }).sort((a,b)=>b[4]-a[4]);
 grid(p,['缺口優先','目標','在售','待上','尚缺','30天對應銷量','需求證據','切入方向（待驗證）'],rows);
 add(p,'small','缺口依商品庫既定目標，不代表市場需求已驗證；銷量為可對應訂單，並非非直播獨立銷量。');
 const opportunities=add(p,'details');opportunities.open=true;add(opportunities,'summary','選品機會 · 版型及條件');
 for(const g of d.shape||[]){
  for(const s of g.styles||[]){
   const empty=['中塑','強塑'].filter(k=>!s.slots?.[k]?.length);
   if(!empty.length)continue;
   const unknown=(s.unrated?.length||0)+(g.unknown?.live?.length||0)+(g.unknown?.pending?.length||0);
   const peers=listed.filter(x=>x.kind?.startsWith(g.code)&&Number.isFinite(x.sold)).sort((a,b)=>b.sold-a.sold);
   const card=add(opportunities,'article');
   add(card,'b',s.name+' · '+empty.join('／')+(unknown?' 待核對':' 尚無已確認款'));
   add(card,'p','切入：'+s.scene+'；重點部位：'+s.area+'。先核實現款，再比較競品及成本率。');
   if(peers[0]&&sales)add(card,'small','同類銷量參考：'+peers[0].sku+' '+qty(peers[0].sold)+'件；非該缺口直接需求證據。');
   if(unknown)add(card,'small','有 '+unknown+' 款款式／強度未核實，不直接判定缺款。');
  }
 }
 const table=add(p,'details');table.open=true;add(table,'summary','現有商品表現與成本率');
 const find=add(table,'input');find.type='search';find.placeholder='搜尋貨號、品類、款式、屬性';
 const area=add(table,'div');
 function draw(){
  area.replaceChildren();const q=find.value.toLowerCase().trim();
  const rows=listed.filter(x=>[x.sku,x.kind,x.style,x.tags].join(' ').toLowerCase().includes(q)).sort((a,b)=>(b.sold??-1)-(a.sold??-1));
  grid(area,['貨號','品類／款式','屬性','強度','全渠道30天件數','單件成本','商品成本率','組合最高成本率'],
  rows.map(x=>[x.sku,[x.kind,x.style].filter(Boolean).join(' · '),x.tags||'待補',x.strength||'—',sales?qty(x.sold):'待核',money(x.cost),x.rate||'待補',x.bundleRate||'待補']));
 }
 find.oninput=draw;draw()
}
function assetStats(products,assets){
 let known=0,missingCost=0,cost=0,unCounted=0,pieces=0,bag=0,bagMissing=0,orphan=0,pending=0;
 for(const x of products){
  const a=assets[x.sku];if(!a?.rows?.length){unCounted++;continue}
  if(a.rows.some(r=>r.decision==='孤品待下架'&&r.qty>0))orphan++;
  for(const r of a.rows){
   if(r.decision==='已處置')continue;
   pieces+=r.qty;known++;
   if(!Number.isFinite(x.cost))missingCost+=r.qty;else cost+=x.cost*r.qty;
   if(!['保留','已處置'].includes(r.decision)&&Number.isFinite(x.cost))pending+=x.cost*r.qty;
   if(r.decision==='福袋候選'){if(!Number.isFinite(x.cost))bagMissing+=r.qty;else bag+=x.cost*r.qty}
  }
 }
 return {known,missingCost,cost,unCounted,pieces,bag,bagMissing,orphan,pending}
}
function assetBoard(p,d,api,focused=false){
 if(!Array.isArray(d.products)||!d.assets){add(p,'p','新版樣品資產服務尚未連線，無法確認件數與成本。');return false}
 const assets=d.assets;
 const tracked=new Map((d.samples||[]).map(r=>[r[0],r]));
 const products=d.products.filter(x=>x.sample||tracked.has(x.sku)||assets[x.sku]);
 add(p,'h3','直播間樣品資產');
 const stats=add(p,'div','','sel-hero goal-strip');
 const info=add(p,'p');if(!focused)salesNote(p,d);
 if(!focused&&d.livePeriod)add(p,'small','直播有效場次／售出件數：'+d.livePeriod.join(' 至 ')+'；不同期間，不能和全渠道數量直接相減。');
 const tabs=add(p,'div','','sel-nav'),find=add(p,'input');find.type='search';find.placeholder='搜尋貨號、品類、顏色、尺碼';
 const bagBox=add(p,'details');add(bagBox,'summary','福袋成本試算（已選候選樣品）');
 const bagBody=add(bagBox,'div'),list=add(p,'div','','sel-list');let filter=focused?'待盤點':'全部',editing=null,visible=8;
 const filters=focused?['待盤點','孤品待下架','福袋候選','待評估','待觀察','保留','報廢','已處置','全部']:['全部','待盤點',...decisions];
 for(const k of filters)button(tabs,k,()=>{if(editing&&!confirm('尚未儲存，確定切換？'))return;editing=null;filter=k;visible=8;render()}).dataset.key=k;
 find.oninput=()=>{if(!editing){visible=8;render()}};
 function summary(){
  const s=assetStats(products,assets);stats.replaceChildren();
  const complete=!s.unCounted&&!s.missingCost;
  for(const [title,n] of (focused?[['已確認成本小計',money(s.cost)],['待盤點款數',qty(s.unCounted)],['孤品待下架款數',qty(s.orphan)]]:[['已確認樣品件數',qty(s.pieces)],['已確認成本小計',money(s.cost)],['待盤點款數',qty(s.unCounted)],['孤品待下架款數',qty(s.orphan)],['待處理已知成本',money(s.pending)]])){
   const c=add(stats,'div');add(c,'span',title);add(c,'strong',n)
  }
  info.textContent=complete?'總成本：'+money(s.cost)+'（按商品庫當前每件成本）':'總成本未確認：'+s.unCounted+' 款待盤點、'+s.missingCost+' 件缺成本。顯示的是已盤點、已知成本小計，不是總資產。';
  bagBody.replaceChildren();add(bagBody,'p','候選已知成本 '+money(s.bag)+'；缺成本 '+s.bagMissing+' 件。逐項選入本批福袋，僅使用確認可販售的商品。');
  const choices=[];
  for(const x of products)for(const r of assets[x.sku]?.rows||[])if(r.decision==='福袋候選'&&r.qty>0){
   const row=add(bagBody,'label',x.sku+' '+r.color+'／'+r.size+'（可用 '+r.qty+'件） ');const input=add(row,'input');input.type='number';input.min=0;input.max=r.qty;input.step=1;input.value='0';choices.push({input,r,x});
  }
  const price=add(add(bagBody,'label','本批福袋總售價 NT$ '),'input');price.type='number';price.min=0;price.step=1;
  const out=add(bagBody,'p','請選件數、輸入本批售價。');
  function calc(){
   let cost=0,n=0,missing=false;
   for(const {input,r,x} of choices){const q=Number(input.value);if(!Number.isInteger(q)||q<0||q>r.qty){out.textContent='請檢查候選數量。';return}n+=q;if(q&&!Number.isFinite(x.cost))missing=true;else if(q)cost+=q*x.cost}
   const v=Number(price.value);out.textContent=!n?'請選候選商品。':missing?'所選商品仍有缺成本，不能計算成本率。':!Number.isFinite(v)||v<=0?'已選 '+n+' 件，成本 '+money(cost)+'；請輸入售價。':'已選 '+n+' 件｜成本 '+money(cost)+'｜商品成本率 '+(cost/v*100).toFixed(1)+'%（未扣平台與其他費用）';
  }
  choices.forEach(c=>c.input.oninput=calc);price.oninput=calc
 }
 function render(){
  summary();list.replaceChildren();for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.key===filter));
  const q=find.value.toLowerCase().trim();let matches=0;
  for(const x of products){
   const a=assets[x.sku],rows=a?.rows||[],m=tracked.get(x.sku);
   if(filter==='待盤點'&&rows.length||filter!=='全部'&&filter!=='待盤點'&&!rows.some(r=>r.decision===filter))continue;
   if(![x.sku,x.kind,x.style,...rows.flatMap(r=>[r.color,r.size])].join(' ').toLowerCase().includes(q))continue;
   matches++;if(focused&&matches>visible)continue;
   const c=add(list,'article'),head=add(c,'div');head.style.cssText='display:flex;gap:10px;align-items:center';if(/^[A-Z0-9]{3,12}$/.test(x.old||'')){const img=add(head,'img');img.src='img/'+x.old+'.jpg';img.alt=x.sku+' 商品圖';img.loading='lazy';img.style.cssText='width:52px;height:52px;object-fit:cover;border-radius:6px';img.onerror=()=>img.remove()}const title=add(head,'b',x.sku+' · '+(x.live?.name||[x.kind,x.style].filter(Boolean).join(' ')));
   add(c,'small',focused?[x.status,x.prior||m?.[1],x.live?.units>0?'近期直播有成交':d.sales?.complete&&x.sold===0?'近期無對應銷量':'需核對近期需求','單件成本 '+money(x.cost)].filter(Boolean).join(' ｜ '):[x.status,x.prior||m?.[1],d.sales?.complete?'30天全渠道 '+qty(x.sold)+' 件':'銷量待核',x.live?'直播 '+qty(x.live.sessions)+' 有效場／'+qty(x.live.units)+' 件':'直播待核',Number.isFinite(x.live?.last)?'最近有效記錄 '+new Date(x.live.last).toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei'}):'最近直播待核','單件成本 '+money(x.cost)].filter(Boolean).join(' ｜ '));
   if(x.status!=='已上架')add(c,'p','上架狀態待處理，確認是否孤品；不自動下架。');
   if(!rows.length)add(c,'p','待盤點：商品庫有樣品標記不等於實際件數。');
   else grid(c,['顏色','尺碼','數量','狀況','去留','備註'],rows.map(r=>[r.color,r.size,r.qty,r.condition,r.decision,r.note]));
   button(c,rows.length?'編輯盤點／處置':'開始盤點',()=>{if(editing&&!confirm('尚未儲存，確定切換？'))return;editing=x.sku;edit(c,x,a)});
  }
  if(!list.childElementCount)add(list,'p','沒有符合的樣品。');else if(focused&&matches>visible)button(list,'顯示更多樣品（剩餘 '+(matches-visible)+' 款）',()=>{if(editing&&!confirm('尚未儲存，確定切換？'))return;editing=null;visible+=8;render()})
 }
 function edit(c,x,a){
  c.replaceChildren();add(c,'h3',x.sku+' · 盤點與處置');add(c,'small','同貨號可按顏色、尺碼、保存狀況分列。孤品需人工確認不可補貨；此處只登記待下架，不執行蝦皮下架。');
  const fields=add(c,'div'),items=[];
  function row(r={}){
   const box=add(fields,'article');
   function input(label,v,type='text'){const i=add(add(box,'label',label),'input');i.type=type;i.value=v??'';i.maxLength=200;return i}
   function select(label,opts,v){const e=add(add(box,'label',label),'select');e.setAttribute('aria-label',label);opts.forEach(o=>e.add(new Option(o,o)));e.value=v||opts[0];return e}
   const f={color:input('顏色',r.color),size:input('尺碼',r.size),qty:input('件數',r.qty,'number'),condition:select('狀況',conditions,r.condition),decision:select('去留',decisions,r.decision),note:input('原因／備註',r.note)};
   f.qty.min=0;f.qty.max=999;f.qty.step=1;
   items.push(f);button(box,'移除此列',()=>{items.splice(items.indexOf(f),1);box.remove()})
  }
  (a?.rows?.length?a.rows:[{}]).forEach(row);
  button(c,'＋ 新增規格',()=>row());const msg=add(c,'p');msg.setAttribute('role','status');
  const save=button(c,'儲存盤點',async()=>{
   if(!items.length){msg.textContent='至少保留一筆確認記録；無實物可填 0 件。';return}
   const rows=items.map(f=>({color:f.color.value.trim(),size:f.size.value.trim(),qty:f.qty.value===''?NaN:Number(f.qty.value),condition:f.condition.value,decision:f.decision.value,note:f.note.value.trim()}));
   if(rows.some(r=>!r.color||!r.size||!Number.isInteger(r.qty)||r.qty<0||r.qty>999||r.decision==='福袋候選'&&!['全新未使用','展示未試穿'].includes(r.condition)||r.decision==='孤品待下架'&&!r.note)){msg.textContent='請填完整規格與整數件數；孤品須註明原因，已試穿、損壞或待確認樣品不可列福袋。';return}
   save.disabled=true;msg.textContent='儲存中…';
   try{const res=await api('sampleSave',{sku:x.sku,rev:a?.rev||0,rows});if(!res?.record)throw Error('未確認儲存');assets[x.sku]=res.record;editing=null;render()}catch(e){msg.textContent=e.message+'，未確認儲存。';save.disabled=false}
  });
  button(c,'取消',()=>{editing=null;render()})
 }
 render();return true
}

function samples(p,d){
 add(p,'h3','直播樣品 · '+d.samples.length+' 款');
 add(p,'small',d.period);
 const target=Number(d.period.match(/目標\s*(\d+)/)?.[1]);
 if(target<d.samples.length)add(p,'p','超出 '+(d.samples.length-target)+' 款，請逐款評估留退。');
 const nav=add(p,'div','','sel-nav'),find=add(p,'input');find.placeholder='查貨號';find.type='search';
 const list=add(p,'div','','sel-list');let filter='全部';
 function render(){
  list.replaceChildren();for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.key===filter));
  for(const [code,status,category,count,clicks,cart,orders,sales,tip] of d.samples){
   if((filter!=='全部'&&status!==filter)||!code.includes(find.value.toUpperCase().trim()))continue;
   const row=add(list,'article');add(row,'b',code+'　'+status+' · '+category);add(row,'small',count+' 有效場 ／ '+clicks+' 點擊 ／ '+cart+' 加購 ／ '+orders+' 單 ／ 售 '+sales+' 件');add(row,'div',tip)
  }
  if(!list.childElementCount)add(list,'p','沒有符合的樣品')
 }
 for(const k of new Set(['全部','待講','試播中','待退樣',...d.samples.map(r=>r[1])])){
  button(nav,k+' '+d.samples.filter(r=>k==='全部'||k===r[1]).length,()=>{filter=k;render()}).dataset.key=k
 }
 find.oninput=render;render()
}
async function projects(p,api,active,seed=''){
 p.textContent='讀取訂製紀錄…';
 let data;
 try{data=await api('customList')}catch{if(active())p.textContent='本機訂製紀錄未連線，請重新整理。';return}
 if(!active())return;
 function render(){
  p.replaceChildren();
  const entries=Object.entries(data.items).sort((a,b)=>b[1].at(-1).time.localeCompare(a[1].at(-1).time));
  add(p,'h3','待審核 '+entries.filter(([,h])=>h.at(-1).stage==='待審核').length+' ／ 全部 '+entries.length);
  add(p,'small','思維管理 · 僅存於本機數據服務。通過後才能進入生產。');
  button(p,'＋ 新增訂製',()=>editor());
  for(const [id,h] of entries){
   const r=h.at(-1),box=add(p,'article');
   add(box,'b',r.name+' · '+r.stage);
   const phases=['提案','打樣','待審核','審核通過','生產','已上架'];
   const bar=add(box,'progress');bar.max=6;bar.value=r.stage==='退回修改'?2:phases.indexOf(r.stage)+1;
   add(box,'p',r.owner+' ／ '+r.due+(r.due<day()&&r.stage!=='已上架'?' 已逾期':''));
   add(box,'div',r.note);
   const log=add(box,'details');add(log,'summary','歷程 · '+h.length);
   for(const e of h)add(log,'p',e.time.slice(0,16).replace('T',' ')+' '+e.by+' ｜ '+e.stage+' · '+e.note+'（'+e.owner+'，'+e.due+'）');
   if(data.flow[r.stage].length)button(box,r.stage==='待審核'?'審核':'更新進度',()=>editor(id,h))
  }
 }
 function editor(id='',history=[]){
  p.replaceChildren();const old=history.at(-1);
  add(p,'h3',old?'目前 · '+old.stage:'新增訂製提案');
  if(old)add(p,'p','上次紀錄 · '+old.note);
  const field=(title,value,type='text')=>{const label=add(p,'label',title),n=add(label,'input');n.type=type;n.maxLength=160;n.value=value||'';return n};
  const name=field('商品名稱',old?.name||seed);name.readOnly=!!old;
  const who=field('負責人',old?.owner),due=field('期限',old?.due,'date');
  const stage=add(add(p,'label','下一階段'),'select');
  if(old?.stage==='待審核')stage.add(new Option('請選擇審核結果',''));
  for(const s of old?data.flow[old.stage]:['提案'])stage.add(new Option(s,s));
  const note=field('規格、進度或審核意見');const status=add(p,'p');status.setAttribute('role','status');
  const save=button(p,'儲存進度',async()=>{
   const body={id,rev:history.length,name:name.value.trim(),owner:who.value.trim(),due:due.value,stage:stage.value,note:note.value.trim()};
   if(!body.name||!body.owner||!body.due||!body.stage||!body.note){status.textContent='請填妥所有欄位及意見。';return}
   save.disabled=true;
   try{data=await api('customSave',body);if(active()){seed='';render()}}catch(e){status.textContent=e.message+' 請先核對歷程再重試。';save.disabled=false}
  });
  button(p,'取消',render)
 }
 seed?editor():render()
}
window.MuroSelection=dashboard;
window.MuroSampleAssets=(root,data,api)=>assetBoard(root,data,api,true);
})();
