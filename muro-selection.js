(()=>{
'use strict';
const ENDPOINT='https://script.google.com/macros/s/AKfycbwQjvOneAmzGMLxYqpIc62z1_09Nx4lN2E7_6-8y5ADUfYN-FnO4OsKoFXQnQesRJaH8g/exec';
const protocol='muroSelectionV1',routes={pool:'推薦池',market:'1688 現成採購',custom:'訂製開發'};
const stages={pool:['待審核','研究中','不採用'],market:['尋找貨源','已叫樣品','樣品到貨','團隊試用','確認採用','暫緩','不採用'],custom:['需求規劃','尋找工廠','規格確認','打樣中','樣品到貨','團隊試用','修改打樣','確認量產','暫緩','不採用']};
const $=id=>document.getElementById(id);
const add=(p,t,v,c)=>{const n=document.createElement(t);if(v!=null)n.textContent=v;if(c)n.className=c;p.append(n);return n};
const categories=['塑身','貼身層','外穿層','配件','居家','其他'];
const errors={auth:'登入失效，請重新開啟暮若團隊。',config:'選品池雲端尚未設定完成，請聯絡管理者。',forbidden:'只有選品負責人可以修改進度。',conflict:'這筆資料已有新版，請重新整理後再編輯。',busy:'雲端忙碌，請稍後重試。',invalid:'請確認欄位內容與網址格式。',capacity:'資料已達單筆或總量上限，請聯絡管理者。',missing:'找不到該筆選品。'};
let items=[],route='pool',owner=false,ready=false,busy=false,request=null;
if(window.top!==window){document.documentElement.classList.add('embedded');window.parent.postMessage({type:'muro-embedded-ready'},location.origin)}
async function api(mode,extra={}){
 const session=window.muroSession?.();if(!session)throw Error('auth');
 const response=await fetch(ENDPOINT,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:protocol,mode,session,...extra}),signal:AbortSignal.timeout(25000)});
 const json=await response.json();
 if(!window.muroSession?.())throw Error('auth');
 if(json.api!==protocol)throw Error('config');
 if(!response.ok||!json.ok)throw Error(json.error||'server');
 return json;
}
function info(e){return errors[e.message]||'雲端連線失敗，未確認儲存。請重試。'}
function options(sel,values,current){sel.replaceChildren();for(const [v,t] of values){const opt=add(sel,'option',t);opt.value=v}sel.value=current}
function selectRoute(r){route=r;for(const b of $('filters').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.route===r));options($('stage'),[['','全部進度'],...stages[r].map(x=>[x,x])],'');render()}
function render(){
 const target=$('cards');target.replaceChildren();
 for(const b of $('filters').querySelectorAll('button'))b.querySelector('span').textContent=ready?String(items.filter(i=>i.route===b.dataset.route).length):'';
 if(!ready){add(target,'div','尚未取得雲端資料。','empty');return}
 const q=$('search').value.trim().toLowerCase(),stage=$('stage').value;
 const rows=items.filter(i=>i.route===route&&(!stage||stage===i.stage)&&(!q||[i.title,i.category,i.audience,i.author,i.note,i.next].join(' ').toLowerCase().includes(q)));
 if(!rows.length){add(target,'div','這個分類目前沒有符合條件的選品。','empty');return}
 for(const i of rows){
  const card=add(target,'article',null,'card');
  add(card,'span',i.stage,'badge');add(card,'h2',i.title);
  add(card,'p',i.category+' · '+(i.origin==='plan'?'產品規劃':'團隊推薦')+' · '+i.author,'muted');
  add(card,'p','受眾／需求：'+i.audience);
  if(i.note)add(card,'p','推薦理由／規格：'+i.note);
  if(i.link&&/^https?:\/\/[a-z0-9][a-z0-9.-]*(?::\d{1,5})?(?:[/?#][^\s]*)?$/i.test(i.link)){const a=add(card,'a','查看商品／參考連結 ↗');a.href=i.link;a.target='_blank';a.rel='noopener noreferrer'}
  const track=add(card,'div',null,'track');for(const s of stages[i.route])add(track,'span',s,s===i.stage?'active':'');
  if(i.next)add(card,'p','下一步：'+i.next);
  if(i.sample)add(card,'p','樣品／評估：'+i.sample);
  if(i.sampleLink&&/^https?:\/\/[a-z0-9][a-z0-9.-]*(?::\d{1,5})?(?:[/?#][^\s]*)?$/i.test(i.sampleLink)){const a=add(card,'a','查看樣品照片／資料 ↗');a.href=i.sampleLink;a.target='_blank';a.rel='noopener noreferrer'}
  add(card,'p','最後更新：'+new Date(i.updated).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'}),'muted');
  if(owner){const b=add(card,'button','更新進度');b.type='button';b.onclick=()=>edit('update',i)}
  const details=add(card,'details');add(details,'summary','進度紀錄（'+i.history.length+'）');const list=add(details,'ol');
  for(const h of [...i.history].reverse()){const li=add(list,'li');add(li,'strong',routes[h.route]+' · '+h.stage);add(li,'div',h.note);add(li,'small',h.by+' · '+new Date(h.at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'}),'muted')}
 }
}
function lockUI(){
 $('reload').disabled=busy;$('recommend').disabled=busy||!ready;$('plan').hidden=!owner;$('plan').disabled=busy||!ready||!owner;
}
async function load(){
 if(busy)return;busy=true;lockUI();$('status').textContent='讀取雲端中…';
 try{const r=await api('list');if(!Array.isArray(r.items))throw Error('server');items=r.items;owner=r.owner===true;ready=true;$('viewer').textContent=r.viewer+(owner?' · 選品負責人':' · 團隊成員');$('status').textContent='已同步雲端 · '+new Date().toLocaleTimeString('zh-TW');render()}
 catch(e){items=[];ready=owner=false;$('viewer').textContent='';$('status').textContent=info(e);render()}
 finally{busy=false;lockUI()}
}
function field(name,label,kind,value='',required=false,max=500){
 const root=$('fields'),l=add(root,'label',label),input=add(l,kind);input.name=name;input.required=required;if(kind!=='select'){input.value=value;input.maxLength=max}return input;
}
function routeField(values,current){const sel=field('route','推進路線','select','',true);options(sel,values.map(x=>[x,routes[x]]),current);return sel}
function edit(mode,item){
 if(!ready||busy||((mode==='plan'||mode==='update')&&!owner))return;
 request={mode,id:item?.id||crypto.randomUUID(),rev:item?.rev};$('form-title').textContent=mode==='update'?'更新選品進度':mode==='plan'?'新增產品規劃':'推薦商品';
 $('fields').replaceChildren();$('form-status').textContent='';
 if(mode==='update'){
  add($('fields'),'p',item.title);
  const rt=routeField(item.origin==='plan'?['market','custom']:['pool','market','custom'],item.route);
  const st=field('stage','目前進度','select','',true);
  const sync=()=>options(st,stages[rt.value].map(x=>[x,x]),rt.value===item.route?item.stage:stages[rt.value][0]);rt.onchange=sync;sync();
  field('progress','這次進度／決定（必填）','textarea','',true);
  field('next','下一步與預計安排','textarea',item.next||'');
  field('sample','樣品進度、試穿及團隊評估','textarea',item.sample||'');
  const sampleLink=field('sampleLink','樣品照片／資料連結（選填）','input',item.sampleLink||'',false,1200);sampleLink.type='url';
 }else{
  if(mode==='plan')routeField(['market','custom'],'market');
  field('title','商品名稱／產品構想','input','',true,120);
  const cat=field('category','商品分類','select','',true);options(cat,categories.map(x=>[x,x]),categories[0]);
  field('audience','受眾及需要解決的痛點','textarea','',true);
  const link=field('link','1688／參考連結（選填）','input','',false,1200);link.type='url';link.placeholder='https://';
  field('note','推薦理由／產品規格（選填）','textarea');
 }
 $('edit').showModal();
}
$('reload').onclick=load;$('recommend').onclick=()=>edit('recommendation');$('plan').onclick=()=>edit('plan');
$('close').onclick=()=>{if(!busy){$('edit').close();request=null}};
$('edit').addEventListener('cancel',e=>{if(busy)e.preventDefault();else request=null});
$('search').oninput=render;$('stage').onchange=render;
for(const b of $('filters').querySelectorAll('button'))b.onclick=()=>selectRoute(b.dataset.route);
$('form').onsubmit=async e=>{
 e.preventDefault();if(busy||!request)return;
 busy=true;lockUI();$('save').disabled=true;$('close').disabled=true;$('form-status').textContent='正在儲存雲端…';
 const req=request,values=Object.fromEntries(new FormData($('form')));
 try{
  const r=await api(req.mode==='update'?'update':'create',{id:req.id,rev:req.rev,item:{...values,origin:req.mode==='plan'?'plan':'recommendation'}});
  const saved=r.item;if(!saved?.id)throw Error('server');
  items=[saved,...items.filter(i=>i.id!==saved.id)];owner=r.owner===true;request=null;$('edit').close();selectRoute(saved.route);$('status').textContent='已儲存至雲端。';
 }catch(e){$('form-status').textContent=info(e)}
 finally{busy=false;$('save').disabled=$('close').disabled=false;lockUI();if(!request)load()}
};
window.addEventListener('muro-workspace-shown',load);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('edit').open)load()});
setInterval(()=>{if(!document.hidden&&!$('edit').open)load()},60000);
selectRoute('pool');load();
})();
