const assert=require('node:assert/strict'),path=require('node:path');
const C=require('../src/fury-core.js'),D=require('../src/fury-data.json');
const {boot,shared,click,child,ROOT,setIframeLoader}=require('./dom-harness.cjs');
let count=0;function test(name,fn){fn();count++;console.log('PASS',name);}
const fresh=()=>C.initialize(D,{},{});
test('confirmed weapons and old records survive',()=>{const old={sentinel:42,head:true,lootEquipped:{'Main hand':{name:'Greatflank Flayer'},Head:{name:'Custom Helm'}}},copy=JSON.stringify(old),s=C.initialize(D,old,{});assert.equal(s.equipment['Main hand'].name,'Skullforge Reaver');assert.equal(s.equipment['Off hand'].name,'Greatflank Flayer');assert.equal(s.equipment.Head.name,'Custom Helm');assert.equal(s.quests.head,true);assert.equal(s.sentinel,42);assert.equal(JSON.stringify(old),copy);});
test('Fury save overrides initial migration',()=>{let s=fresh();C.equip(D,s,'dalMain','Main hand');assert.equal(C.initialize(D,{},s).equipment['Main hand'].name,"Dal'Rend's Sacred Charge");});
test('owned and one-time quest targets disappear',()=>{let s=fresh();let items=C.activities(D,s).flatMap(a=>a.items);assert(!items.some(x=>x.id==='skull'));assert(!items.some(x=>x.id==='omokk'));s.quests.mark=true;assert(!C.activities(D,s).flatMap(a=>a.items).some(x=>x.id==='breadth'));});
test('single weapon and hand restrictions enforced',()=>{let s=fresh();C.equip(D,s,'mirah','Main hand');C.equip(D,s,'mirah','Off hand');assert.equal(s.equipment['Main hand'].name,'Unconfirmed');assert.throws(()=>C.equip(D,s,'dalMain','Off hand'));});
test('custom gear remains unknown',()=>{let s=fresh();s.equipment.Head={name:'Unknown helm',stats:null};assert.equal(C.compare(D,s,D.items.find(x=>x.id==='visor'),'Head').delta,null);});
test('stronger gear hides dominated alternatives',()=>{let s=fresh();C.equip(D,s,'lion','Head');assert(!C.activities(D,s).flatMap(a=>a.items).some(x=>x.id==='visor'));});
test('solo preparation transitions to group then solo turn-in',()=>{let s=fresh();s.quests.voodooDone=false;let a=()=>C.activities(D,s).find(x=>x.id==='voodoo');assert.equal(a().size,'Solo');s.quests.voodoo=true;assert.equal(a().size,'5-player');s.quests.feathers=true;assert.equal(a().size,'Solo');s.quests.voodooDone=true;assert(!a());});
test('currency solo purchases require enough currency',()=>{let s=fresh();assert.equal(C.activities(D,s).find(x=>x.id==='vendor-howler').size,'5-player');s.reals=75;assert.equal(C.activities(D,s).find(x=>x.id==='vendor-howler').size,'Solo');});
// The current build mounts the two profiles in one document.
function shell(){return boot(path.join(ROOT,'index.html'),'/#fury');}
test('two role tabs and confirmed equipment render',()=>{
 shared.clear();const p=shell();assert(p.find('#fury')&&p.find('#holy'));
 assert(p.find('#armoryGrid').textContent.includes('Blackhand Doomsaw'));
 assert(p.find('#armoryGrid').textContent.includes('Two-handed weapon'));
 p.eval("previewLoot(findItem('Skullforge Reaver'),'Main hand');commitLoot()");assert(p.find('#armoryGrid').textContent.includes('Mirah'));
});
test('equip, reload and undo preserve Holy and tank',()=>{
 shared.clear();shared.set('forever-paladin-Holy-v1','{"painting":true,"sentinel":"holy"}');shared.set('warrior-protection-tracker-v1','{"head":true,"sentinel":"war"}');
 const p=shell();p.eval("previewLoot(findItem('Skullforge Reaver'),'Main hand');commitLoot();chooseSlot(15);comparePath(0);commitLoot()");
 assert.equal(shell().eval('s.gear["Off hand"][0]'),"Frostbite");
 assert.equal(shared.get('forever-paladin-Holy-v1'),'{"painting":true,"sentinel":"holy"}');
 assert.equal(shared.get('warrior-protection-tracker-v1'),'{"head":true,"sentinel":"war"}');
 p.eval('undo()');assert.equal(shell().eval('s.gear["Off hand"][0]'),'Mirah’s Song');
});
test('Holy page mounts and retains progress',()=>{
 shared.clear();shared.set('forever-paladin-Holy-v1','{"painting":true,"rhom":true,"reals":35}');
 const p=shell();p.loc.hash='#holy';p.eval('window.onhashchange()');
 assert.equal(p.eval('s.cash'),35);assert(p.find('#armoryGrid').textContent.includes('Hushnourse'));
});
test('sold class rewards and chosen tank reward stay off the route',()=>{let s=fresh();assert(s.quests.voodooDone);assert(s.sold.visor&&s.sold.flask);let items=C.activities(D,s).flatMap(a=>a.items);assert(!items.some(x=>['visor','flask','breadth'].includes(x.id)));assert(!C.activities(D,s).find(a=>a.id==='ubrs').next.includes('head'));C.equip(D,s,'flask','Trinket 1');s=C.initialize(D,{},s);assert(!s.sold.flask);assert.equal(s.equipment['Trinket 1'].id,'flask');});
test('ranged comparison excludes melee weapon DPS',()=>{const x=C.compare(D,fresh(),D.items.find(x=>x.id==='crow'),'Ranged');assert(!('dps' in x.delta));});
console.log(count+' Fury regression checks passed');
