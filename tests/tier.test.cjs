const assert=require('node:assert/strict');
const {boot,shared,ROOT}=require('./dom-harness.cjs');
shared.clear();
const p=boot(ROOT+'/index.html','/#fury'),e=p.eval;
let n=0;
for(const role of ['fury','holy']){
 e("switchTo('"+role+"')");
 const bases=e("Object.values(tierBases[r])");
 assert.equal(bases.length,8);
 for(const [id,name,drop] of bases){
  const base=e('indexByRole[r].ids.get('+id+')');
  assert.equal(base.name,name);
  assert(!base.tier.upgrade&&base.source.includes(drop));
  assert.equal(base.source.includes('BoE'),['Wrists','Waist','Hands'].includes(base.slot));
  assert(e('indexByRole[r].items.some(t=>t.tier?.upgrade&&t.tier.base.id==='+id+')'));
 }
 for(let i=0;i<17;i++){
  e('chooseSlot('+i+')');
  const list=e('priorities[currentSlot].ranked');
  for(const [j,a] of list.entries()){
   if(!a.source.includes('T0.5'))continue;
   const b=a.t.tier.base,row=p.all('.result')[j];
   assert(b.role===role&&row.textContent.includes(b.name)&&row.textContent.includes(b.drop)&&row.textContent.includes(b.bind));
   e(row.getAttribute('onclick'));
   const body=p.find('#body').textContent;
   assert(body.includes(b.quest)&&body.includes(b.drop)&&body.includes(b.name)&&body.includes('Mokvar'));
   for(const name of e('tierStages['+(b.stage-1)+'].slots.map(k=>tierBases[r][k][1])'))assert(body.includes(name));
   e('backToResults()');
   n++;
  }
  e('dismiss()')
 }
}
assert.equal(n,13);
e("switchTo('fury');compareLoot('Kirtonos')");
assert(e("seenResults.some(t=>t.name==='Battleboots of Heroism')"));
assert(p.find('#hits').textContent.includes('Blood of Innocents'));
e("dismiss();switchTo('holy');compareLoot('Timmy the Cruel')");
assert(e("seenResults.some(t=>t.name==='Soulforge Fists')"));
assert(e("seenResults.some(t=>t.name==='Lightforge Gauntlets')"));
e("rebuild([{id:16722,slot:'Wrists',name:'Lightforge Bracers',class_mask:2,source_summary:'unknown'}])");
assert(e("findItem('Lightforge Bracers').source.includes('Risen Protectors')"));
console.log('PASS · 16 tier sources, 13 ranked upgrades, grouped turn-ins, binding, search and refresh');
