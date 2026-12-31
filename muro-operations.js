/* Operations responsibility split, preserving the existing assistant role ID and log schema. */
(()=>{
'use strict';
if(typeof account==='undefined'||typeof renderAssistantFields!=='function'||window.MuroOps)return;
const selectionOwner=!!account.admin&&(account.same('思維')||account.same('思维'));
const own=(person)=>selectionOwner&&(account.same(person)||account.same(personName(person)));
const selectionPerson=person=>['思維','思维'].some(n=>[person,personName(person)].some(v=>String(v||'').normalize('NFKC').trim()===n))||own(person);
let mode='operations';
const staffName=(person)=>['曉惠','曉慧'].some(n=>String(person||'').normalize('NFKC').trim()===n||String(personName(person)||'').normalize('NFKC').trim()===n);
const canStaff=person=>staffName(person)&&(account.admin||account.same('曉惠'));
window.MuroOps=Object.freeze({own,canStaff,matches:r=>!own(r.person)||(mode==='samples')===(r.session==='樣品')});
const tasks=[
 ['打包出貨','出貨：今日應處理的訂單已完成／無待出貨'],
 ['上架商品','商品上架：今日應上架或更新的商品已完成／無待上架'],
 ['客服售後','客服：今日訊息與售後已處理，未結案已記錄']
];
const originalFields=renderAssistantFields,originalDaily=dailyWork,originalForm=renderLogForm,originalPeople=setRolePeople;
roles.assistant='運營';
if(typeof renderImprovement==='function'){
 const oldImprovement=renderImprovement;
 renderImprovement=function(...args){if(role==='assistant'&&own($('#person').value)){$('#ai-improvement').hidden=true;return}return oldImprovement(...args)};
}
const tab=document.getElementById('assistant-tab');if(tab)tab.textContent='運營';
function el(root,tag,text){const n=document.createElement(tag);if(text!=null)n.textContent=text;root.append(n);return n}
renderAssistantFields=function(fields,item){
 const person=$('#person').value;
 if(own(person)){
  originalFields(fields,item);
  const sample=mode==='samples',grid=fields.querySelector('#ops-products');
  const check=grid.querySelector('[name=sampleCheck]');
  if(sample){
   grid.replaceChildren(check.closest('.merch-head'));
   const note=el(grid,'textarea');note.name='productNotes';note.maxLength=500;
   note.placeholder='貨號、試播結果、留退決定或下次追蹤日期';note.value=item?.productNotes||'';
  }else{
   check.closest('.merch-head').remove();
  }
  return
 }
 fields.replaceChildren();
 if(!canStaff(person)){el(fields,'p','今日運營執行工作由曉惠負責。請使用指定人員帳號。');return}
 const intro=el(fields,'p','負責人：曉惠 · 出貨、商品上架與客服售後。');intro.className='muted';
 const shipping=el(fields,'p');const a=el(shipping,'a','前往每日出貨流程 ↗');a.href='shipping.html';
 const hint=el(fields,'small','出貨明細仍在原出貨流程記錄；此處只確認今日工作的完成狀態。');hint.className='muted';
 const group=checklist(fields,'今日例行工作','completed',tasks,Array.isArray(item?.completed)?item.completed:[]);
 const status=el(group,'small','');status.id='muro-ops-save-status';status.className='muted';status.setAttribute('role','status');status.hidden=true;
 group.addEventListener('change',event=>{
  if(event.target.name!=='completed'||role!=='assistant'||!canStaff($('#person').value))return;
  // Reuse the existing validated journal submit and sync path for each checkbox.
  $('#message').textContent='';
  if(typeof log.requestSubmit==='function')log.requestSubmit();
  else log.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
  const currentStatus=document.getElementById('muro-ops-save-status');
  if(currentStatus){
   currentStatus.textContent=$('#message').textContent||'尚未儲存，請確認日期或同步狀態。';
   currentStatus.hidden=false;
  }
 });
};
assistantLogValues=function(form,values,person){
 if(own(person)){
  if(mode==='samples'){
   values.session='樣品';
   values.merch={kind:'samples',checked:form.has('sampleCheck'),counts:Array(5).fill(null)};
   delete values.sampleCheck;
   return values.merch.checked||values.productNotes?'':'請填寫樣品追蹤內容或勾選已核對。';
  }
  return '選品由商品庫自動更新。';
 }
 if(!canStaff(person))return '運營工作請由曉惠或管理者處理。';
 const selected=form.getAll('completed').filter(x=>tasks.some(t=>t[0]===x));delete values.completed;
 // Keep historical completion keys and selection records when editing old logs.
 const prior=editingLog?read().logs[editingLog]:null;
 const legacy=(Array.isArray(prior?.completed)?prior.completed:[]).filter(x=>!tasks.some(t=>t[0]===x));
 values.completed=[...new Set([...legacy,...selected])];
 if(!selected.length&&!editingLog)return '請勾選已完成的工作。';
 return '';
};
dailyWork=function(data,person,workRole,date){
 if(workRole!=='assistant'||!staffName(person)||date!==today())return originalDaily(data,person,workRole,date);
 const rows=Object.values(data.logs).filter(r=>r.person===person&&r.date===date&&r.role==='assistant');
 const completed=new Set(rows.flatMap(r=>Array.isArray(r.completed)?r.completed:[]));
 const done=tasks.every(t=>completed.has(t[0]));
 return {recorded:rows.length>0,done,tasks:tasks.map(([id])=>id+'：'+(completed.has(id)?'已完成':'待完成'))};
};
renderLogForm=function(item){
 originalForm(item);
 const owner=role==='assistant'&&own($('#person').value);
 let board=document.getElementById('selection-board');
 if(board&&(!owner||board.dataset.mode!==mode)){board.remove();board=null}
 if(owner&&!board){
  board=document.createElement('div');board.id='selection-board';board.dataset.mode=mode;
  log.before(board);window.MuroSelection?.(board,mode==='samples');
 }
 const save=log.querySelector('button[type=submit]');
 const isStaff=role==='assistant'&&canStaff($('#person').value);
 const auto=owner&&mode==='selection';
 save.hidden=isStaff||auto;save.style.display=isStaff||auto?'none':'';
 if(role!=='assistant')return;
 const person=$('#person').value;
 const isOwner=own(person);
 if(log.elements.date.value===today())$('#log-title').textContent=isOwner?(mode==='samples'?'樣品工作 · ':'選品工作 · ')+account.name:'運營工作 · '+personName(person);
 save.textContent=isOwner?'儲存樣品紀錄':'儲存運營紀錄';save.disabled=auto||(!isOwner&&!isStaff);
};
// Keep the existing assistant role and persisted log schema for cloud compatibility.
setRolePeople=function(current){
 if(role!=='assistant'||!account.admin)return originalPeople(current);
 const entries=selectionOwner&&mode!=='operations'?[myEntry('assistant')]:peopleFor('assistant').filter(([id,label])=>staffName(id)||staffName(label));
 options($('#person'),entries,entries[0]?.[0]);
 $('#choose-person').hidden=entries.length===1;
 $('#single-person').hidden=entries.length!==1;
 $('#single-person').textContent=entries.length===1?'填寫人員｜'+entries[0][1]:'';
 if(!entries.length)options($('#person'),[['','尚無此職務人員']]);
 $('button[type=submit]',log).disabled=!entries.length;
 selectPerson();
};
// A dedicated visual tab for each responsibility without registering a new server role.
if(selectionOwner&&tab&&!tab.disabled){
 const nav=tab.parentElement;
 const makeTab=(id,text)=>{const b=document.createElement('button');b.id=id;b.type='button';b.textContent=text;b.setAttribute('aria-pressed','false');nav.insertBefore(b,tab);return b};
 const operations=makeTab('operations-tab','運營'),selection=makeTab('selection-tab','選品'),samples=makeTab('samples-tab','樣品');
 tab.hidden=true;tab.style.display='none';
 const sync=()=>{
  const active=tab.getAttribute('aria-pressed')==='true';
  for(const [b,name] of [[operations,'operations'],[selection,'selection'],[samples,'samples']]){
   const flag=String(active&&mode===name);
   if(b.getAttribute('aria-pressed')!==flag)b.setAttribute('aria-pressed',flag);
  }
 };
 const switchMode=next=>{
  if(tab.getAttribute('aria-pressed')==='true'&&mode===next)return;
  if(log.dataset.dirty==='1'&&!confirm('目前紀錄尚未儲存，確定要切換嗎？'))return;
  mode=next;
  if(tab.getAttribute('aria-pressed')!=='true')tab.click();
  if(tab.getAttribute('aria-pressed')==='true')setRolePeople();
  sync();window.refreshOps?.();
 };
 operations.onclick=()=>switchMode('operations');selection.onclick=()=>switchMode('selection');samples.onclick=()=>switchMode('samples');
 nav.addEventListener('click',sync);
 new MutationObserver(sync).observe(tab,{attributes:true,attributeFilter:['aria-pressed']});
 sync();
 window.MuroAlerts?.start();
 const landing=new URLSearchParams(location.search).get('open');
 if(['selection','qc','trial'].includes(landing)){
  switchMode('selection');
  if(landing==='qc')document.querySelector('#selection-board [data-page="1688 品控"]')?.click();
  if(landing==='trial')document.querySelector('#selection-board [data-page="試穿審核"]')?.click();
 }
}
if(!selectionOwner&&tab){
 const nav=tab.parentElement,main=nav.closest('main'),b=document.createElement('button'),zone=document.createElement('section');
 b.type='button';b.id='selection-tab';b.textContent='選品';b.setAttribute('aria-pressed','false');nav.append(b);
 zone.id='pool-zone';zone.hidden=true;nav.after(zone);
 nav.addEventListener('click',e=>{
  const active=e.target.closest('button')===b;
  if(!active&&zone.hidden)return;
  main.classList.toggle('pool-visible',active);zone.hidden=!active;b.setAttribute('aria-pressed',String(active));
  zone.replaceChildren();if(active)window.MuroSelection(zone)
 },true);
 if(new URLSearchParams(location.search).get('open')==='selection')b.click()
}
// Separate the manager's existing selection logs from operational history without moving data.
if(account.admin){
 const originalManager=renderManager,opsList=$('#assistant-logs');
 const holder=opsList?.closest('section');
 if(holder){
  holder.querySelector('h2').textContent='運營紀錄與待交接';
  const section=document.createElement('section');el(section,'h2','選品紀錄');const selectionList=el(section,'div');selectionList.id='selection-logs';holder.after(section);const sampleSection=document.createElement('section');el(sampleSection,'h2','樣品紀錄');const sampleList=el(sampleSection,'div');sampleList.id='sample-logs';section.after(sampleSection);
  renderManager=function(...args){
   originalManager(...args);
   const person=$('#filter-person').value,date=$('#filter-date').value;
   const items=newest(read().logs).filter(item=>item.role==='assistant'&&(!person||item.person===person)&&(!date||item.date===date));
   const show=(target,rows)=>list(target,rows,'目前沒有符合條件的紀錄。',(parent,item)=>logCard(parent,item,true));
   show(opsList,items.filter(item=>!selectionPerson(item.person)));
   const mine=items.filter(item=>selectionPerson(item.person));show(selectionList,mine.filter(r=>r.session!=='樣品'));show(sampleList,mine.filter(r=>r.session==='樣品'||r.merch?.checked));
  };
  $('#filter-person').onchange=$('#filter-date').onchange=renderManager;
  if(!$('#manager').hidden)renderManager();
 }
}
if(role==='assistant'&&!$('#staff').hidden){setRolePeople($('#person').value);renderStaffLists(false)}
})();
