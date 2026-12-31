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
$('#portal').href=tw?'https://www.bigseller.pro/web/inventory/index.htm':'https://www.damaibb.com/trade/flow/todo';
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
  active=button.dataset.kind;if(active==='gift'&&Date.now()-giftTime>60000)readGifts();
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
const refreshGift=node(giftBar,'button','更新清單');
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
 giftPanel.hidden=!gift;$('.platform:not(.giftPanel)').hidden=false;
 $('#add').textContent=gift?'＋ 手動新增贈品':'＋ 新增貨號';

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

const endpoint='https://script.google.com/macros/s/AKfycbzlZmZFOk0EIvBZYTuDCZ8pQz8mGRiTMzKcrPg-QTnOgQZMBdyvEiVp_FeFehgUeAVs/exec';
const scope=$('#scope'),refresh=$('#refresh'),feed=node($('.platform'),'small','');
let rev=-1,busy=false,lastRead=0,pending=null;
const session=window.muroSession();
async function request(op,extra={}){
 check(session&&session===window.muroSession(),'請重新登入');
 const res=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({session,region:tw?'tw':'sz',op,...extra}),signal:AbortSignal.timeout(60000)});
 const data=await res.json();
 check(session===window.muroSession()&&data.ok,data.error==='auth'?'請重新登入':data.error==='conflict'?'版本衝突':'雲端未回應');
 return data;
}
async function readGifts(){
 if(loadingGifts||editor.open)return;
 loadingGifts=true;refreshGift.disabled=true;
 try{loadGifts((await request('gifts')).gifts)}
 catch{giftStatus.textContent='清單更新失敗，請重試。仍可手動新增。'}
 finally{loadingGifts=false;refreshGift.disabled=false}
}
refreshGift.onclick=readGifts;
function cache(){
 try{
  localStorage.setItem(key+':cloud','1');localStorage.setItem(key,JSON.stringify(rows));
  if(parent!==window)parent.dispatchEvent(new parent.Event('muro-stock-change'));
 }catch{}
}
function lock(text,on){
 scope.textContent=text;busy=on;refresh.disabled=on;
 for(const el of document.querySelectorAll('main > :not(:first-child)'))el.inert=on||rev<0||!!pending;
 $('#restore').disabled=on||rev<0||!!pending;
}
const stamp=t=>new Date(t).toLocaleString('zh-TW',{hour12:false});
function synced(){
 pending=null;lastRead=Date.now();refresh.textContent='重新同步';
 cache();draw();lock('雲端已同步 · '+stamp(lastRead),false);
}
async function sync(){
 if(busy||document.querySelector('dialog[open]'))return;
 if(pending)return upload();
 lock('正在讀取'+region+'雲端庫存…',true);
 try{
  const data=await request('read',{rev,checked:tw?stockTime:undefined});
  let legacy;
  if(rev<0&&localStorage.getItem(key)&&!localStorage.getItem(key+':cloud')){
   const old=localStorage.getItem(key);
   if(old!=='[]'&&old!==JSON.stringify(data.rows)){
    localStorage.setItem(key+':legacy',old);
    legacy=validate(JSON.parse(old));
   }
  }
  if(data.rows)rows=validate(data.rows);
  rev=data.rev;
  {
   const f=data.feed;
   if(tw&&Array.isArray(f?.stock)){stockTime=f.checked;twStock=f.stock}
   $('#sourceName').textContent=platform+' · 自動同步'+(tw?' · 台灣小倉庫':'');
   feed.textContent=(f?.checked?((Date.now()-f.checked>2100000?'同步逾時 · ':'')+stamp(f.checked)+' · '+f.total+' 筆，已比對 '+f.matches+' 筆，重複 '+f.duplicates+' 筆'):'等待排程')+'。主機登入後每 15 分鐘更新兩類已建檔的唯一 SKU，空清單保留原值。';
  }
  synced();
  if(legacy?.length){
   if(!rev&&!rows.length&&confirm('偵測到舊版庫存，是否匯入空白雲端？'))save(legacy);
   else download(legacy);
  }
 }catch(e){lock('讀取失敗，請重新同步或登入 · '+e.message,false)}
}
function purchaseUrl(value){
 if(typeof value!=='string'||value.length>4096||!/^https?:\/\//i.test(value))return '';
 try{const u=new URL(value);return u.hostname&&!u.username&&!u.password?u.href:''}catch{return ''}
}
function readPurchase(el){
 const value=el.value.trim();
 check(!value||purchaseUrl(value),'請輸入完整的 https:// 或 http:// 商品連結，不要包含帳號密碼。');
 return value;
}
function purchaseControls(root,base,group){
 const url=purchaseUrl(base.buyUrl);
 const bar=node(root,'small','','giftLinks');
 if(url){
  const link=giftLink(bar,'前往叫貨 ↗',url);
  link.title=new URL(url).hostname;link.style.fontWeight='bold';
 }
 const change=node(bar,'button',url?'編輯連結':'＋ 購買連結');
 change.onclick=()=>{
  const dialog=$('#purchaseEditor'),input=$('#editUrl');
  $('#purchaseCode').textContent=[parts(base).product,base.title].filter(Boolean).join(' · ');
  input.value=url?base.buyUrl:'';
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();attempt(()=>{
   const buyUrl=readPurchase(input);
   save(rows.map(r=>groupKey(r)===group?{...r,buyUrl}:r));dialog.close();
  })};
  dialog.showModal();input.focus();
 };
}
function save(next){
 const links=new Map(rows.filter(r=>r.buyUrl).map(r=>[groupKey(r),r.buyUrl]));
 next=next.map(r=>r.buyUrl===undefined&&links.has(groupKey(r))?{...r,buyUrl:links.get(groupKey(r))}:r);
 for(const r of next)for(const k of ['product','color','size'])check(r[k]===undefined||typeof r[k]==='string'&&r[k].length<=120,'貨號、顏色或尺碼格式錯誤');
 check(rev>=0&&!busy&&!pending,'請先完成雲端同步');
 const used=new Set(next.filter(r=>!r.header).map(groupKey));
 rows=validate(next.filter(r=>!r.header||!used.has(groupKey(r))));
 pending={rev,rows};draw();upload();
}
async function upload(){
 lock('正在儲存至雲端，請勿關閉…',true);
 try{const data=await request('save',pending);rev=data.rev;synced()}
 catch(e){
  if(e.message==='版本衝突'){
   download(rows);pending=null;rev=-1;
   alert('其他裝置已更新或上次儲存已完成。已下載本次副本，請比對最新雲端庫存。');busy=false;return sync();
  }
  refresh.textContent='重試儲存';lock('尚未同步，請重試或備份 · '+e.message,false);
 }
}
refresh.onclick=sync;
addEventListener('beforeunload',e=>{if(pending){e.preventDefault();e.returnValue=''}});
const expanded=new Set();
function parts(r){
 const m=r.sku.replace(/^\d+[-_](?=[a-z]{0,4}\d{3,7}[-_])/i,'').match(/(?:^|[-_])([a-z]{0,4}\d{3,7})(?:[-_](.*))?$/i);
 const [color,size]=(m?.[2]||'').split(/[-_]/);
 return {product:r.product||m?.[1]||r.sku,color:r.color??(size?color:''),size:r.size??size??''};
}
const groupKey=r=>r.kind+':'+parts(r).product.toUpperCase();
const productDialog=$('#productEditor'),pf=productDialog.querySelector('form'),pc=$('#code'),pn=$('#productName'),pd=$('#productDays'),price=$('#productCost'),gp=$('#catalog');
function photo(root,code){
 if(!/^[a-z0-9_-]{1,99}$/i.test(code))return;
 const img=document.createElement('img');img.className='stock-photo';img.alt=code;img.loading='lazy';
 img.onerror=()=>{if(img.parentElement===root){img.remove();if(root.id==='photo')root.textContent='商品庫暫無圖片，仍可建檔'}};
 img.src='img/'+code.toUpperCase()+'.jpg?v='+Math.floor(Date.now()/3600000);root.prepend(img);
}
function preview(){
 const box=$('#photo'),code=pc.value.trim();box.textContent=code?'MURO 商品庫 · '+code:'';
 if(code)photo(box,code);
}
let typing;
pc.oninput=()=>{clearTimeout(typing);typing=setTimeout(preview,300)};

function newProduct(catalog){
 pf.reset();preview();gp.replaceChildren(...Array.from(picker.options,o=>o.cloneNode(true)));gp.parentElement.hidden=!catalog;
 productDialog.showModal();if(catalog)gp.focus();else pc.focus();
}
gp.onchange=()=>{const g=gifts.get(gp.value);pc.value=g?.sku||'';$('#buyUrl').value=/^\d+$/.test(g?.offer)?'https://detail.1688.com/offer/'+g.offer+'.html':'';pn.value=g?giftTitle(g).slice(0,180):'';price.value=g?giftCost(g)??'':'';preview()};
chooseGift.onclick=()=>newProduct(true);
pf.onsubmit=e=>{e.preventDefault();attempt(()=>{
 const product=pc.value.trim(),g=gifts.get(gp.value);
 check(product&&(!g||product===g.sku),'請確認貨號');
 const r={...blank(),header:true,sku:'@'+product,product,title:pn.value.trim(),buyUrl:readPurchase($('#buyUrl')),giftCode:g?.sku,lead:pd.value===''?null:pd.valueAsNumber,cost:price.value===''?null:price.valueAsNumber};
 check(!rows.some(x=>groupKey(x)===groupKey(r)),'此貨號已存在，請展開新增 SKU');
 $('#search').value='';$('#filter').value='all';expanded.add(groupKey(r));save([r,...rows]);productDialog.close();
})};
let suggested;
function suggest(){
 const sku=field('sku'),s=['product','color','size'].map(k=>field(k).value.trim()).filter(Boolean).join('-');
 if(!editing&&(!sku.value||sku.value===suggested))sku.value=suggested=s;
}
for(const k of ['color','size'])field(k).oninput=suggest;


function details(g){
 giftInfo.replaceChildren();giftHint.textContent='';
 if(!g)return;
 displayGift(giftInfo,g);
 const c=giftCost(g);
 giftHint.textContent=c===null?'成本資料不完整，請自行填寫。':(tw?'商品成本 ¥'+g.cny+' × 商品庫匯率 '+rate+'，未加運費。':'商品庫進貨成本為人民幣。')+'可依實際進價調整。';
}
function node(parent,tag,text,cls=''){
 const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el;
}
function worth(items){
 return items.some(r=>value(r)!==null)?money(items.reduce((sum,r)=>sum+(value(r)??0),0)):'—';
}
let stockTime=0,twStock=[];
const twBox=tw?node($('.platform:not(.giftPanel)'),'details',''):null;
const twSummary=tw?node(twBox,'summary',''):null,twSearch=tw?node(twBox,'input',''):null,twRows=tw?node(twBox,'div',''):null;
if(tw){
 twSearch.placeholder='搜尋 BigSeller SKU';twSearch.type='search';twSearch.oninput=drawTw;
 twSummary.style.cssText='padding:12px 0;cursor:pointer;font-weight:600';
 twRows.style.cssText='max-height:340px;overflow:auto;margin-top:8px';
 twBox.ontoggle=drawTw;
}
function drawTw(){
 twBox.hidden=!stockTime;
 if(!stockTime)return;
 const counts=new Map();
 for(const r of rows)if(!r.header){const k=r.sku.toUpperCase();counts.set(k,1+(counts.get(k)||0))}
 const sum=i=>twStock.reduce((s,x)=>s+x[i],0).toLocaleString('zh-TW');
 const unlisted=twStock.filter(x=>!counts.has(x[0].toUpperCase())).length;
 twSummary.textContent='全倉實盤 '+sum(1)+' 件 · 可用 '+sum(2)+' 件 · '+twStock.length+' 個有貨 SKU（'+unlisted+' 未建檔）';
 if(!twBox.open)return;
 twRows.replaceChildren();
 node(twRows,'small','以下為全倉有貨明細。僅已建檔規格計入下方分類與貨值。請按用途切換出貨現貨或贈品，再加入規格。');
 const query=twSearch.value.trim().toUpperCase();
 for(const [sku,qty,available] of twStock){
  const id=sku.toUpperCase();if(!id.includes(query))continue;
  const line=node(twRows,'div','','bar');
  node(line,'span',sku);node(line,'span','實盤 '+qty+' · 可用 '+available);
  if(counts.has(id)){node(line,'small',counts.get(id)>1?'用途重複，暫停同步':'已建檔');continue}
  node(line,'button','加入'+kinds[active]).onclick=()=>{
   const s=parts({sku}),base=rows.find(r=>r.kind===active&&parts(r).product.toUpperCase()===s.product.toUpperCase());
   edit(null,base||{...blank(),product:s.product});
   field('product').readOnly=!!base;field('product').maxLength=99;
   for(const [k,v] of Object.entries({...s,sku,qty,available}))field(k).value=v;
   estimate();
  };
 }
}


function draw(){
 if(tw)drawTw();
 renderGiftControls();
 $('#overall').textContent='兩類庫存總貨值　'+worth(rows)+(rows.some(r=>!r.header&&(missing(r)||r.qty===null))?'（尚有資料未填）':'');
 for(const button of document.querySelectorAll('[data-kind]')){
  const items=rows.filter(r=>!r.header&&r.kind===button.dataset.kind);
  const alerts=items.filter(r=>status(r)==='low').length;
  button.setAttribute('aria-pressed',String(active===button.dataset.kind));
  button.querySelector('small').textContent=items.length+' 個 SKU · '+worth(items)+(alerts?' · '+alerts+' 需叫貨':'');
 }
 const log=rows.filter(r=>r.kind===active&&r.imported&&!r.dmb&&!r.bigseller).sort((a,b)=>b.imported-a.imported)[0];
 $('#last').textContent=(log?'最近匯入 '+new Date(log.imported).toLocaleString('zh-TW')+' · '+(log.warehouse||'未指定倉庫')+'。':'尚未匯入本類報表。')+'請選擇 '+platform+' 的單品庫存清單（XLSX 或 TSV）。僅讀取檔案，不會回寫平台。';
 $('#again').hidden=!linked[active];
 drawCategory(rows.filter(r=>r.kind===active));
}
const allRows=()=>rows;
function drawCategory(all){const rows=all.filter(r=>!r.header);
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

 const groups=new Map();
 for(const r of all){
  const k=groupKey(r);
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(r);
 }
 let shown=0;
 const rank=a=>a.some(r=>status(r)==='low')?0:a.some(r=>status(r)==='pending')?1:2;
 for(const [k,list] of [...groups].sort((a,b)=>rank(a[1])-rank(b[1]))){
  const base=list[0],items=list.filter(x=>!x.header),product=parts(base).product;
  if(!list.some(r=>{
   const g=gifts.get(r.giftCode),s=parts(r);
   return [product,r.sku,r.title,s.color,s.size,g?.supplier,g?.type,g?.vendorCode].join(' ').toLowerCase().includes(q)
    &&(filter==='all'||(!r.header&&(filter==='missing'?missing(r):filter==='unknown'?r.qty===null:status(r)===filter)));
  }))continue;
  if(++shown>pageSize)continue;
  const head=node(body,'tr','','product'),open=expanded.has(k);
  const col=t=>{const c=node(head,'td',t);c.dataset.label=$('thead tr').cells[c.cellIndex].textContent;return c};
  const firstCol=col(''),toggle=node(firstCol,'button',(open?'▾ ':'▸ ')+product);
  toggle.setAttribute('aria-expanded',String(open));toggle.onclick=()=>{if(open)expanded.delete(k);else expanded.add(k);draw()};
  photo(firstCol,product);node(firstCol,'small',base.title);
  const counted=items.filter(x=>x.qty!==null),low=items.filter(x=>status(x)==='low').length,waiting=items.filter(x=>status(x)==='pending').length;
  const total=col(counted.length?counted.reduce((n,r)=>n+r.qty,0)+' 件':items.length?'未盤點':'0 件');
  if(counted.length<items.length)node(total,'small',(items.length-counted.length)+' 未盤');
  node(col(''),'mark',low?low+' 需叫貨':items.length+' SKU',low?'low':'');
  col(waiting?waiting+' 待到貨':base.lead==null?'—':'預計 '+base.lead+' 天');col(items.some(r=>r.cost!==base.cost)?'依規格':base.cost==null?'—':money(Math.round(base.cost*100)));
  const v=col(worth(items));if(items.some(missing))node(v,'small','缺成本');
  const ops=col('');
  node(ops,'button','＋ 新增 SKU').onclick=()=>{expanded.add(k);edit(null,base)};
  purchaseControls(firstCol,base,k);
  if(base.header)node(ops,'button','移除').onclick=()=>attempt(()=>{if(confirm('移除空貨號 '+product+'？'))save(allRows().filter(x=>x!==base))});
  if(!open)continue;
  for(const r of items){
   const state=status(r),gift=gifts.get(r.giftCode),tr=node(body,'tr','','variant');

  function cell(text=''){const td=node(tr,'td',text);td.dataset.label=$('thead tr').cells[td.cellIndex].textContent;return td}
  const first=cell();node(first,'b',r.sku);node(first,'small',[parts(r).color,parts(r).size].filter(Boolean).join(' / ')||r.title);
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
function edit(r,base=r){
 field('product').readOnly=true;editing=r;const data=r||{...blank(),title:base.title,kind:base.kind,product:parts(base).product,giftCode:base.giftCode,cost:base.cost,lead:base.lead};
 const p=r?parts(r):data;
 for(const k of ['product','color','size'])field(k).value=p[k]??'';
 field('kind').disabled=true;editor.querySelector('h2').textContent=(r?'編輯':'新增')+' SKU · '+p.product;
 suggested='';giftBox.hidden=!data.giftCode;picker.disabled=true;picker.value=data.giftCode||'';details(gifts.get(data.giftCode));form.dataset.gift=data.giftCode||'';
 for(const k of ['kind','sku','title','qty','available','limit','cost','lead'])field(k).value=data[k]??'';
 suggest();$('#orders').replaceChildren();data.orders.forEach(addOrder);$('#remove').hidden=!r;estimate();editor.showModal();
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
 for(const k of ['product','color','size'])r[k]=field(k).value.trim();if(form.dataset.gift)r.giftCode=form.dataset.gift; if(editing&&editing.sku===r.sku&&editing.kind===r.kind&&editing.qty===r.qty&&editing.available===r.available){
  r.dmb=editing.dmb;r.bigseller=editing.bigseller;r.imported=editing.imported;r.warehouse=editing.warehouse;
 }
 check(r.product&&r.product.length<=99,"請輸入貨號");if(tw&&r.bigseller===undefined&&!editing){const found=twStock.find(x=>x[0].toUpperCase()===r.sku.toUpperCase());if(found){check(!rows.some(x=>!x.header&&x.sku.toUpperCase()===r.sku.toUpperCase()),"這個 SKU 已建檔，請核對用途");if((r.qty!==found[1]||r.available!==found[2])&&!confirm("採用 BigSeller 實盤 "+found[1]+" 件、可用 "+found[2]+" 件？"))return;r.qty=found[1];r.available=found[2];r.bigseller=true;r.imported=stockTime}}
 const next=editing?rows.map(x=>x===editing?r:x):[...rows,r];
 save(next.map(x=>groupKey(x)===groupKey(r)?{...x,title:r.title}:x));
 if(active!==r.kind)document.querySelector('[data-kind="'+r.kind+'"]').click();
 editor.close();})};
$('#add').onclick=()=>newProduct(false);$('#order').onclick=()=>addOrder();
$('#remove').onclick=()=>attempt(()=>{if(confirm('刪除「'+kinds[editing.kind]+'」'+editing.sku+' 和所有叫貨紀錄？')){const next=rows.filter(x=>x!==editing);if(!next.some(x=>groupKey(x)===groupKey(editing))&&editing.product)next.push({...blank(),sku:'@'+editing.product,title:editing.title,product:editing.product,header:true,cost:editing.cost,lead:editing.lead,giftCode:editing.giftCode});save(next);editor.close()}});
document.querySelectorAll('.cancel').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#search').oninput=$('#filter').onchange=draw;
$('#backup').onclick=()=>download(rows);function download(rows){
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
  const r=group.get(id)||{...blank(),sku,product:code,color,size,title:[code,color,size].filter(Boolean).join(' · '),qty:0};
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
draw();sync();readGifts();
function poll(){
 if(document.hidden||window.frameElement?.hidden)return;
 if(!pending&&Date.now()-lastRead>60000)sync();
 if(active==='gift'&&Date.now()-giftTime>300000)readGifts();
}
setInterval(poll,90000);addEventListener('muro-workspace-shown',poll);document.addEventListener('visibilitychange',poll);
})();