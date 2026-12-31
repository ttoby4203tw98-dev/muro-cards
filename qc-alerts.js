// Only the signed-in owner can query the loopback service. Never put order data in URLs.
(()=>{
 let last={},node,active=false,busy=false;
 function render(){
  const key='muro-qc-v1:'+window.muroUser.id;
  const local=JSON.parse(localStorage.getItem(key)||'[]');
  const reviewed=JSON.parse(localStorage.getItem('pool-reviewed:'+window.muroUser.id)||'[]');
  const due=Object.entries(last).filter(([id,o])=>{
   if(reviewed.includes(id)||!o.arrived||/退款|关闭|取消/.test(o.status))return false;
   const rows=local.filter(r=>r.number===id);
   return !rows.length||rows.some(r=>!r.qc)
  });
  const count=due.length;
  const linked=JSON.parse(localStorage.getItem('pool-linked:'+window.muroUser.id)||'[]');
  const path=due.some(([id])=>linked.includes(id))?'trial':'qc';
  const text=count?' · '+count+' 單待初審':'';
  const tab=document.getElementById('selection-tab');
  if(tab&&tab.textContent!=='選品'+text)tab.textContent='選品'+text;
  const badge=document.querySelector('.sel-nav [data-page="1688 品控"]');
  if(badge&&badge.textContent!=='1688 品控'+text)badge.textContent='1688 品控'+text;
  if(node){
   const link=node.closest('a');
   if(link)link.setAttribute('href','./work-log.html?v=pick7&open='+(count?path:'selection'));
   node.textContent=count?count+' 單到貨待初審，點此核對商品':Object.values(last).some(r=>r.error)?'部分訂單尚未同步，點此查看':'1688 物流追蹤與到貨初審';
   node.style.color=count?'#a62745':'';
  }
 }
 async function poll(){
  if(busy||document.hidden||!window.muroSession?.())return;
  busy=true;
  const session=window.muroSession();
  try{
   const res=await fetch('http://127.0.0.1:18648/owner/v1',{method:'POST',headers:{'X-Muro-Owner':'1','Content-Type':'application/json'},body:JSON.stringify({session,action:'watchList'}),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(25000)});
   if(!res.ok)throw Error();
   const data=await res.json();
   if(session!==window.muroSession?.())return;
   if(data.orders){last=data.orders;render()}
  }catch{if(node)node.textContent='本機追蹤未連線 · 點此查看'}
  finally{busy=false}
 }
 window.MuroAlerts={
  start(target){
   const user=window.muroUser;
   if(active||!user?.admin||!(user.same('思維')||user.same('思维')))return;
   active=true;node=target;
   poll();setInterval(poll,120000);
   document.addEventListener('visibilitychange',poll);
   window.addEventListener('storage',e=>{if(e.key==='muro-qc-v1:'+user.id)render()});
  },
  update(orders){if(active){if(orders)last=orders;render()}}
 }
})();
