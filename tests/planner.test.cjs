const assert=require('node:assert/strict');
const {boot,shared,ROOT}=require('./dom-harness.cjs');
const page=hash=>boot(ROOT+'/index.html','/'+hash);
shared.clear();
const p=page('#fury'),run=p.eval;
assert.equal(run('score()'),8.7);
assert.equal(run('s.cash'),100);
assert.equal(run('T.filter((_,i)=>done(i)).length'),11);
for(const role of ['fury','holy']){
 run("switchTo('"+role+"')");
 run('for(const tab of ["All","Duo","Shared","Later","Bags","Done","Solo","Group","All"])filterBy(tab)');
 for(let i=0;i<run('T.length');i++){
 run('inspect('+i+')');assert(p.find('#pop').open);
 for(const b of p.all('#body button'))if(b.attrs.onclick)new Function(b.attrs.onclick);
 run('dismiss()');assert(!p.find('#pop').open)
 }
 run('money();route();gearList();for(let j=0;j<Object.keys(s.gear).length;j++)editor(j);dismiss()')
}
run("switchTo('fury');inspect(0);mark(0,'equip','Wrists');mark(1,'equip','Shoulders')");
assert(!p.find('#pop').open);assert.equal(run('score()'),8.7);
run("undo()");assert.equal(run('score()'),8.7);
run("mark(7,'equip','Ring 2')");assert.equal(run('score()'),9.7);
run("s.gear.Hands=['Other',0]");assert.equal(run('score()'),7.7);
run("switchTo('holy')");assert.equal(run('score()'),355);
assert.equal(run('s.cash'),null);
run("mark(0,'equip','Main hand')");assert.equal(run('score()'),374);
run("mark(10,'equip','Main hand')");assert.equal(run('score()'),392);
run("mark(4,'later');mark(5,'owned')");
const h=page('#holy');assert.equal(h.eval("pal"),true);
assert.equal(h.eval("score()"),392);assert(h.eval("late(4)&&held(5)"));
assert.equal(page('#fury').eval("score()"),9.7);
shared.clear();shared.set('forever-paladin-Holy-v1',JSON.stringify({lootEquipped:{Legs:{name:'Padre’s Trousers'}},reals:84,painting:true}));
const m=page('#holy');assert(m.eval('done(1)&&done(11)&&s.cash===84'));
console.log('PASS · both roles, all dialogs, filters, hit, healing, undo, persistence, migration');
