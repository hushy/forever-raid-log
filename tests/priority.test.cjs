const assert=require('node:assert/strict');
const {boot,shared,ROOT}=require('./dom-harness.cjs');
shared.clear();
const p=boot(ROOT+'/index.html','/#fury'),e=p.eval;
for(const role of ['fury','holy']){
 e("switchTo('"+role+"')");
 const initial=e('JSON.stringify(s.gear)');
 assert.equal(e('Object.keys(priorities).length'),17);
 assert.equal(e("priorities[pal?'Legs':'Chest'].label"),'#1');
 assert(e('slotNames().every(k=>pathFor(k).every(([name])=>fits(findItem(name),k)))'));
 for(let j=0;j<17;j++){
  if(j===15&&e("two(s.gear)")){assert(e("priorities['Off hand'].locked"));continue}
  e('chooseSlot('+j+')');
  const list=p.find('#hits').textContent;
  assert(list.includes('Easiest')&&list.includes('Pre-raid BiS')&&list.includes('BiS'));
  for(const n of [1,2,0]){
   if(n===0&&!e('priorities[currentSlot].easy'))continue;
   e('comparePath('+n+')');
   assert(e('pending.k===currentSlot && fits(pending.t,pending.k)'));
   if(!e('blocked(pending.t,currentSlot) || clean(s.gear[currentSlot][0])===pending.t.key')){
    const name=e('pending.t.name');
    e('commitLoot()');assert.equal(e('s.gear[currentSlot][0]'),name);
    assert(e('slotNames().every(k=>!priorities[k].easy||!blocked(priorities[k].easy.t,k))'));
    e('undo()');assert.equal(e('JSON.stringify(s.gear)'),initial);
    e('chooseSlot('+j+')')
   }else e('backToResults()');
  }
  e("$('dbQuery').value='none111222';filterItems()");
  assert(!p.find('#hits').textContent.includes('Pre-raid BiS'));e('dismiss()')
 }
}
e("switchTo('holy');chooseSlot(14);comparePath(1);commitLoot();chooseSlot(15)");
assert.equal(e('score()'),437);assert(e("priorities['Off hand'].locked"));assert(p.find('#body').textContent.includes('Evergreen Shield'));
e('dismiss();undo();switchTo("fury")');
e("previewLoot(findItem('Skullforge Reaver'),'Main hand');commitLoot()");
assert.equal(e("priorities['Off hand'].easy.t.name"),"Frostbite");
assert(e('priorities.Hands.bis.delta===-0.9'));
assert(e('priorities["Trinket 2"].pre.unavailable'));
e("s.gear.Back=['Cloak of the Tidemistress',5];s.cash=75;rankSlots()");assert(e("priorities.Back.easy.owned"));
assert.equal(e("priorities.Back.easy.t.name"),'Shroud of Domination');
assert(e("priorities.Back.ranked.find(a=>a.t.name===\"Howler's Furs\").ready"));
e("s.gear.Waist=['Belt of Valor',0,{stats:{dps:35.36,agi:20,str:12,ap:4,critPct:2}}];save()");
assert.equal(boot(ROOT+'/index.html').eval('s.gear.Waist[2].stats.agi'),7);
console.log('PASS · all 34 recommendations, comparisons, updates, undo, sets, two-hand rules, cost, migration and filters');
