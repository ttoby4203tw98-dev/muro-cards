(()=>{
'use strict';
const user=window.muroUser,endpoint='https://script.google.com/macros/s/AKfycbwQjvOneAmzGMLxYqpIc62z1_09Nx4lN2E7_6-8y5ADUfYN-FnO4OsKoFXQnQesRJaH8g/exec';
if(!user||!window.muroSession?.()||window.muroBoardRefresh)return;
const token=window.muroSession();
const active=()=>window.muroSession?.()===token&&window.muroUser?.id===user.id;
const make=(root,tag,txt)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;root.append(n);return n};
const btn=(root,label,fn)=>{const b=make(root,'button',label);b.type='button';b.onclick=fn;return b};
const time=s=>new Date(s).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Taipei'});
async function request(action,body={}){
 if(!active())throw Error('登入已變更');
 const res=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({...body,action,session:token,operator:user.operator}),signal:AbortSignal.timeout(45000)});
 const data=await res.json();
 if(!res.ok||!active()||!data.ok)throw Error(data.error==="conflict"?"conflict":data.error==='changed'?'協助內容已變更，請重新開啟。':'同步失敗，請稍後重試。');
 return data;
}
const shared=!!(user.operator||user.shared||window.muroCompany),eligible=user.admin||user.roles.length;
const cloverHome=!!document.getElementById('team-portal');
const host=make(document.getElementById('team-portal')||document.body,'div'),root=host.attachShadow({mode:'open'});
host.id='muro-mobile';
const paths={
首頁:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
工作日誌:'M7 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M8 2h8v4H8Zm0 9h8m-8 5h5',
打卡:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9ZM12 7v5l3 2M5 2 2 5m17-3 3 3',
我的:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0',
智庫:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
出貨:'M3 7l9-4 9 4-9 5-9-5v11l9 4 9-4V7M12 12v10M8 5l9 4',
行事曆:'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16m-12 5h2m4 0h2',
售後:'M3 15v-3a9 9 0 0 1 18 0v4m-18-3h4v6H5a2 2 0 0 1-2-2Zm18 0h-4v6h2a2 2 0 0 0 2-2ZM20 18q0 4-7 4',
next:'m9 6 6 6-6 6',close:'M6 6l12 12M6 18 18 6',send:'M3 4l18 8-18 8 2-8-2-8Zm2 8h14',talk:'M21 11.5c0 4.9-4 8.5-9 8.5-1.3 0-2.6-.2-3.7-.6L3 21l1.2-5A8.1 8.1 0 0 1 3 11.5C3 6.8 7 3 12 3s9 3.8 9 8.5ZM8 12h.1M12 12h.1M16 12h.1'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
make(root,'style',`*{box-sizing:border-box}:host{margin:0;color:#382831;background:#efe8e5;font:15px/1.55 "PingFang TC","Microsoft JhengHei",system-ui,sans-serif;--wine:#69344c;--muted:#85747b;--paper:#fcf9f6;--edge:#efe5e2}button,input,textarea,select{font:inherit;color:inherit;accent-color:var(--wine)}button,a{cursor:pointer;-webkit-tap-highlight-color:transparent}a{color:var(--wine);text-decoration:none}button{padding:0;border:0;background:none}button:active{opacity:.72}svg{width:23px;height:23px;vertical-align:middle;flex:none}small,.sub{font-size:13px;color:var(--muted)}[hidden]{display:none!important}#app{position:relative;margin:auto;max-width:490px;height:100vh;height:100dvh;background:var(--paper);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 6px 50px #53283618}
header,footer,.row,.between,.merch-head{display:flex;align-items:center;gap:10px}.between,.merch-head{justify-content:space-between}header{padding:calc(14px + env(safe-area-inset-top)) 20px 13px;color:var(--wine)}header b{font:700 23px Georgia,"Microsoft JhengHei";letter-spacing:2px}header span{letter-spacing:2px;font:bold 11px Arial}header small{margin-left:auto;font-size:11px;background:#f2ebe7;color:#826876;padding:3px 8px;border-radius:6px}
.pic{flex:none;display:inline-grid;place-items:center;background:#f1dcda;color:#864453;border-radius:50%;width:37px;height:37px;font-weight:600;overflow:hidden}.pic img{width:100%;height:100%;object-fit:cover}.p1{color:#56624e;background:#e0e8d9}main{padding:4px 18px 91px;overflow:auto;flex:1;scrollbar-width:none}
h1,h2,h3,p{margin:0}h1{font-size:23px;margin:5px 0 16px}h2{font-size:17px;margin:21px 0 11px}h3{font-size:16px}.card,.panel{border:1px solid var(--edge);border-radius:19px;background:white;box-shadow:0 4px 12px #5c2e3f04;padding:17px}.hero{border-radius:22px;position:relative;overflow:hidden;background:linear-gradient(112deg,#502539,#854a61 65%,#be7972);color:white;isolation:isolate;padding:21px 21px 23px}.hero svg.scene{position:absolute;inset:0;width:100%;height:100%;z-index:-1}.hero small{color:#f9e7e4;letter-spacing:1px}.hero h1{margin:8px 0 13px;font-size:25px}.hero button{background:#fff2;color:white;border:1px solid #fff5;padding:5px 12px;border-radius:20px;font-size:13px}.hero button svg{width:16px}
.icon{border-radius:14px;width:44px;height:44px;display:grid;place-items:center;background:#f7e9ec;color:#954961;flex:none}.t1{background:#f8ecdc;color:#9c6137}.t2{background:#e4eeea;color:#3a7063}.t3{background:#eee9f6;color:#69578f}
.line{width:100%;display:flex;align-items:center;gap:12px;text-align:left;padding:15px 0}.line+.line{border-top:1px solid var(--edge)}.line b,.line small{display:block}.line>svg:last-child{width:17px;color:#b29da3;margin-left:auto}.panel{padding:0 15px}.quick{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.quick a{font-size:13px;text-align:center;background:white;border:1px solid var(--edge);padding:13px 0 11px;border-radius:16px;color:inherit}.quick .icon{margin:0 auto 7px}.note{margin-top:15px;font-size:12px;color:var(--muted)}.solid,.soft,#stock-refresh{background:var(--wine);color:white;border-radius:12px;padding:10px 15px;font-weight:600;font-size:14px}.soft,#stock-refresh{color:var(--wine);background:#f7edf0}.wide{width:100%;margin-top:13px}.big{height:82px;width:82px;font-size:32px}.center{text-align:center}.prefs{padding:14px 0;display:flex;align-items:center;justify-content:space-between;gap:10px}.prefs+.prefs{border-top:1px solid var(--edge)}select{padding:8px;border-radius:10px;border:1px solid var(--edge);background:white;max-width:55%}input[type=checkbox]{width:21px;height:21px;vertical-align:middle}footer{z-index:4;background:#fffffff5;box-shadow:0 -5px 25px #65384c08;justify-content:space-around;gap:0;border-top:1px solid var(--edge);padding:7px 8px calc(8px + env(safe-area-inset-bottom))}footer button{flex:1;font-size:12px;color:#84737c}footer i{display:grid;place-items:center;margin:auto;width:53px;height:32px;border-radius:18px;margin-bottom:2px}footer button[aria-current]{font-weight:bold;color:var(--wine)}footer button[aria-current] i{background:#f3e5e9}footer .pic{width:25px;height:25px}
footer{position:fixed;inset:auto 0 0;z-index:975;margin:auto;max-width:610px;border-radius:18px 18px 0 0}
@media(min-width:900px) and (min-height:541px), (min-width:900px) and (pointer:fine){footer{display:none!important}}
dialog{color:inherit;background:#fcf9f6;border:0;width:min(410px,94vw);border-radius:22px;padding:20px;max-height:88dvh}
@media(max-width:899px),(pointer:coarse){
 footer{padding-left:calc(8px + var(--safe-l));padding-right:calc(8px + var(--safe-r))}
 dialog{
 inset:var(--safe-t) var(--safe-r) var(--safe-b) var(--safe-l);margin:auto;
 max-width:calc(100vw - var(--safe-l) - var(--safe-r) - 20px);
 max-height:calc(100vh - var(--safe-t) - var(--safe-b) - 20px);
 max-height:calc(100dvh - var(--safe-t) - var(--safe-b) - 20px);
 overflow:auto;overscroll-behavior:contain;padding:0 clamp(12px,4vw,20px) 16px;overflow-wrap:anywhere}
 dialog>.between{position:sticky;top:0;background:#fcf9f6;z-index:1;padding:10px 0}
 dialog h1{margin:0;font-size:clamp(21px,6vw,26px)}
 .prefs{flex-wrap:wrap;gap:6px}.prefs select{max-width:100%;font-size:16px}
}
dialog::backdrop{background:#2d10255c}button:disabled{opacity:.55}.prefs{width:100%}#status{margin:12px 0;min-height:24px;color:#78394d}fieldset{border:0;margin:0;padding:0;min-width:0}
`);
make(document.head,'style',`:root{--safe-t:env(safe-area-inset-top,0px);--safe-b:env(safe-area-inset-bottom,0px);--safe-l:env(safe-area-inset-left,0px);--safe-r:env(safe-area-inset-right,0px)}
body{padding-bottom:calc(150px + env(safe-area-inset-bottom))!important}html{scroll-padding-top:var(--safe-t);scroll-padding-bottom:calc(100px + var(--safe-b))}
body:has(#team-portal[hidden]) #muro-bubble{display:none!important}
#team-portal .hero{background:none;color:#64354a;padding:0}
@media(max-width:899px),(pointer:coarse){
 #team-portal .hero{padding-top:calc(env(safe-area-inset-top,0px) + clamp(8px,2.8vw,14px))}
 #team-portal{padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)}
 #team-portal .brand{gap:clamp(6px,2vw,10px);flex-wrap:wrap}
 #team-portal .brand h1{font-size:clamp(24px,7vw,30px)}
 #team-portal .brand button{flex-shrink:0}
 #team-portal .welcome{padding:clamp(14px,5vw,22px)}
 #team-portal #today{font-size:clamp(11px,3.2vw,13px);font-weight:400}
}
@media(max-width:374px){#team-portal .brand span{display:none}}
#team-portal .brand{color:#64354a;margin-bottom:16px;display:flex;align-items:center}
#team-portal .brand .muro-signout{color:#64354a;border-color:#dbc6ce;margin-left:auto}
#team-portal .welcome{background:linear-gradient(112deg,#502539,#854a61 65%,#be7972);position:relative;isolation:isolate;overflow:hidden;color:white;padding:22px;border-radius:22px}
#team-portal .scene{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
#team-portal .welcome p{font-weight:bold;font-size:23px;opacity:1;margin:8px 0 12px}#team-portal .welcome a{border-radius:22px;padding:5px 13px;background:#fff2;color:white;text-decoration:none;font-size:14px;border:1px solid #fff6;display:inline-block}
#team-portal .grid{margin-top:0;gap:10px}#team-portal .grid h2{margin:5px 0 0;font-size:17px}#team-portal .tools{display:grid;gap:7px;grid-template-columns:repeat(4,1fr)}
#team-portal .tools a.card{padding:12px 0;display:grid;justify-items:center;gap:6px;font-size:13px;text-align:center;min-width:0;min-height:0}
#team-portal .tools .ico{width:42px;height:42px}#team-portal .grid .ico svg{width:24px;height:24px;color:#754257}
`);
const bar=make(root,'footer'),mine=make(root,'dialog'),get=id=>root.getElementById(id);
mine.innerHTML='<div class="between"><h1>我的</h1><button class="soft" id="close">關閉</button></div><fieldset><div class="card center"><button id="photo" aria-label="選擇大頭貼" class="pic big"></button><h2 id="who" style="margin:8px"></h2><input type="file" hidden id="upload" accept="image/*"><button id="choose" class="soft">更換大頭貼</button> <button id="remove" class="soft">移除</button></div><h2>偏好設定</h2><div class="panel"><label class="prefs">顯示通知提醒<input id="show" type="checkbox"></label><label class="prefs">底部按鈕排列<select id="order"><option value="1">日誌、打卡</option><option value="2">打卡、日誌</option><option value="0">隱藏打卡</option></select></label></div><button class="solid wide" id="save">儲存並同步</button></fieldset><div id="status" role="status"></div><button class="soft" id="retry">重新讀取</button> <button class="soft" id="exit">登出 MURO</button>';
const field=mine.querySelector('fieldset'),status=get('status'),canSave=eligible&&!shared;
get('who').textContent=user.operator||user.name;get('exit').onclick=window.muroLogout;get('close').onclick=()=>mine.close();
let pref={},draft='',busyProfile=false,ready=false,profileSeq=0,account;
function avatar(node,pic){
 node.textContent=(user.operator||user.name).slice(0,1);
 if(pic){node.replaceChildren();const img=make(node,'img');img.src=pic;img.alt='';img.style.cssText='height:100%;width:100%;object-fit:cover;border-radius:50%'}
}
function nav(){
 bar.replaceChildren();
 for(const label of pref.swap?['首頁','打卡','工作日誌','我的']:['首頁','工作日誌','打卡','我的']){
  if(label==='打卡'&&pref.noClock||label==='工作日誌'&&!eligible)continue;
  const url={'首頁':'team.html','打卡':'punch.html?v=mobile12','工作日誌':'work-log.html?v=mobile12'}[label];
  const b=btn(bar,'',()=>url?location.assign(url):showMine());
  b.innerHTML='<i>'+icon(label)+'</i>'+label;
  if(!url&&pref.pic){const i=b.querySelector('i');i.replaceChildren();const p=make(i,'span');p.className='pic';avatar(p,pref.pic)}
  if(url&&location.pathname.endsWith(url.split('?')[0]))b.setAttribute('aria-current','page');
 }
 if(account)avatar(account,pref.pic);
 document.documentElement.classList.toggle('mute-muro',!!pref.mute);
}
function form(){
 field.disabled=!ready||busyProfile;draft=pref.pic||'';avatar(get('photo'),draft);get('remove').hidden=!draft;
 get('show').checked=!pref.mute;get('order').value=pref.noClock?'0':pref.swap?'2':'1';
}
function showMine(){form();mine.showModal();mine.scrollTop=0}
window.MuroOpenProfile=()=>{if(active())showMine()};
async function sync(save=false){
 if(!canSave||busyProfile||!active())return;
 const seq=++profileSeq;busyProfile=true;field.disabled=true;status.textContent=save?'正在儲存…':'正在同步…';
 try{
  const d=await request(save?'deskSave':'deskProfile',save?{profile:{rev:pref.rev,pic:draft,mute:!get('show').checked,swap:get('order').value==='2',noClock:get('order').value==='0'}}:{});
  if(!d.profile||!active()||seq!==profileSeq)throw Error();
  pref=d.profile;ready=true;nav();busyProfile=false;form();status.textContent=save?'已同步至你的 MURO 帳號。':'更換裝置後，登入同一個 Google 帳號即可沿用。';
 }catch(e){status.textContent=e.message==='conflict'?'另一台裝置已更新，請重新讀取。':'同步失敗，請再試一次。'}
 finally{busyProfile=false;field.disabled=!ready}
}
get('save').onclick=()=>sync(true);get('retry').onclick=()=>sync();
get('choose').onclick=get('photo').onclick=()=>get('upload').click();
get('remove').onclick=()=>{draft='';avatar(get('photo'),'');get('remove').hidden=true;status.textContent='尚未儲存'};
field.onchange=()=>status.textContent='尚未儲存';
get('upload').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';field.disabled=true;busyProfile=true;
 try{
  const img=await createImageBitmap(f),c=document.createElement('canvas'),w=Math.min(img.width,img.height);
  for(const size of [192,144,112]){
   c.width=c.height=size;c.getContext('2d').drawImage(img,(img.width-w)/2,(img.height-w)/2,w,w,0,0,size,size);
   const url=c.toDataURL('image/jpeg',.78);if(url.length<=26000){draft=url;break}
  }
  img.close();avatar(get('photo'),draft);get('remove').hidden=false;status.textContent='尚未儲存';
 }catch{status.textContent='無法讀取，請選擇 JPG 或 PNG 圖片。'}finally{field.disabled=false;busyProfile=false}
};
const portal=document.getElementById('team-portal');
if(portal){
 const brand=portal.querySelector('.brand'),hero=portal.querySelector('.hero .wrap'),grid=portal.querySelector('.grid');
 account=btn(brand,'',showMine);account.style.cssText='width:38px;height:38px;overflow:hidden;border-radius:50%;border:0;background:#eedbdc;color:#683446;padding:0;cursor:pointer';account.setAttribute('aria-label','我的設定');
 const h=make(hero,'div');h.className='welcome';h.innerHTML='<svg class="scene" viewBox="0 0 360 158" preserveAspectRatio="none"><defs><linearGradient id="sky" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#ffedde"/><stop offset="1" stop-color="#efb48a"/></linearGradient></defs><circle cx="282" cy="68" r="36" fill="url(#sky)"/><circle cx="282" cy="68" r="48" stroke="#fff" fill="none" opacity=".21"/><path d="M130 158Q201 67 268 87T360 68V158" fill="#d18b84"/><path d="M92 158Q166 85 243 111T360 78V158" fill="#a95e70"/><path d="M158 158Q228 112 278 120T360 92V158" fill="#81405c"/><path d="M145 158Q196 90 277 139T360 123V158" fill="#5d2c48"/><g fill="#ffe9d0"><path d="M211 27l2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm118 31 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/><circle cx="234" cy="20" r="1.4"/></g></svg>';h.append(hero.querySelector('#today'),hero.querySelector('p'));h.querySelector('p').textContent='你好，'+user.name;
 const clock=grid.querySelector('a[href^="punch"]');make(h,'a','前往打卡 ›').href=clock.href;clock.remove();
 grid.prepend(make(grid,'h2','今日工作'));
 const log=grid.querySelector('a[href^="work-log"]');if(log){log.querySelector('.ico').innerHTML=icon('工作日誌');if(user.admin)log.querySelector('small').textContent='工作日誌';else if(user.roles.includes('assistant'))log.querySelector('small').textContent='出貨、上架商品與客服售後'}
 make(grid,'h2','常用工具');const tools=make(grid,'div');tools.className='tools';
 for(const [path,k] of Object.entries({'muro-hub':'智庫',shipping:'出貨',calendar:'行事曆',sop:'售後'})){
 const a=grid.querySelector('a[href*="'+path+'.html"]');if(a){a.innerHTML='<div class="ico c4">'+icon(k)+'</div>'+k;tools.append(a)}
 }
}
nav();form();
if(canSave){sync();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!mine.open)sync()});window.addEventListener('pageshow',e=>{if(e.persisted&&!mine.open)sync()})}
else{field.disabled=true;get('retry').hidden=true;status.textContent=shared?'公司共用帳號不儲存個人偏好，請改用個人帳號。':'開通職務後即可同步個人偏好。'}
if(!eligible||shared&&!user.operator)return;

let stockBusy=false,stockTime=0,stockInfo='';
const stockText=t=>{const l=document.getElementById('stock-line');if(l)l.textContent=t};
window.muroStock=async(force=false)=>{
 if(!document.getElementById('stock-line')||!active())return;
 if(stockBusy)return;
 if(!force&&Date.now()-stockTime<60000)return stockText(stockInfo);
 stockBusy=true;stockText('正在讀取盤點表…');
 try{
  const {stock:s}=await request('deskStock');
  stockInfo=(!s.total?'尚未建立盤點清單':(s.issues?'數量待核對 · '+s.issues+' 項異常':s.counted?'已盤 '+s.units+' 件':'尚未盤點')+'　｜　'+(s.unfilled?'還有 '+s.unfilled+' 列未盤':s.issues?'請核對庫存表':'清單已盤完'))+' · '+time(Date.now());
  stockTime=Date.now();stockText(stockInfo)
 }catch{stockText('無法取得現貨，請更新數量或開啟盤點表。')}finally{stockBusy=false}
};
window.muroStock();
make(document.head,'style',`
#muro-bubble{position:fixed;right:14px;bottom:calc(22px + env(safe-area-inset-bottom));z-index:980;box-shadow:0 5px 16px #45132738;color:white;background:#63384a;border:2px solid #fff;border-radius:28px;font-size:14px;padding:12px 16px;cursor:pointer;width:auto;line-height:20px}
#muro-bubble[hidden]{display:none}
#muro-bubble[data-caught=true]{background:#fff;color:#613848;border:1px solid #dcc7ce}
#muro-mail{border:none;border-radius:20px;background:#fffcfa;color:#482937;width:min(430px,92vw);max-height:80dvh;overflow:auto;padding:18px;box-sizing:border-box}
#muro-mail::backdrop{background:#26101c66}
#muro-mail header,#muro-mail footer{background:none;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0;color:inherit;position:static;margin:0}
#muro-mail article{border-top:1px solid #eee0df;margin-top:14px;padding:14px 0 0;overflow-wrap:anywhere}
#muro-mail button{cursor:pointer;width:auto;border:1px solid #dac5cc;border-radius:12px;padding:10px;font:inherit;font-size:14px;background:white;color:#66364a}
#muro-mail button.confirm{background:#63384a;color:white}
#muro-mail small,.ops-receipts{display:block;color:#795867;font-size:13px;margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}
#muro-mail p{white-space:pre-wrap;font-size:16px;color:#382430;margin:10px 0}
#muro-mail textarea{display:block;box-sizing:border-box;font:inherit;font-size:16px;border:1px solid #dcc8cf;border-radius:10px;padding:10px;width:100%;min-height:65px;margin:8px 0}
`);
make(document.head,'style',`
#muro-bubble{display:grid;place-items:center;bottom:calc(88px + env(safe-area-inset-bottom));right:calc(16px + var(--safe-r));background:linear-gradient(145deg,#914b66,#572338);width:56px;height:56px;border:0;padding:0;border-radius:50%;color:white}
#muro-bubble svg{width:32px;height:32px}#muro-bubble span:not(:empty){position:absolute;top:-4px;right:-2px;background:#d54545;border-radius:20px;min-width:23px;font:bold 12px/19px Arial;color:white;border:2px solid white}
.mute-muro #muro-bubble,#muro-bubble[hidden]{display:none!important}
#muro-mail{margin:auto max(10px,calc(50vw - 480px)) calc(20px + env(safe-area-inset-bottom)) auto;width:min(400px,95vw);max-height:88dvh;background:#fcf7f6}
#muro-mail p{border-radius:4px 16px 16px;background:white;box-shadow:0 2px 8px #53253f0b;padding:12px;max-width:88%;width:fit-content;margin:5px 0 10px}
#muro-mail p.own{margin-left:auto;background:#68364b;color:white;border-radius:16px 4px 16px 16px}
#muro-mail .feed{max-height:37dvh;overflow:auto}#muro-mail header{position:sticky;top:-18px;background:#fcf7f6;padding:6px 0;z-index:1}
#muro-mail textarea{background:white;color:#36152a}#muro-mail button[hidden]{display:none}
`);

const sunIcon='<svg aria-hidden="true" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="10.5" fill="currentColor"/><g stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M24 4.5v6M24 37.5v6M4.5 24h6M37.5 24h6M10.2 10.2l4.2 4.2M33.6 33.6l4.2 4.2M37.8 10.2l-4.2 4.2M14.4 33.6l-4.2 4.2"/></g></svg>';
const bubble=btn(document.body,cloverHome?'每日智庫與通知':'協助',()=>{draw();panel.showModal()});bubble.id='muro-bubble';bubble.innerHTML=(cloverHome?sunIcon:icon('talk'))+'<span></span>';bubble.hidden=!cloverHome;
const panel=make(document.body,'dialog');panel.id='muro-mail';panel.setAttribute('aria-label',cloverHome?'每日智庫與專屬通知':'團隊協助');
let quizPane,noticePane,quizTab,noticeTab,quizProgress,quizFallback,poolPane,poolTab,activeSunTab='quiz',poolLoaded=false,poolOpenPage='選品池',poolSwitch=null;
if(cloverHome){
 bubble.classList.add('muro-clover');bubble.setAttribute('aria-label','小太陽：每日智庫與專屬通知');
 panel.classList.add('muro-clover-panel');
 make(document.head,'style',`
 #muro-bubble.muro-clover,#muro-bubble.muro-clover[data-caught=true]{background:linear-gradient(145deg,#f7e2ac,#e0b572);color:#975b28;border:2px solid #fff7e7;box-shadow:0 5px 17px #86563235;width:59px;height:59px}
 #muro-bubble.muro-clover svg{width:36px;height:36px}.mute-muro #muro-bubble.muro-clover:not([hidden]){display:grid!important}.mute-muro #muro-bubble.muro-clover span{display:none}
 #muro-mail.muro-clover-panel{color:#563d36;background:#fbfaf5;padding:18px 18px 20px;max-height:83dvh}
 #muro-mail.muro-clover-panel header{background:#fbfaf5}
 #muro-mail .sun-panel-close{display:flex;justify-content:flex-end;position:static;padding:0}
 #muro-mail .sun-panel-close button{display:grid;place-items:center;width:30px;height:30px;padding:0;border:0;background:#f2e9df;color:#77584a;border-radius:50%}
 #muro-mail .sun-panel-close svg{width:17px;height:17px}
 #muro-mail .sun-admin-link{display:flex;align-items:center;justify-content:space-between;gap:10px;text-decoration:none;background:white;border:1px solid #e8d6c5;border-radius:14px;color:#724d37;padding:14px;font-weight:650;line-height:1.5}
 #muro-mail .sun-admin-link:focus-visible{outline:2px solid #a06d43;outline-offset:3px}
 #muro-mail .sun-admin-link svg{width:18px;height:18px;flex-shrink:0}

 #muro-mail .sun-admin-note{display:block;font-size:13px;margin:10px 0;color:#846d5b;white-space:normal}
 #muro-mail .clover-tabs.sun-admin-tabs{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
 #muro-mail .clover-tabs.sun-admin-tabs button{font-size:13px;padding:10px 4px}
 #muro-mail .sun-admin-toolbar{display:flex;align-items:center;gap:8px;margin-bottom:12px}
 #muro-mail .sun-admin-toolbar input{flex:1;min-width:0;color:#684d3e;background:#fff;border:1px solid #e6d9ca;border-radius:10px;padding:9px;font:inherit}
 #muro-mail .sun-admin-status{color:#79563a;background:#f9eedc;border:1px solid #eadaae;border-radius:12px;padding:12px;line-height:1.5;font-size:14px}
 #muro-mail .sun-question,#muro-mail .sun-member{padding:14px;margin:10px 0;background:#fff;border:1px solid #e8dcd1;border-radius:14px}
 #muro-mail .sun-question-top,#muro-mail .sun-member-summary{display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:default;color:#674838}
 #muro-mail .sun-member-summary{cursor:pointer}#muro-mail .sun-member-summary span{color:#a36a44;font-weight:700}
 #muro-mail .sun-field{display:block;font-size:13px;margin:10px 0;color:#7c5e4c}
 #muro-mail .sun-field input,#muro-mail .sun-field textarea,#muro-mail .sun-field select{display:block;box-sizing:border-box;width:100%;min-height:37px;margin:4px 0 0;padding:8px;border:1px solid #e4d7ca;border-radius:8px;font:inherit;font-size:15px;color:#604231;background:#fffdf9;resize:vertical}
 #muro-mail .sun-field textarea{min-height:52px}#muro-mail .sun-field :disabled{background:#f6f2ec;color:#897a70}
 #muro-mail .sun-primary{width:100%;background:#a36a44;border:0;color:#fff;font-weight:650;padding:11px}
 #muro-mail .sun-answer{margin:11px 0 0;padding-top:9px;border-top:1px solid #efe5da;font-size:14px;line-height:1.5}
 #muro-mail #muro-preview-round .mq{margin:0;padding:13px;border:1px solid #eee2d6;background:#fff}
 #muro-mail #muro-preview-round .mq p{background:none;box-shadow:none;max-width:none;width:auto;margin:6px 0;padding:0}
 #muro-mail #muro-preview-round .mq button{display:block;width:100%;text-align:left;white-space:normal;background:#f9f0e6;border-color:#eddecf;color:#795039}
 
 #muro-mail .clover-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:8px;margin:16px 0}
 #muro-mail .clover-tabs button{padding:11px 5px;background:#f4eee5;border:1px solid #e7d9c8;color:#805a40;font-weight:600}
 #muro-mail .clover-tabs button[aria-selected=true]{background:#a36a44;border-color:#a36a44;color:#fff}
 #muro-mail .clover-score{padding:17px 15px;background:linear-gradient(125deg,#f7e9d3,#fcf5e9);border:1px solid #eadcc6;border-radius:17px;margin:0 0 12px}
 #muro-mail .clover-score p,#muro-mail #muro-round p,#muro-mail .clover-fallback{background:none;box-shadow:none;border-radius:0;width:auto;max-width:none;padding:0;margin:6px 0;white-space:normal;color:inherit}
 #muro-mail .clover-score strong{font-size:28px;font-variant-numeric:tabular-nums;color:#9b623b}
 #muro-mail .clover-score small{color:#8b6a51;line-height:1.45;margin:3px 0}
 #muro-mail .clover-track{height:8px;border-radius:99px;background:#e7d7be;overflow:hidden;margin:10px 0}
 #muro-mail .clover-track i{display:block;height:100%;width:0;background:#c7975c;transition:width .2s}
 #muro-mail #muro-round .mq{margin:0;padding:13px;border:1px solid #eee2d6;background:#fff}
 #muro-mail #muro-round .mq button{display:block;width:100%;text-align:left;white-space:normal;background:#f9f0e6;border-color:#eddecf;color:#795039}
 #muro-mail #muro-round .mq button:active{background:#a36a44;color:white}
 #muro-mail .clover-pane[hidden],#muro-mail .clover-fallback[hidden]{display:none!important}
 `);
 const closeRow=make(panel,'div');closeRow.className='sun-panel-close';const closeBtn=btn(closeRow,'',()=>panel.close());closeBtn.innerHTML=icon('close');closeBtn.setAttribute('aria-label','關閉');
 const tabs=make(panel,'div');tabs.className='clover-tabs';tabs.setAttribute('role','tablist');
 quizTab=btn(tabs,'每日挑戰',()=>showClover('quiz'));

 noticeTab=btn(tabs,'專屬通知',()=>showClover('notice'));if(eligible&&!shared){poolTab=btn(tabs,'選品池',()=>showClover('pool'));poolTab.setAttribute('role','tab')}
 quizTab.setAttribute('role','tab');noticeTab.setAttribute('role','tab');
 quizPane=make(panel,'section');quizPane.className='clover-pane';quizPane.setAttribute('role','tabpanel');
 const score=make(quizPane,'div');score.className='clover-score';
 make(score,'small','雲端學習積分');quizProgress=make(score,'strong','—');make(score,'small','每天 2 題 · 答對 1 題 1 分');
 const track=make(score,'div');track.className='clover-track';const fill=make(track,'i');
 make(score,'small','50 積分可換 ¥100 人民幣（兌換功能尚未開通）');
 const round=document.getElementById('muro-round');
 quizFallback=make(quizPane,'div',user.admin?'今日尚未取得挑戰題目。':'請先完成今日上班打卡，或稍後重新讀取今日題目。');quizFallback.className='clover-fallback';
 if(round){quizPane.append(round);new MutationObserver(()=>{quizFallback.hidden=!round.hidden}).observe(round,{attributes:true,attributeFilter:['hidden']});quizFallback.hidden=!round.hidden}
 function updateQuizScore(status){
  if(!status||!Number.isFinite(status.points))return;
  quizProgress.textContent=status.points+' 分';
  fill.style.width=Math.max(0,Math.min(100,status.points/50*100))+'%';
 }
 addEventListener('muro-quiz-state',e=>updateQuizScore(e.detail));updateQuizScore(window.MuroQuizStatus);
 noticePane=make(panel,'section');noticePane.className='clover-pane';noticePane.setAttribute('role','tabpanel');if(poolTab){poolPane=make(panel,'section');poolPane.className='clover-pane sel-board';poolPane.setAttribute('role','tabpanel')}
 showClover('quiz');
}
function showClover(tab){
 if(!cloverHome||!quizPane||!noticePane)return;
 activeSunTab=tab;
 for(const [key,pane,control] of [['quiz',quizPane,quizTab],['notice',noticePane,noticeTab],['pool',poolPane,poolTab]]){if(pane)pane.hidden=tab!==key;if(control)control.setAttribute('aria-selected',String(tab===key))}
 if(tab==='notice')draw();else if(tab==='pool')mountPool();
}

const poolEndpoint='https://script.google.com/macros/s/AKfycbwQjvOneAmzGMLxYqpIc62z1_09Nx4lN2E7_6-8y5ADUfYN-FnO4OsKoFXQnQesRJaH8g/exec';
async function poolOwnerApi(action,body={}){const session=window.muroSession();if(!active()||!user.admin)throw Error('需要管理權限');const headers={'X-Muro-Owner':'1','Content-Type':'application/json'};if(action==='watchAdd')headers['X-Muro-Owner-Update']='manual-v1';const r=await fetch('http://127.0.0.1:18648/owner/v1',{method:'POST',headers,body:JSON.stringify({...body,session,action}),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});if(!r.ok||!active())throw Error('本機資料服務暫不可用');return r.json()}
function mountPool(){if(!poolPane||poolLoaded)return;poolLoaded=true;poolPane.replaceChildren();make(poolPane,'p','讀取選品池…');const start=()=>{if(!active())return;poolPane.replaceChildren();const nav=make(poolPane,'div');nav.className='sel-nav';const body=make(poolPane,'div');let name=poolOpenPage;const open=next=>{name=next;for(const b of nav.querySelectorAll('[data-page]'))b.setAttribute('aria-pressed',String(b.dataset.page===next));body.replaceChildren();window.poolBoard(body,poolOwnerApi,next==='試穿審核',open,nav,{identity:user,endpoint:poolEndpoint,visible:()=>panel.open&&activeSunTab==='pool'})};for(const key of ['選品池','試穿審核'])btn(nav,key,()=>open(key)).dataset.page=key;btn(nav,'重新整理',()=>open(name));poolSwitch=open;open(name)};
 const style=document.createElement('link');style.rel='stylesheet';style.href='selection.css?v=7';document.head.append(style);if(window.poolBoard){start();return}const script=document.createElement('script');script.src='pool.js?v=sunpool1';script.onload=start;script.onerror=()=>{poolLoaded=false;poolPane.replaceChildren();btn(poolPane,'重新載入',mountPool)};document.body.append(script)}
window.openMuroPool=(next='選品池')=>{if(!poolTab||!active())return;poolOpenPage=next;if(poolSwitch)poolSwitch(next);showClover('pool');if(!panel.open)panel.showModal()};
let data=null,busy=false,serial=0;
const own=t=>t.receipts.find(r=>r.self);
window.muroReceipts=n=>{
 const task=data?.items.find(t=>t.id===n.dataset.request&&t.updated===n.dataset.updated);
 n.textContent=!task?'':task.receipts.map(r=>r.name+' · '+(r.at?'已確認 '+time(r.at):'已回覆，尚未確認')+(r.text?'　'+r.text:'')).join('\n')||(task.open?'尚無人確認':'');
};
function unread(t,seen=false){
 const last=t.messages?.filter(x=>!x.self).at(-1)?.updated;if(!last)return false;
 const key='muro-read-'+user.id+'-'+t.rev;
 try{if(seen)localStorage.setItem(key,last);return localStorage.getItem(key)!==last}catch{return false}
}
function update(d){
 data=d;
 const list=d.items.filter(t=>(t.mine||t.author)&&t.open);
 const n=list.filter(t=>t.mine&&!own(t)?.at||unread(t)).length;
 bubble.hidden=shared;bubble.querySelector('span').textContent=n||'';bubble.dataset.caught=String(!n);
 if(noticeTab)noticeTab.textContent='專屬通知'+(n?' · '+n:'');
 bubble.setAttribute('aria-label',(cloverHome?'小太陽，每日智庫、選品池與專屬通知':'團隊協助')+'，'+n+' 件待確認');
 document.querySelectorAll('.ops-receipts').forEach(window.muroReceipts);
}
const drafts=new Map();function draw(){
 const target=cloverHome?noticePane:panel;if(!target)return;
 target.replaceChildren();const top=make(target,'header');make(top,'b',cloverHome?'我的通知':'團隊協助');btn(top,'更新',async()=>{if(!busy){await window.muroBoardRefresh();draw()}});if(!cloverHome)btn(top,'關閉',()=>panel.close());
 if(!data){make(target,'small','尚未讀取通知，請按更新。');return}
 const items=data.items.filter(t=>(t.mine||t.author)&&t.open).sort((a,b)=>Number(!!own(a)?.at)-Number(!!own(b)?.at));
 if(!items.length)make(target,'p','目前沒有專屬通知。');
 for(const t of items){
  const card=make(target,'article'),r=own(t);
  make(card,'small',t.person+' · '+t.date+' · '+({manager:'主管',host:'主播',control:'中控',all:'全體'}[t.target]||'協助'));
  const feed=make(card,'div');feed.className='feed';make(feed,'p',t.detail).className=t.author?'own':'';
  for(const msg of t.messages||[]){const l=make(feed,'small',msg.name+' · '+time(msg.updated));if(msg.self)l.style.textAlign='right';make(feed,'p',msg.body).className=msg.self?'own':''}
  requestAnimationFrame(()=>{feed.scrollTop=feed.scrollHeight});
  if(t.author)make(card,'small',t.receipts.map(x=>x.name+' · '+(x.at?'已確認 '+time(x.at):'已回覆')).join('、')||'等待同事確認');
  unread(t,true);
  if(data.shared){make(card,'small','請用個人 Google 帳號回覆與確認。');continue}
  const state=make(card,'small',r?.at?'已確認收到 · '+time(r.at):r?.text?'已回覆，尚未確認':'尚未確認');state.setAttribute('role','status');
  const f=make(card,'textarea');f.maxLength=300;f.placeholder='補充回覆（選填）';f.value=drafts.get(t.rev)||'';f.oninput=()=>drafts.set(t.rev,f.value);f.setAttribute('aria-label','補充回覆');
  const foot=make(card,'footer');
  async function send(confirm){
    if(busy)return;
    if(!confirm&&!f.value.trim()){state.textContent='請先輸入回覆。';f.focus();return}
    busy=true;serial++;f.disabled=true;state.textContent='正在儲存…';
    try{
      const d=await request('deskReply',{id:t.id,rev:t.rev,text:f.value.trim(),confirm});
      if(!d.items)throw Error('請重新整理');
      update(d);
      const receipt=own(d.items.find(v=>v.rev===t.rev));
      state.textContent=receipt?.at?'已確認收到 · '+time(receipt.at):'已回覆，尚未確認';
      drafts.delete(t.rev);draw()
    }catch(e){state.textContent='未能確認儲存結果。'+e.message}
    finally{busy=false;f.disabled=false}
  }
  btn(foot,'送出回覆',()=>send(false));
  const ack=btn(foot,'確認收到',()=>send(true));ack.className='confirm';ack.hidden=!!r?.at||t.author;if(t.author)state.textContent='';
 }
}
window.muroBoardRefresh=async()=>{
 if(!active()||busy||document.hidden)return;
 const seq=++serial;
 try{const d=await request('deskBoard');if(seq===serial&&Array.isArray(d.items)){const changed=panel.open&&JSON.stringify(d.items)!==JSON.stringify(data?.items);update(d);if(changed&&(!cloverHome||!noticePane.hidden)&&!panel.querySelector('textarea:focus'))draw()}}
 catch{if(!active()){bubble.hidden=true;panel.close()}else if(!data){bubble.hidden=shared;bubble.title='重新讀取通知'}}
};
const open=bubble.onclick;bubble.onclick=()=>{if(!cloverHome){if(data)open();else window.muroBoardRefresh();return}showClover('quiz');panel.showModal();window.muroBoardRefresh();if(!window.MuroQuizStatus&&typeof window.refreshMuroRound==='function')window.refreshMuroRound()};
panel.onclose=()=>window.muroBoardRefresh();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){window.muroBoardRefresh();window.muroStock(true)}});
setInterval(()=>{if(!document.hidden){window.muroBoardRefresh();window.muroStock()}},60000);
window.muroBoardRefresh();if(cloverHome&&new URLSearchParams(location.search).get('open')==='pool')window.openMuroPool(new URLSearchParams(location.search).has('trial')?'試穿審核':'選品池');
})();
