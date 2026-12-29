(()=>{
const mount=document.getElementById('muro-round');
if(!mount)return;
const topics=[
['塑身知識','從試穿到搭配','先問穿著場合，再核對腰臀與尺碼表。示範時請模特兒坐下、走動，確認腰頭、褲管與接縫是否舒適。',['shapewear-host','塑身通用知識・繁／簡']],
['面料材質','看懂洗標，摸懂布料','棉、嫘縈、聚酯纖維、尼龍是成分，羅紋、網眼是結構。彈性纖維提供伸展與回復，實際手感還受織法、厚薄與整理影響。','qmax-guide|涼感數字怎麼看','airflow-test-sop|透氣示範方法'],
['尺寸版型','把尺寸講清楚','先分清商品平量和人體圍度，說清楚量測位置、單位及拉伸狀態。對照該款尺寸表，跨碼時再問喜歡貼合還是寬鬆。'],
['直播實戰','讓鏡頭替你說明','先說一個生活情境，再給特寫，最後示範穿著動作。說清楚看得到的差異，鏡頭看不出的規格就查商品卡。'],
['洗護售後','從一張洗標開始','先確認款號與洗標，再問洗法、溫度和晾曬方式。遇到異常先記錄現象，保留照片與訂單資料，交由售後依流程判斷。']
];
const practice=[
[0,'客人說「我想小一碼，會更修飾嗎？」','先對腰臀尺寸和該款尺碼表','直接選小一碼','太緊可能捲邊。先確認尺寸，再看穿著需求。'],
[1,'摸起來冰冰的，能說整天都涼嗎？','只能說明接觸瞬間的感受','可以，摸一下就知道','接觸涼感和長時間散熱是兩回事。'],
[2,'平放腰寬 32 公分，這是哪個尺寸？','衣物平放的單面寬度','適合腰圍 32 公分的人','平量描述的是商品，選碼要再看適穿範圍。'],
[3,'觀眾擔心坐下時腰頭捲，鏡頭怎麼拍？','側面近拍坐下再站起','只展示站著的正面照','讓觀眾看動作前後腰頭的位置，比口頭保證更有用。'],
[4,'客人問新買的塑身褲能不能烘乾？','先查這款的洗標','同價位都用相同烘法','不同款式的布料、黏合與輔料可能不同。'],
[0,'想穿貼身洋裝又怕有褲痕，先看哪裡？','褲口厚度與接縫','腰頭的顏色','褲口與縫線會影響外衣下的線條，最好搭外衣實試。'],
[1,'「羅紋」和「棉」能同時出現在一件衣服上嗎？','可以，一個是結構、一個是纖維','不行，羅紋也是纖維','羅紋講織物結構，棉講組成。'],
[2,'客人別牌穿 M，這款直接拿 M？','先比對本款的適穿區間','同字母一定同尺寸','每款版型、尺寸表和伸展性可能不同。'],
[3,'彈性示範怎麼讓人看懂？','拉開再放手，拍回復情形','拉到最大就切走','能拉多遠與能否回復是兩個觀察點。'],
[4,'買家說收到的顏色不對，第一步？','核對訂單規格與實物標籤','立即判定是螢幕色差','先排除出貨規格有誤，再釐清拍攝光線。'],
[0,'試穿褲管勒腿，先檢查什麼？','褲口位置、圍度與尺碼','腰頭高度就夠了','腰合身不代表大腿也合身，應分區檢查。'],
[1,'兩款彈性纖維比例相同，穿起來一定一樣緊？','還要看織法、裁片和版型','比例相同就會一樣','布料結構和成衣尺寸也會影響貼合感。'],
[2,'同款買家跨兩個尺碼，還要問什麼？','穿多久、想要哪種貼合感','只問平常穿哪個牌子','先確認兩個尺寸都在適穿範圍，再討論偏好。'],
[3,'留言問未確認的布料比例，現場怎麼辦？','查洗標或商品資料再回答','憑手感猜比例','手感可以描述，成分百分比要有依據。'],
[4,'拆包發現車線異常，怎麼留下有用紀錄？','拍全貌、位置特寫及款號','只拍一段線頭','款號與位置能讓售後更快辨識問題。'],
[0,'客人想看下腹修飾，怎樣展示公平？','同光線同角度自然站立','換角度再縮腹','固定姿勢和條件才能看清實際穿著差異。'],
[1,'想看一件白上衣會不會透，怎麼試？','同光源下放對比色底卡，試拉伸前後','只看成分表','顏色、密度及伸展狀態都會影響透視程度。'],
[2,'上衣的肩寬應該跟哪個數字比？','相近版型、同量法的肩寬','同款的胸寬','比較前先對齊量測位置，落肩款尤其要看版型。'],
[3,'客人想看真實顏色，怎麼做？','關掉濾鏡，在穩定光源下近拍','把飽和度調高','避免濾鏡干擾，也提醒不同螢幕可能有色差。'],
[4,'出貨兩件同色不同碼，怎麼防拿錯？','逐件比對款號、色號和尺碼','只數件數','同色最容易漏看尺碼，封袋前逐件核對。']
];
function el(tag,txt,cls){const x=document.createElement(tag);if(txt!=null)x.textContent=txt;if(cls)x.className=cls;return x}
const hub=document.getElementById('muro-library');
if(hub){
const view=()=>{const ix=Number(location.hash.slice(1));const current=topics[ix]?ix:0;
const nav=el('nav');nav.ariaLabel='智庫分類';
topics.forEach(([title],i)=>{const a=el('a',title);a.href='#'+i;if(i===current)a.setAttribute('aria-current','page');nav.append(a)});
const [name,title,desc,...links]=topics[current];const block=el('section');block.append(el('small',name),el('h2',title),el('p',desc));
links.forEach(pair=>{const [url,label]=typeof pair==='string'?pair.split('|'):pair;const a=el('a',label+'　↗');a.href=url+'.html';block.append(a)});
const more=el('details');more.append(el('summary','自學卡片 · 4 則'));practice.filter(q=>q[0]===current).forEach(q=>{more.append(el('h3',q[1]),el('p',q[2]+'。'+q[4]))});block.append(more);const tip=el('aside',[
'試穿觀察｜分別看腰頭、下腹和大腿。站著合適也要坐下試試。若不舒服，先停止試穿，不以忍耐換取修飾效果。',
'材質小抄｜棉看吸濕，尼龍摸表面，聚酯看乾燥速度，彈性纖維看回復。拿兩塊布在相同條件比較，別把單一成分當成整件衣服的保證。',
'選碼三問｜想搭什麼衣服？量的是身體還是衣物？哪裡最怕緊？內衣再核對上下胸圍，褲子查腰臀與腿口，上衣看肩胸，襪子看腳長。實際規格看本款最新商品卡。',
'現場練習｜客人問「白色會透嗎？」把黑白對比卡放在衣料後方，在同光源下拍自然和伸展兩種狀態。說明這個顏色、這次測試看到了什麼。',
'案例練習｜寄錯先核對款色碼，缺件先核對組合與分包，車線異常先保留原樣拍照。不要把買家姓名或訂單截圖放進教材，處理方案以當下售後規則為準。'
][current]);block.insertBefore(tip,block.children[3]);hub.replaceChildren(nav,block)};
view();addEventListener('hashchange',view);
}
const endpoint='https://script.google.com/macros/s/AKfycbxjj5EISnh_bW_dM0-X38v8A07OlrSvYDAAOihZHEmLOBLEboc4t9k2Lt-h80ILODQyiA/exec';
const message={auth:'請重新登入團隊 APP。',attendance:'尚未讀到今天的上班打卡，請稍後重試。',draft:'今日題組尚未就緒，暫不計分。',changed:'日期或題目已更新，請重新讀取。',busy:'正在同步其他作答，請重試。'};
async function request(body){
 const password=window.muroWorkLogin?.();
 if(!password)throw Error(message.auth);
 const res=await fetch(endpoint,{method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({...body,action:'muroLearn',password}),signal:AbortSignal.timeout(30000)});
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
 const people=Object.keys(s.people).filter(k=>s.people[k].arrived);
 const punch=typeof window.doPunch==='function';
 const id=punch?window.who:people.includes(chosen)?chosen:s.latest;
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
