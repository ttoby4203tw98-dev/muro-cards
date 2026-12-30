(()=>{
const mount=document.getElementById('muro-round');
if(!mount)return;
const topics=['塑身知識','面料材質','尺寸版型','直播實戰','洗護售後'].map(name=>[name]);
function el(tag,txt,cls){const x=document.createElement(tag);if(txt!=null)x.textContent=txt;if(cls)x.className=cls;return x}
const hub=document.getElementById('muro-library');
if(hub&&window.MuroCourse){
 const {items,lessons,version}=window.MuroCourse;
 function link(href,label){const a=el('a',label);a.href=href;return a}
 function card(p){
  const d=el('details',null,'product');
  const t=el('summary');t.append(el('b',p.sku),el('span',p.name));
  d.append(t);
  if(p.warning)d.append(el('div',(p.hold?'暫停出題 · ':'待核 · ')+p.warning,'warning'));
  d.append(el('h3',p.ask),el('p',p.show));
  if(p.item&&!p.hold){const a=link('https://shopee.tw/product/681338843/'+p.item,'查看蝦皮款式與現行選項 ↗');a.target='_blank';a.rel='noopener noreferrer';d.append(a)}
  return d
 }
 const view=()=>{
  const raw=location.hash.slice(1),current=/^[0-5]$/.test(raw)?Number(raw):0;
  const nav=el('nav');nav.ariaLabel='智庫分類';
  [...topics,['查商品']].forEach(([label],i)=>{const a=link('#'+i,label);if(current===i)a.setAttribute('aria-current','page');nav.append(a)});
  const block=el('section');block.id='guide-content';
  if(current===5){
   block.append(el('small','商品庫 A–E　／　'+version),el('h2','查貨號與示範'),el('p','已上架 '+items.length+' 款，含 '+items.filter(p=>p.warning).length+' 款有核對提醒。商品名稱為教學簡稱，庫存和規格請再查當下選項。'));
   const search=el('input');search.type='search';search.placeholder='查 AU1003、肩帶、毛毯…';search.ariaLabel='搜尋貨號、商品或情境';
   const filter=el('select');filter.ariaLabel='商品分類';['全部分類',...new Set(items.map(p=>p.group)),'含待核提醒'].forEach(n=>filter.add(new Option(n,n)));
   const count=el('small');count.setAttribute('role','status');const list=el('div');block.append(search,filter,count,list);
   function update(){
    const term=search.value.trim().normalize('NFKC').toLowerCase();
    const matches=items.filter(p=>(filter.selectedIndex===0||p.group===filter.value||filter.value==='含待核提醒'&&p.warning)&&[p.sku,p.name,p.ask,p.show].join(' ').toLowerCase().includes(term));
    count.textContent=matches.length?'找到 '+matches.length+' 款':'沒有符合的款式，請換關鍵字或分類。';
    list.replaceChildren(...matches.map(card));if(matches.length===1)list.firstChild.open=true
   }
   search.oninput=filter.onchange=update;update()
  }else{
   const [name,title,desc,examples,...links]=lessons[current];
   block.append(el('small',name+'　／　'+version),el('h2',title),el('p',desc));
   links.forEach(([path,label])=>block.append(link(path+'.html?v=kb1229',label+' ↗')));
   if(current===3&&Array.isArray(window.MuroHostSkills)){
    for(const skill of window.MuroHostSkills){
     const lesson=el('details',null,'product');lesson.append(el('summary',skill.title),el('p','情境：'+skill.situation),el('p','做法：'+skill.action),el('p','示範：'+skill.example),el('div','避免：'+skill.avoid,'warning'));block.append(lesson)
    }
   }
   block.append(el('h3','現場怎麼回？','subhead'));
   examples.forEach(code=>block.append(card(items.find(p=>p.sku===code))));
   block.append(link('#5','查全部 '+items.length+' 款 →'))
  }
  hub.replaceChildren(nav,block)
 };
 view();addEventListener('hashchange',view)
}
const endpoint='https://script.google.com/macros/s/AKfycbxjj5EISnh_bW_dM0-X38v8A07OlrSvYDAAOihZHEmLOBLEboc4t9k2Lt-h80ILODQyiA/exec';
const message={auth:'請重新登入團隊 APP。',attendance:'尚未讀到今天的上班打卡，請稍後重試。',draft:'今日題組尚未就緒，暫不計分。',changed:'日期或題目已更新，請重新讀取。',busy:'正在同步其他作答，請重試。'};
async function request(body){
 const session=window.muroSession();
 if(!session)throw Error(message.auth);
 const res=await fetch(endpoint,{method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({...body,action:'muroLearn',session}),signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw Error('無法連線，請重試。');
 const data=await res.json();
 if(!data.ok)throw Error(message[data.error]||'雲端暫時無法回應，請重試。');
 return data
}
const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.onclick=fn;return b};
let chosen='',generation=0,stamp='',active='',loaded=0;
function render(force=false){
 const s=window.MuroTodayWork?.read();if(!s)return;
 if(stamp!==s.date){chosen='';stamp=s.date}
 const people=Object.keys(s.people).filter(k=>s.people[k].arrived&&window.muroUser.same(k));
 const punch=typeof window.doPunch==='function';
 const id=punch?window.who:people[0];
 const marker=JSON.stringify([s.date,id,people]);
 if(force!==true&&marker===active&&Date.now()-loaded<45000)return;
 active=marker;loaded=Date.now();
 const turn=++generation;
 mount.replaceChildren();mount.hidden=!people.includes(id);if(mount.hidden)return;
 const root=el('div',null,'mq');mount.append(root);
 const top=el('div',null,'mq-top'),progress=el('small','');top.append(el('b','⚡ 今日快問'),progress);root.append(top);
 if(!punch&&people.length>1){const select=el('select');select.ariaLabel='今日已打卡同事';people.forEach(k=>select.add(new Option(s.people[k].name,k,false,k===id)));select.onchange=()=>{chosen=select.value;render(true)};root.append(select)}
 else root.append(el('small',s.people[id].name+'　·　'+stamp));
 const content=el('div');content.setAttribute('aria-live','polite');root.append(content);
 function paint(r,feedback){
  const n=r.done.length;
  if(Number.isFinite(r.points)){window.MuroQuizStatus=Object.freeze({day:r.day,points:r.points,total:r.total,done:n,right:r.done.filter(x=>x.right).length});dispatchEvent(new CustomEvent('muro-quiz-state',{detail:window.MuroQuizStatus}))}
  progress.textContent=n+' / '+r.total+' · 已同步';
  content.replaceChildren();
  if(feedback&&n){
   const last=r.done[n-1];
   content.append(el('h3',last.right?'🎯 答對了！':'💡 正解：'+last.correct),el('p',last.why));
   if(r.next)content.append(btn('下一題 →',()=>paint(r,false)));
   else content.append(btn('查看今日成績',()=>paint(r,false)));
   return
  }
  if(r.next){
   const [topic,title,a,b]=r.next;
   content.append(el('small',topic),el('h3',title));
   for(const [choice,label] of [['A',a],['B',b]])content.append(btn(choice+'　'+label,()=>sync({mode:'answer',index:n,day:r.day,title,choice})));
  }else{
   const right=r.done.filter(x=>x.right).length;
   content.append(el('h3','🏆 今日完成 · 答對 '+right+' / '+n),el('p','連續完成 '+r.streak+' 個出題日　·　'+(r.points>=20?'智庫達人':r.points>=5?'實戰好手':'學習新星')+'　'+r.points+' 分'));
   const recap=el('details');recap.append(el('summary','今日解析與近期錯題'));
   r.done.forEach((d,i)=>recap.append(el('p','第 '+(i+1)+' 題 '+(d.right?'✓':'✗')+' '+d.correct+'。'+d.why)));
   r.wrong.slice().reverse().forEach(([q,why,topic])=>{const link=el('a',topic+'・複習 →');link.href='muro-hub.html#'+Math.max(0,topics.findIndex(x=>x[0]===topic));recap.append(el('h3',q),el('p',why),link)});
   content.append(recap)
  }
 }
 async function sync(payload){
  const answer=payload.mode==='answer';progress.textContent=answer?'送出中…':'同步中…';
  content.replaceChildren(el('p',answer?'正在儲存第一次答案…':'讀取今日挑戰…'));
  try{
   const r=await request({...payload,id});
   if(turn!==generation)return;
   if(r.day!==stamp){if(window.MuroTodayWork.read().date!==stamp){render(true);return}throw Error(message.changed)}
   paint(r,answer)
  }catch(e){
   if(turn!==generation)return;
   progress.textContent='未確認同步';
   content.replaceChildren(el('p',message.auth===e.message||Object.values(message).includes(e.message)?e.message:'連線未完成，請按重試。'),btn('重新同步',()=>sync(e.message===message.changed?{mode:'read'}:payload)))
  }
 }
 sync({mode:'read'})
}
window.refreshMuroRound=()=>render(true);
addEventListener('muro-work-ready',()=>render(true));
addEventListener('pageshow',e=>render(e.persisted));
addEventListener('storage',e=>{if(e.key==='muro-today-work-v1')render()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
setInterval(()=>{if(!document.hidden&&window.MuroTodayWork?.read().date!==stamp)render(true)},30000);
render();
})();
