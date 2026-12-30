/**
 * Private selection pool API. Add to existing work-log Apps Script project.
 * BEFORE existing doPost locks or writes, dispatch parsed body:
 * if (body.action === 'muroSelectionV1') return muroSelectionV1Route(body);
 * Script Properties: MURO_SELECTION_SHEET_ID (private owner-only selection workbook),
 * MURO_APPROVAL_URL (existing approval web app /exec).
 * Independently verifies each session. No token is stored or returned to clients.
 */
const MURO_SP_API_='muroSelectionV1';
const MURO_SP_HEAD_=['ID','版本','選品資料 JSON'];
const MURO_SP_STAGES_={
 pool:['待審核','研究中','不採用'],
 market:['尋找貨源','已叫樣品','樣品到貨','團隊試用','確認採用','暫緩','不採用'],
 custom:['需求規劃','尋找工廠','規格確認','打樣中','樣品到貨','團隊試用','修改打樣','確認量產','暫緩','不採用']
};
function muroSpText_(v,max,required){
 if(typeof v!=='string')throw Error('invalid');
 v=v.trim();
 if((required&&!v)||v.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v))throw Error('invalid');
 return v;
}
function muroSpUrl_(v){
 v=muroSpText_(v,1200,false);
 if(v&&!/^https?:\/\/[a-z0-9][a-z0-9.-]*(?::\d{1,5})?(?:[/?#][^\s]*)?$/i.test(v))throw Error('invalid');
 return v;
}
function muroSpIdentity_(body,props){
 if(typeof body.session!=='string'||!body.session||body.session.length>1024)throw Error('auth');
 const approval=props.getProperty('MURO_APPROVAL_URL');
 if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(approval||''))throw Error('config');
 const res=UrlFetchApp.fetch(approval,{method:'post',contentType:'text/plain;charset=utf-8',payload:JSON.stringify({op:'me',session:body.session}),muteHttpExceptions:true});
 if(res.getResponseCode()!==200)throw Error('auth');
 let reply;try{reply=JSON.parse(res.getContentText())}catch{throw Error('auth')}
 const m=reply.me;
 if(reply.error||reply.expired||m?.state!=='active'||typeof m.id!=='string'||!m.id||typeof m.name!=='string'||!m.name.trim())throw Error('auth');
 // Do not give shared accounts management rights, even if an operator name is supplied.
 const owner=m.admin===true&&['思維','思维'].includes(m.name.normalize('NFKC').trim())&&String(m.email||'').toLowerCase()!=='murohouse2000@gmail.com';
 return {id:m.id,name:m.name,owner};
}
function muroSpSheet_(props,owner){
 const id=props.getProperty('MURO_SELECTION_SHEET_ID');if(!id)throw Error('config');
 const book=SpreadsheetApp.openById(id);let sh=book.getSheetByName('MURO 選品池');
 if(!sh){
  if(!owner)throw Error('config');
  sh=book.insertSheet('MURO 選品池');sh.getRange(1,1,1,3).setValues([MURO_SP_HEAD_]);sh.setFrozenRows(1);
 }
 if(sh.getRange(1,1,1,3).getDisplayValues()[0].some((v,i)=>v!==MURO_SP_HEAD_[i]))throw Error('config');
 return sh;
}
function muroSpRows_(sh){
 const n=sh.getLastRow()-1;if(n<1)return [];
 if(n>3000)throw Error('capacity');
 const ids=new Set();
 return sh.getRange(2,1,n,3).getDisplayValues().map(([id,rev,raw],i)=>{
  let item;try{item=JSON.parse(raw)}catch{throw Error('config')}
  if(!item||id!==item.id||Number(rev)!==item.rev||ids.has(id)||!Array.isArray(item.history))throw Error('config');
  ids.add(id);return {row:i+2,item};
 });
}
function muroSpWrite_(sh,row,item){
 if(row>sh.getMaxRows())sh.insertRowsAfter(sh.getMaxRows(),1);
 // JSON begins with {, ID is server-validated UUID; no formula injection.
 const value=JSON.stringify(item);if(value.length>42000)throw Error('capacity');
 sh.getRange(row,1,1,3).setNumberFormat('@').setValues([[item.id,String(item.rev),value]]);
 SpreadsheetApp.flush();
}
function muroSpPublic_(item){
 // Keep stable private approval ID on the server for idempotency and authorship.
 const {authorId,...rest}=item;return rest;
}
function muroSelectionV1Route(body){
 let lock=null;
 const json=x=>ContentService.createTextOutput(JSON.stringify({api:MURO_SP_API_,...x})).setMimeType(ContentService.MimeType.JSON);
 try{
  if(!body||body.action!==MURO_SP_API_||!['list','create','update'].includes(body.mode))throw Error('invalid');
  const props=PropertiesService.getScriptProperties(),me=muroSpIdentity_(body,props);
  if(body.mode==='update'&&!me.owner)throw Error('forbidden');
  lock=LockService.getScriptLock();if(!lock.tryLock(10000))throw Error('busy');
  const sh=muroSpSheet_(props,me.owner),rows=muroSpRows_(sh),now=new Date().toISOString();
  if(body.mode==='list')return json({ok:true,owner:me.owner,viewer:me.name,items:rows.map(r=>muroSpPublic_(r.item)).reverse()});
  const id=body.id;
  if(typeof id!=='string'||!/^([a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i.test(id))throw Error('invalid');
  const current=rows.find(r=>r.item.id===id);
  const p=body.item||{};
  if(body.mode==='create'){
   if(current){if(current.item.authorId!==me.id)throw Error('conflict');return json({ok:true,owner:me.owner,item:muroSpPublic_(current.item)})}
   if(rows.length>=3000)throw Error('capacity');
   const origin=me.owner&&p.origin==='plan'?'plan':'recommendation';
   const route=origin==='plan'?p.route:'pool';
   if(!Object.hasOwn(MURO_SP_STAGES_,route)||origin==='plan'&&route==='pool')throw Error('invalid');
   const item={id,rev:1,authorId:me.id,author:me.name,origin,route,stage:MURO_SP_STAGES_[route][0],
    title:muroSpText_(p.title,120,true),category:muroSpText_(p.category,50,true),audience:muroSpText_(p.audience,500,true),
    link:muroSpUrl_(p.link),note:muroSpText_(p.note,500,false),next:'',sample:'',sampleLink:'',updated:now,created:now,
    history:[{at:now,by:me.name,route,stage:MURO_SP_STAGES_[route][0],note:origin==='plan'?'建立產品規劃':'提交推薦'}]};
   muroSpWrite_(sh,sh.getLastRow()+1,item);return json({ok:true,owner:me.owner,item:muroSpPublic_(item)});
  }
  if(!current)throw Error('missing');
  const old=current.item;if(!Number.isInteger(body.rev)||body.rev!==old.rev)throw Error('conflict');
  const route=p.route,stage=p.stage;
  if(!Object.hasOwn(MURO_SP_STAGES_,route)||!MURO_SP_STAGES_[route].includes(stage)||old.origin==='plan'&&route==='pool')throw Error('invalid');
  const note=muroSpText_(p.progress,500,true);
  if(old.history.length>=100)throw Error('capacity');
  const item={...old,rev:old.rev+1,route,stage,next:muroSpText_(p.next,500,false),sample:muroSpText_(p.sample,500,false),sampleLink:muroSpUrl_(p.sampleLink||''),updated:now,
    history:[...old.history,{at:now,by:me.name,route,stage,note}]};
  muroSpWrite_(sh,current.row,item);return json({ok:true,owner:me.owner,item:muroSpPublic_(item)});
 }catch(e){
  const safe=['invalid','auth','config','forbidden','busy','capacity','conflict','missing'];
  return json({ok:false,error:safe.includes(e.message)?e.message:'server'});
 }finally{if(lock&&lock.hasLock())lock.releaseLock()}
}
