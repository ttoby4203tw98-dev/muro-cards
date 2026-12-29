(()=>{
 const kinds=['尺寸不合','版型或穿著感受','商品瑕疵','與商品描述不符','出錯貨／漏件','物流配送','退換貨流程','其他'];
 const jobs={host:'主播',control:'中控',manager:'主管',all:'全體'};
 const el=(root,tag,text='',cls='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;root.append(n);return n};
 const action=(root,title,fn,cls='')=>{const b=el(root,'button',title,cls);b.type='button';b.onclick=fn;return b};
 const norm=s=>s.normalize('NFKC').toLowerCase().trim();
 const all=()=>Object.values(read().logs).filter(v=>v.role==='aftercare'||v.role==='support').sort((a,b)=>b.updated.localeCompare(a.updated));
 const person=()=>$('#person').value;
 const owners=r=>account.admin||r.person===person();
 const ops=el(document.body,'section','','ops');ops.id='ops-journal';ops.hidden=true;
 $('#person-bar').after(ops);
 const inbox=el(document.body,'section','','ops incoming');inbox.id='ops-inbox';inbox.hidden=true;$('#staff').before(inbox);
 const dialog=el(document.body,'dialog','','ops');dialog.id='ops-dialog';
 const desk=el(ops,'div');desk.id='ops-products';
 const ownerLine=el(desk,'h2','商品工作');
 const shortcuts=el(desk,'nav');shortcuts.setAttribute('aria-label','Google 商品庫');
 shortcuts.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;position:static;padding:0;background:none;margin-bottom:10px';
 for(const [label,hint,gid] of [['選品總覽','看缺口',1117248827],['直播樣品','看待講與退樣',2067511640],['深圳現貨','盤點庫存',1708956500]]){
  const link=el(shortcuts,'a');link.href='https://docs.google.com/spreadsheets/d/1WJcHeXKPIrPa95JcyditMIP1fNI-ot1GvJb096Ly-Qc/edit#gid='+gid;
  link.target='_blank';link.rel='noopener noreferrer';link.style.cssText='padding:12px 1px;border:1px solid #ead7dc;border-radius:12px;text-decoration:none;background:#fcf7f4;color:#562e41;text-align:center;font-size:14px';
  el(link,'b',label);el(link,'small',hint).style.cssText='display:block;font-size:12px;margin-top:4px;color:#785765';
 }
 const lastTask=el(desk,'p','','muted');lastTask.style.overflowWrap='anywhere';
 const noteBtn=action(desk,'記錄處理結果與交接',()=>{const field=$('#log [name=productNotes]');field?.focus();field?.scrollIntoView({block:'center'})});noteBtn.style.marginBottom='16px';
 function showDuty(){
  ownerLine.textContent='商品工作 · '+(account.admin&&account.same(personName(person()))?account.name+'代班':personName(person()));
  const last=newest(read().logs).find(row=>row.role==='assistant'&&row.handoff?.trim());
  lastTask.hidden=!last;lastTask.textContent=last?'最近交接 · '+last.date+' '+personName(last.person)+'　'+last.handoff:'';
 }
 const reminder=el(ops,'div','','ops-note');el(reminder,'b','出貨提醒　');el(reminder,'a','每日出貨流程').href='shipping.html';el(reminder,'span',' 在原入口操作，這裡不用再勾選。');
 const head=el(ops,'div','','ops-row');el(head,'h2','售後紀錄');action(head,'＋ 新增售後',()=>edit('aftercare'),'primary');
 const numbers=el(ops,'div','','ops-counts');
 const stats=el(ops,'details');el(stats,'summary','常見原因與重複售後帳號');const ranks=el(stats,'div','','ops-ranks');
 const filters=el(ops,'div','','ops-filters');
 const query=el(filters,'input');query.type='search';query.placeholder='搜尋客戶帳號、貨號或原因';query.setAttribute('aria-label',query.placeholder);
 const filter=el(filters,'select');filter.setAttribute('aria-label','售後篩選');options(filter,[['all','全部紀錄'],['today','今日新增'],['closed','今日結案'],['open','待跟進'],['done','已結案']]);
 const cases=el(ops,'div');let limit=6;
 const more=action(ops,'再顯示 10 筆',()=>{limit+=10;drawCases()});
 const hh=el(ops,'div','','ops-row ops-help');el(hh,'h2','請團隊協助');action(hh,'＋ 新增協助',()=>edit('support'));
 el(ops,'small','同步後會出現在對應職務的日誌上方。請勿填入客戶帳號或聯絡資料。','muted');
 const sent=el(ops,'div'),notice=el(ops,'p','','muted');notice.setAttribute('role','status');
 function edit(kind,row,origin){
  const support=kind==='support',who=row?.person||person(),date=row?.date||today();
  dialog.replaceChildren();const form=el(dialog,'form');
  el(form,'h2',(row?'編輯':'新增')+(support?'協助事項':'售後紀錄'));
  el(form,'p',date+'　'+personName(who),'muted');
  const field=(label,key,required=false,items=null,max=80)=>{
   const wrap=el(form,'label',label+(required?' *':''));
   const f=el(wrap,items?'select':max>100?'textarea':'input');f.name=key;f.required=required;
   if(items)options(f,items,row?.[key]||items[0][0]);else{f.value=row?.[key]||'';f.maxLength=max;f.autocomplete='off';if(required)f.pattern='.*\\S.*'}
   return f;
  };
  if(support){
   field('希望誰幫忙','target',true,Object.entries(jobs));
   const detail=field('需要協助的內容','detail',true,null,500);
   if(origin){
    detail.value=[origin.sku,origin.reason].filter(Boolean).join(' · ')+'，請協助';
    el(form,'small','已帶入貨號與原因，請補上希望同事做的事。','muted');
   }
   detail.placeholder='例如 2801 腰頭偏緊，請主播補充選碼建議。';
   el(form,'small','這段內容會顯示在同事的工作日誌，請勿填寫個資。','muted');
  }else{
   field('客戶帳號','buyer',true).placeholder='填平台帳號即可';
   field('售後原因','reason',true,[['','請選擇原因'],...kinds.map(k=>[k,k])]);
   field('商品貨號','sku');field('問題與處理紀錄','detail',false,null,600).placeholder='補充原因、目前處理方式及下一步';
  }
  field('進度','status',true,[['open',support?'待協助':'待跟進'],['done',support?'已完成':'已結案']]);
  const err=el(form,'p','','muted');err.setAttribute('role','alert');
  const foot=el(form,'div','','ops-row');action(foot,'取消',()=>dialog.close());el(foot,'button',support?'儲存協助事項':'儲存售後','primary').type='submit';
  form.onsubmit=e=>{
   e.preventDefault();
   const v=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
   if(support&&!v.detail||!support&&!v.buyer||v.reason==='其他'&&!v.detail){err.textContent='請補上必填內容，選擇其他時請說明原因。';return}
   if(origin&&v.detail===[origin.sku,origin.reason].filter(Boolean).join(' · ')+'，請協助'){err.textContent='請補充需要同事協助的內容。';return}
   if(support&&(origin?.session||row?.sourceCase))v.sourceCase=origin?.session||row.sourceCase;
   if(!support&&v.status==='done')v.closedDate=row?.status==='done'?(row.closedDate||''):today();
   const session=row?.session||crypto.randomUUID(),id=JSON.stringify([who,kind,date,'case',session]);
   if(!window.muroSession()||!account.can('assistant')||who!==person()&&!account.admin){err.textContent='登入身分已變更，請重新整理。';return}
   const ok=change(data=>{
    if(row&&row.updated!==data.logs[id]?.updated){err.textContent='這筆資料已有更新，請關閉後重新編輯。';return false}
    data.logs[id]={id,person:who,role:kind,date,shift:'case',session,...v,updated:new Date().toISOString()};
   },'已儲存，等待雲端同步。');
   if(ok){dialog.close();query.value='';filter.value='all';limit=6;render();notice.textContent='已儲存，等待雲端同步。';team?.sync()}
   else if(!err.textContent)err.textContent=$('#message').textContent;
  };
  dialog.showModal();
 }
 function closedToday(x){return x.status==='done'&&(x.closedDate===today()||!x.closedDate&&x.date===today())}
 function drawCases(){
  for(const b of numbers.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.filter===filter.value));
  const records=all();
  const q=norm(query.value);
  const rows=records.filter(x=>x.role==='aftercare'&&(filter.value==='all'||filter.value===x.status||filter.value==='today'&&x.date===today()||filter.value==='closed'&&closedToday(x))&&norm([x.buyer,x.sku,x.reason,x.detail].join(' ')).includes(q));
  if(filter.value==='open')rows.sort((a,b)=>a.date.localeCompare(b.date)||a.updated.localeCompare(b.updated));
  cases.replaceChildren();more.hidden=rows.length<=limit;
  if(!rows.length)el(cases,'p',q||filter.value!=='all'?'沒有符合的紀錄。':'尚無售後紀錄。','muted');
  for(const r of rows.slice(0,limit)){
   const tile=el(cases,'article'),h=el(tile,'div','','ops-row');el(h,'b',r.buyer+' · '+r.reason);el(h,'span',r.status==='done'?'已結案':'待跟進',r.status==='done'?'ops-ok':'ops-open');
   if(r.detail)el(tile,'p',r.detail);
   const foot=el(tile,'div','','ops-row');el(foot,'small',[r.date,personName(r.person),r.sku].filter(Boolean).join(' · '),'muted');
   if(r.closedDate)el(tile,'small','結案日期 '+r.closedDate,'muted');
   if(owners(r)){
    const buttons=el(tile,'div','','ops-row');
    action(buttons,'編輯售後',()=>edit('aftercare',r));
    const linked=records.find(x=>x.role==='support'&&x.sourceCase===r.session&&x.status==='open');
    if(linked)action(buttons,jobs[linked.target]+'協助中',()=>edit('support',linked));
    else if(r.status==='open')action(buttons,'請同事協助',()=>edit('support',null,r));
   }
  }
 }
 query.oninput=filter.onchange=()=>{limit=6;drawCases()};
 function rank(title,rows,key,min){
  const box=el(ranks,'div');el(box,'b',title);
  const counts=new Map();
  for(const r of rows){const k=norm(r[key]);counts.set(k,(counts.get(k)||0)+1)}
  const hits=[...counts].filter(([,n])=>n>=min).sort((a,b)=>b[1]-a[1]);
  if(!hits.length)el(box,'p','尚無符合紀錄','muted');
  for(const [k,n] of hits.slice(0,10))action(box,k+' · '+n+' 件',()=>{filter.value='all';query.value=k;drawCases()});
 }
 function render(){
  const page=document.querySelector('[data-page][aria-pressed=true]')?.dataset.page;
  ops.hidden=page!=='assistant'||!account.can('assistant');
  const rows=all(),requests=rows.filter(x=>x.role==='support');
  const mine=requests.filter(x=>x.status==='open'&&(x.target===page||x.target==='all')&&page!=='assistant');
  inbox.hidden=!mine.length;inbox.replaceChildren();
  if(mine.length){
   el(inbox,'h2','請你協助 · '+mine.length+' 件');
   for(const r of mine){el(inbox,'p',r.detail);el(inbox,'small',personName(r.person)+' · '+r.date+' · '+jobs[r.target],'muted')}
  }
  if(ops.hidden)return;showDuty();renderImprovement(read(),true);
  const list=rows.filter(x=>x.role==='aftercare'),day=list.filter(x=>x.date===today());
  numbers.replaceChildren();
  for(const [name,n,k] of [['今日新增',day.length,'today'],['今日結案',list.filter(closedToday).length,'closed'],['待跟進',list.filter(x=>x.status==='open').length,'open']]){
   const tile=action(numbers,'',()=>{filter.value=filter.value===k?'all':k;query.value='';limit=6;drawCases()});tile.dataset.filter=k;
   el(tile,'b',String(n));el(tile,'small',name)
  }
  ranks.replaceChildren();rank('常見原因',list,'reason',1);rank('重複售後帳號',list,'buyer',2);
  el(ranks,'small','依全部售後紀錄統計，各列前 10 名。重複次數僅供查詢，請搭配原因判斷。','muted');
  drawCases();sent.replaceChildren();
  if(!requests.some(r=>r.status!=='done'||r.date===today()))el(sent,'p','目前沒有協助事項。','muted');
  for(const r of requests.filter(r=>r.status!=='done'||r.date===today())){
   const tile=el(sent,'article');el(tile,'b',jobs[r.target]+' · '+(r.status==='done'?'已完成':'待協助')+' · '+r.date);el(tile,'p',r.detail);
   if(owners(r))action(tile,'編輯協助',()=>edit('support',r))
  }
  const pending=read().teamSync?.pending||{};
  notice.textContent=rows.some(r=>pending[JSON.stringify(['logs',r.id])])?'有變更等待同步，請留意頁面下方的同步狀態。':rows.length?'本機沒有待同步的售後或協助事項。':'';
 }
 window.refreshOps=render;
 document.querySelectorAll('[data-page],#person').forEach(t=>t.addEventListener(t.id==='person'?'change':'click',render));
 addEventListener('storage',e=>{if(e.key===key)render()});
 render();
})();

