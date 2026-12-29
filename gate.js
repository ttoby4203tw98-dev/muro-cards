(()=>{
const endpoint='https://script.google.com/macros/s/AKfycbweAUhzBWH408I7f15_0wRawkMTwQN8CfVIsJW2QHFlhsQmd_luoof-AAGm70-Tw5iXUQ/exec';
const storageKey='muro-team-google-approval-v1';
const stagingKey='muro-team-google-approval-test-v1';
if(!localStorage.getItem(storageKey)&&localStorage.getItem(stagingKey))localStorage.setItem(storageKey,localStorage.getItem(stagingKey));
localStorage.removeItem(stagingKey);
localStorage.removeItem('muro-gate');
function enableSync(){
 const key=Object.keys(localStorage).find(k=>/^muro-work-v2-[a-f0-9]+$/i.test(k));
 if(key)window.muroWorkLogin=()=>localStorage.getItem(key);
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
let loaded=false,busy=false;
async function verify(){
 if(busy)return;
 busy=true;
 try{
  const res=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({op:'me',session:token}),signal:AbortSignal.timeout(45000)});
  if(!res.ok)throw Error();
  const result=await res.json();
  if(result.expired&&token===localStorage.getItem(storageKey))localStorage.removeItem(storageKey);
  if(token!==localStorage.getItem(storageKey)||result.me?.state!=='active'||(ownerOnly&&!result.me.admin)){
   document.documentElement.style.display='none';home();return;
  }
  if(loaded){document.getElementById('muro-offline')?.remove();document.documentElement.style.removeProperty('visibility');return}
  const html=source.defaultValue;
  loaded=true;
  document.open();
  enableSync();
  addEventListener('storage',e=>{if(!e.key||e.key===storageKey){document.documentElement.style.display='none';home()}});
  addEventListener('pageshow',e=>{if(e.persisted)verify()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)verify()});
  setInterval(()=>{if(!document.hidden)verify()},60000);
  document.write(html);
  document.close();
 }catch{
  if(loaded){
   document.documentElement.style.visibility='hidden';
   if(!document.getElementById('muro-offline')){
    const msg=document.createElement('div');msg.id='muro-offline';msg.style.cssText='visibility:visible;position:fixed;top:20px;left:10%;background:white;color:#522;padding:16px;z-index:2147483647';
    msg.textContent='無法確認登入，連線恢復後會自動重試。';document.body.append(msg);
   }
  }else{status.textContent='無法確認登入，請重新整理再試。'}
 }finally{busy=false}
}
verify();


})();