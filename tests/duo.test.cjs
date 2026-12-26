const assert=require('node:assert/strict');
const {boot,shared,ROOT}=require('./dom-harness.cjs');
const page=(role='fury')=>boot(ROOT+'/index.html','/#'+role);
shared.clear();
const p=page(),e=p.eval;
assert.equal(p.find('#title').textContent,'Arms Warrior');
assert(e('score()===8.2&&two(s.gear)&&s.cash===0&&worn(8)==="Chest"&&held(26)&&done(6)'));
assert.equal(e("priorities['Main hand'].pre.t.name"),'Destiny');
assert.equal(e("gearStats(s.gear,'Main hand').dps"),53.9);
assert(e("priorities['Off hand'].locked&&gearStats(s.gear,'Off hand').dps===undefined"));
const fresh=JSON.parse(e('JSON.stringify(s)'));
for(const role of ['fury','holy']){
 e("switchTo('"+role+"');recentLoot()");
 assert.equal(p.all('.result').length,e("data[r].recent.length"));
 for(const id of e('data[r].recent.map(a=>a[0])')){
  e("compareRecent("+id+")");assert.equal(e("pending.t.id"),id);
  assert(!p.find('#body').textContent.includes('NaN'));
  e("recentLoot()")
 }
}
e("compareRecent(22247)");assert.match(p.find('#body').textContent,/Faith Healer/);
assert.match(p.find('#body').textContent,/Already equipped/);
assert.equal(page('holy').eval('score()'),486);
e("compareRecent(16729);commitLoot()");assert.equal(e("score()"),466);
e('undo()');assert.equal(e('score()'),486);
e("switchTo('fury');compareRecent(13361);commitLoot()");
assert.equal(p.find('#title').textContent,'Fury Warrior');assert.equal(e('worn(10)'),'Off hand');
e('undo()');assert.equal(e('worn(31)'),'Main hand');
e("mark(27,'equip','Main hand')");assert(e('two(s.gear)'));e('undo()');
const old={...fresh,revision:4,cash:58,owned:[1,5,10],later:[13],goal:null};
old.gear['Main hand']=['Skullforge Reaver',0];
const put=()=>shared.set('raidlog.19dec.v1.fury',JSON.stringify(old));
put();assert(page().eval("worn(31)&&worn(32)&&worn(29)&&held(30)&&held(28)&&held(26)&&held(36)&&held(10)&&done(6)&&late(13)&&s.cash===0"));
old.gear['Main hand']=['Custom sword',0,{custom:true}];old.cash=115;old.goal=15;
put();assert(page().eval("!two(s.gear)&&s.cash===115&&goal()===15&&s.gear['Main hand'][0]==='Custom sword'"));

const rev5Fury=JSON.parse(page('fury').eval('JSON.stringify(s)'));
rev5Fury.revision=5;rev5Fury.owned=[1,5,10,28];rev5Fury.later=[29,30];
rev5Fury.gear['Main hand']=['Ice Barbed Spear',0];rev5Fury.gear['Ring 2']=['Band of Flesh',0];
shared.set('raidlog.19dec.v1.fury',JSON.stringify(rev5Fury));
assert(page('fury').eval("worn(31)==='Main hand'&&worn(32)==='Back'&&worn(29)==='Ring 2'&&held(30)&&held(28)&&!late(29)&&!late(30)&&s.revision===10"));
rev5Fury.gear['Main hand']=['My spear',0,{custom:true}];rev5Fury.gear['Ring 2']=['My ring',5,{custom:true}];
shared.set('raidlog.19dec.v1.fury',JSON.stringify(rev5Fury));
assert(page('fury').eval("s.gear['Main hand'][0]==='My spear'&&s.gear['Ring 2'][0]==='My ring'&&score()===8.7"));

const oldPal=JSON.parse(page("holy").eval('JSON.stringify(s)'));
oldPal.revision=4;oldPal.gear.Feet=['Worgbinder’s Treads',0];
shared.set('raidlog.19dec.v1.holy',JSON.stringify(oldPal));
assert(page('holy').eval("score()===486&&s.gear.Feet[0]===\"Faith Healer's Boots\""));
oldPal.gear.Feet=['My boots',13,{custom:true}];
shared.set('raidlog.19dec.v1.holy',JSON.stringify(oldPal));
assert(page('holy').eval("score()===475&&s.gear.Feet[0]==='My boots'"));

shared.delete('raidlog.19dec.v1.holy');
const rev5Pal=JSON.parse(page('holy').eval('JSON.stringify(s)'));
rev5Pal.revision=5;rev5Pal.gear['Ring 2']=['Bloodmaster’s Ring',9];
shared.set('raidlog.19dec.v1.holy',JSON.stringify(rev5Pal));
assert(page('holy').eval("score()===486&&s.gear['Ring 2'][0]==='Blood of the Martyr'&&s.revision===10"));
rev5Pal.gear['Ring 2']=['My ring',20,{custom:true}];
shared.set('raidlog.19dec.v1.holy',JSON.stringify(rev5Pal));
assert(page('holy').eval("score()===494&&s.gear['Ring 2'][0]==='My ring'"));

const rev6Fury=JSON.parse(page('fury').eval('JSON.stringify(s)'));
rev6Fury.revision=6;rev6Fury.cash=100;rev6Fury.done=[];rev6Fury.owned=[1,5,10,28,29,30];rev6Fury.later=[2,4];
shared.set('raidlog.19dec.v1.fury',JSON.stringify(rev6Fury));
assert(page('fury').eval("s.cash===0&&done(2)&&done(6)&&held(4)&&held(26)&&held(36)&&!late(2)&&!late(4)&&s.revision===10"));
rev6Fury.cash=130;
shared.set('raidlog.19dec.v1.fury',JSON.stringify(rev6Fury));
assert(page('fury').eval("s.cash===130&&s.revision===10"));
console.log('PASS · active gear, both profiles, all recent items, swaps, hit, healing, dual wield and saved edits');
