(()=>{
'use strict';
const $=s=>document.querySelector(s), user=window.muroUser;
if(!user?.admin||!window.muroSession?.())return location.replace('team.html');
const demo=location.protocol==='file:',tw=demo?location.hash==='#taiwan':location.pathname.endsWith('/taiwan.html');
const region=tw?'台灣':'深圳',platform=tw?'BigSeller':'大邁寶',currency=tw?'新台幣':'人民幣';
if(demo){
 addEventListener('hashchange',()=>location.reload());
 if(tw){
  document.title='台灣庫存｜暮若';$('h1').textContent='台灣庫存';
  for(const el of document.querySelectorAll('article,label,#batch p'))for(const t of el.childNodes)if(t.nodeType===3)t.data=t.data.replaceAll('人民幣',currency).replace('深圳現貨','台灣現貨');
 }
}
document.querySelectorAll('#regions a').forEach((a,i)=>{
 if(demo)a.href=i?'#taiwan':'#shenzhen';
 if(!!i===tw)a.setAttribute('aria-current','page');
});
$('#portal').href=tw?'https://www.bigseller.pro/web/order/index.htm':'https://www.damaibb.com/trade/flow/todo';
$('#sourceName').textContent=platform+' · 報表更新';
const key=(tw?'muro-tw-v1:':'muro-sz-v1:')+user.id, form=$('form'), editor=$('#editor'), field=k=>form.elements.namedItem(k);
const money=n=>(tw?'NT$':'¥')+(n/100).toLocaleString('zh-TW',{minimumFractionDigits:2,maximumFractionDigits:2});
const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
const days=(from,to)=>(Date.parse(to)-Date.parse(from))/86400000;
const due=(date,lead)=>new Date(Date.parse(date)+lead*86400000).toISOString().slice(0,10);
const validDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&d>='1900-01-01'&&d<=today()&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
function check(ok,msg){if(!ok)throw Error(msg)}
function attempt(fn){try{fn()}catch(e){alert(e.message)}}
function status(r){
 if(r.orders.some(o=>!o.end))return 'pending';
 if(r.qty===null)return 'unknown';
 return r.limit!==null&&(r.available??r.qty)<=r.limit?'low':'normal';
}
const value=r=>r.qty===null||r.cost===null?null:Math.round(r.cost*100)*r.qty;
const missing=r=>r.qty>0&&r.cost===null;
const kinds={sale:'出貨現貨',gift:'贈品庫存'};
let active='sale';
for(const button of document.querySelectorAll('[data-kind]')){
 button.onclick=()=>{
  active=button.dataset.kind;if(active==='gift'&&!demo&&!giftFile)readGifts();
  $('#filter').value='all';$('#search').value='';draw();
 };
}
function validate(rows){
 check(Array.isArray(rows),'無法辨識備份');
 const names=new Set();let sum=0;
 for(const r of rows){
  check(typeof r.sku==='string'&&r.sku.trim()===r.sku&&r.sku.length&&r.sku.length<=100&&typeof r.title==='string'&&r.title.length<=180,'請檢查 SKU 或品名');
  if(r.kind===undefined)r.kind='sale';
  check(r.kind==='sale'||r.kind==='gift','庫存用途無效');
  const id=r.kind+':'+r.sku.toUpperCase();
  check(!names.has(id),kinds[r.kind]+' SKU 重複：'+r.sku);names.add(id);
  r.available??=null;
  check(r.available===null||r.qty!==null&&r.available<=r.qty,'可用件數不可大於實盤件數：'+r.sku);
  for(const k of ['qty','limit','lead','available'])check(r[k]===null||Number.isInteger(r[k])&&r[k]>=0&&r[k]<=(k==='lead'?3650:9999999),'請檢查件數、門檻與天數');
  check(r.cost===null||typeof r.cost==='number'&&r.cost>=0&&r.cost<=999999&&Number(r.cost.toFixed(2))===r.cost,'成本請輸入非負數，最多兩位小數');
  check(Array.isArray(r.orders),'缺少叫貨紀錄');
  for(const o of r.orders)check(validDate(o.start)&&(o.end===''||validDate(o.end)&&o.end>=o.start),'請確認叫貨日與到貨日先後，日期不可晚於今天');
  sum+=value(r)||0;check(Number.isSafeInteger(sum),'總金額超過可計算範圍');
 }
 return rows;
}
let rows=[],raw,editing,pageSize=100;
const linked={},more=document.createElement('button');$('.list').after(more);more.onclick=()=>{pageSize+=100;draw()};
const canCreate=demo&&!tw&&typeof window.muroCreateDmbProduct==='function';
const statusKey=key+':matches';
const outcomes={sending:'建檔中，請勿重送',exists:'大邁寶已有此 SKU · 數量依倉庫回報',created:'已建檔 · 尚未入庫',review:'建檔結果待核對，請查商品庫存',blocked:'尚未建檔，請確認 muro 登入與查詢頁面',busy:'上一筆處理中，稍後再試'};
function records(){return new Map(JSON.parse(localStorage.getItem(statusKey)||'[]'))}
function getResult(sku){return records().get(sku.toUpperCase())}
function updateResult(sku,result){
 const entries=records();entries.set(sku.toUpperCase(),result);
 localStorage.setItem(statusKey,JSON.stringify([...entries]));draw();
}
const autoLine=node(form,'label','');
autoLine.style.cssText='background:#fbf3ee;padding:12px;border-radius:10px;margin-top:12px;display:block';
const auto=node(autoLine,'input','');auto.type='checkbox';auto.id='sendDmb';auto.style.cssText='display:inline;width:auto;margin-right:8px';
autoLine.append('儲存時同步到大邁寶（muro）');
node(autoLine,'small','只建立單品 SKU 和品名。實盤數量留在本機，需由倉庫收貨入庫。');
$('#estimate').before(autoLine);
function showOption(){
 const show=canCreate&&!editing&&field('kind').value==='sale';
 autoLine.style.display=show?'block':'none';auto.checked=show;
}
field('kind').addEventListener('change',showOption);
let running=false;
async function submitDmb(r){
 if(!canCreate||r.kind!=='sale'||running)return;
 if(!r.title){alert('請先編輯並填寫品名');return}
 running=true;
 try{
  updateResult(r.sku,'sending');
  let result;
  try{result=await window.muroCreateDmbProduct({kind:r.kind,sku:r.sku,title:r.title})}catch{result='review'}
  updateResult(r.sku,Object.hasOwn(outcomes,result)?result:'review');
 }finally{running=false;draw()}
}
if(!demo){
 $('#scope').textContent='資料僅存於此瀏覽器，換裝置請先備份。試用版資料可用「還原兩類」匯入。';
 if(!tw)node($('.platform'),'small','網頁版唯讀更新已建檔的現貨。要同步建檔，請使用本機同步版。');
}
if(!tw&&demo){
 const hint=node($('.platform'),'small',canCreate?'已連接本機建檔程式 · 新增出貨現貨可同步建檔。':'要同步建檔，請從「啟動深圳庫存同步版.cmd」開啟。本頁仍可查詢庫存。');
 hint.style.marginTop='8px';
}

const giftSheet='https://docs.google.com/spreadsheets/d/1WJcHeXKPIrPa95JcyditMIP1fNI-ot1GvJb096Ly-Qc/edit#gid=1588670871';
const giftPanel=document.createElement('section');
giftPanel.className='platform giftPanel';giftPanel.hidden=true;
$('.types').after(giftPanel);
const giftBar=node(giftPanel,'div','','bar');
const giftHeading=node(giftBar,'b','MURO 贈品庫');
function giftLink(root,txt,url){
 const a=node(root,'a',txt);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
giftLink(giftBar,'開啟贈品分頁 ↗',giftSheet);
const refreshGift=node(giftBar,'button',demo?'重新讀取':'連結本機清單');
const giftStatus=node(giftPanel,'small','正在讀取贈品清單…');
const chooseGift=node(giftBar,'button','從商品庫新增','primary');
chooseGift.id='chooseGift';chooseGift.disabled=true;
const giftBox=node(form,'section','','giftBox');
$('.fields').before(giftBox);
const picker=node(giftBox,'select','');picker.id='giftPicker';picker.setAttribute('aria-label','MURO 贈品貨號');
const giftInfo=node(giftBox,'div','');
const giftHint=node(giftBox,'small','');
let gifts=new Map(),giftTime=0,rate=null,giftFile,loadingGifts=false;
const giftTitle=g=>g.name||[g.type,g.supplier||g.vendorCode||g.note||g.sku].filter(Boolean).join(' · ');
const giftCost=g=>g.cny===null||tw&&!rate?null:Math.round(g.cny*(tw?rate:1)*100)/100;
function displayGift(parent,g){
 if(!g){node(parent,'small','貨號暫時不在贈品庫，保留原資料。');return}
 const text=[g.type,g.supplier,g.vendorCode,g.threshold==null?'':'門檻 NT$'+g.threshold].filter(Boolean).join(' · ');
 node(parent,'small',text);
 const links=node(parent,'small','','giftLinks');
 giftLink(links,'商品庫原列 ↗',giftSheet+'&range=D'+g.row+':P'+g.row);
 if(/^\d+$/.test(g.offer))giftLink(links,'1688 採購 ↗','https://detail.1688.com/offer/'+g.offer+'.html');
}
function renderGiftControls(){
 const gift=active==='gift';
 giftPanel.hidden=!gift;$('.platform:not(.giftPanel)').hidden=gift;
 $('#add').textContent=gift?'＋ 手動新增贈品':'＋ 新增商品';

 $('#search').placeholder=gift?'搜尋贈品貨號、品名、廠商':'搜尋貨號、SKU、顏色、尺碼';
}
function loadGifts(data){
 if(!Array.isArray(data?.items)||!data.items.length||!Number.isFinite(data.at)||data.at<giftTime)throw Error();
 const fresh=new Map();
 for(const g of data.items){
  if(typeof g.sku!=='string'||!g.sku||fresh.has(g.sku)||!Number.isInteger(g.row)||g.cny!==null&&(!Number.isFinite(g.cny)||g.cny<0))throw Error();
  fresh.set(g.sku,g);
 }
 if(editor.open)return;
 giftTime=data.at;rate=Number.isFinite(data.rate)&&data.rate>0?data.rate:null;gifts=fresh;
 picker.replaceChildren(new Option('手動新增，不連結商品庫',''));
 for(const g of gifts.values()){
  const c=giftCost(g);
  picker.add(new Option(g.sku+'　'+giftTitle(g)+'　'+(c===null?'成本待填':money(Math.round(c*100))),g.sku));
 }
 giftHeading.textContent='MURO 贈品庫 · '+gifts.size+' 款';chooseGift.disabled=false;
 giftStatus.textContent=(Date.now()-giftTime>35*60000?'清單可能已過期 · ':'')+'上次更新 '+new Date(giftTime).toLocaleString('zh-TW')+(data.skipped?' · 略過 '+data.skipped+' 筆缺少或重複貨號的資料':'')+'。選取後才加入本倉，已儲存的成本與件數不會被覆寫。';
 draw();
}
// Persist read handles only on this device and within the current MURO account.
async function fileAccess(name,file){
 if(demo||!window.indexedDB||!window.muroSession())return;
 let db;
 try{
  db=await new Promise((resolve,reject)=>{
   const req=indexedDB.open('muro-inventory-handles',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('files');
   req.onsuccess=()=>resolve(req.result);req.onerror=req.onblocked=()=>reject();
  });
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('files',file?'readwrite':'readonly');
   const store=tx.objectStore('files'),id=JSON.stringify([user.id,name]);
   const req=file?store.put(file,id):store.get(id);
   tx.oncomplete=()=>resolve(req.result);tx.onabort=tx.onerror=()=>reject();
  });
 }catch{}finally{db?.close()}
}
async function restoreHandle(name){
 const file=await fileAccess(name);
 if(file?.name===name&&await file.queryPermission({mode:'read'})==='granted')return file;
}
async function readGifts(){
 if(loadingGifts||editor.open||document.hidden)return;
 loadingGifts=true;
 try{
  if(demo){
   await new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    window.receiveMuroGifts=data=>{try{loadGifts(data);resolve()}catch{reject()}};
    script.onload=()=>{script.remove();delete window.receiveMuroGifts;reject()};
    script.onerror=()=>{script.remove();delete window.receiveMuroGifts;reject()};
    script.src='./muro-gifts.js?t='+Date.now();document.head.append(script);
   });
  }else{
   giftFile??=await restoreHandle('muro-gifts.js');
   if(!giftFile){giftStatus.textContent='首次請連結這台電腦的 muro-gifts.js，兩地共用清單。也可手動新增。';return}
   const content=await (await giftFile.getFile()).text();
   const match=content.match(/^window\.receiveMuroGifts\?\.\((.*)\);\s*$/s);
   if(!match)throw Error();
   loadGifts(JSON.parse(match[1]));
  }
 }catch{giftStatus.textContent='清單讀取失敗，'+(gifts.size?'保留上次清單。':'可先手動新增。')}
 finally{loadingGifts=false}
}
refreshGift.onclick=async()=>{
 if(!demo){
  try{
   const [file]=await window.showOpenFilePicker({multiple:false});
   if(file.name!=='muro-gifts.js'){giftStatus.textContent='請選取 muro-gifts.js。';return}
   giftFile=file;await fileAccess(file.name,file);
  }
  catch(e){if(e.name!=='AbortError')giftStatus.textContent='請用電腦版 Chrome 選取 muro-gifts.js。';return}
 }
 readGifts();
};
function details(g){
 giftInfo.replaceChildren();giftHint.textContent='';
 if(!g)return;
 displayGift(giftInfo,g);
 const c=giftCost(g);
 giftHint.textContent=c===null?'成本資料不完整，請自行填寫。':(tw?'商品成本 ¥'+g.cny+' × 商品庫匯率 '+rate+'，未加運費。':'商品庫進貨成本為人民幣。')+'可依實際進價調整。';
}
function selectGift(){
 const g=gifts.get(picker.value);details(g);
 if(g){
  field('sku').value=g.sku;field('title').value=giftTitle(g).slice(0,180);
  field('cost').value=giftCost(g)??'';
 }else if(!editing){for(const k of ['sku','title','cost'])field(k).value=''}
 estimate();
}
picker.onchange=selectGift;
function configureGift(data){
 const gift=field('kind').value==='gift';
 giftBox.hidden=!gift;
 if(!gift&&picker.value&&!editing){picker.value='';selectGift()}
 picker.value=gift?data?.giftCode||'':'';
 details(gifts.get(picker.value));
 if(gift&&!picker.value)giftHint.textContent='可直接手動輸入，或從上方選擇 MURO 貨號。';
}
field('kind').addEventListener('change',()=>configureGift(null));
chooseGift.onclick=()=>{edit();picker.focus();try{picker.showPicker()}catch{}};
function enableGiftRefresh(){
 addEventListener('muro-workspace-shown',()=>{if(!demo&&!giftFile)readGifts()});readGifts();setInterval(()=>{if(active==='gift')readGifts()},60000);
 document.addEventListener('visibilitychange',()=>{if(active==='gift')readGifts()});
}

function save(next){
 validate(next);
 check(window.muroSession()&&raw===localStorage.getItem(key),'登入或其他頁面的資料已變更，請重新整理再試。');
 const data=JSON.stringify(next);
 localStorage.setItem(key,data);raw=data;rows=next;draw();
 if(parent!==window&&window.frameElement?.dataset.muroWorkspace)parent.dispatchEvent(new parent.Event('muro-stock-change'));
}
function node(parent,tag,text,cls=''){
 const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el;
}
function worth(items){
 return items.some(r=>value(r)!==null)?money(items.reduce((sum,r)=>sum+(value(r)??0),0)):'—';
}
function draw(){
 renderGiftControls();
 $('#overall').textContent='兩類庫存總貨值　'+worth(rows)+(rows.some(r=>missing(r)||r.qty===null)?'（尚有資料未填）':'');
 for(const button of document.querySelectorAll('[data-kind]')){
  const items=rows.filter(r=>r.kind===button.dataset.kind);
  const alerts=items.filter(r=>status(r)==='low').length;
  button.setAttribute('aria-pressed',String(active===button.dataset.kind));
  button.querySelector('small').textContent=items.length+' 個 SKU · '+worth(items)+(alerts?' · '+alerts+' 需叫貨':'');
 }
 const log=rows.filter(r=>r.kind===active&&r.imported&&!r.dmb).sort((a,b)=>b.imported-a.imported)[0];
 $('#last').textContent=(log?'最近匯入 '+new Date(log.imported).toLocaleString('zh-TW')+' · '+(log.warehouse||'未指定倉庫')+'。':'尚未匯入本類報表。')+'請選擇 '+platform+' 的單品庫存清單（XLSX 或 TSV）。僅讀取檔案，不會回寫平台。';
 $('#again').hidden=!linked[active];
 drawCategory(rows.filter(r=>r.kind===active));
}
function drawCategory(rows){
 const count=fn=>rows.filter(fn).length, uncounted=count(r=>r.qty===null);
 $('#total').textContent=worth(rows);
 $('#missing').textContent=(uncounted||count(missing)?'部分資料 · ':'')+count(missing)+' 個 SKU 缺成本';
 $('#units').textContent=rows.length>uncounted?rows.reduce((s,r)=>s+(r.qty||0),0).toLocaleString():'—';
 $('#counts').textContent=rows.length+' 個 SKU · '+uncounted+' 未盤點';
 $('#low').textContent=count(r=>status(r)==='low');
 $('#pending').textContent=count(r=>status(r)==='pending');
 $('#limits').textContent=count(r=>r.limit===null)+' 個 SKU 未設叫貨點';
 const filter=$('#filter').value,q=$('#search').value.trim().toLowerCase(),body=$('tbody');
 body.replaceChildren();
 const ranked=['low','pending','unknown','normal'];
 let shown=0;for(const r of [...rows].sort((a,b)=>ranked.indexOf(status(a))-ranked.indexOf(status(b)))){
  const state=status(r);
  if(filter!=='all'&&!(filter==='missing'?missing(r):filter==='unknown'?r.qty===null:filter===state))continue;
  const gift=r.kind==='gift'&&r.giftCode?gifts.get(r.giftCode):null;
  if(![r.sku,r.title,r.giftCode,gift?.type,gift?.supplier,gift?.vendorCode].join(' ').toLowerCase().includes(q))continue;
  if(++shown>pageSize)continue;const tr=node(body,'tr','');
  function cell(text=''){const td=node(tr,'td',text);td.dataset.label=$('thead tr').cells[td.cellIndex].textContent;return td}
  const first=cell();node(first,'b',r.sku);node(first,'small',r.title);
  if(r.kind==='gift'&&r.giftCode)displayGift(first,gift);
  const amount=cell((r.qty??'未盤')+' / '+(r.limit??'未設'));
  if(r.available!=null)node(amount,'small','可用 '+r.available+' 件 · 依此提醒');
  if(r.imported)node(first,'small',platform+' · '+new Date(r.imported).toLocaleDateString('zh-TW'));
  node(cell(),'mark',({low:'需叫貨',pending:'待到貨',unknown:'未盤點',normal:r.limit===null?'未設門檻':'充足'})[state],state);
  const orders=[...r.orders].sort((a,b)=>b.start.localeCompare(a.start)),o=orders.find(x=>!x.end)||orders[0];
  const info=cell(o?(o.end?'實際 '+days(o.start,o.end)+' 天':'已等 '+days(o.start,today())+' 天'):'—');
  if(r.lead!==null)node(info,'small',o&&!o.end?'預計 '+due(o.start,r.lead):'預計 '+r.lead+' 天');
  cell(r.cost===null?'—':money(Math.round(r.cost*100)));
  node(cell(),'b',value(r)===null?'—':money(value(r)));
  const actions=cell();
  node(actions,'button','編輯').onclick=()=>edit(r);
  if(!tw&&r.kind==='sale'){
   const status=getResult(r.sku);
   if(status)node(first,'small',r.dmb?'已讀到大邁寶庫存':outcomes[status]+(r.qty>0?' · 本機數量未經倉庫確認':''));
   if(canCreate&&!r.dmb&&!['created','exists'].includes(status)){
    const send=node(actions,'button',status==='review'||status==='sending'?'核對建檔':'同步建檔');
    send.disabled=running;
    send.onclick=e=>{if(e.isTrusted&&confirm('核對 '+r.sku+'，未建檔時將以「'+r.title+'」新增到大邁寶 muro 帳號。此操作不會入庫。'))submitDmb(r)};
   }
  }
 }
 more.hidden=shown<=pageSize;more.textContent='再顯示 100 筆（共 '+shown+' 筆）';
 $('#empty').hidden=!!body.children.length;
 $('#empty').textContent=rows.length?'沒有符合的商品':active==='gift'?'本倉還沒有贈品。可從商品庫選取，或手動新增。':'出貨現貨尚無紀錄，請手動新增或貼上盤點表。';
}
function addOrder(o={start:today(),end:''}){
 const row=node($('#orders'),'div','','dates');
 function date(label,v){
  const input=node(node(row,'label',label),'input','');input.type='date';input.max=today();input.min='1900-01-01';input.value=v;return input;
 }
 const start=date('叫貨日',o.start),end=date('實際到貨日',o.end);start.required=true;
 const info=node(row,'small','');
 function update(){end.min=start.value;info.textContent=start.value?(end.value?'實際 '+days(start.value,end.value)+' 天':'等待 '+days(start.value,today())+' 天'):''}
 start.oninput=end.oninput=update;update();
 const del=node(row,'button','移除此筆');del.type='button';del.onclick=()=>row.remove();
}
const blank=()=>({kind:active,sku:'',title:'',qty:null,limit:null,cost:null,lead:null,orders:[]});
function edit(r){
 editing=r;const data=r||blank();
 for(const k of ['kind','sku','title','qty','available','limit','cost','lead'])field(k).value=data[k]??'';
 showOption();configureGift(data);$('#orders').replaceChildren();data.orders.forEach(addOrder);$('#remove').hidden=!r;estimate();editor.showModal();
}
const number=k=>field(k).value===''?null:field(k).valueAsNumber;
function estimate(){
 const r={qty:number('qty'),limit:number('limit'),cost:number('cost')};
 $('#estimate').textContent='庫存價值　'+(value(r)===null?'待補件數或成本':money(value(r)))+(r.limit!==null?'　剩 '+r.limit+' 件以下提醒叫貨':'');
}
form.oninput=estimate;
form.onsubmit=e=>{e.preventDefault();attempt(()=>{
 const orders=Array.from(document.querySelectorAll('.dates'),row=>{const [a,b]=row.querySelectorAll('input');return {start:a.value,end:b.value}});
 const r={kind:field('kind').value,sku:field('sku').value.trim(),title:field('title').value.trim(),qty:number('qty'),available:number('available'),limit:number('limit'),cost:number('cost'),lead:number('lead'),orders};
 if(r.kind==='gift'){
  if(picker.value)r.giftCode=picker.value;
  else if(editing?.giftCode&&!gifts.has(editing.giftCode))r.giftCode=editing.giftCode;
 }
 if(editing&&editing.sku===r.sku&&editing.kind===r.kind&&editing.qty===r.qty&&editing.available===r.available){
  r.dmb=editing.dmb;r.imported=editing.imported;r.warehouse=editing.warehouse;
 }
 if(editing&&editing.kind!==r.kind&&!confirm('要將此 SKU 的全部件數與叫貨紀錄移至「'+kinds[r.kind]+'」嗎？'))return;
 const send=canCreate&&!editing&&auto.checked&&e.isTrusted&&r.kind==='sale';
 if(send)check(r.title&&!running,r.title?'上一筆尚未完成，請稍候。':'同步建檔需要品名。');
 save(editing?rows.map(x=>x===editing?r:x):[...rows,r]);
 if(active!==r.kind)document.querySelector('[data-kind="'+r.kind+'"]').click();
 editor.close();if(send)submitDmb(r);
})};
$('#add').onclick=()=>edit();$('#order').onclick=()=>addOrder();
$('#remove').onclick=()=>attempt(()=>{if(confirm('刪除「'+kinds[editing.kind]+'」'+editing.sku+' 和所有叫貨紀錄？')){save(rows.filter(x=>x!==editing));editor.close()}});
document.querySelectorAll('.cancel').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#search').oninput=$('#filter').onchange=draw;
$('#backup').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:3,region,rows})],{type:'application/json'}));
 a.download=region+'庫存-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
$('#restore').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 try{
  const data=JSON.parse(await file.text());check(data.version===3?data.region===region:!tw&&[1,2].includes(data.version),'不支援的備份格式');validate(data.rows);
  if(confirm('還原兩類庫存。以備份的 '+data.rows.length+' 個 SKU 取代目前 '+rows.length+' 個 SKU（含叫貨紀錄）？'))save(data.rows);
 }catch(err){alert(err.message)}
};
$('#paste').onclick=()=>{$('#batchTitle').textContent='匯入「'+kinds[active]+'」盤點表';$('#clip').textContent='';$('#batch').showModal();$('#clip').focus()};
$('#clip').onpaste=e=>{e.preventDefault();$('#clip').textContent=e.clipboardData.getData('text/plain')};
$('#apply').onclick=()=>attempt(()=>{
 const group=new Map(),seen=new Set();
 for(const line of $('#clip').innerText.split(/\r?\n/)){
  if(!line.trim())continue;
  const cols=line.split('\t').map(s=>s.trim()),[code,sku,color,size,qty,loc]=cols;
  if(code==='MURO 貨號'&&sku==='完整 SKU')continue;
  check(cols.length>=6&&cols.length<=8&&code&&sku&&(qty===''||/^\d+$/.test(qty)),'請確認 A 至 H 欄、貨號、SKU 與實盤件數：'+line.slice(0,48));
  const id=sku.toUpperCase(),pair=JSON.stringify([id,loc.toUpperCase()]);
  check(!seen.has(pair),'重複的 SKU 和庫位：'+sku+' '+loc);seen.add(pair);
  const r=group.get(id)||{...blank(),sku,title:[code,color,size].filter(Boolean).join(' · '),qty:0};
  r.qty=qty===''||r.qty===null?null:r.qty+Number(qty);group.set(id,r);
 }
 check(group.size,'請先貼上盤點資料');
 const n=group.size,next=rows.map(r=>{
  if(r.kind!==active)return r;
  const id=r.sku.toUpperCase(),incoming=group.get(id);if(!incoming)return r;
  group.delete(id);return {...r,qty:incoming.qty,available:null,imported:null};
 });
 next.push(...group.values());validate(next);
 if(confirm('「'+kinds[active]+'」新增 '+group.size+' 個 SKU，更新 '+(n-group.size)+' 個 SKU 的實盤件數？')){save(next);$('#batch').close()}
});
stockReader({$,tw,region,platform,currency,linked,blank,check,validate,save,draw,kinds,get:()=>({rows,active})});
try{raw=localStorage.getItem(key);rows=validate(JSON.parse(raw??'[]'));draw()}
catch(err){$('main').textContent='無法讀取庫存，未覆寫原資料。'+err.message}
function enableDmb(){
 const source=$('#sourceName'),panel=$('.platform');
 source.textContent='大邁寶 · 深圳現貨同步';
 const note=node(panel,'div','正在讀取同步狀態…');
 note.id='syncNote';note.setAttribute('role','status');
 const rule=node(panel,'small','登入這台電腦後每 15 分鐘查詢一次。只更新已手動新增的出貨現貨，保留自訂成本、叫貨點與到貨紀錄。贈品不自動異動。');
 const messages={empty:'大邁寶回傳 0 筆，保留原有庫存。',connection:'連線失敗，保留上次資料。',key:'請在這台電腦重新連結大邁寶。',duplicate:'有重複庫存編碼，暫停更新。',warehouse:'倉庫範圍不明，暫停更新。',format:'庫存欄位需要核對，暫停更新。',incomplete:'分頁不完整，保留上次資料。',remote:'大邁寶拒絕查詢，請檢查授權。'};
 let handle,busy=false;
 const button=node(panel.querySelector('.bar'),'button',demo?'讀取最新結果':'連結同步檔');
 const fmt=ts=>new Date(ts).toLocaleString('zh-TW',{hour12:false});
 function receive(data){
  try{
   check(Number.isSafeInteger(data.checked)&&data.checked<Date.now()+300000,'無效的同步時間');
   const stale=Date.now()-data.checked>35*60000;
   const prefix=(stale?'同步已逾時 · ':'')+'最近查詢 '+fmt(data.checked)+'　';
   if(!window.muroSession())return;
   if(document.querySelector('dialog[open]')){note.textContent='編輯完成後將重新讀取同步資料。';return}
   if(!data.rows?.length){note.textContent=prefix+(messages[data.status]||'無有效庫存資料，保留原值。');return}
   check(Array.isArray(data.rows)&&Number.isSafeInteger(data.at)&&data.at<=data.checked,'請確認同步檔格式');
   const cacheKey=key+':dmbTime',last=Number(localStorage.getItem(cacheKey)||0);
   check(data.at>=last,'同步檔比本機紀錄舊，已保留目前資料。');
   const gifts=new Set(rows.filter(x=>x.kind==='gift').map(x=>x.sku.toUpperCase()));
   const mapped=new Map();let skipped=0;
   for(const item of data.rows){
    const id=item.sku.trim().toUpperCase();
    check(id&&!mapped.has(id),'庫存編碼重複，已保留原資料。');
    if(gifts.has(id)){skipped++;continue}
    mapped.set(id,item);
   }
   const count=rows.filter(r=>r.kind==='sale'&&mapped.has(r.sku.toUpperCase())).length;const unmatched=mapped.size-count;
   const unlisted=rows.filter(r=>r.kind==='sale'&&!mapped.has(r.sku.toUpperCase())).length;
   if(data.at>last){
    const merge=(base,item)=>{
     const state=getResult(base.sku);
     if(!base.dmb&&state&&base.qty>0&&item.qty===0)return base;
     return {...base,qty:item.qty,available:item.available,warehouse:item.warehouse,imported:data.at,dmb:true};
    };
    const next=rows.map(r=>{
     const id=r.sku.toUpperCase(),item=mapped.get(id);
     if(!item||r.kind!=='sale')return r;
     mapped.delete(id);return merge(r,item);
    });
    // Only an existing manually added sale SKU may be updated by the warehouse.
    if(count)save(next);
    localStorage.setItem(cacheKey,String(data.at));
   }
   note.textContent=prefix+(data.status==='ok'?'':' '+(messages[data.status]||'查詢異常')+' 上次成功 '+fmt(data.at)+' · ')+count+' 個出貨 SKU'+(unmatched?' · '+unmatched+' 個新編碼待手動新增':'')+(skipped?' · '+skipped+' 個編碼與贈品相同，未同步':'')+(unlisted?' · '+unlisted+' 個本機 SKU 未更新，保留原值':'');
  }catch(e){note.textContent='同步暫停 · '+e.message}
 }
 async function read(){
  if(busy||document.hidden||!window.muroSession())return;
  busy=true;
  try{
   if(demo){
    await new Promise((resolve,reject)=>{
     const script=document.createElement('script');
     let received=false;
     window.muroDmbReceive=data=>{received=true;receive(data)};
     script.onload=()=>{script.remove();received?resolve():reject()};
     script.onerror=()=>{script.remove();reject()};
     script.src='./dmb-live.js?t='+Date.now();document.head.append(script);
    });
   }else{
    handle??=await restoreHandle('大邁寶同步.json');
    if(handle){receive(JSON.parse(await (await handle.getFile()).text()))}
   else note.textContent='請選擇這台電腦的「大邁寶同步.json」。頁面開啟期間會自動讀取更新。';}
  }catch{note.textContent='未讀到同步檔，已保留原庫存。請確認本機同步程式與檔案位置。'}
  finally{busy=false}
 }
 button.onclick=async()=>{
  if(!demo){
   try{
    if(!window.showOpenFilePicker)throw Error();
    [handle]=await window.showOpenFilePicker({types:[{description:'大邁寶同步.json',accept:{'application/json':['.json']}}]});
    if(handle.name!=='大邁寶同步.json'){handle=null;note.textContent='請選擇「大邁寶同步.json」。';return}
    await fileAccess(handle.name,handle);
   }catch(e){if(e.name!=='AbortError')note.textContent='請使用電腦版 Chrome 開啟，並允許選取同步檔。';return}
  }
  read()
 };
 setInterval(read,60000);document.addEventListener('visibilitychange',read);
 addEventListener('muro-workspace-shown',read);read();
}
if(!tw&&$('#sourceName'))enableDmb();
if($('#sourceName'))enableGiftRefresh();
})();
