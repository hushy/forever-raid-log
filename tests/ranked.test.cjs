const assert=require('node:assert/strict');
const {boot,shared,ROOT}=require('./dom-harness.cjs');
shared.clear();
const p=boot(ROOT+'/index.html','/#fury'),e=p.eval;
let count=0;
for(const role of ['arms','fury','holy']){
 if(role==='arms'){e("switchTo('fury')")}else if(role==='fury'){e("previewLoot(findItem('Skullforge Reaver'),'Main hand');commitLoot()")}else
 e("switchTo('"+role+"')");
 for(let j=0;j<17;j++){
  if(j===15&&e("two(s.gear)")){assert(e("priorities['Off hand'].locked"));continue}
  e("chooseSlot("+j+")");
  const names=e("priorities[currentSlot].ranked.map(a=>a.t.name)");
  assert(names.length>=2&&names.length<=4);
  assert.equal(new Set(names).size,names.length);
  assert(e('priorities[currentSlot].ranked.every(a=>a.t.id&&fits(a.t,currentSlot)&&a.refs)'));
  for(const [i,name] of names.entries()){
   const row=p.all('.result')[i];
   assert(row.textContent.includes(name)&&row.textContent.includes((i+1)+'. Pre-raid'),row.textContent);
   e(row.getAttribute('onclick'));
   assert.equal(e('pending.t.name'),name);assert.equal(e('pending.k'),e('currentSlot'));
   assert(p.find('#body').textContent.includes('Pre-raid · rank '+(i+1)));
   e('backToResults()');
   count++;
  }
  e('dismiss()')
 }
}
e('chooseSlot(2)');assert(p.find('#hits').textContent.includes('+36 healing'));
e('comparePath(1);commitLoot()');assert.equal(e('score()'),484);
e('chooseSlot(6);comparePath(1)');assert(p.find('#body').textContent.includes('Gain 44 healing'));
e('commitLoot()');assert.equal(e('score()'),522);
e('undo()');assert.equal(e('score()'),484);
e('switchTo("fury");chooseSlot(6)');assert(p.find('#hits').textContent.includes('breaks Devilsaur'));
e('comparePath(3);commitLoot()');assert.equal(e('score()'),6.2);
e('undo()');
e('for(const k of ["Shoulders","Feet"])applyItem(priorities[k].ranked.find(a=>a.t.name.startsWith("Premier ")).t,k)');
assert.equal(e("setStats(s.gear).ap"),40);
console.log('PASS · '+count+' ranked entries in 34 slots, button order, comparison targets and set bonuses');

