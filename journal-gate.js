(()=>{
const endpoint='https://script.google.com/macros/s/AKfycbweAUhzBWH408I7f15_0wRawkMTwQN8CfVIsJW2QHFlhsQmd_luoof-AAGm70-Tw5iXUQ/exec';
const storageKey='muro-team-google-approval-v1';
const stagingKey='muro-team-google-approval-test-v1';
if(!localStorage.getItem(storageKey)&&localStorage.getItem(stagingKey))localStorage.setItem(storageKey,localStorage.getItem(stagingKey));
localStorage.removeItem(stagingKey);
localStorage.removeItem('muro-gate');
const sessionCacheKey='muro-verified-session-v2';
const sessionCacheTtl=5*60*1000;
// A short-lived UI cache only; every protected server operation still uses the real session.
function readVerifiedSession(token){
 if(!token)return null;
 try{
  const c=JSON.parse(sessionStorage.getItem(sessionCacheKey)||'null');
  const age=Date.now()-c?.at;
  if(c?.token===token&&c.me?.state==='active'&&age>=0&&age<sessionCacheTtl)return c.me;
 }catch{}
 return null;
}
function rememberVerifiedSession(token,me){
 try{
  if(token!==localStorage.getItem(storageKey))return;
  if(!token||me?.state!=='active'){sessionStorage.removeItem(sessionCacheKey);return}
  const {id,name,email,admin,state,rev,roles,rights}=me;
  sessionStorage.setItem(sessionCacheKey,JSON.stringify({token,at:Date.now(),me:{id,name,email,admin,state,rev,roles,rights}}));
 }catch{}
}
function clearVerifiedSession(){try{sessionStorage.removeItem(sessionCacheKey)}catch{}}

function enableSync(me){
 const current=localStorage.getItem(storageKey);
 const canonical=s=>{const n=String(s||'').normalize('NFKC').trim().toLowerCase();return new Map([['曉惠','曉慧'],['秋悦','秋悅'],['诺诺','諾諾'],['joanne','小美'],['neveah','阿琳']]).get(n)||n};
 const same=s=>canonical(s)===canonical(me.name);
 const rights=me.rights||me.roles||[];
 const journalKey='muro-work-log-v1:'+me.id;
 function clearPrivate(){
  try{
   const data=JSON.parse(localStorage.getItem(journalKey)||'null');
   if(!data?.teamSync)return;
   let changed=false;
   for(const [id,r] of Object.entries(data.logs)){
    if(!['aftercare','support','assistant'].includes(r.role))continue;
    const k=JSON.stringify(['logs',id]);
    if(data.teamSync.pending[k]||data.teamSync.conflicts[k])continue;
    delete data.logs[id];delete data.teamSync.versions[k];changed=true;
   }
   if(changed){data.teamSync.cursor=0;localStorage.setItem(journalKey,JSON.stringify(data))}
  }catch{}
 }
 const marker=journalKey+':access';
 const scope=JSON.stringify([me.name,me.admin,rights]);
 if(localStorage.getItem(marker)!==scope){clearPrivate();localStorage.setItem(marker,scope)}
 window.muroUser=Object.freeze({operator:chosen?.name,id:me.id,name:me.name,admin:!!me.admin,roles:Object.freeze([...rights]),same,can:r=>!!me.admin||rights.includes(r)});
 window.muroSession=()=>localStorage.getItem(storageKey)===current?current:null;
 window.muroLogout=async()=>{
  if(!current||!window.muroSession())return location.replace('team.html');
  try{
   const pending=JSON.parse(localStorage.getItem('muro-work-log-v1:'+me.id)||'{}').teamSync?.pending;
   if(pending&&Object.keys(pending).length&&!confirm('有工作尚未同步。登出後，請在這台電腦用同一帳號登入繼續同步。確定登出？'))return;
  }catch{}
  window.google?.accounts?.id?.disableAutoSelect?.();
  document.documentElement.style.visibility='hidden';
  localStorage.removeItem(storageKey);clearVerifiedSession();clearPrivate();
  try{const res=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({op:'logout',session:current}),signal:AbortSignal.timeout(8000),keepalive:true});if(!res.ok)throw Error()}
  catch{alert('已從這台裝置登出。網路中斷，無法確認伺服器已撤銷登入。')}
  finally{location.replace('team.html')}
 };
}
const home=()=>location.replace(new URL('team.html',location.href).href);
const token=localStorage.getItem(storageKey);
const source=document.getElementById('muro-source');
if(!source||!token){
 document.documentElement.style.display='none';
 if(!source)document.write('<plaintext hidden>');
 home();return;
}
const status=document.getElementById('muro-status');
const ownerOnly=/\/(finance|boss)\.html$/i.test(location.pathname);
let chosen=null;
async function chooseOperator(){
 document.title='我是誰 · 工作日誌';
 status.textContent='正在載入公司工作日誌名單…';
 const res=await fetch('https://script.google.com/macros/s/AKfycbwQjvOneAmzGMLxYqpIc62z1_09Nx4lN2E7_6-8y5ADUfYN-FnO4OsKoFXQnQesRJaH8g/exec',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({session:token,action:'journalRoster'}),signal:AbortSignal.timeout(45000)});
 if(!res.ok)throw Error();
 const data=await res.json();
 if(!data.ok||!data.roster?.length)throw Error();
 if(localStorage.getItem(storageKey)!==token){home();return}
 const stylesheet=document.createElement('style');
 stylesheet.textContent='body{margin:0;background:#faf6f2;color:#492936;font:16px/1.55 system-ui,sans-serif}header{background:#563041;color:white;padding:24px 6%;letter-spacing:2px;font-weight:bold}main{width:min(440px,90%);margin:30px auto}a{color:#68354a}section{padding:20px;background:white;border:1px solid #eadbd5;border-radius:18px;margin-top:16px}h1{font-size:23px;margin:0}p{font-size:14px;color:#795866;margin:6px 0 18px}div{display:grid;grid-template-columns:1fr 1fr;gap:10px}button{border:1px solid #dbc3cd;background:#fffaf8;border-radius:12px;padding:14px 4px;cursor:pointer;color:inherit;font:600 16px system-ui}button:hover,button:focus-visible{background:#f6e8ed;border-color:#723b51}small{display:block;font-weight:400;margin-top:4px;color:#846073;font-size:12px}';
 document.head.append(stylesheet);
 const header=document.createElement('header');header.textContent='暮若　MURO TEAM';
 const main=document.createElement('main');
 main.innerHTML='<a href="team.html">‹ 返回暮若團隊</a><section><h1>我是誰？</h1><p>公司共用帳號 · 請選擇自己的名字，進入工作日誌。</p><div></div></section>';
 status.replaceWith(header,main);
 const labels={host:'主播',control:'中控',assistant:'運營'};
 await new Promise(resolve=>{
  for(const item of data.roster){
   const b=document.createElement('button');b.textContent=item.label;
   const sub=document.createElement('small');sub.textContent=item.rights.map(k=>labels[k]).join('、');b.append(sub);
   b.onclick=()=>{chosen=item;resolve()};main.querySelector('div').append(b);
  }
 });
 if(localStorage.getItem(storageKey)!==token){home();return}
 main.textContent='正在確認工作身分…';
}
function switchOperator(){
 let warning='要回到「我是誰」嗎？尚未儲存的表單內容會消失。';
 try{
  const d=JSON.parse(localStorage.getItem('muro-work-log-v1:'+window.muroUser.id)||'{}');
  if(Object.keys(d.teamSync?.pending||{}).length)warning+=' 還有未同步的紀錄，請稍後用同一個名字在本機繼續同步。'
 }catch{}
 if(confirm(warning))location.reload();
}

let memberRev,loaded=false,busy=false,lastVerified=0;
async function verify(){
 if(busy)return;
 if(token!==localStorage.getItem(storageKey)){clearVerifiedSession();home();return}
 const cached=(!ownerOnly&& !loaded)?readVerifiedSession(token):null;
 if(loaded&&(!ownerOnly?readVerifiedSession(token):Date.now()-lastVerified<60000))return;
 busy=true;
 try{
  let result;
  if(cached){result={me:cached}}
  else{
   const res=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({op:'me',session:token}),signal:AbortSignal.timeout(45000)});
   if(!res.ok)throw Error();
   result=await res.json();
   if(result.error&&!result.expired)throw Error();
   if(result.expired&&token===localStorage.getItem(storageKey)){localStorage.removeItem(storageKey);clearVerifiedSession()}
   rememberVerifiedSession(token,result.me);
   lastVerified=Date.now();
  }
  if(token!==localStorage.getItem(storageKey)||result.me?.state!=='active'||(ownerOnly&&!result.me.admin)){
   document.documentElement.style.display='none';home();return;
  }
  if(!result.me.admin&&location.pathname.endsWith('/work-log.html')&&!(result.me.rights||result.me.roles||[]).length){home();return}if(loaded&&(window.muroUser?.id!==result.me.id+(chosen?':'+chosen.name:'')||memberRev!==result.me.rev)){location.reload();return}
  memberRev=result.me.rev;
  if(loaded){document.getElementById('muro-offline')?.remove();document.documentElement.style.removeProperty('visibility');return}
  if(result.me.email==='murohouse2000@gmail.com'&&!chosen){await chooseOperator();busy=false;return verify()}
  if(chosen){
   if(result.me.email!=='murohouse2000@gmail.com'||!chosen.rights.every(r=>result.me.rights.includes(r))){location.reload();return}
   result.me={...result.me,name:chosen.name,id:result.me.id+':'+chosen.name,admin:false,rights:chosen.rights};
  }
  const html=location.pathname.endsWith('/work-log.html')?source.defaultValue.replaceAll('營運助理','運營').replace('<script src="ops-google.js?v=10"></script>','<link rel="stylesheet" href="selection.css?v=7"><script src="stock-zip.js"></script><script src="qc-alerts.js?v=7"></script><script src="selection-qc.js?v=3"></script><script src="pool.js?v=7"></script><script src="selection.js?v=7"></script><script src="muro-operations.js?v=sunpool1"></script><script src="ops-google.js?v=11"></script>').replace('muro-inbox.js?v=10','muro-inbox.js?v=ops1'):source.defaultValue;
  loaded=true;
  document.open();
  enableSync(result.me);
  addEventListener('storage',e=>{if(!e.key||e.key===storageKey){document.documentElement.style.display='none';home()}});
  addEventListener('pageshow',e=>{if(e.persisted)verify()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)verify()});
  setInterval(()=>{if(!document.hidden)verify()},30000);
  document.write(html);
  document.close();
  // Presentation only: the same protected page adapts to the viewport.
  const layoutPath=location.pathname.split('/').pop().replace(/\.html$/i,'');
  if(['punch','calendar','shipping','muro-hub','sop','work-log'].includes(layoutPath)){
   document.documentElement.setAttribute('data-muro-layout',layoutPath);
   const embedded=window.top!==window&&window.frameElement?.dataset?.muroWorkspace==='1';
   if(embedded)document.documentElement.setAttribute('data-muro-embed',layoutPath);
   const layoutStyle=document.createElement('link');
   layoutStyle.rel='stylesheet';layoutStyle.href='muro-desktop.css?v=3';layoutStyle.media=embedded?'all':'(min-width:900px) and (min-height:541px), (min-width:900px) and (pointer:fine)';
   document.head.append(layoutStyle);
   if(embedded)window.parent.postMessage({type:'muro-embedded-ready'},location.origin);
   else{const desktopNav=document.createElement('script');desktopNav.src='muro-desktop-nav.js?v=mobile12';document.head.append(desktopNav);}
  }

  if(/\/(work-log|punch)\.html$/.test(location.pathname)){
   const mountAccount=()=>{const row=document.createElement('div');row.style.cssText='display:flex;gap:16px;align-items:center;justify-content:center;background:#502f3e;color:white;font-size:14px;padding:8px';
   row.textContent='目前登入　'+result.me.name;
   const out=document.createElement('button');out.textContent='登出 MURO';out.type='button';
   out.style.cssText='width:auto;background:transparent;border:1px solid #fff9;border-radius:18px;color:white;padding:4px 12px;font-size:14px;cursor:pointer';
   if(chosen){const other=out.cloneNode(false);other.textContent='換人';other.onclick=switchOperator;row.append(other);row.style.flexWrap='wrap';row.style.gap='8px'}
   out.onclick=window.muroLogout;row.append(out);document.body.prepend(row)};if(document.body)mountAccount();else document.addEventListener('DOMContentLoaded',mountAccount,{once:true});
  }
 }catch{
  clearVerifiedSession();
  if(loaded){
   document.documentElement.style.visibility='hidden';
   if(!document.getElementById('muro-offline')){
    const msg=document.createElement('div');msg.id='muro-offline';msg.style.cssText='visibility:visible;position:fixed;top:20px;left:10%;background:white;color:#522;padding:16px;z-index:2147483647';
    msg.textContent='無法確認登入，連線恢復後會自動重試。';document.body.append(msg);
   }
  }else{if(status.isConnected)status.textContent='無法載入工作日誌，請重新整理再試。';else home()}
 }finally{busy=false}
}
verify();


})();
