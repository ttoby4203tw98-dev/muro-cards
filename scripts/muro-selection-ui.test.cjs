const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const dir=path.join(__dirname,'..');let rows=[],owner=false;
const page=fs.readFileSync(path.join(dir,'selection.html'),'utf8').split('<textarea hidden id="muro-source">')[1].split('</textarea>')[0].replace('<script src="muro-selection.js?v=1">','<script>window.muroSession=()=>"mock-test-session"</script><script src="muro-selection.js?v=1">');
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');if(url.pathname==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(page)} const file=path.join(dir,path.basename(url.pathname));if(!fs.existsSync(file)){res.statusCode=404;return res.end()}res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':'text/css');res.end(fs.readFileSync(file))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:390,height:844}});const pageErrors=[];p.on('pageerror',e=>pageErrors.push(e.message));
 await p.route('https://script.google.com/**',async r=>{const b=r.request().postDataJSON(),now=new Date().toISOString();let reply={api:'muroSelectionV1',ok:true,owner,viewer:owner?'思維':'曉惠'};
 if(b.mode==='list')reply.items=rows;
 if(b.mode==='create'){const o=b.item,route=owner&&o.origin==='plan'?o.route:'pool';const stage=route==='pool'?'待審核':route==='market'?'尋找貨源':'需求規劃';const item={id:b.id,rev:1,author:reply.viewer,title:o.title,origin:o.origin,category:o.category,audience:o.audience,note:o.note,link:o.link,route,stage,updated:now,history:[{at:now,by:reply.viewer,route,stage,note:'建立'}]};rows.unshift(item);reply.item=item}
 if(b.mode==='update'){const old=rows.find(i=>i.id===b.id),o=b.item;Object.assign(old,{rev:old.rev+1,route:o.route,stage:o.stage,next:o.next,sample:o.sample,updated:now});old.history.push({at:now,by:'思維',route:o.route,stage:o.stage,note:o.progress});reply.item=old}
 await r.fulfill({json:reply,headers:{'access-control-allow-origin':'*'}});
 });
 await p.goto('http://127.0.0.1:'+server.address().port);await p.getByText('曉惠 · 團隊成員').waitFor();assert.equal(await p.locator('#plan').isVisible(),false);
 await p.locator('#recommend').click();await p.getByLabel('商品名稱／產品構想').fill('測試塑身背心');await p.getByLabel('受眾及需要解決的痛點').fill('日常工作穿搭');await p.locator('#save').click();await p.getByRole('heading',{name:'測試塑身背心'}).waitFor();assert.equal(await p.getByRole('button',{name:'更新進度'}).count(),0);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 owner=true;await p.locator('#reload').click();await p.getByText('思維 · 選品負責人').waitFor();await p.setViewportSize({width:1440,height:900});
 await p.getByRole('button',{name:'更新進度'}).click();await p.getByLabel('推進路線').selectOption('market');await p.getByLabel('目前進度').selectOption('已叫樣品');await p.getByLabel('這次進度／決定（必填）').fill('叫樣完成');await p.getByLabel('下一步與預計安排').fill('安排團隊試穿');await p.locator('#save').click();await p.getByText('下一步：安排團隊試穿').waitFor();await p.getByRole('button',{name:'＋ 產品規劃'}).click();await p.getByLabel('推進路線').selectOption('custom');await p.getByLabel('商品名稱／產品構想').fill('訂製塑身衣');await p.getByLabel('受眾及需要解決的痛點').fill('尺寸與活動需求');await p.locator('#save').click();await p.getByRole('heading',{name:'訂製塑身衣'}).waitFor();
 assert.deepEqual(pageErrors,[]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);console.log('PASS: mobile recommendation, staff read-only, desktop manager update, 1688 route, custom planning, responsive width');
 }finally{await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
