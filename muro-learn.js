(()=>{
const mount=document.getElementById('muro-round');
if(!mount)return;
const topics=[
['塑身知識','從試穿到搭配','先問穿著場合，再核對腰臀與尺碼表。示範時請模特兒坐下、走動，確認腰頭、褲管與接縫是否舒適。',['shapewear-host','塑身通用知識・繁／簡'],'shapewear-rules|塑身衣、褲分類'],
['面料材質','看懂洗標，摸懂布料','棉、嫘縈、聚酯纖維、尼龍是成分，羅紋、網眼是結構。彈性纖維提供伸展與回復，實際手感還受織法、厚薄與整理影響。','cool-breathable|涼感與透氣','qmax-guide|涼感數字怎麼看','airflow-test-sop|透氣示範方法'],
['尺寸版型','把尺寸講清楚','先分清商品平量和人體圍度，說清楚量測位置、單位及拉伸狀態。對照該款尺寸表，跨碼時再問喜歡貼合還是寬鬆。','bra-rules|內衣分類','panty-rules|內褲分類','tops-rules|上衣版型','bottoms-rules|下身版型','socks-rules|襪款分類'],
['直播實戰','讓鏡頭替你說明','先說一個生活情境，再給特寫，最後示範穿著動作。說清楚看得到的差異，鏡頭看不出的規格就查商品卡。','live-control-guide|中控工作卡'],
['洗護售後','從一張洗標開始','先確認款號與洗標，再問洗法、溫度和晾曬方式。遇到異常先記錄現象，保留照片與訂單資料，交由售後依流程判斷。','sop|售後判斷','shipping|每日出貨流程']
];
const bank=[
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
const more=el('details');more.append(el('summary','練習情境 · 4 則'));bank.filter(q=>q[0]===current).forEach(q=>{more.append(el('h3',q[1]),el('p',q[2]+'。'+q[4]))});block.append(more);hub.replaceChildren(nav,block)};
view();addEventListener('hashchange',view);
}
let chosen='',date='',memory={};
function render(){
const state=window.MuroTodayWork?.read();mount.replaceChildren();mount.hidden=true;
if(!state)return;
if(date!==state.date){chosen='';date=state.date}
const people=Object.keys(state.people).filter(k=>state.people[k].arrived);
const punch=typeof window.doPunch==='function';
const id=punch?window.who:people.includes(chosen)?chosen:state.latest;
if(!people.includes(id))return;
mount.hidden=false;
const day=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
const ids=[day%bank.length];if(day%3===0)ids.push((day+7)%bank.length);
const key='muro-round-v1:'+encodeURIComponent(id);
let saved=memory[key];try{saved=JSON.parse(localStorage.getItem(key))||saved}catch{}
const scores=saved?.date===date?saved.scores:[];
const root=el('div',null,'mq');mount.append(root);
const title=el('div',null,'mq-top');title.append(el('b','⚡ 今日快問'),el('small',scores.length+' / '+ids.length));root.append(title);
if(!punch&&people.length>1){const select=el('select');select.ariaLabel='切換今日已打卡同事';people.forEach(k=>select.add(new Option(state.people[k].name,k,false,k===id)));select.onchange=()=>{chosen=select.value;render()};root.append(select)}
else root.append(el('small',state.people[id].name+'　·　'+date.slice(5).replace('-','/')));
const n=scores.length;
if(n===ids.length){root.append(el('h3',scores.every(Boolean)?'🏆 全答對！今天的知識王':'🌱 今日過關，明天再來！'));return}
const [topic,q,yes,no,why]=bank[ids[n]];root.append(el('h3',q));
const answers=el('div');root.append(answers);
const choices=[yes,no];if((day+n+Math.floor(day/5))%2)choices.reverse();
choices.forEach((opt,i)=>{const b=el('button',(i?'B　':'A　')+opt);b.type='button';answers.append(b);
b.onclick=()=>{
if(window.MuroTodayWork.read().date!==date){render();return}
const ok=opt===yes;const next={date,scores:[...scores,ok]};memory[key]=next;
let warning='';try{localStorage.setItem(key,JSON.stringify(next))}catch{warning='本次結果僅暫存。'}
title.lastChild.textContent=next.scores.length+' / '+ids.length;
const msg=el('div');msg.setAttribute('role','status');msg.append(el('b',ok?'🎯 答對了！':'💡 正解是「'+yes+'」'),el('p',why+warning));answers.replaceChildren(msg);
const a=el('a','複習・'+topics[topic][0]+' ↗');a.href='muro-hub.html#'+topic;answers.append(a);
const go=el('button',n+1<ids.length?'下一題 →':'完成挑戰 ✓');go.type='button';go.onclick=render;answers.append(go);
}})}
window.refreshMuroRound=render;
addEventListener('pageshow',render);addEventListener('storage',e=>{if(e.key?.startsWith('muro-round-')||e.key==='muro-today-work-v1')render()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
render()
})();
