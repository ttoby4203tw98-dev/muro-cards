(()=>{'use strict';
if(window.MuroDesktopNav)return;
window.MuroDesktopNav=true;
const html=document.documentElement,media=matchMedia('(min-width:900px) and (min-height:541px), (min-width:900px) and (pointer:fine)');
const page=html.getAttribute('data-muro-layout')||location.pathname.split('/').pop().replace(/\.html$/i,'');
const path=(p)=>p+'.html';
function canManageBoard(){try{const s=window.muroSession?.(),c=JSON.parse(sessionStorage.getItem('muro-verified-session-v2')||'null');if(!s||window.muroUser?.shared||String(c?.me?.email||'').trim().toLowerCase()==='murohouse2000@gmail.com')return false;if(window.muroUser?.admin===true)return true;return c?.token===s&&c.me?.state==='active'&&Array.isArray(c.me.roles)&&c.me.roles.some(r=>["job_ebb7cfda-15d1-441d-92b1-85bfb908eb4f","job_0274e71b-e5a1-436f-8aec-f4df8db38473"].includes(r))}catch{return false}}
const defs=[['work-log','工作日誌','clipboard'],['muro-hub','MURO 智庫','book'],['calendar','行事曆','calendar'],['shipping','每日出貨','box'],['shenzhen','深圳庫存','warehouse'],['taiwan','台灣庫存','warehouse'],['sop','售後判斷','shield']];
const icons={
 warehouse:'M3 21V8l9-5 9 5v13H3ZM7 21V11h10v10M7 14h10M7 17h10',
 home:'M3 11 12 3l9 8v10h-6v-6H9v6H3Z',
 clipboard:'M8 5H5v16h14V5h-3M9 3h6v4H9zM8 12h8M8 16h6',
 book:'M3 5h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6v15h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3H3zM12 8v14',
 calendar:'M3 6h18v15H3zM7 3v6M17 3v6M3 11h18M8 15h3M14 15h3',
 box:'M3 7 12 3l9 4v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',
 shield:'M12 3 4 6v6c0 4 4 8 8 10 4-2 8-6 8-10V6zM8 12l3 3 5-6',
 logout:'M10 4H4v16h6M9 12h12m-4-4 4 4-4 4'
};
function el(parent,tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;parent.append(n);return n}
function icon(parent,key){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.6');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',icons[key]);svg.append(p);parent.append(svg)}
function link(parent,text,href,i,selected){const a=el(parent,'a',null,'muro-side-item');a.href=href;icon(a,i);el(a,'span',text);if(selected)a.setAttribute('aria-current','page');return a}
let side=null,context=null,lastKey='',contextKey='',scheduled=false;
const portal=()=>document.getElementById('team-portal');
function authorized(){
 if(!media.matches||!window.muroUser||!window.muroSession?.())return false;
 if(page!=='team')return true;
 return !!(portal()&&!portal().hidden)||!!(window.muroUser.admin&&document.querySelector('#access:not([hidden]) .owner-title')&&/^#siwei\//.test(location.hash));
}
function remove(){side?.remove();side=null;context=null;lastKey='';contextKey='';html.classList.remove('muro-desktop-shell','muro-desktop-context')}
function refresh(){
 scheduled=false;if(!authorized()){remove();return}
 const u=window.muroUser,admin=!!u.admin,work=admin||u.roles?.length>0,owner=page==='team'&&/^#siwei\//.test(location.hash);
 const key=[u.id,admin,work,owner].join('|');
 if(!side||lastKey!==key){
  remove();lastKey=key;
  side=document.createElement('aside');side.id='muro-desktop-nav';side.setAttribute('aria-label','MURO 電腦版功能');
  const brand=el(side,'a',null,'muro-side-brand');brand.href=path('team');el(brand,'strong','暮若');el(brand,'small','MURO TEAM');
  const nav=el(side,'nav',null,'muro-side-primary');nav.setAttribute('aria-label','主要功能');
  for(const [id,label,i] of defs){if(['shenzhen','taiwan'].includes(id)&&!admin)continue;if(id==='work-log'&&!work)continue;link(nav,label,path('team')+'#desk/'+id,i,page===id&&!owner)}
  if(canManageBoard())link(nav,'切換管理版','management.html','shield',false);
  if(admin)link(nav,'管理設定',path('team')+'#siwei/approvals','shield',owner);
  context=el(side,'nav',null,'muro-side-context');context.hidden=true;
  const bottom=el(side,'div',null,'muro-side-bottom');if(u.name)el(bottom,'div',u.name,'muro-side-user');
  const logout=el(bottom,'button',null,'muro-side-item muro-side-logout');logout.type='button';icon(logout,'logout');el(logout,'span','登出');logout.onclick=()=>window.muroLogout?.();
  document.body.prepend(side);html.classList.add('muro-desktop-shell');
 }
 const source=page==='work-log'?document.querySelector('main>nav[aria-label="工作日誌功能"]'):page==='muro-hub'?document.querySelector('#muro-library>nav'):null;
 const items=source?[...source.querySelectorAll(page==='work-log'?'button':'a')].filter(n=>!n.hidden&&!n.disabled&&n.style.display!=='none'):[];
 const ck=items.map(n=>[n.textContent,n.id,n.getAttribute('href'),n.getAttribute('aria-pressed'),n.getAttribute('aria-current')].join(':')).join('|');
 if(ck!==contextKey){
  contextKey=ck;context.replaceChildren();context.hidden=!items.length;context.setAttribute('aria-label',page==='work-log'?'工作日誌功能':'智庫分類');
  if(items.length)el(context,'div',page==='work-log'?'日誌功能':'智庫分類','muro-side-label');
  for(const n of items){
   const selected=n.getAttribute('aria-pressed')==='true'||n.hasAttribute('aria-current');
   if(page==='work-log'){
    const id=n.id,b=el(context,'button',n.textContent,'muro-side-subitem');b.type='button';b.setAttribute('aria-pressed',String(selected));b.onclick=()=>{const original=document.getElementById(id);if(original&&!original.hidden&&!original.disabled){original.click();schedule();setTimeout(schedule,0)}};
   }else{
    const a=el(context,'a',n.textContent,'muro-side-subitem');a.href=n.getAttribute('href');if(selected)a.setAttribute('aria-current','page');
   }
  }
 }
 html.classList.toggle('muro-desktop-context',!!items.length);
}
function schedule(){if(!scheduled){scheduled=true;queueMicrotask(refresh)}}
function init(){
 if(!document.body)return;
 const obs=new MutationObserver(records=>{if(records.some(r=>!side||!side.contains(r.target)))schedule()});
 if(page==='team'){
   const p=portal(),v=document.getElementById('view');if(p)obs.observe(p,{attributes:true,attributeFilter:['hidden']});if(v)obs.observe(v,{childList:true,subtree:true});
 }else if(page==='work-log'){
   const n=document.querySelector('main>nav');if(n)obs.observe(n,{subtree:true,attributes:true,attributeFilter:['hidden','disabled','style','aria-pressed'],childList:true});
 }else if(page==='muro-hub'){
   const n=document.getElementById('muro-library');if(n)obs.observe(n,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-current','hidden']});
 }
 media.addEventListener('change',schedule);addEventListener('hashchange',schedule);addEventListener('pageshow',schedule);schedule();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
