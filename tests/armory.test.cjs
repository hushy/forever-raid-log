const assert=require('node:assert/strict');
const {boot,shared,ROOT}=require('./dom-harness.cjs');
shared.clear();
const p=boot(ROOT+'/index.html','/#holy'),e=p.eval;
assert.equal(e("dbSize"),6076);
assert.equal(e("score()"),451);
assert.equal(e("indexByRole.holy.items.some(t=>t.type==='Dagger')"),false);
assert.equal(e("indexByRole.fury.items.some(t=>t.slot==='Libram')"),false);
for(const role of ['holy','fury']){
 e("switchTo('"+role+"')");
 assert.equal(p.all('.gearTile').length,17);
 assert.equal(e('slotNames().length'),17);
 e("setView(false)");assert(!p.find('#plan').hidden);e("setView(true)");assert(!p.find('#sheet').hidden);
 for(let i=0;i<17;i++){
  if(i===15&&e("two(s.gear)")){
   e("chooseSlot(15)");assert.match(p.find('#body').textContent,/Two-handed weapon equipped/);e("dismiss()");continue
  }
  e("chooseSlot("+i+")");
  assert(e('seenResults.length>0&&seenResults.every(t=>fits(t,currentSlot))'));
  assert(e("seenResults.every(t=>Number.isFinite(points(t)))"));
  e("selectDrop(0);dismiss()");
 }
}
assert.equal(e("listFor('rend blackhand','Wrists')[0].name"),'Battleborn Armbraces');
assert.equal(e("findItem('Bloodmail Boots').id"),14616);
assert.equal(e("findItem('Windreaver Greaves').id"),13967);
e("chooseSlot(2);$('dbQuery').value='razorsteel';filterItems();firstResult();commitLoot()");
assert.equal(e("score()"),7.7);e("undo()");assert.equal(e("score()"),8.2);
e("chooseSlot(6);$('dbQuery').value='';$('quality').value='4';filterItems();selectDrop(0);commitLoot()");
assert.equal(e('score()'),e('(62+s.gear.Hands[1])/10'));e("undo()");
e("chooseSlot(10);$('dbQuery').value='Band of Flesh';filterItems();firstResult();commitLoot()");
assert.equal(e("score()"),7.2);e('undo()');
e("previewLoot(findItem('Skullforge Reaver'),'Main hand');commitLoot();chooseSlot(14);previewLoot(seenResults.find(t=>t.two),currentSlot);commitLoot()");
assert(e('two(s.gear)&&equipped(s.gear,"Off hand")[0]==="Two-handed weapon"'));
e("undo();chooseSlot(15);$('dbQuery').value='mira song';filterItems();firstResult();commitLoot()");
assert.equal(e("worn(10)"),'Off hand');
assert.equal(boot(ROOT+'/index.html').eval("worn(10)"),'Off hand');
e("switchTo('holy');chooseSlot(14);$('dbQuery').value='hammer of the grand';filterItems();firstResult();commitLoot()");
assert.equal(e('score()'),437);e("undo()");
e("rebuild([{id:999912,name:'Test necklace',slot:'Neck',item_class:'Armor',quality:3,healing:50,required_level:60,class_mask:2},{id:999999,name:'Test high',slot:'Neck',required_level:61}])");
assert(e("!indexByRole.fury.ids.get(999912)&&!indexByRole.holy.ids.get(999999)"));
e("chooseSlot(1);$('dbQuery').value='999912';filterItems();firstResult();commitLoot()");
assert.equal(e('score()'),460);e("undo();databaseInfo();dismiss()");
console.log("PASS · both armories, 34 slot searches, imports, class filters, persistence, rings, weapon pairs, sets, catalog merge")

