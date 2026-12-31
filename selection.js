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
   else if(name===tabs[0])overview(panel,d);
   else audience(panel,d,n=>{page=tabs[2];++seq;for(const b of nav.children)b.setAttribute('aria-pressed',String(b.textContent===page));const id=seq;projects(panel,api,()=>seq===id,n)});
   add(panel,'small','商品庫讀取時間　'+d.asof.slice(0,16).replace('T',' '));
  }).catch(()=>{if(ticket===seq)panel.textContent='商品庫暫時無法讀取。請確認本機數據服務後重新整理，仍可填寫日誌。'})
 }
 open(page)
}
function overview(p,d){
 const sum=i=>d.categories.reduce((n,r)=>n+r[i],0);
 const groups=d.groups||[],similar=groups.filter(([,rows])=>rows.length>1);
 const all=groups.flatMap(([,rows])=>rows),review=all.filter(([,n,u])=>n>=3&&u<=1);
 const hero=add(p,'div','','sel-hero');
 add(hero,'small','塑身選品 ／ 先比較再拿樣');add(hero,'strong',all.length+' 款 · '+similar.length+' 組相似款');
 add(hero,'div','全店已上架 '+sum(2)+' 款　·　待上架 '+sum(3)+' 款');
 add(p,'h3','同一需求先選一款主推');
 add(p,'p','備選款要能說明適合誰，例如不同腰臀比例、支撐度或穿脫方式。只有顏色不同，優先併成規格。');
 if(review.length)add(p,'b','先複查 '+review.map(r=>r[0]).join('、'));
 add(p,'small','近 30 天講解至少 3 場、售出至多 1 件才列入複查。場次少先補測，缺資料不當零銷售。');
 for(const [title,rows] of groups){
  if(rows.length<2)continue;
  const box=add(p,'details');box.open=rows.length>=3;
  add(box,'summary',title+' ／ '+rows.length+' 款');
  for(const [sku,n,u,tags] of [...rows].sort((a,b)=>b[2]-a[2])){
   add(box,'b',sku+'　'+(n==null?'數據待補':n+' 場 · '+u+' 件'+(n<3?'　待補測':u<=1?'　複查':'')));
   add(box,'small',tags||'屬性待補')
  }
 }
 add(p,'small','依品類、腰高、款式和季節初篩。講解場次與售出件數不能代替曝光、退貨和毛利，請核對試穿差異後決定。');
 const check=add(p,'details');add(check,'summary','新品評估 · 是否值得拿樣？');
 const result=add(check,'p');
 const tests=['有實際詢問、退貨或試穿紀錄支持需求','已比較相近貨號，現款無法滿足','能說明適用身形及可量測的規格差異','已估算含運、退貨後的毛利並達店內標準'];
 const checks=tests.map(t=>{const label=add(check,'label'),c=add(label,'input');c.type='checkbox';c.style.cssText='display:inline;width:auto;margin-right:7px';label.append(t);return c});
 check.onchange=()=>{const i=checks.findIndex(c=>!c.checked);result.textContent=i<0?'可安排小量拿樣，品控通過後再評估上架。':'暫緩拿樣 · '+['先記錄需求','先試現款或整併','補規格差異','核算毛利'][i]};check.onchange();
 const config=add(p,'details');add(config,'summary','全店配置參考 · '+sum(2)+' / '+sum(1)+' 款');
 add(config,'small','每週上新 '+d.week+'。原配置差額不代表採購需求。');
 for(const [label,target,live,pending,gap] of d.categories){
  const row=add(config,'div','','sel-line');add(row,'b',label.slice(2));
  const middle=add(row,'div');add(middle,'span',live+' / '+target+(pending?'　待上 '+pending:''));
  const bar=add(middle,'progress');bar.max=target||1;bar.value=live;bar.setAttribute('aria-label',label);
  add(row,'b','差 '+gap)
 }
 add(config,'small','差額已扣待上架。選中款數另計。');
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
