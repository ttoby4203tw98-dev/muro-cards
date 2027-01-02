(()=>{
const make=(p,t,s='',cls='')=>{const e=document.createElement(t);e.textContent=s;e.className=cls;p.append(e);return e};
const btn=(p,s,fn,primary=false)=>{const b=make(p,'button',s,primary?'pool-primary':'');b.type='button';b.onclick=fn;return b};
function input(p,title,n,options){
 const e=make(p,options?'select':'input');e.setAttribute('aria-label',title);e.placeholder=title;e.maxLength=n;
 if(options){make(e,'option',title).value='';options.forEach(x=>make(e,'option',x))}
 return e
}
const ended=i=>['已淘汰','已上架'].includes(i.phase);
const review=i=>['待初審','試穿中','待上架'].includes(i.phase);
const catalogue='https://docs.google.com/spreadsheets/d/1WJcHeXKPIrPa95JcyditMIP1fNI-ot1GvJb096Ly-Qc/edit#gid=1117248827';
function link(p,title,url){
 if(!/^https?:\/\//i.test(url))return make(p,'b',title);
 const a=make(p,'a',title+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
}
window.poolBoard=function(p,api,trial,open,nav,context){
 const identity=context?.identity||account,endpoint=context?.endpoint||teamEndpoint;
 const msg=make(p,'div','','pool-msg'),body=make(p,'div');
 msg.setAttribute('role','status');
 let state,busy=false,timer,dirty=false,watch={};
 const alive=()=>p.isConnected&&msg.parentNode===p;
 body.oninput=()=>dirty=true;
 async function send(mode,i={},extra={}){
  const session=window.muroSession();
  const res=await fetch(endpoint,{method:'POST',credentials:'omit',body:JSON.stringify({session,operator:identity.operator,action:'pool7',mode,id:i.id,rev:i.rev,...extra}),signal:AbortSignal.timeout(35000)});
  const d=await res.json();
  if(!session||session!==window.muroSession()||!d.ok||!Array.isArray(d.items))throw Error(({duplicate:'這個商品已在池內，請查看原提案。',conflict:'有新回覆，請重新整理再決定。',invalid:'請核對資料與商品網址。',auth:'請重新登入。',forbidden:'此帳號沒有操作權限。',short:'還需要其他身形的主播試穿。'})[d.error]||'未能確認雲端資料，請重新整理。');
  return d
 }
 async function run(fn,notice=''){
  if(busy)return;busy=true;msg.textContent=state?'儲存中…':'正在讀取選品池…';
  try{const d=await fn();if(!alive())return;state=d;dirty=false;render();msg.textContent=notice}
  catch(e){msg.textContent=e.message;if(!state)btn(msg,'重試',load)}
  finally{busy=false}
 }
 const load=()=>run(()=>send('list'));
 function act(b,label,i,mode,primary=false){
  btn(b,label,()=>{if(['已淘汰','待上架'].includes(mode)&&!confirm('「'+i.title+'」確定'+label+'？'))return;
   run(()=>send(mode,i),mode==='試穿中'?'已送到試穿審核。':mode==='待上架'?'已核准，待實際上架。':'已更新。')
  },primary)
 }
 function card(parent,i){
  const c=make(parent,'article','','pool-card'),s=i.phase,ready=i.progress>=3;
  const row=make(c,'div','','pool-line');
  link(row,i.title,i.link);
  make(row,'b',(i.custom?'訂製 · ':'')+(s==='試穿中'?(ready?'待決定上架':'試穿 '+i.progress+'/3'):s==='運送中'?(i.ship||s):s));
  make(c,'small',[i.author,i.note,i.sku].filter(Boolean).join(' · '));
  if(i.fits.length){
   for(const f of i.fits)make(c,'div',[f.by,f.shape,f.size,f.feel,f.point].filter(Boolean).join(' · '),'pool-fit')
  }
  if(ended(i))return;
  if(s==='試穿中'&&state.host){
   const mine=i.fits.find(f=>f.mine),d=make(c,'details');make(d,'summary',mine?'修改我的回覆':'填試穿結果');
   const shape=input(d,'身形',16,['腰腹明顯','臀腿豐滿','上身豐滿','上下均衡','直筒身形']),size=input(d,'試穿尺碼',16),feel=input(d,'整體評價',12,['推薦','有疑慮','不推薦']),point=input(d,'一句賣點或問題',160);
   shape.value=mine?.shape||state.items.flatMap(x=>x.fits).find(f=>f.mine)?.shape||'';
   size.value=mine?.size||'';feel.value=mine?.feel||'';point.value=mine?.point||'';
   btn(d,'送出試穿',()=>{if(![shape,size,feel,point].every(e=>e.value.trim()))return msg.textContent='請完成身形、尺碼、評價和一句心得。';
    run(()=>send('fit',i,{shape:shape.value,size:size.value.trim(),feel:feel.value,point:point.value.trim()}),'已記錄試穿。')},true)
  }
  if(s==='待上架')link(c,'開啟商品庫',catalogue);
  if(!state.owner)return;
  if(['待決定','暫緩'].includes(s)){
   act(c,'拿樣',i,'拿樣',true);act(c,'訂製',i,'訂製');if(s!=='暫緩')act(c,'暫緩',i,'暫緩')
  }
  if(['待叫貨','打樣中','運送中'].includes(s)){
   const box=s==='運送中'?make(c,'details'):c;
   if(box!==c)make(box,'summary',(watch[i.order]?.error?'同步異常 · ':'')+'訂單 '+(i.order||'未連結'));
   const number=input(box,'1688 訂單編號',32);number.inputMode='numeric';
   btn(box,'連結訂單',()=>{
    const order=number.value.trim();if(!/^\d{8,32}$/.test(order))return msg.textContent='請輸入完整訂單編號。';
    run(async()=>{try{await api('watchAdd',{number:order,name:i.title})}catch{throw Error('請在已開啟 1688 同步的主機連結訂單。')}
     return send('運送中',i,{order,ship:'待同步'})},'已加入追蹤。')
   },true);
   act(box,'已實收',i,'待初審')
  }
  if(s==='待初審')act(c,'初審通過，送試穿',i,'試穿中',true);
  if(s==='試穿中'&&ready)act(c,'核准上架',i,'待上架',true);
  if(s==='待上架'){
   const sku=input(c,'商品庫貨號',40);btn(c,'確認已上架',()=>sku.value.trim()?run(()=>send('已上架',i,{sku:sku.value.trim()}),'已歸檔。'):sku.focus());return
  }
  act(c,'淘汰',i,'已淘汰')
 }
 function render(){
  body.replaceChildren();const items=state.items,checks=items.filter(review);
  const t=nav.querySelector('[data-page="試穿審核"]');
  if(t)t.textContent='試穿審核'+(checks.length?' · '+checks.length:'');
  if(!trial){
   const d=make(body,'details','','pool-add');make(d,'summary','＋ 加入商品');
   const title=input(d,'商品名稱',120),url=input(d,'商品頁連結',1200),note=input(d,'推薦理由（選填）',250);
   btn(d,'加入選品池',()=>{if(!title.value.trim()||!/^https?:\/\//i.test(url.value.trim()))return msg.textContent='請填品名和完整商品連結。';
    run(()=>send('add',{},{title:title.value.trim(),link:url.value.trim(),note:note.value.trim()}),'已加入選品池。')},true);
   const n=checks.filter(i=>i.phase==='待初審').length;
   if(n)btn(body,n+' 款到貨待初審 →',()=>open('試穿審核'),true)
  }
  const active=trial?checks:items.filter(i=>!ended(i)&&i.phase!=='暫緩'&&!review(i));
  if(!active.length)make(body,'p',trial?'目前沒有待審或試穿商品。':'目前沒有待選商品。');
  active.sort((a,b)=>Number(b.phase==='待初審')-Number(a.phase==='待初審')).forEach(i=>card(body,i));
  if(!trial)for(const [label,group] of [['審核中',checks],['暫緩',items.filter(i=>i.phase==='暫緩')],['已結案',items.filter(ended)]]){
   if(!group.length)continue;
   const d=make(body,'details');make(d,'summary',label+' · '+group.length);group.forEach(i=>card(d,i))
  }
  if(state.owner){
   localStorage.setItem('pool-linked:'+identity.id,JSON.stringify(items.map(i=>i.order).filter(Boolean)));
   const done=items.filter(i=>i.order&&items.filter(j=>j.order===i.order).every(j=>!['待初審','運送中'].includes(j.phase))).map(i=>i.order);
   localStorage.setItem('pool-reviewed:'+identity.id,JSON.stringify(done));window.MuroAlerts?.update()
  }
 }
 async function sync(){
  if(!alive())return;
  try{
   if(document.hidden||context?.visible&&!context.visible()||dirty||busy||!state||body.querySelector('details[open]'))return;
   if(state.owner&&state.items.some(i=>i.phase==='運送中'&&i.order)){
    watch=(await api('watchList')).orders||{};
    for(const i of state.items){
     const o=watch[i.order];if(i.phase!=='運送中'||!o||o.error||o.pending||/退款|关闭|取消/.test(o.status))continue;
     const ship=o.partial?'部分到貨':/待發貨|待发货|等待卖家发货/.test(o.status)?'待發貨':/已发货|已發貨|待收货/.test(o.status)?'已發貨':'運送中';
     const arrived=o.arrived&&!o.partial;
     if((arrived||ship!==i.ship)&&!dirty&&!busy&&alive()){
      await run(()=>send(arrived?'待初審':'運送中',i,{order:i.order,ship}),arrived?'有新到貨，請初審。':'物流已更新。')
     }
    }
   }
   if(!dirty&&!busy&&alive()){
    const d=await send('list');if(!dirty&&!busy&&alive()&&!body.querySelector('details[open]')&&JSON.stringify(d)!==JSON.stringify(state)){state=d;render()}
   }
  }catch{if(alive())msg.textContent='同步暫停，保留上次結果。'}
  finally{if(alive())timer=setTimeout(sync,60000)}
 }
 load().then(()=>{timer=setTimeout(sync,1200)})
};
})();
