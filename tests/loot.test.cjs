const assert=require('node:assert/strict'),fs=require('fs');
const {boot,shared,ROOT}=require('./dom-harness.cjs');
const page=r=>boot(ROOT+'/index.html','/#'+r);
shared.clear();
let p=page('fury'),run=p.eval;
for(const role of ['fury','holy']){
 run("switchTo('"+role+"')");
 run('compareLoot();firstResult();dismiss()');
 for(let i=0;i<run("catalog[r].length");i++){
 run('pickLoot('+i+')');assert(run('pop.open'));
 assert(!run("$('body').innerHTML.includes('NaN')"));
 for(const b of p.all('#body button'))if(b.attrs.onclick)new Function(b.attrs.onclick);
 run('dismiss()')
 }
 assert(run("T.every(a=>!a[3]||!!findItem(a[2]))"));
}
run("switchTo('fury')");
assert(run("held(10)&&!done(10)&&two(s.gear)"));run("previewLoot(findItem('Skullforge Reaver'),'Main hand');commitLoot()");
assert(run("held(10)&&done(10)&&worn(0)==='Wrists'"));
assert.equal(run("searchLoot('mira song')[0].id"),15806);
assert.equal(run("searchLoot('[Mirah’s Song]')[0].id"),15806);
assert.equal(run("searchLoot('https://www.wowhead.com/forever/item=15806')[0].id"),15806);
run("compareTask(10,'Off hand');commitLoot()");
assert.equal(run("worn(10)"),'Off hand');assert.equal(run("score()"),8.7);
assert.equal(page('fury').eval("worn(10)"),'Off hand');
run("undo()");assert(run("held(10)&&done(10)"));
run("previewLoot(findItem('Shadowcraft Tunic'),'Chest');commitLoot()");assert.equal(run('score()'),9.5);
run("undo();compareLoot();customLoot();$('customName').value='Test item';$('customSlot').value='Legs';$('stat_hit').value='0.5';readCustom({preventDefault(){}});commitLoot()");
assert.equal(run("score()"),7.2);run("undo()");
run("switchTo('holy');compareTask(0,'Main hand');commitLoot()");
assert.equal(run("score()"),374);assert(run("blocked(findItem('Rhombeard Protector'),'Off hand')"));
run("undo();armory();$('paste').value='Living Crown\\n[Serenity Field]\\nnot an item';reviewPaste()");
assert.equal(run("staged.length"),2);run("commitPaste()");assert.equal(run("score()"),412);run("undo()");
const old=JSON.parse(run("JSON.stringify(s)"));delete old.revision;old.gear.Neck=['Dragon’s Eye',13];old.gear.Legs=['My saved pants',31];old.cash=82;
shared.set("raidlog.19dec.v1.holy",JSON.stringify(old));
const m=page('holy');assert(m.eval("s.gear.Neck[0]==='Heart of the Fiend'&&s.gear.Legs[0]==='My saved pants'&&s.cash===82"));
if(process.argv[2]){
 const sample=fs.readFileSync(process.argv[2],'utf8');
 const obj=run('parsePaste('+JSON.stringify(sample)+')');
 console.log('Armory matches',obj.out.length,'Skipped',obj.unknown);
 assert.equal(obj.out.length,16);assert.equal(run('score()'),355);
 for(const {k,t} of obj.out)assert.equal(run("clean(s.gear["+JSON.stringify(k)+"][0])"),run("clean("+JSON.stringify(t.name)+")"));
}
console.log('PASS · catalog, swaps, set effects, import, persistence, custom gear and migration');
