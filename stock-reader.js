function stockReader({$,tw,region,platform,currency,linked,blank,check,validate,save,draw,kinds,get}){
 const dialog=$('#mapping'),input=$('#reports'),pick=$('#link');
 let filesData,handles,category;
 async function read(file){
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
 const labels={
  sku:['商品 SKU','SKU编号','SKU編號','SKU','完整 SKU','商品编码','商品SKU','商家编码','规格编码'],
  qty:['現有庫存','现有库存','現有庫存','库存数量','庫存數量','实际库存','實際庫存','库存','庫存','實盤件數'],
  available:['可用庫存','整仓可用','整倉可用','可用库存','可用庫存'],
  title:['商品名稱','名称','名稱','商品名称','商品名稱','品名'],
  warehouse:['倉庫','仓库','倉庫','仓库名称','倉庫名稱'],
  cost:['單件進貨成本（'+currency+'）','加权成本价','加權成本價','成本价','成本價','单价','單價']
 };
 const selectors={};
 async function open(refresh=false,manual=null){
  if(pick.disabled)return;
  category=get().active;pick.disabled=true;
  try{
   handles=refresh?linked[category]:null;
   if(!manual&&!refresh){
    if(!window.showOpenFilePicker){input.click();return}
    handles=await window.showOpenFilePicker({multiple:true,types:[{description:'庫存清單',accept:{'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['.xlsx'],'text/tab-separated-values':['.tsv']}}]});
   }
   const files=manual||await Promise.all(handles.map(h=>h.getFile()));
   if(!files.length)return;
   filesData=[];let header;
   for(const f of files){
    const table=await read(f),head=Array.from(table.shift()||[],x=>String(x??'').trim());
    check(head.filter(Boolean).length>=2,'請確認首張工作表第一列為欄名');
    if(header)check(JSON.stringify(head)===JSON.stringify(header),'多個檔案須使用相同欄位');
    header=head;
    for(const row of table)if(row.some(x=>String(x??'').trim()))filesData.push(row);
   }
   check(filesData.length&&filesData.length<=30000,'請確認報表有 1 到 30,000 筆資料');
   $('#mapTitle').textContent=platform+' → '+region+' · '+kinds[category];
   $('#note').textContent=files.length+' 個檔案，共 '+filesData.length+' 筆。請使用單一倉庫的單品 SKU。成本預設不匯入，確認幣別為'+currency+'後才選取成本欄。';
   $('#columns').replaceChildren();
   for(const [key,[label,...aliases]] of Object.entries(labels)){
    const l=document.createElement('label');l.textContent=label;
    const s=document.createElement('select');s.id='map-'+key;selectors[key]=s;
    s.add(new Option(['sku','qty'].includes(key)?'請選擇':'不匯入','-1'));
    header.forEach((name,i)=>{if(name)s.add(new Option(name,i))});
    if(key!=='cost')s.value=String(header.findIndex(name=>aliases.includes(name)));
    l.append(s);$('#columns').append(l);
   }
   dialog.showModal();
  }catch(e){if(['SecurityError','NotAllowedError','TypeError'].includes(e.name)&&!manual)input.click();else if(e.name!=='AbortError')alert('讀取失敗。'+e.message+'，請選擇 XLSX 或 TSV 庫存清單。')}
  finally{pick.disabled=false}
 }
 pick.onclick=()=>open();$('#again').onclick=()=>open(true);
 input.onchange=()=>{const files=[...input.files];input.value='';open(false,files)};
 $('#merge').onclick=()=>{
  try{
   const {rows,active}=get();check(active===category,'請重新選取庫存用途');
   const indices=Object.values(selectors).map(s=>+s.value).filter(x=>x>=0);
   check(new Set(indices).size===indices.length&&+selectors.sku.value>=0&&+selectors.qty.value>=0,'請指定 SKU 與現有庫存，各欄不可重複');
   const now=Date.now(),incoming=new Map(),warehouses=new Set();
   for(const [i,row] of filesData.entries()){
    const val=k=>String(row[+selectors[k].value]??'').trim(),sku=val('sku'),id=sku.toUpperCase();
    check(sku&&!incoming.has(id),'SKU 空白或重複，請檢查第 '+(i+1)+' 筆 '+sku);
    const num=k=>{
     const v=val(k);check(/^\d+(\.\d+)?$/.test(v),'數量或成本缺漏、格式錯誤：'+sku);
     return Number(v);
    };
    const warehouse=val('warehouse');warehouses.add(warehouse);
    check(warehouses.size===1,'包含不同倉庫，請先在平台篩選單一倉庫');
    const item={sku,qty:num('qty'),available:+selectors.available.value<0?null:num('available'),warehouse,imported:now};
    if(val('title'))item.title=val('title');
    if(+selectors.cost.value>=0&&val('cost'))item.cost=Math.round(num('cost')*100)/100;
    incoming.set(id,item);
   }
   const total=incoming.size;
   const next=rows.map(r=>{
    const id=r.sku.toUpperCase(),item=incoming.get(id);
    if(r.kind!==category||!item)return r;
    incoming.delete(id);return {...r,...item};
   });
   for(const r of incoming.values())next.push({...blank(),...r});
   validate(next);
   const message=region+' · '+kinds[category]+' · '+([...warehouses][0]||'未指定倉庫')+'\n新增 '+incoming.size+' 筆，更新 '+(total-incoming.size)+' 筆，未列出的資料保留。\n'+(+selectors.cost.value>=0?'選定的成本將以'+currency+'覆蓋。':'保留原成本。')+'確認匯入？';
   if(!confirm(message))return;
   save(next);linked[category]=handles;draw();dialog.close();
  }catch(e){alert(e.message)}
 };
}
