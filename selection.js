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
 let page=sample?'直播樣品':'選品總覽',seq=0;
 const tabs=sample?[page,'1688 品控']:[page,'受眾與藍海','訂製審核','1688 品控'];
 for(const name of tabs)button(nav,name,()=>open(name)).dataset.page=name;
 if(api===request)window.MuroAlerts?.update();
 button(nav,'重新整理',()=>open(page,true));
 function open(name,reload=false){
  const ticket=++seq;page=name;
  for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.page===name));
  panel.replaceChildren();add(panel,'p','讀取中…');
  if(name==='1688 品控'){window.MuroQC(panel,api,api!==request&&!window.qcConnected);return}
  if(name==='訂製審核'){projects(panel,api,()=>ticket===seq);return}
  if(reload||!cache||Date.now()-cache.at>300000){
   loading??=api('selection').then(data=>cache={at:Date.now(),data}).finally(()=>loading=null)
  }
  Promise.resolve(loading||cache).then(({data:d})=>{
   if(ticket!==seq)return;
   panel.replaceChildren();
   if(sample)samples(panel,d);
   else if(name===tabs[0]){overview(panel,d);document.querySelector('#ops-products .pick-styles')?.refreshPlan?.(d)}
   else audience(panel,d,n=>{page=tabs[2];++seq;for(const b of nav.children)b.setAttribute('aria-pressed',String(b.textContent===page));const id=seq;projects(panel,api,()=>seq===id,n)});
   add(panel,'small','商品庫讀取時間　'+d.asof.slice(0,16).replace('T',' '));
  }).catch(()=>{if(ticket===seq)panel.textContent='商品庫暫時無法讀取。請確認本機數據服務後重新整理，仍可填寫日誌。'})
 }
 open(page)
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
 add(p,'small','尚缺已扣待上架，今日選中款數另計。');
 if(!aligned){
  add(p,'p','塑身明細待核對，暫停細分建議。請重新整理或查看商品庫。')
 }else{
  heading('塑身款式規劃',total('live')+' / '+total('target')+' 款');
  const reserve=a[1]-total('target');
  const note=add(p,'p','','plan-note');
  add(note,'b','本階段尚缺 '+total('gap')+' 款');
  add(note,'span',reserve>0?'其餘 '+reserve+' 款先保留':reserve<0?'目標不一致，請核對商品庫':'已分配全部目標');
  const pending=groups.flatMap(g=>[...g.unknown.live,...g.unknown.pending]);
  const shape=add(p,'div','','plan-table plan-shape');
  line(shape,['點分類看款式','目標','在售','待上','尚缺'],'plan-labels');
  for(const g of groups){
   const detail=add(shape,'details');
   const summary=add(detail,'summary');
   line(summary,[g.name,g.target,g.live,g.pending,g.gap]);
   const body=add(detail,'div','','cut-list');
   const unknown=g.unknown.live.concat(g.unknown.pending);
   if(!g.aligned)add(body,'small','商品庫目標已調整，細項分配待重核。');
   if(unknown.length)add(body,'p',unknown.join('、')+' 已計入總數，請先確認所屬款式。以下缺額合計先扣 '+unknown.length+' 款，最多補 '+g.gap+' 款。','cut-warn');
   line(body,['建議款式','目標','在售','待上','差額'],'plan-labels');
   for(const s of [...g.styles].sort((a,b)=>b.gap-a.gap)){
    const gap=s.target-s.live.length-s.pending.length;
    const row=line(body,[s.name,s.target,s.live.length,s.pending.length,gap<0?'超 '+(-gap):gap||'滿'],gap>0?'cut-open':'cut-full');
    const info=row.firstChild;
    add(info,'small',s.area+' · '+s.scene);
    if(s.target>1){
     const distinction={'AU1-bike':'薄網眼／無痕褲腳','AU1-high':'按支撐度區分','AU1-mid':'包臀／側臀修飾','AT1-warm':'按厚薄區分','AF1-short':'寬肩帶／細肩帶'};
     if(distinction[s.id])add(info,'small','建議區分 · '+distinction[s.id]);
    }
    if(s.live.length||s.pending.length)add(info,'small',s.live.concat(s.pending.map(k=>k+'（待上）')).join('、'),'cut-skus')
   }
  }
  add(p,'small','款式為試行分配，每個貨號只計一次。'+(pending.length?pending.join('、')+' 款式待確認。':''));
 }
 const details=add(p,'details');add(details,'summary',d.month+' 優先檢視 · '+d.review+' 款');add(details,'p',d.codes.join('、')||'請查看商品庫月檢');
 const similar=(d.groups||[]).filter(([,rows])=>rows.length>1);
 if(similar.length){
  const box=add(p,'details');add(box,'summary','相似款比對 · '+similar.length+' 組');
  for(const [name,rows] of similar){
   add(box,'b',name);for(const [sku,n,u,tags] of rows)add(box,'small',sku+' ／ '+(n==null?'資料待補':n+' 場 · '+u+' 件')+' ／ '+tags)
  }
 }
 const check=add(p,'details');add(check,'summary','拿樣前檢查');
 for(const t of ['有買家詢問或試穿紀錄','和現有貨號有明確差異','含運費與退貨後仍達毛利標準']){
  const label=add(check,'label'),c=add(label,'input');c.type='checkbox';c.style.cssText='display:inline;width:auto;margin-right:7px';label.append(t)
 }
}
function pickStyles(grid,previous){
 const count=grid.querySelector('[name=pick0]');
 const panel=add(grid,'div','','pick-styles');
 grid.querySelector('.merch-picks').after(panel);
 const selected=[...(previous?.styles||[])];
 let data=cache?.data;
 function draw(){
  const n=Math.min(999,Math.max(0,Math.floor(Number(count.value)||0)));
  panel.replaceChildren();panel.hidden=!n;
  if(!n)return;
  add(panel,'small','塑身每款選一個主款式，避免重複。');
  const groups=data?.shape||[];
  const fields=[];
  const warn=add(panel,'small');
  function check(){
   const choice=fields.map(f=>f.value).filter(Boolean),warnings=[];
   for(const g of groups){
    const used=g.styles.reduce((k,s)=>k+choice.filter(v=>v===s.name).length,0);
    if(used>g.gap)warnings.push(g.name+' 超出階段缺口');
    for(const s of g.styles){
     const picks=choice.filter(v=>v===s.name).length;
     if(picks>s.gap)warnings.push(s.name+' 已滿或重複，請先比對 '+s.live.concat(s.pending).join('、'));
    }
   }
   warn.textContent=warnings.join('；');warn.className='cut-warn';warn.hidden=!warnings.length;
  }
  for(let i=0;i<n;i++){
   const label=add(panel,'label','第 '+(i+1)+' 款');
   const f=add(label,groups.length?'select':'input');fields.push(f);
   if(groups.length){
    f.add(new Option('請選款式',''));
    for(const g of groups){
     const opt=add(f,'optgroup');opt.label=g.name+' · 缺 '+g.gap;
     for(const s of g.styles)opt.append(new Option(s.name+' ／ '+(s.gap?'差 '+s.gap:'已滿'),s.name))
    }
    if(selected[i]&&![...f.options].some(o=>o.value===selected[i]))f.add(new Option(selected[i],selected[i]))
   }else{f.maxLength=40;f.placeholder='請填主款式'}
   f.value=selected[i]||'';
   f.oninput=()=>{selected[i]=f.value;check()};
  }
  check()
 }
 panel.refreshPlan=d=>{data=d;draw()};count.addEventListener('input',draw);draw();
 (loading||Promise.resolve(cache)).then(r=>{if(r?.data&&panel.isConnected){data=r.data;draw()}}).catch(()=>{})
}
window.MuroPickStyles=pickStyles;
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
