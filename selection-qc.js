(()=>{
const add=(p,t,s='')=>{const n=document.createElement(t);n.textContent=s;p.append(n);return n};
const button=(p,s,fn)=>{const b=add(p,'button',s);b.type='button';b.onclick=fn;return b};
const now=()=>new Date().toLocaleString('sv-SE',{timeZone:'Asia/Taipei'});
const valid=s=>/^\d{12,25}$/.test(s);
const keyOf=r=>r.number+'|'+r.item;
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
function phase(r){
 if(r.qc)return r.qc;
 if(/退款|交易关闭|交易關閉|取消/.test(r.status))return '交易異常';
 if(r.arrived)return '到貨待初審';
 if(/成功|已收货|已簽收|已签收|已收貨/.test(r.status))return '待核實收貨';
 return r.status?'待到貨':'待查詢'
}
function inspect(records){
 const header=records.find(r=>r.includes('订单编号')||r.includes('訂單編號'))||[];
 const number=header.findIndex(x=>/^(订单编号|訂單編號)$/.test(x)),state=header.findIndex(x=>/^(订单状态|訂單狀態)$/.test(x));
 check(number>=0&&state>=0,'找不到訂單編號與訂單狀態欄');
 const m=new Map();
 for(const row of records){
  const id=String(row[number]||'').trim(),s=String(row[state]||'').trim();
  if(valid(id)&&s)m.set(id,m.has(id)&&m.get(id)!==s?'':s)
 }
 return m
}
window.MuroQC=(p,api,preview)=>{
 p.replaceChildren();
 const key='muro-qc-v1:'+(preview?'preview':window.qcConnected?'local-owner':window.muroUser.id);
 const read=()=>JSON.parse(localStorage.getItem(key)||'[]');
 const update=fn=>{const rows=read();fn(rows);localStorage.setItem(key,JSON.stringify(rows));render()};
 const warning=add(p,'small',preview?'離線版僅比對匯出檔。自動追蹤請使用「啟動1688品控」。':'加入後立即查詢，服務開啟時每 30 分鐘自動核對。簽收後桌面提醒一次。追蹤清單存本機，檢驗紀錄存此瀏覽器。');
 const notice=add(p,'strong');notice.setAttribute('role','status');
 const num=add(add(p,'label','1688 訂單編號'),'input');num.inputMode='numeric';num.maxLength=25;num.placeholder='貼上完整單號';
 const item=add(add(p,'label','貨號或品名、顏色及尺碼（可後補）'),'input');item.maxLength=80;item.placeholder='一單多款請分別加入';
 const msg=add(p,'p');msg.setAttribute('role','status');
 const log=(r,s)=>r.events.push(now()+'　'+s);
 let pending=false,filter='全部',imported;
 function apply(rows,number,data){
  for(const r of rows.filter(x=>x.number===number)){
   if(!data.status)continue;
   if(r.time&&Date.parse(data.time)<Date.parse(r.time))continue;
   if(r.status!==data.status)log(r,data.source+' · '+data.status);
   if(data.arrived&&!r.arrived)log(r,'物流到貨 · 待初審');
   Object.assign(r,{status:data.status,time:data.time,source:data.source});
   if(data.lines)Object.assign(r,{arrived:!!data.arrived,partial:data.partial,lines:data.lines,logistics:data.logistics});
  }
 }
 let watching={},polling=false;
 async function refresh(action='watchList',number='',name=''){
  const data=await api(action,{number,name});
  if(!p.isConnected||!notice.isConnected)return;
  const rows=read(),before=JSON.stringify(rows),changed=JSON.stringify(watching)!==JSON.stringify(data.orders);
  const wasPending=Object.values(watching).some(r=>r.pending);
  watching=data.orders;
  for(const [id,info] of Object.entries(watching)){
   if(!rows.some(r=>r.number===id))rows.unshift({number:id,item:info.name||'',status:'',events:[]});
   const blank=rows.find(r=>r.number===id&&!r.item&&!r.qc);
   if(blank&&info.lines?.length&&info.lines.every(e=>e.name)){
    const names=[...new Set(info.lines.map(e=>e.name))].filter(name=>!rows.some(r=>r.number===id&&r.item===name));
    if(names.length)rows.splice(rows.indexOf(blank),1,...names.map(name=>({...blank,item:name,events:[...blank.events,now()+'　讀取 1688 商品規格']})));
   }
   apply(rows,id,info)
  }
  if(wasPending&&!Object.values(watching).some(r=>r.pending))msg.textContent=Object.values(watching).some(r=>r.error)?'部分單號未更新，請查看各筆說明。':'已自動更新 1688 訂單與物流。';
  if(before!==JSON.stringify(rows))localStorage.setItem(key,JSON.stringify(rows));
  window.MuroAlerts?.update(watching);
  if((changed||before!==JSON.stringify(rows))&&!list.contains(document.activeElement)&&!list.querySelector('input:checked')&&![...list.querySelectorAll('input')].some(n=>n.value&&n.type!=='checkbox'))render();
  const n=rows.filter(r=>phase(r)==='到貨待初審').length;
  notice.textContent=n?'到貨待初審 · '+n+' 筆，請核對款式與包裹。':'';
 }
 async function poll(){
  if(!notice.isConnected)return;
  if(!polling&&!pending){
   polling=true;
   try{await refresh()}catch{msg.textContent='追蹤服務未連線，請確認本機服務。'}finally{polling=false}
  }
  if(notice.isConnected)schedulePoll(Object.values(watching).some(r=>r.pending)?5000:60000)
 }
 async function sync(number){
  if(pending)return;
  pending=true;msg.textContent='正在核對訂單…';
  try{
   if(!preview){
    const name=read().filter(r=>r.number===number&&r.item).map(r=>r.item).join('、');
    await refresh('watchAdd',number,name);
    msg.textContent='已加入自動追蹤，正在讀取 1688。';
    schedulePoll(5000);return
   }
   const result={status:imported?.map.get(number),time:imported?.time,source:'匯出檔'};
   update(rows=>apply(rows,number,result));
   const reason=preview?'請選取含此單號的 1688 匯出檔。':({login:'請先登入或完成 1688 驗證。',busy:'1688 瀏覽器忙碌或未啟動。',unknown:'未讀到符合單號的交易狀態。'}[result.error]||'');
   msg.textContent=(reason+' '+(result.status?'已比對，保留時間較新的狀態。':'未更新，已保留追蹤。')).trim();
   if(preview&&result.status)msg.textContent='已比對匯出檔。'
  }catch{msg.textContent='同步未完成，請檢查服務與登入狀態，舊紀錄保留。'}
  finally{pending=false}
 }
 button(p,preview?'加入追蹤':'加入並同步',()=>{
  const number=num.value.trim(),name=item.value.trim();
  if(!valid(number)){msg.textContent='請輸入 12 至 25 位數字，勿使用科學記號。';return}
  if(pending){msg.textContent='請等目前查詢完成。';return}
  const r={number,item:name,status:'',events:[]};
  filter='全部';
  try{
   update(rows=>{
    if(rows.some(x=>keyOf(x)===keyOf(r)))return;
    const old=rows.find(x=>x.number===number);
    if(old?.status)Object.assign(r,{status:old.status,time:old.time,source:old.source});
    log(r,'加入追蹤');rows.unshift(r)
   });
   item.value='';sync(number)
  }catch{msg.textContent='無法儲存，請檢查瀏覽器空間。'}
 });
 const fallback=preview?p:add(p,'details');
 if(!preview)add(fallback,'summary','備用 · 比對舊報表');
 const file=add(add(fallback,'label','比對 1688「已買到的貨品」匯出檔'),'input');
 file.type='file';file.accept='.xlsx,.tsv';
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return;
  try{
   const map=inspect(await window.readQCFile(f));
   check(map.size,'沒有可精確比對的單號');
   const ts=f.name.match(/^\d+_(\d{13})/);
   const time=new Date(ts?Number(ts[1]):f.lastModified).toISOString();
   const source=ts?'匯出檔':'匯出檔（檔案時間）';
   imported={map,time};
   const ids=new Set(read().map(r=>r.number).filter(n=>map.get(n)));
   update(rows=>{for(const number of ids)apply(rows,number,{status:map.get(number),time,source})});
   msg.textContent='比對到 '+ids.size+' 筆追蹤訂單，只採用較新資料。未追蹤明細不儲存。'
  }catch(e){msg.textContent='無法比對。'+e.message}
 };
 add(p,'small','交易成功不代表倉庫已收到。請逐款點收，再驗尺寸、做工及試穿。此處不會操作 1688 確認收貨。');
 const nav=add(p,'div');nav.className='sel-nav';const list=add(p,'div');
 function render(){
  const rows=read();nav.replaceChildren();list.replaceChildren();
  window.MuroAlerts?.update();
  notice.textContent=rows.some(r=>phase(r)==='到貨待初審')?'到貨待初審 · '+rows.filter(r=>phase(r)==='到貨待初審').length+' 筆，請核對款式與包裹。':'';
  for(const name of new Set(['全部','到貨待初審','待品控','需改善','待核實收貨',...rows.map(phase)])){
   const n=rows.filter(r=>name==='全部'||phase(r)===name).length;
   button(nav,name+' '+n,()=>{filter=name;render()}).setAttribute('aria-pressed',String(name===filter))
  }
  for(const r of rows){
   if(filter!=='全部'&&phase(r)!==filter)continue;
   const box=add(list,'article');add(box,'b',phase(r)+' · '+(r.item||r.lines?.[0]?.name||'待補貨號'));add(box,'div',r.number);
   const w=watching[r.number];
   if(!preview){
    add(box,'small',!w?'未追蹤':w.pending?'正在同步…':w.error?({login:'需用 03a 登入或完成驗證',busy:'瀏覽器忙碌，稍後自動重試',missing:'本次未找到單號，請核對'}[w.error]||'同步未完成，保留上次結果'):'自動追蹤中');
    if(w)button(box,'停止追蹤此單',async()=>{
     if(!confirm('停止整張訂單的背景提醒？會保留檢驗紀錄。'))return;
     try{await refresh('watchStop',r.number);render()}catch{msg.textContent='停止追蹤失敗，請稍後再試。'}
    })
   }
   if(r.logistics)add(box,'strong','物流 · '+r.logistics);
   if(r.partial)add(box,'p','可能分包，請逐款核對，未到部分繼續追蹤。');
   for(const e of r.lines||[])add(box,'small',e.name+' × '+e.qty+' ｜ '+e.status);
   add(box,'small',r.status?r.status+' ｜ '+r.source+' '+new Date(r.time).toLocaleString('sv-SE',{timeZone:'Asia/Taipei'}):'尚無平台狀態');
   if(/退款|交易关闭|交易關閉|取消/.test(r.status))add(box,'strong','交易異常，請核對退款與實物。');
   if(r.note)add(box,'p',r.note);
   const history=add(box,'details');add(history,'summary','追蹤歷程');for(const e of r.events)add(history,'small',e);
   button(box,preview?'重新比對':'同步狀態',()=>sync(r.number));
   const link=add(box,'a','查看 1688 ↗');link.href='https://trade.1688.com/order/new_step_order_detail.htm?orderId='+r.number;link.target='_blank';link.rel='noopener noreferrer';
   function edit(fn){
    try{update(rows=>{
     const x=rows.find(x=>keyOf(x)===keyOf(r));
     check(x&&JSON.stringify(x)===JSON.stringify(r),'紀錄有更新，請重新整理。');fn(x,rows)
    });msg.textContent='已儲存。'}catch(e){msg.textContent=e.message}
   }
   if(!r.item&&r.lines?.length===1){
    button(box,'採用 1688 品名',()=>edit((x,rows)=>{x.item=r.lines[0].name;check(!rows.some(y=>x!==y&&keyOf(x)===keyOf(y)),'此款已在追蹤中');log(x,x.item)}))
   }
   if(!r.item){
    const input=add(box,'input');input.placeholder='補貨號、規格';input.maxLength=80;
    button(box,'儲存貨號',()=>edit((x,rows)=>{check(input.value.trim(),'請輸入貨號');x.item=input.value.trim();check(!rows.some(y=>x!==y&&keyOf(x)===keyOf(y)),'此款已在追蹤中');log(x,x.item)}))
   }else if(!r.qc){
    button(box,'倉庫已實收，送品控',()=>edit(x=>{x.qc='待品控';log(x,'確認實收 · 待品控');filter='待品控'}))
   }else if(r.qc==='待品控'){
    const checks=['尺寸符合規格','車縫與外觀合格','試穿與功能合格'].map(t=>{const label=add(box,'label'),c=add(label,'input');c.type='checkbox';c.style.cssText='display:inline;width:auto;margin-right:8px';label.append(t);return c});
    const note=add(box,'input');note.placeholder='檢驗人、量測紀錄或不合格原因';note.maxLength=200;
    for(const s of ['品控通過','需改善'])button(box,s,()=>edit(x=>{
     check(note.value.trim(),'請填檢驗紀錄。');check(s!=='品控通過'||checks.every(c=>c.checked),'通過前請完成三項檢查。');
     x.note=note.value.trim();x.qc=s;log(x,s+' · '+x.note);filter=s
    }))
   }else button(box,'重新送驗',()=>edit(x=>{x.qc='待品控';log(x,'重新送驗');filter=x.qc}))
  }
  if(!list.childElementCount)add(list,'p','目前沒有這類訂單。')
 }
 let timer;
 function schedulePoll(ms){clearTimeout(timer);timer=setTimeout(poll,ms)}
 render();if(!preview)poll()
}
})();
 window.readQCFile=async function(file){const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  check(file.size<30e6,'檔案超過 30 MB，請分批匯出');
  if(/\.tsv$/i.test(file.name))return (await file.text()).trimEnd().split(/\r?\n/).map(l=>l.split('\t'));
  const names=['xl/sharedStrings.xml','xl/worksheets/sheet1.xml'];
  let size=0;
  const zip=fflate.unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:e=>{
   if(!names.includes(e.name))return false;
   size+=e.originalSize;check(size<80e6,'檔案過大');return true;
  }});
  function xml(i,tag){
   if(!zip[names[i]])return [];
   const doc=new DOMParser().parseFromString(fflate.strFromU8(zip[names[i]]),'application/xml');
   check(!doc.querySelector('parsererror'),'無法讀取工作表');
   return Array.from(doc.getElementsByTagName(tag));
  }
  const strings=xml(0,'si').map(s=>s.textContent);
  return xml(1,'row').map(row=>{
   const out=[];
   for(const c of row.children){
    const col=c.getAttribute('r')?.match(/^[A-Z]+/)?.[0];
    if(!col)continue;
    const index=[...col].reduce((n,x)=>n*26+x.charCodeAt(0)-64,0)-1;
    const v=c.getElementsByTagName('v')[0]?.textContent??'';
    const t=c.getAttribute('t');
    out[index]=t==='s'?strings[v]:t==='inlineStr'?c.textContent:v;
   }
   return out;
  });
 }
