(()=>{
const add=(p,t,s='',cls='')=>{const n=document.createElement(t);n.textContent=s;n.className=cls;p.append(n);return n};
const button=(p,s,fn)=>{const b=add(p,'button',s);b.type='button';b.onclick=fn;return b};
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date());
async function request(action,body={}){
 const session=window.muroSession?.();
 if(!session)throw Error('請重新登入');
 const headers={'X-Muro-Owner':'1','Content-Type':'application/json'};
 if(['customSave','watchAdd','watchStop'].includes(action))headers['X-Muro-Owner-Update']='manual-v1';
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
 const owner=!live||(account.admin&&(account.same('思維')||account.same('思维')));
 let page=live?'選品池':sample?'直播樣品':'選品總覽',seq=0;
 const tabs=live?['選品池','試穿審核','選品總覽']:sample?[page,'1688 品控']:[page,'受眾與藍海','訂製審核','1688 品控'];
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
  if(live&&tabs.slice(0,2).includes(name)){panel.replaceChildren();window.poolBoard(panel,api,name==='試穿審核',open,nav);return}
  if(!owner){panel.replaceChildren();const a=add(panel,'a','查看商品庫選品總覽 ↗');a.href='https://docs.google.com/spreadsheets/d/1WJcHeXKPIrPa95JcyditMIP1fNI-ot1GvJb096Ly-Qc/edit#gid=1117248827';a.target='_blank';a.rel='noopener noreferrer';return}
  if(name==='1688 品控'){window.MuroQC(panel,api,api!==request&&!window.qcConnected);return}
  if(name==='訂製審核'){projects(panel,api,()=>ticket===seq);return}
  if(reload||!cache||Date.now()-cache.at>300000){
   loading??=api('selection').then(data=>cache={at:Date.now(),data}).finally(()=>loading=null)
  }
  Promise.resolve(loading||cache).then(({data:d})=>{
   if(ticket!==seq)return;
   panel.replaceChildren();
   if(sample)samples(panel,d);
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
    cache={at:Date.now(),data};
    const expanded=Array.from(panel.querySelectorAll('details'),n=>n.open);
    panel.replaceChildren();overview(panel,data);
    panel.querySelectorAll('details').forEach((n,i)=>n.open=!!expanded[i]);
    add(panel,'small','商品庫讀取時間　'+data.asof.slice(0,16).replace('T',' '))
   }catch{if(seq===current&&!panel.querySelector('.refresh-error'))add(panel,'small','自動更新未完成，保留上次結果。','refresh-error')}
  },120000)
 }
}
function overview(p,d){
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
})();
