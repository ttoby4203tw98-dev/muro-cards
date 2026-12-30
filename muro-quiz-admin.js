(()=>{
'use strict';
const endpoint='https://script.google.com/macros/s/AKfycbxjj5EISnh_bW_dM0-X38v8A07OlrSvYDAAOihZHEmLOBLEboc4t9k2Lt-h80ILODQyiA/exec';
const protocol='muroQuizAdminV1', topics=['塑身知識','面料材質','尺寸版型','直播實戰','洗護售後'];
const samples=[
 {number:1,topic:'直播實戰',title:'新觀眾剛進直播間，哪種開場更容易讓有需求的客人留下？',a:'先說明一個常見穿搭情境，再預告會做什麼實物示範',b:'只重複報價，不需要交代商品適用情境',answer:'A',why:'具體情境與示範承諾，讓觀眾先判斷這場直播是否與自己有關。'},
 {number:2,topic:'直播實戰',title:'主播發現觀眾反覆問尺碼，下一步怎麼做？',a:'直接叫大家照平常尺碼下單',b:'確認款式、適穿圍度與困擾部位，對照現行尺碼表說明',answer:'B',why:'先確認需求和該款尺碼資訊，才能提供有理由的選擇建議。'}
];
const el=(root,tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;root.append(n);return n};
const button=(root,txt,fn)=>{const n=el(root,'button',txt);n.type='button';n.onclick=fn;return n};
const dayNow=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
window.MuroQuizAdmin=Object.freeze({mount({quizPane,answersPane,previewPane,active,visible}){
 if(!window.muroUser?.admin||!active())return null;
 const session=window.muroSession();let day=dayNow(),data=null,loading=false,busy=false,attempted=false;
 let warning='',currentPreview=undefined;
 const authorized=()=>active()&&window.muroUser?.admin&&window.muroSession()===session;
 async function request(mode, extra={}){
  if(!authorized())throw Error('主管登入已失效，請重新登入。');
  const r=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:protocol,mode,session,date:day,...extra}),signal:AbortSignal.timeout(15000)});
  if(!authorized())throw Error('主管登入已失效，請重新登入。');
  if(!r.ok)throw Error('主管資料服務暫時無法連線。');
  let d;try{d=await r.json()}catch{throw Error('內嵌主管資料服務尚未啟用。')}
  if(d.api!==protocol)throw Error('內嵌主管資料服務尚未啟用。');
  if(!d.ok)throw Error(({auth:'請重新登入主管帳號。',locked:'這題已有作答或日期已過，不可再修改。',changed:'資料已被更新，請重新讀取後再編輯。',duplicate:'題庫有重複題號，請先整理題庫。',invalid:'欄位內容不完整或不合法。',busy:'資料正在更新，請稍後再試。',config:'主管資料服務尚未完成設定。'})[d.error]||'無法讀取或更新主管資料。');
  if(d.date!==day||!Array.isArray(d.questions)||!Array.isArray(d.members))throw Error('主管資料格式不完整。');
  return d
 }
 function bar(root){
  const b=el(root,'div',null,'sun-admin-toolbar'),input=el(b,'input');input.type='date';input.value=day;input.setAttribute('aria-label','選擇日期');input.disabled=loading||busy;
  input.onchange=()=>{if(busy||loading){input.value=day;return}if(!input.value||input.value===day)return;if(quizPane.querySelector('[data-dirty="true"]')&&!confirm('切換日期將放棄尚未儲存的修改，確定？')){input.value=day;return}day=input.value;data=null;load()};
  const reload=button(b,'更新',()=>{if(quizPane.querySelector('[data-dirty="true"]')&&!confirm('重新讀取將放棄尚未儲存的修改，確定？'))return;load()});reload.disabled=loading||busy;
 }
 function state(root){
  if(loading){el(root,'div','正在讀取主管資料…','sun-admin-note');return false}
  if(!data){el(root,'div',warning||'尚未讀取主管資料。','sun-admin-status');return false}
  if(warning)el(root,'div',warning,'sun-admin-status');
  return true
 }
 function field(form,label,val,{multi=false,options=null,max=500}={}){
  const row=el(form,'label',null,'sun-field');el(row,'span',label);
  let v;
  if(options){v=el(row,'select');for(const o of options){const item=el(v,'option',o);item.value=o}v.value=val||options[0]}
  else{v=el(row,multi?'textarea':'input');v.value=val||'';v.maxLength=max;if(multi)v.rows=2}
  v.required=true;v.disabled=busy;v.oninput=()=>{form.dataset.dirty='true'};return v
 }
 function renderQuestions(){
  quizPane.replaceChildren();bar(quizPane);if(!state(quizPane))return;
  if(!data.questions.length){el(quizPane,'div','這天尚無題目。','sun-admin-note');return}
  for(const q of data.questions){
   const form=el(quizPane,'form',null,'sun-question');form.dataset.dirty='false';
   const top=el(form,'div',null,'sun-question-top');el(top,'b','第 '+q.number+' 題');el(top,'small',q.locked?'已鎖定':q.exists===false?'尚未出題':'可編輯');
   const fields={topic:field(form,'主題',q.topic,{options:topics}),title:field(form,'題目',q.title,{multi:true}),a:field(form,'選項 A',q.a,{multi:true}),b:field(form,'選項 B',q.b,{multi:true}),answer:field(form,'正解',q.answer,{options:['A','B']}),why:field(form,'解析',q.why,{multi:true}),basis:field(form,'教材依據',q.basis,{multi:true})};
   for(const v of Object.values(fields))v.disabled=busy||q.locked;
   if(q.locked){el(form,'small','已有作答或日期已過，保留原題避免影響成績。');continue}
   const msg=el(form,'div',null,'sun-admin-note');msg.setAttribute('role','status');
   const save=el(form,'button','儲存題目','sun-primary');save.type='submit';save.disabled=busy;
   form.onsubmit=async e=>{e.preventDefault();if(busy||!authorized())return;
    if([...quizPane.querySelectorAll('[data-dirty="true"]')].some(f=>f!==form)&&!confirm('其他題目尚未儲存，本次儲存後將重新讀取，確定？'))return;
    const question=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value.trim()]));
    if(Object.values(question).some(v=>!v)){msg.textContent='請填完整題目。';return}
    busy=true;save.disabled=true;msg.textContent='儲存中…';
    try{const latest=await request('save',{number:q.number,revision:q.revision,question});data=latest;warning='題目已儲存。';busy=false;renderAll();renderPreview()}
    catch(e){msg.textContent=e.message}
    finally{busy=false;save.disabled=false}
   }
  }
 }
 function renderAnswers(){
  answersPane.replaceChildren();bar(answersPane);if(!state(answersPane))return;
  el(answersPane,'small','累計答對積分（尚未扣除現金兌換）','sun-admin-note');
  if(!data.members.length){el(answersPane,'div','尚無答題紀錄。','sun-admin-note');return}
  for(const m of data.members){
   const card=el(answersPane,'details',null,'sun-member'),summary=el(card,'summary',null,'sun-member-summary');el(summary,'b',m.name||m.id);el(summary,'span',m.points+' 分');el(card,'small',day+' · 答 '+m.answered+' 題／答對 '+m.correct+' 題');
   if(!m.answers?.length){el(card,'div','這天尚無作答。','sun-admin-note');continue}
   for(const a of m.answers){const row=el(card,'div',null,'sun-answer');el(row,'b','第 '+a.number+' 題 · '+(a.right?'答對':'答錯'));el(row,'div',a.title||'');el(row,'small','選 '+a.choice+(a.time?' · '+a.time:''))}
  }
 }
 function renderPreview(keep=false){
  if(keep&&currentPreview===data)return;
  currentPreview=data;previewPane.replaceChildren();
  const live=data?.questions?.filter(q=>q.exists!==false&&q.title&&q.a&&q.b&&q.answer&&q.why)||[],questions=live.length?live:samples;
  el(previewPane,'small',(live.length?'所選日期的實際題目':'範例題目')+' · 員工視角預覽，不計分、不寫入紀錄','sun-admin-note');
  const score=el(previewPane,'div',null,'clover-score');el(score,'small','雲端學習積分');const points=el(score,'strong','0 分');el(score,'small','每天 2 題 · 答對 1 題 1 分');const track=el(score,'div',null,'clover-track'),progress=el(track,'i');el(score,'small','50 積分可換 ¥100 人民幣');
  const mount=el(previewPane,'div');mount.id='muro-preview-round';const box=el(mount,'div',null,'mq'),top=el(box,'div',null,'mq-top');el(top,'b','⚡ 今日快問');const counter=el(top,'small','0 / '+questions.length);el(box,'small','員工示範 · '+day);const content=el(box,'div');content.setAttribute('aria-live','polite');
  let index=0,correct=0,done=[];
  function paint(){counter.textContent=index+' / '+questions.length+' · 預覽';points.textContent=correct+' 分';progress.style.width=correct/50*100+'%';content.replaceChildren();if(index>=questions.length){el(content,'h3','🏆 今日完成 · 答對 '+correct+' / '+questions.length);el(content,'p','預覽完成，沒有產生真實積分。');const recap=el(content,'details');el(recap,'summary','今日解析');done.forEach((d,i)=>el(recap,'p','第 '+(i+1)+' 題 '+(d.right?'✓':'✗')+' '+d.answer+'。'+d.why));button(content,'重新預覽',()=>renderPreview());return}
   const q=questions[index];el(content,'small',q.topic);el(content,'h3',q.title);
   for(const k of ['A','B'])button(content,k+'　'+q[k.toLowerCase()],()=>{const right=k===q.answer;if(right)correct++;done.push({right,answer:q.answer,why:q.why});index++;counter.textContent=index+' / '+questions.length+' · 預覽';points.textContent=correct+' 分';progress.style.width=correct/50*100+'%';content.replaceChildren();el(content,'h3',right?'🎯 答對了！':'💡 正解：'+q.answer);el(content,'p',q.why);button(content,index<questions.length?'下一題 →':'查看今日成績',paint)})
  }
  paint()
 }
 function renderAll(){renderQuestions();renderAnswers()}
 async function load(){
  if(loading||busy||!authorized())return;attempted=true;loading=true;warning='';renderAll();
  try{data=await request('read')}
  catch(e){data=null;warning=e.message}
  finally{loading=false;renderAll();if(visible()==='preview')renderPreview()}
 }
 renderAll();
 return Object.freeze({open(tab){if(!authorized())return;if(tab==='preview')renderPreview(true);else if((tab==='quiz'||tab==='answers')&&!attempted)load()}})
}});
})();
