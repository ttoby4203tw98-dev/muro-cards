/**
 * MURO inline quiz administration, v1.
 * Deploy into the EXISTING daily quiz Apps Script project (not a separate project)
 * so that this handler and the employee answer handler share a script lock.
 * Integration, immediately after doPost parses its JSON and BEFORE any existing lock:
 *   if (body.action === 'muroQuizAdminV1') return muroQuizAdminV1Route(body);
 * Configure Script Properties MURO_QUIZ_SHEET_ID and MURO_APPROVAL_URL with the
 * existing private quiz spreadsheet ID and the existing approval web app /exec URL.
 * No credentials, private spreadsheet ID, or employee data belong in this source file.
 * Employee answers must use the same script lock before reading/writing the question.
 * Verify this in the existing handler before deploying. This code does not redeem cash.
 */
const MURO_QA_PROTOCOL_='muroQuizAdminV1';
const MURO_QA_TOPICS_=['塑身知識','面料材質','尺寸版型','直播實戰','洗護售後'];
function muroQuizAdminV1Route(body){
 let lock=null;
 try{
  if(!body||body.action!==MURO_QA_PROTOCOL_||typeof body.session!=='string'||!body.session||body.session.length>1024)throw Error('auth');
  const props=PropertiesService.getScriptProperties();
  const sheetId=props.getProperty('MURO_QUIZ_SHEET_ID'),approval=props.getProperty('MURO_APPROVAL_URL');
  if(!sheetId||!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(approval||''))throw Error('config');
  const res=UrlFetchApp.fetch(approval,{method:'post',contentType:'text/plain;charset=utf-8',payload:JSON.stringify({op:'me',session:body.session}),muteHttpExceptions:true});
  if(res.getResponseCode()!==200)throw Error('auth');
  let identity;try{identity=JSON.parse(res.getContentText())}catch{throw Error('auth')}
  if(identity.error||identity.expired||identity.me?.state!=='active'||identity.me.admin!==true)throw Error('auth');
  if(!['read','save'].includes(body.mode)||!muroQaDate_(body.date)||body.date!==muroQaDate_(body.date))throw Error('invalid');
  const date=body.date,today=Utilities.formatDate(new Date(),'Asia/Taipei','yyyy-MM-dd');
  lock=LockService.getScriptLock();if(!lock.tryLock(10000))throw Error('busy');
  const ss=SpreadsheetApp.openById(sheetId),bank=ss.getSheetByName('每日題庫'),log=ss.getSheetByName('答題紀錄');
  if(!bank||!log)throw Error('config');
  const expectedBank=['日期','題號','主題','題目','選項 A','選項 B','正解','解析','匿名依據'];
  const expectedLog=['日期','打卡代號','題號','作答','答對','時間','題目','解析','主題'];
  if(bank.getRange(1,1,1,9).getDisplayValues()[0].some((v,i)=>v!==expectedBank[i])||log.getRange(1,1,1,9).getDisplayValues()[0].some((v,i)=>v!==expectedLog[i]))throw Error('config');
  let questions=muroQaRows_(bank),answers=muroQaRows_(log);
  if(body.mode==='save'){
   const number=Number(body.number);
   if(![1,2].includes(number)||date<today)throw Error('locked');
   const candidates=questions.filter(r=>muroQaDate_(r.values[0])===date&&Number(r.values[1])===number);
   if(candidates.length>1)throw Error('duplicate');
   if(answers.some(r=>muroQaDate_(r.values[0])===date&&Number(r.values[2])===number))throw Error('locked');
   const current=candidates[0],rev=current?muroQaRevision_(current.values):'missing';
   if(body.revision!==rev)throw Error('changed');
   const q=body.question||{},keys=['topic','title','a','b','answer','why','basis'];
   const values=keys.map(k=>{const v=q[k];if(typeof v!=='string'||!v.trim()||v.trim().length>500||/^[=+@-]/.test(v.trim()))throw Error('invalid');return v.trim()});
   if(!MURO_QA_TOPICS_.includes(values[0])||!['A','B'].includes(values[4])||values[2]===values[3])throw Error('invalid');
   if(current)bank.getRange(current.row,3,1,7).setValues([values]);
   else{const row=bank.getLastRow()+1;if(row>bank.getMaxRows())bank.insertRowsAfter(bank.getMaxRows(),1);bank.getRange(row,1,1,9).setNumberFormat('@').setValues([[date,String(number),...values]])}
   SpreadsheetApp.flush();questions=muroQaRows_(bank);answers=muroQaRows_(log);
  }
  const data=muroQaRead_(date,today,questions,answers);
  return muroQaJson_({api:MURO_QA_PROTOCOL_,ok:true,date,...data});
 }catch(e){
  const codes=['auth','config','invalid','busy','locked','duplicate','changed'];
  return muroQaJson_({api:MURO_QA_PROTOCOL_,ok:false,error:codes.includes(e.message)?e.message:'server'});
 }finally{if(lock&&lock.hasLock())lock.releaseLock()}
}
function muroQaJson_(value){return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON)}
function muroQaDate_(value){
 const m=String(value||'').trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);if(!m)return '';
 const [y,mo,d]=m.slice(1).map(Number),dt=new Date(Date.UTC(y,mo-1,d));
 if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return '';
 return String(y).padStart(4,'0')+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0');
}
function muroQaRows_(sheet){const n=sheet.getLastRow()-1;return n>0?sheet.getRange(2,1,n,9).getDisplayValues().map((values,i)=>({row:i+2,values})):[]}
function muroQaRevision_(v){return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(v))).replace(/=+$/,'')}
function muroQaRead_(date,today,questions,answers){
 const q=[1,2].map(number=>{
  const candidates=questions.filter(r=>muroQaDate_(r.values[0])===date&&Number(r.values[1])===number);
  if(candidates.length>1)throw Error('duplicate');
  const locked=date<today||answers.some(r=>muroQaDate_(r.values[0])===date&&Number(r.values[2])===number);
  if(!candidates.length)return {number,exists:false,locked,revision:'missing',topic:'直播實戰',title:'',a:'',b:'',answer:'',why:'',basis:''};
  const r=candidates[0],[_,__,topic,title,a,b,answer,why,basis]=r.values;
  return {number,exists:true,locked,revision:muroQaRevision_(r.values),topic,title,a,b,answer,why,basis}
 });
 const seen=new Set(),byMember=new Map();
 for(const r of answers){
  const [rawDay,rawId,rawNumber,choice,right,time,title]=r.values,day=muroQaDate_(rawDay),id=String(rawId||'').trim(),number=Number(rawNumber);
  if(!day||!id||![1,2].includes(number)||!['A','B'].includes(choice)||!['0','1'].includes(String(right)))continue;
  const key=JSON.stringify([day,id,number]);if(seen.has(key))continue;seen.add(key);
  if(!byMember.has(id))byMember.set(id,{id,name:id,points:0,answered:0,correct:0,answers:[]});
  const member=byMember.get(id),correct=String(right)==='1';if(correct)member.points++;
  if(day===date){member.answered++;if(correct)member.correct++;member.answers.push({number,title,choice,right:correct,time})}
 }
 const members=[...byMember.values()].sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name,'zh-Hant'));
 for(const m of members)m.answers.sort((a,b)=>a.number-b.number);
 return {questions:q,members};
}
