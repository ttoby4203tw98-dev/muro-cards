(()=>{'use strict';
if(window.MuroDesktopWorkspace||window.top!==window)return;
window.MuroDesktopWorkspace=true;
const html=document.documentElement,media=matchMedia('(min-width:900px) and (min-height:541px), (min-width:900px) and (pointer:fine)'),path=p=>p+'.html';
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

const portal=()=>document.getElementById('team-portal');
let sidebar=null,primary=null,context=null,workspace=null,frames=new Map(),current='',who='',scheduled=false,contextKey='',contextFrame=null,contextObs=null;
function permitted(id){return (!['shenzhen','taiwan'].includes(id)||window.muroUser?.admin)&&defs.some(d=>d[0]===id)&& (id!=='work-log'||window.muroUser?.admin||window.muroUser?.roles?.length>0)}
function fallback(){return permitted('work-log')?'work-log':'muro-hub'}
function route(){const m=location.hash.match(/^#desk\/([a-z-]+)$/);return m&&permitted(m[1])?m[1]:fallback()}
function ownerRoute(){return /^#siwei\//.test(location.hash)}
function auth(){return media.matches&&!!window.muroSession?.()&&!!window.muroUser&&((portal()&&!portal().hidden)||!!(window.muroUser.admin&&document.querySelector('#access:not([hidden]) .owner-title')&&ownerRoute()))}
function contextClear(){contextObs?.disconnect();contextObs=null;contextFrame=null;contextKey='';if(context){context.replaceChildren();context.hidden=true}}
function destroy(){contextClear();sidebar?.remove();workspace?.remove();sidebar=primary=context=workspace=null;frames.clear();current='';who='';html.classList.remove('muro-desktop-shell','muro-workspace-active','muro-desktop-context')}
function updateCurrent(){
 if(!primary)return;
 const profile=sidebar.querySelector?.('#muro-side-profile');if(profile)profile.disabled=ownerRoute();
 for(const b of primary.querySelectorAll('button[data-desk]')){
  const sel=b.dataset.desk===(ownerRoute()?'owner':current);
  if(sel)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
 }
}
function select(id){
 if(id==='owner'){
  if(!window.muroUser?.admin)return;
  contextClear();current='';if(workspace)workspace.hidden=true;html.classList.remove('muro-workspace-active');location.hash='#siwei/approvals';updateCurrent();return
 }
 if(!permitted(id))return;
 if(ownerRoute()||portal()?.hidden){location.hash='#desk/'+id;return}
 history.replaceState(history.state,'','#desk/'+id);
 display(id)
}
function stockReminder(){
 for(const [id,key] of [['shenzhen','muro-sz-v1:'],['taiwan','muro-tw-v1:']])updateBadge(id,key);
}
function updateBadge(id,key){
 const u=window.muroUser,button=primary?.querySelector('[data-desk="'+id+'"]');
 if(!u?.admin||!button)return;
 const badge=button.querySelector('small')||el(button,'small','');
 badge.style.cssText='background:#b04225;color:white;border-radius:12px;padding:1px 8px;margin-left:auto';
 try{
  const rows=JSON.parse(localStorage.getItem(key+u.id)||'[]');
  const n=rows.filter(r=>r.qty!==null&&r.limit!==null&&(r.available??r.qty)<=r.limit&&!r.orders.some(o=>!o.end)).length;
  badge.hidden=!n;badge.textContent=n||'';badge.title=n+' 個 SKU 需叫貨';
 }catch{badge.hidden=true}
}
addEventListener('storage',e=>{if(/^muro-(sz|tw)-v1:/.test(e.key))stockReminder()});
addEventListener('muro-stock-change',stockReminder);
function mount(){
 const u=window.muroUser;
 sidebar=document.createElement('aside');sidebar.id='muro-desktop-nav';sidebar.setAttribute('aria-label','MURO 電腦版功能');
 const brand=el(sidebar,'div',null,'muro-side-brand');el(brand,'strong','暮若');el(brand,'small','MURO TEAM');
 primary=el(sidebar,'nav',null,'muro-side-primary');primary.setAttribute('aria-label','主要功能');
 function action(label,id,ico){const b=el(primary,'button',null,'muro-side-item');b.type='button';b.dataset.desk=id;icon(b,ico);el(b,'span',label);b.onclick=()=>select(id)}
 for(const [id,label,ico] of defs)if(permitted(id))action(label,id,ico);
 stockReminder();
 if(canManageBoard()){const a=el(primary,'a',null,'muro-side-item');a.href='management.html';icon(a,'shield');el(a,'span','切換管理版')}
 if(u.admin)action('管理設定','owner','shield');
 context=el(sidebar,'nav',null,'muro-side-context');context.hidden=true;
 const bottom=el(sidebar,'div',null,'muro-side-bottom');
 if(u.name)el(bottom,'div',u.name,'muro-side-user');
 const profile=el(bottom,'button','我的設定','muro-side-item');profile.id='muro-side-profile';profile.type='button';profile.onclick=()=>{if(typeof window.MuroOpenProfile==='function')window.MuroOpenProfile();else alert('個人設定載入中，請稍後再試。')};
 const logout=el(bottom,'button',null,'muro-side-item muro-side-logout');logout.type='button';icon(logout,'logout');el(logout,'span','登出');logout.onclick=()=>window.muroLogout?.();
 workspace=el(document.body,'main',null,'muro-workspace');workspace.id='muro-desktop-workspace';workspace.setAttribute('aria-label','工作內容');workspace.hidden=true;document.body.prepend(sidebar);html.classList.add('muro-desktop-shell');
}
function makeFrame(id){
 const host=el(workspace,'section',null,'muro-workspace-pane');host.hidden=true;
 const label=defs.find(d=>d[0]===id)[1],status=el(host,'div','載入'+label+'…','muro-workspace-status');status.setAttribute('role','status');
 const iframe=el(host,'iframe',null,'muro-workspace-frame');iframe.title=label;iframe.dataset.muroWorkspace='1';iframe.referrerPolicy='same-origin';iframe.src=path(id)+'?muro_embed=1&v='+(id==='work-log'?'pick6':'buy1');
 const record={id,host,status,iframe,doc:null,ready:false};frames.set(id,record);
 iframe.addEventListener('load',()=>inspect(record));return record
}
function inspect(record){
 if(frames.get(record.id)!==record)return;
 try{
  const w=record.iframe.contentWindow,d=record.iframe.contentDocument,url=new URL(w.location.href);
  if(url.href==='about:blank')return;
  if(url.origin!==location.origin||url.pathname.endsWith('/team.html')){
   record.status.hidden=false;record.status.textContent='無法開啟此功能，請確認登入與權限。';
   record.ready=false;record.iframe.hidden=true;
   if(current===record.id)contextClear();return
  }
  if(!d||!w.muroUser||!w.muroSession?.())return;
  record.ready=true;record.status.hidden=true;record.iframe.hidden=false;
  if(record.doc!==d){
   if(contextFrame===record)contextClear();
   record.doc=d;
   // Older cached gate scripts still get the presentation-only embedded style.
   const actual=url.pathname.split('/').pop().replace(/\.html$/,'');
   if(defs.some(x=>x[0]===actual)){
    d.documentElement.setAttribute('data-muro-embed',actual);
    if(!d.querySelector('link[href*="muro-desktop.css?v=3"]')){
     const style=d.createElement('link');style.rel='stylesheet';style.href=new URL('muro-desktop.css?v=3',location.href).href;d.head.append(style)
    }
   }
   d.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const a=e.target.closest?.('a[href]');if(!a||a.download||(a.target&&a.target!=='_self'))return;
    const to=new URL(a.href,d.baseURI);if(to.origin!==location.origin||to.pathname.slice(0,to.pathname.lastIndexOf('/'))!==location.pathname.slice(0,location.pathname.lastIndexOf('/')))return;
    const dest=to.pathname.split('/').pop().replace(/\.html$/,'');
    if(dest==='team'){e.preventDefault();select(/^#siwei\//.test(to.hash)&&window.muroUser?.admin?'owner':fallback())}
    else if(dest!==record.id&&permitted(dest)){e.preventDefault();select(dest)}
   },true)
  }
  if(current===record.id)attachContext(record)
 }catch{if(current===record.id)contextClear()}
}
function attachContext(record){
 if(current!==record.id||!record.ready||!record.doc)return;
 if(contextFrame!==record){
  contextClear();contextFrame=record;
  // Observe the live document, including a navigation that mounts or is replaced later.
  contextObs=new MutationObserver(()=>syncContext(record));
  if(record.id==='work-log'||record.id==='muro-hub')contextObs.observe(record.doc,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-current','aria-pressed','hidden','disabled','style']});
 }
 syncContext(record)
}
function syncContext(record){
 if(current!==record.id||!context||!record.ready)return;
 const doc=record.doc,work=record.id==='work-log';
 const source=work?doc.querySelector('main>nav[aria-label="工作日誌功能"]'):record.id==='muro-hub'?doc.querySelector('#muro-library>nav'):null;
 const items=source?[...source.querySelectorAll(work?'button':'a')].filter(n=>!n.hidden&&!n.disabled&&n.style.display!=='none'):[];
 const key=items.map(n=>[n.textContent,n.id,n.getAttribute('href'),n.getAttribute('aria-pressed'),n.getAttribute('aria-current')].join(':')).join('|');
 doc.documentElement.classList.toggle('muro-embed-context',!!items.length);
 if(key===contextKey)return;
 contextKey=key;context.replaceChildren();context.hidden=!items.length;context.setAttribute('aria-label',work?'工作日誌功能':'智庫分類');
 if(items.length)el(context,'div',work?'日誌功能':'智庫分類','muro-side-label');
 for(const n of items){
  const selected=n.getAttribute('aria-pressed')==='true'||n.hasAttribute('aria-current');
  const b=el(context,'button',n.textContent,'muro-side-subitem');b.type='button';b.setAttribute('aria-pressed',String(selected));b.onclick=()=>{const target=n.id?doc.getElementById(n.id):n;if(target&&!target.hidden&&!target.disabled&&target.isConnected){target.click();syncContext(record);queueMicrotask(()=>syncContext(record));setTimeout(()=>syncContext(record),0)}}
 }
}
function display(id){
 if(!workspace||!permitted(id))return;
 if(current!==id)contextClear();current=id;workspace.hidden=false;html.classList.add('muro-workspace-active');
 const rec=frames.get(id)||makeFrame(id);
 for(const r of frames.values())r.host.hidden=r!==rec;
 updateCurrent();if(rec.ready){attachContext(rec);try{rec.iframe.contentWindow.dispatchEvent(new Event('muro-workspace-shown'))}catch{}}
}
function refresh(){
 scheduled=false;
 if(!media.matches){if(workspace)workspace.hidden=true;contextClear();html.classList.remove('muro-desktop-shell','muro-workspace-active');return}
 if(!auth()){destroy();return}
 const u=window.muroUser,key=[u.id,!!u.admin,JSON.stringify(u.roles||[])].join('|');
 if(!sidebar||key!==who){destroy();who=key;mount()}
 if(ownerRoute()){contextClear();workspace.hidden=true;current='';html.classList.remove('muro-workspace-active');updateCurrent();return}
 html.classList.add('muro-desktop-shell');display(route())
}
function schedule(){if(!scheduled){scheduled=true;queueMicrotask(refresh)}}
function init(){
 const p=portal(),v=document.getElementById('view'),obs=new MutationObserver(schedule);
 if(p)obs.observe(p,{attributes:true,attributeFilter:['hidden']});
 if(v)obs.observe(v,{childList:true,subtree:true});
 media.addEventListener('change',schedule);addEventListener('hashchange',schedule);addEventListener('pageshow',schedule);
 addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.type!=='muro-embedded-ready')return;for(const r of frames.values())if(e.source===r.iframe.contentWindow)inspect(r)});
 schedule()
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
