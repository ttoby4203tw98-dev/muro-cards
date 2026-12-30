/* Operations responsibility split, preserving the existing assistant role ID and log schema. */
(()=>{
'use strict';
if(typeof account==='undefined'||typeof renderAssistantFields!=='function'||window.MuroOps)return;
const own=(person)=>!!account.admin&&account.same('思維')&&(account.same(person)||account.same(personName(person)));
const staffName=(person)=>['曉惠','曉慧'].some(n=>String(person||'').normalize('NFKC').trim()===n||String(personName(person)||'').normalize('NFKC').trim()===n);
const canStaff=person=>staffName(person)&&(account.admin||account.same('曉惠'));
window.MuroOps=Object.freeze({own,canStaff});
const tasks=[
 ['打包出貨','出貨：今日應處理的訂單已完成／無待出貨'],
 ['上架商品','商品上架：今日應上架或更新的商品已完成／無待上架'],
 ['客服售後','客服：今日訊息與售後已處理，未結案已記錄']
];
const originalFields=renderAssistantFields,originalValues=assistantLogValues,originalDaily=dailyWork,originalForm=renderLogForm,originalPeople=setRolePeople;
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
  const title=el(fields,'p','選品由管理者負責；出貨、商品上架與客服由曉惠處理。');title.className='muted';fields.prepend(title);return
 }
 fields.replaceChildren();
 if(!canStaff(person)){el(fields,'p','今日運營執行工作由曉惠負責。請使用指定人員帳號。');return}
 const intro=el(fields,'p','負責人：曉惠 · 選品由主管負責。');intro.className='muted';
 const shipping=el(fields,'p');const a=el(shipping,'a','前往每日出貨流程 ↗');a.href='shipping.html';
 const hint=el(fields,'small','出貨明細仍在原出貨流程記錄；此處只確認今日工作的完成狀態。');hint.className='muted';
 checklist(fields,'今日例行工作','completed',tasks,Array.isArray(item?.completed)?item.completed:[]);
 addField(fields,['productNotes','上架商品／工作備註','記錄今日上架或更新的商品、未完成原因。'],item?.productNotes);
 addField(fields,['handoff','待交接事項','未完成的出貨、客服或其他需追蹤事項。'],item?.handoff);
};
assistantLogValues=function(form,values,person){
 if(own(person))return originalValues(form,values,person);
 if(!canStaff(person))return '運營工作請由曉惠或管理者處理。';
 const selected=form.getAll('completed').filter(x=>tasks.some(t=>t[0]===x));delete values.completed;
 // Keep historical completion keys and selection records when editing old logs.
 const prior=editingLog?read().logs[editingLog]:null;
 const legacy=(Array.isArray(prior?.completed)?prior.completed:[]).filter(x=>!tasks.some(t=>t[0]===x));
 values.completed=[...new Set([...legacy,...selected])];
 if(!selected.length&&!values.productNotes&&!values.handoff&&!editingLog)return '請勾選已完成的工作，或填寫未完成／待交接事項。';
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
 if(role!=='assistant')return;
 const person=$('#person').value;
 const isOwner=own(person),isStaff=canStaff(person);
 if(log.elements.date.value===today())$('#log-title').textContent=isOwner?'選品工作 · '+account.name:'運營工作 · '+personName(person);
 const save=log.querySelector('button[type=submit]');save.textContent=isOwner?'儲存選品紀錄':'儲存運營紀錄';save.disabled=!isOwner&&!isStaff;
};
setRolePeople=function(current){
 originalPeople(current);
 if(role!=='assistant'||!account.admin)return;
 for(const opt of $('#person').options){
  if(own(opt.value))opt.textContent=account.name+'（選品）';
  else if(staffName(opt.value))opt.textContent='曉惠（運營執行）';
 }
};
if(role==='assistant'&&!$('#staff').hidden){setRolePeople($('#person').value);renderStaffLists(false)}
})();
