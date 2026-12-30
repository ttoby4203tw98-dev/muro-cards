const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const db=[],head=['ID','版本','選品資料 JSON'];let sheetExists=false,locked=false,configured=true;
const sheet={getLastRow:()=>db.length,getMaxRows:()=>3000,setFrozenRows:()=>{},insertRowsAfter:()=>{},getRange(row,col,n,m){return {setNumberFormat(){return this},setValues(v){for(let i=0;i<v.length;i++)db[row-1+i]=v[i].map(String);return this},getDisplayValues(){return Array.from({length:n},(_,i)=>db[row-1+i]||Array(m).fill(''))}}}};
const identities={owner:{id:'owner',name:'思維',admin:true,state:'active',email:'owner@example.test'},staff:{id:'staff',name:'曉惠',admin:false,state:'active'},other:{id:'other',name:'番茄',state:'active'},shared:{id:'shared',name:'思維',email:'murohouse2000@gmail.com',admin:true,state:'active'},revoked:{id:'revoked',name:'思維',admin:true,state:'disabled'}};
const ctx={PropertiesService:{getScriptProperties:()=>({getProperty:(k)=>k==='MURO_APPROVAL_URL'?'https://script.google.com/macros/s/test/exec':configured?'private-test':null})},UrlFetchApp:{fetch:(url,opts)=>({getResponseCode:()=>200,getContentText:()=>JSON.stringify({me:identities[JSON.parse(opts.payload).session]})})},
 LockService:{getScriptLock:()=>({tryLock(){if(locked)return false;locked=true;return true},hasLock:()=>locked,releaseLock(){locked=false}})},
 SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheetExists?sheet:null,insertSheet(){sheetExists=true;return sheet}}),flush(){}},
 ContentService:{MimeType:{JSON:'JSON'},createTextOutput(s){return {setMimeType(){return JSON.parse(s)}}}},console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'muro-selection.gs'),'utf8'),ctx);
const call=(session,mode,more={})=>ctx.muroSelectionV1Route({action:'muroSelectionV1',mode,session,...more});
const uuid='12345678-1234-4234-8234-123456789abc',uuid2='12345678-1234-4234-8234-123456789abd';
const item={title:'=1+1',category:'塑身',audience:'長時間坐辦公室',link:'https://example.com/item',note:'測試商品',origin:'plan',route:'custom'};
assert.equal(call('nope','list').error,'auth');
assert.equal(call('revoked','list').error,'auth');
assert.equal(call('staff','list').error,'config');
assert.equal(call('owner','list').owner,true);
assert.equal(JSON.stringify(db[0]),JSON.stringify(head));
assert.equal(call('shared','list').owner,false);
let r=call('staff','create',{id:uuid,item});assert.equal(r.ok,true);assert.equal(r.item.origin,'recommendation');assert.equal(r.item.route,'pool');assert.equal(r.item.author,'曉惠');assert.equal(r.item.authorId,undefined);assert.equal(r.item.title,'=1+1');assert.equal(db[1][2][0],'{');
assert.equal(call('staff','create',{id:uuid,item}).item.rev,1);
assert.equal(call('other','create',{id:uuid,item}).error,'conflict');
assert.equal(call('other','list').items.length,1);
const upd={route:'market',stage:'已叫樣品',progress:'已聯絡廠商',next:'下週測試',sample:'一件樣品'};
for(const session of ['staff','shared','other'])assert.equal(call(session,'update',{id:uuid,rev:1,item:upd}).error,'forbidden');
assert.equal(call('owner','update',{id:uuid,rev:0,item:upd}).error,'conflict');
assert.equal(call('owner','update',{id:uuid,rev:1,item:{...upd,stage:'任意狀態'}}).error,'invalid');
r=call('owner','update',{id:uuid,rev:1,item:upd});assert.equal(r.item.rev,2);assert.equal(r.item.history.length,2);assert.equal(call('other','list').items[0].stage,'已叫樣品');
r=call('owner','create',{id:uuid2,item});assert.equal(r.item.route,'custom');assert.equal(r.item.stage,'需求規劃');
assert.equal(call('owner','update',{id:uuid2,rev:1,item:{...upd,route:'pool',stage:'待審核'}}).error,'invalid');
assert.equal(call('staff','create',{id:'12345678-1234-4234-8234-123456789abe',item:{...item,link:'javascript:alert(1)'}}).error,'invalid');
assert.equal(call('owner','list').items.length,2);assert.equal(locked,false);
configured=false;assert.equal(call('owner','list').error,'config');
console.log('PASS: verified sessions, owner/shared restrictions, recommendation, planning, two routes, version conflict, idempotent creation, cross-user visibility, unsafe URL rejection, formula-safe storage');
