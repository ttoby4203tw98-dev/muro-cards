/* Read-only management view of the existing team journal. No extension or journal writes. */
(()=>{
'use strict';
const endpoint='https://script.google.com/macros/s/AKfycbwQjvOneAmzGMLxYqpIc62z1_09Nx4lN2E7_6-8y5ADUfYN-FnO4OsKoFXQnQesRJaH8g/exec';
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const validSku=v=>typeof v==='string'&&/^[A-Z][A-Z0-9-]{1,31}$/.test(v);
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date());
const timestamp=t=>finite(t)&&t>0?new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false}):'—';
function normalize(rows,records){
 for(const r of rows){
  let key;try{key=JSON.parse(r.k)}catch{continue}
  if(!Array.isArray(key)||key[0]!=='logs'||typeof key[1]!=='string'||!finite(r.rev))continue;
  let id;try{id=JSON.parse(key[1])}catch{continue}
  if(!Array.isArray(id))continue;
  const v=r.value;
  const kind=id[0]==='monitor67'?'pulse':id[0]==='live74'?'archive':id[0]==='offer610'?'offer':v?.hostWork?.journal6?.live?'host':records.get(r.k)?.kind;
  if(!kind)continue;
  if(records.get(r.k)?.rev>=r.rev)continue;
  // Keep only relevant monitor fields; no unrelated journal data or session tokens.
  if(v==null){records.set(r.k,{rev:r.rev,kind,value:null});continue}
  if(kind==='offer'){const o=v.offer;if(o?.active&&/^MURO(?:週主推|活動日)｜/.test(o.title||''))records.set(r.k,{rev:r.rev,kind,value:{title:o.title,conditions:String(o.conditions||''),updated:o.updated}});else records.set(r.k,{rev:r.rev,kind,value:null});continue}
  if(kind==='pulse'){
   if(!v.pulse||!finite(v.pulse.at))continue;
   const x=v.pulse;records.set(r.k,{rev:r.rev,kind,value:{at:x.at,sample:x.sample,state:x.state,sku:x.sku,host:x.host,elapsed:x.elapsed,count:x.count,issue:x.issue}});
  }else{
   const x=kind==='archive'?v.live74:v.hostWork?.journal6;
   if(!x||!Array.isArray(x.live)){records.set(r.k,{rev:r.rev,kind,value:null});continue;}
   const items=x.live.filter(r=>validSku(r.k)).map(r=>({sku:r.k,minutes:finite(r.minutes)&&r.minutes>=0?r.minutes:null,times:finite(r.times)&&r.times>=0?r.times:null,clicks:finite(r.clicks)&&r.clicks>=0?r.clicks:null,cart:finite(r.cart)&&r.cart>=0?r.cart:null,orders:finite(r.orders)&&r.orders>=0?r.orders:null,gmv:finite(r.gmv)&&r.gmv>=0?r.gmv:null,partial:!!r.partial}));
   records.set(r.k,{rev:r.rev,kind,value:{date:String(v.date||'').slice(0,10),sid:String(x.sid||x.liveSid||''),host:String(x.host||v.person||'未指定主播'),start:x.start,end:x.end,items,planSnapshot:Array.isArray(x.planSnapshot)?x.planSnapshot.filter(v=>validSku(v.sku)&&['week','event'].includes(v.mode)).map(v=>({sku:v.sku,mode:v.mode})):null,segments:Array.isArray(x.segments)?x.segments.filter(s=>Array.isArray(s)&&validSku(s[0])&&finite(s[1])&&finite(s[2])&&s[2]>=s[1]).slice(0,500):[]}});
  }
 }
}
function history(records){
 const all=[...records.values()].filter(x=>x.value&&['archive','host'].includes(x.kind));
 const archives=new Set(all.filter(x=>x.kind==='archive').map(x=>x.value.sid).filter(Boolean));
 return all.filter(x=>x.kind==='archive'||!x.value.sid||!archives.has(x.value.sid)).map(x=>({...x.value,source:x.kind==='archive'?'中控下播封存':'主播日誌備份'})).sort((a,b)=>b.date.localeCompare(a.date)||(b.start||0)-(a.start||0));
}
function present(records,now=Date.now()){
 return [...records.values()].filter(x=>x.kind==='pulse'&&x.value).map(x=>x.value).filter(x=>x.state!=='off'&&now-x.at<=86400000&&x.at<=now+15000).map(x=>({...x,fresh:now-x.at<=105000&&x.at<=now+15000&&finite(x.sample)&&now-x.sample<=105000&&x.sample<=now+15000&&x.state==='item'})).sort((a,b)=>b.at-a.at);
}
function create({session,allowed,onChange}){
 let cursor=0,records=new Map(),bound=null,checked=0,err='',loading=false,filter='',lastSuccess=false;
 async function sync(){
  if(loading||!allowed())return;
  const token=session();if(!token)return;
  if(bound!==token){bound=token;records=new Map();cursor=0;checked=0;err='';lastSuccess=false}
  loading=true;onChange?.();
  try{
   const resp=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({session:token,cursor,writes:[]}),signal:AbortSignal.timeout(45000)});
   const result=await resp.json();
   if(session()!==token||!allowed()){records.clear();return}
   if(!resp.ok||result.error||!result.ok||!Array.isArray(result.rows)||!finite(result.cursor)||result.cursor<cursor)throw Error('雲端日誌未回傳可讀取資料');
   normalize(result.rows,records);cursor=result.cursor;checked=Date.now();lastSuccess=true;err='';
  }catch{err='雲端中控紀錄同步未完成，請稍後重試；不將缺值當成零。'}
  finally{loading=false;onChange?.()}
 }
 return {sync,state:()=>({checked,err,loading,lastSuccess,pulses:present(records),history:history(records),plans:[...records.values()].filter(x=>x.kind==='offer'&&x.value).map(x=>x.value),filter}),setFilter:v=>{filter=v},reset:()=>{records.clear();cursor=0;checked=0;lastSuccess=false}};
}
window.MuroMonitorRead=Object.freeze({create,normalize,history,present,timestamp,day});
})();