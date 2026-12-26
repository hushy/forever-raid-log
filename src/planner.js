'use strict';
const $=id=>document.getElementById(id), esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const norm=x=>String(x).toLowerCase().replace(/['’]/g,'').trim(),clone=x=>JSON.parse(JSON.stringify(x));
const key=r=>'raidlog.19dec.v1.'+r;
const fresh=r=>({gear:clone(data[r].base),cash:r==='fury'?0:null,extra:0,revision:10,done:r==='holy'?[1]:[2,6],later:[],owned:r==='fury'?[1,4,5,8,10,26,28,29,30,31,32,36]:[],goal:null});
let ok=true;
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{ok=false;return null}}
function load(r){
 const x=read(key(r));if(x?.gear){
 // Repair only unedited snapshots carrying the previous shared stat block.
 for(const a of Object.values(x.gear)){
  const v=a[2]?.stats;
  if(!v||a[2].custom)continue;
  if(r==='fury'&&v.str===12&&v.agi===20&&v.ap===4&&v.critPct===2&&[35.33,35.36].includes(v.dps)){
   const fixed=catalog[r].find(t=>norm(t.name)===norm(a[0]));
   if(fixed){a[1]=Math.round(10*(fixed.stats.hit||0));a[2].stats=clone(fixed.stats)}
  }
  if(r==='holy'&&norm(a[0])==='royal seal of eldrethalas'&&v.heal===18&&a[1]===18)a[1]=v.heal=22
 }
 if(!x.revision){
  for(const [k,n] of Object.entries(data[r].previous))if(norm(x.gear[k][0])===norm(n))x.gear[k]=clone(data[r].base[k]);
  if(r==='fury'&&x.cash===56)x.cash=58;
  if(r==='fury'&&!x.owned.includes(10))x.owned.push(10);
  if(r==='holy'&&!x.done.includes(1))x.done.push(1);
  x.later=x.later.filter(i=>!(r==='holy'?[1,3]:[0,10]).includes(i));x.revision=2;
 }
 if(r==='fury'&&x.revision<3){
  // Upgrade only unedited slots from the old reference set. Preserve custom items and choices.
  const prior={Shoulders:'Razorsteel Shoulders',Waist:'Belt of Valor',Feet:'Cragplate Greaves','Ring 1':'Zarmok’s Plated Signet','Off hand':'Venomspitter'};
  for(const [k,n] of Object.entries(prior)){
   const a=x.gear[k],b=data.fury.base[k==='Ring 1'?'Ring 2':k];
   if(!a||a[2]||norm(a[0])!==norm(n)||Object.values(x.gear).some(v=>norm(v[0])===norm(b[0])))continue;
   if(k==='Off hand'&&x.gear['Main hand']?.[2]?.two)continue;
   x.gear[k]=clone(b)
  }
  x.owned=[...new Set([...x.owned,1,5,10])];
  x.later=x.later.filter(i=>![1,5,10].includes(i));
  x.revision=3;
 }
 if(r==='holy'&&x.revision<4){
  const prior={Head:'Foreman’s Head Protector','Trinket 1':'Mark of Resolution','Off hand':'Rhombeard Protector'};
  for(const [k,n] of Object.entries(prior)){
   const a=x.gear[k],b=data.holy.base[k];
   if(!a||a[2]?.custom||norm(a[0])!==norm(n)||Object.values(x.gear).some(v=>norm(v[0])===norm(b[0])))continue;
   if(k==='Off hand'&&(x.gear['Main hand']?.[2]?.two||norm(x.gear['Main hand']?.[0])==='hammer of the grand crusader'))continue;
   x.gear[k]=clone(b)
  }
  const rings=['Ring 1','Ring 2'];
  if(rings.every((k,j)=>!x.gear[k]?.[2]?.custom&&norm(x.gear[k]?.[0])===norm(data.holy.base[rings[1-j]][0])))
   [x.gear['Ring 1'],x.gear['Ring 2']]=[x.gear['Ring 2'],x.gear['Ring 1']];
  x.revision=4;
 }
 if(r==='fury'&&x.revision<5){
  const main=x.gear['Main hand'],off=x.gear['Off hand'];
  if(!main?.[2]?.custom&&!off?.[2]?.custom&&norm(main?.[0])==='skullforge reaver'&&norm(off?.[0])==='mirahs song')
   x.gear['Main hand']=clone(data.fury.base['Main hand']);
  if(x.cash===58)x.cash=100;
  if(x.goal==null)x.goal=26;
  if(!x.owned.includes(28))x.owned.push(28);
  x.later=x.later.filter(i=>i!==28);
 }
 if(x.revision<5){
  const g=x.gear;
  if(r==='holy'&&!g.Feet?.[2]?.custom&&norm(g.Feet?.[0])==='worgbinders treads')g.Feet=clone(data.holy.base.Feet);
  if(r==='fury'&&['Ring 1','Ring 2'].every((k,i)=>!g[k]?.[2]?.custom&&norm(g[k]?.[0])===['band of flesh','blackstone ring'][i]))
   [g['Ring 1'],g['Ring 2']]=[g['Ring 2'],g['Ring 1']];
  x.revision=5;
 }
 if(x.revision<6){
  const g=x.gear;
  if(r==='fury'){
   if(!g['Main hand']?.[2]?.custom&&norm(g['Main hand']?.[0])==='ice barbed spear')
    g['Main hand']=clone(data.fury.base['Main hand']);
   const bandSlot=['Ring 2','Ring 1'].find(k=>!g[k]?.[2]?.custom&&norm(g[k]?.[0])==='band of flesh');
   if(bandSlot&&!Object.values(g).some(v=>norm(v[0])==='painweaver band'))
    g[bandSlot]=clone(data.fury.base['Ring 2']);
   if(['Ring 1','Ring 2'].every((k,i)=>!g[k]?.[2]?.custom&&norm(g[k]?.[0])===['painweaver band','blackstone ring'][i]))
    [g['Ring 1'],g['Ring 2']]=[g['Ring 2'],g['Ring 1']];
   for(const id of [28,29,30])if(!x.owned.includes(id))x.owned.push(id);
   x.later=x.later.filter(i=>![29,30].includes(i));
  }
  if(r==='holy'){
   const ringSlot=['Ring 2','Ring 1'].find(k=>!g[k]?.[2]?.custom&&norm(g[k]?.[0])==='bloodmasters ring');
   if(ringSlot&&!Object.values(g).some(v=>norm(v[0])==='blood of the martyr'))
    g[ringSlot]=clone(data.holy.base['Ring 2']);
  }
  x.revision=6;
 }
 if(x.revision<7){
  if(r==='fury'){
   if(x.cash===100)x.cash=114;
   if(!x.done.includes(2))x.done.push(2);
   if(!x.owned.includes(4))x.owned.push(4);
   x.later=x.later.filter(i=>i!==2&&i!==4);
  }
  x.revision=7;
 }
 if(x.revision<8){
  const g=x.gear;
  if(r==='fury'){
   if(!g['Main hand']?.[2]?.custom&&norm(g['Main hand']?.[0])==='blackhand doomsaw')
    g['Main hand']=clone(data.fury.base['Main hand']);
   if(!g.Back?.[2]?.custom&&norm(g.Back?.[0])==='cloak of the tidemistress')
    g.Back=clone(data.fury.base.Back);
   for(const id of [31,32])if(!x.owned.includes(id))x.owned.push(id);
   x.later=x.later.filter(i=>![31,32].includes(i));
  }
  if(r==='holy'){
   const prior={Back:'raincaster drape',Wrists:'sunscale wristguards',Hands:'korkron battle gauntlets',Waist:'dawnspire cord',Feet:'dragonrider boots','Trinket 2':'eye of the beast','Main hand':'yaelys mending tool',Libram:'empty'};
   for(const [k,n] of Object.entries(prior)){
    const a=g[k],b=data.holy.base[k];
    if(!a||a[2]?.custom||norm(a[0])!==n)continue;
    if(Object.values(g).some(v=>norm(v[0])===norm(b[0])))continue;
    g[k]=clone(b);
   }
  }
  x.revision=8;
 }
 if(x.revision<9){
  if(r==='fury'){
   if(x.cash===114)x.cash=0;
   if(!x.done.includes(6))x.done.push(6);
   for(const id of [26,36])if(!x.owned.includes(id))x.owned.push(id);
   x.later=x.later.filter(i=>![6,26,36].includes(i));
   if(x.goal===26)x.goal=null;
  }
  x.revision=9;
 }
 if(x.revision<10){
  const g=x.gear;
  if(r==='fury'){
   if(!g.Chest?.[2]?.custom&&['warriors embrace','stormshroud armor'].includes(norm(g.Chest?.[0])))
    g.Chest=clone(data.fury.base.Chest);
   if(!x.owned.includes(8))x.owned.push(8);
   x.later=x.later.filter(i=>i!==8);
  }
  if(r==='holy'){
   if(!g.Legs?.[2]?.custom&&norm(g.Legs?.[0])==='jinxed hoodoo kilt')
    g.Legs=clone(data.holy.base.Legs);
   if(!g['Trinket 1']?.[2]?.custom&&!g['Trinket 2']?.[2]?.custom&&norm(g['Trinket 1']?.[0])==='mindtap talisman'&&['rune of the dawn','eye of the beast'].includes(norm(g['Trinket 2']?.[0]))){
    g['Trinket 1']=clone(data.holy.base['Trinket 1']);
    g['Trinket 2']=clone(data.holy.base['Trinket 2']);
   }
  }
  x.revision=10;
 }
 return x
}
 const init=fresh(r),old=read(r==='holy'?'forever-paladin-Holy-v1':'forever-warrior-Fury-v1');
 if(!old)return init;
 if(r==='holy'){
 if(Number.isFinite(old.reals))init.cash=old.reals;
 for(const [slot,v] of Object.entries(old.lootEquipped||{})){
 if(!(slot in init.gear)||!v)continue;
 const n=String(v.name||v).split(' · ')[0],t=data.holy.tasks.find(t=>norm(t[2])===norm(n));
 if(n&&norm(n)!==norm(init.gear[slot][0]))init.gear[slot]=[n,t?.[4]??Number(v.stats?.heal||v.stats?.sp||0)];
 }
 }
 data[r].tasks.forEach((t,i)=>{if(t[8]&&old[t[8]]===true)(t[3]?init.owned:init.done).push(i);
 if(r==='fury'&&Object.values(old.equipment||{}).some(e=>norm(e?.name)===norm(t[2])))init.owned.push(i)});
 return init
}
/*TIER*/
/*ITEMINDEX*/
const states={holy:load('holy'),fury:load('fury')},last={},tabs={},pop=$('pop');
const hashRole=()=>['#holy','#heal','#healing'].includes(location.hash.split('/')[0])?'holy':'fury';
let r=hashRole(),s,T,pal,tab,anchor,timeout;
function switchTo(role){
 if(pop.open)dismiss();
 r=role;pal=r==='holy';s=states[r];T=data[r].tasks;tab=tabs[r]||'All';
 syncDungeonLink();
 $('status').innerHTML='';draw()
}
window.onhashchange=()=>{readDungeonLink();switchTo(hashRole())};
const two=g=>g['Main hand'][2]?.two===true||['demonshear','blackhand doomsaw','ice barbed spear','hammer of the grand crusader','blackblade of shahram','destiny','arcanite reaper'].includes(norm(g['Main hand'][0]));
const warSpec=()=>two(states.fury.gear)?'Arms':'Fury';
const specName=()=>pal?'Holy':warSpec();
const relevant=(role,i)=>role!=='fury'||(two(states.fury.gear)?![3,4,16,24].includes(i):![27,28,30,31,34].includes(i));
const equipped=(g,k)=>k==='Off hand'&&two(g)?['Two-handed weapon',0]:g[k];
const hasDevilsaur=g=>norm(g.Hands[0])==='devilsaur gauntlets'&&norm(g.Legs[0])==='devilsaur leggings';
function score(g=s.gear){
 let v=Object.keys(g).reduce((a,k)=>a+equipped(g,k)[1],0);
 if(pal)return v+s.extra+setStats(g).heal;
 return (v+(hasDevilsaur(g)?20:0)+Math.round(s.extra*10))/10
}
const unit=x=>pal?x+' healing':x+'%',signed=x=>(x>0?'+':'')+x;
const choices=k=>/^(Ring|Trinket) /.test(k)?[k,k.slice(0,-1)+(k.endsWith('1')?'2':'1')]:[k];
const worn=(i,role=r)=>{const a=data[role].tasks[i],g=states[role].gear;return a[3]&&choices(a[3]).find(k=>norm(equipped(g,k)[0])===norm(a[2]))};
const done=(i,role=r)=>!!worn(i,role)||states[role].done.includes(i);
const held=i=>s.owned.includes(i),late=i=>s.later.includes(i);
function target(i){
 if(pal&&T[i][3]?.startsWith('Trinket')){
  const eye=choices('Trinket 2').find(k=>['eye of the beast','rune of the dawn'].includes(norm(s.gear[k][0])));
  if(eye)return eye
 }
 if(!pal&&(i===7||i===29)){const band=choices('Ring 2').find(k=>norm(s.gear[k][0])==='band of flesh');if(band)return band}
 if(!pal&&i===12){const slot=choices('Trinket 2').find(k=>norm(s.gear[k][0])==='rune of the guard captain');if(slot)return slot}
 const a=choices(T[i][3]),item=T[i][3]&&findItem(T[i][2]);
 if(a.length>1&&item){const valid=a.filter(k=>!blocked(item,k));if(valid.length)return valid.sort((x,y)=>gearValue({...s.gear,[y]:asGear(item)})-gearValue({...s.gear,[x]:asGear(item)}))[0];}
 return a[0]}
function swapped(i,k=target(i)){let g=clone(s.gear);g[k]=T[i].slice(2,3).concat(+T[i][4]);return g}
function change(i,k=target(i)){return Math.round((score(swapped(i,k))-score())*10)/10}
// Historical results apply only to the exact reference loadout, not every future Arms set.
const simArmsEP={destiny:142,blackbladeofshahram:41};
function referenceArms(){return !pal&&two(s.gear)&&!s.extra&&Object.keys(data.fury.base).every(k=>{const a=s.gear[k],b=data.fury.base[k];return norm(a[0])===norm(b[0])&&a[1]===b[1]&&!a[2]?.custom&&JSON.stringify(gearStats(s.gear,k))===JSON.stringify(gearStats(data.fury.base,k));});}
function taskInfo(i,k=target(i)){
 const t=T[i],slot=t[3];
 if(!slot)return {gain:0,simNote:'',breaks:''};
 const item=findItem(t[2]);
 const g=item&&fits(item,k)?{...s.gear,[k]:asGear(item)}:swapped(i,k);
 let gain=Math.round((gearValue(g)-gearValue(s.gear))*10)/10,simNote='',breaks='';
 const key=clean(t[2]);
 if(referenceArms()&&simArmsEP[key]&&!worn(i)){
  gain=simArmsEP[key];
  simNote=key==='destiny'?'+35 DPS · 26 Dec sim':'+10 DPS · 26 Dec sim';
 }
 if(!pal&&two(s.gear)&&key==='handofjustice'&&score(g)<8&&!worn(i))simNote='Needs a +hit swap';
 if(pal&&setStats(s.gear).tier>=3&&setStats(g).tier<3)breaks='Breaks 3pc';
 if(!pal&&hasDevilsaur(s.gear)&&hasDevilsaur(g)===false)breaks='Breaks Devilsaur';
 const reviewEffect=!pal&&(/^(Main hand|Off hand|Trinket)/.test(slot))&&!(referenceArms()&&simArmsEP[key]);
 return {gain,simNote,breaks,reviewEffect};
}
function taskGain(i){return taskInfo(i).gain}
function partners(zone){
 const o=pal?'fury':'holy';return data[o].tasks.filter((t,i)=>relevant(o,i)&&t[1]===zone&&t[0]==='Group'&&!done(i,o)&&!states[o].owned.includes(i)&&!states[o].later.includes(i)).map(t=>t[2])
}
function save(){
 try{localStorage.setItem(key(r),JSON.stringify(s));ok=true}catch{ok=false}
 draw()
}
function toast(msg){
 clearTimeout(timeout);$('status').innerHTML=esc(msg)+(last[r]?' <button onclick="undo()">Undo</button>':'');
 timeout=setTimeout(()=>$('status').innerHTML='',3800)
}
function update(fn,msg){
 const row=pop.open&&anchor?.classList?.contains('row')?anchor:null;
 const prior=row?.getBoundingClientRect?.().top;
 last[r]=clone(s);if(pop.open)dismiss();fn();save();toast(msg);
 if(prior!=null){
 const after=document.getElementById(row.id);
 if(after){
 after.focus({preventScroll:true});
 const shift=after.getBoundingClientRect().top-prior;
 if(Math.abs(shift)>1)window.scrollBy(0,shift)
 }
 }
}
function undo(){if(!last[r])return;if(pop.open)dismiss();s=states[r]=last[r];last[r]=null;save();toast('Change undone')}
function resetRole(){if(confirm('Reset only the '+(specName())+' tracker to its starting snapshot?'))update(()=>{s=states[r]=fresh(r);tab=tabs[r]='All'},'Snapshot restored')}
function mark(i,what,k){
 if(what==='equip'&&k==='Off hand'&&two(s.gear))return alert('Equip a one-handed main weapon first.');
 update(()=>{
 for(const f of ['done','later','owned'])s[f]=s[f].filter(x=>x!==i);
 if(what==='equip'){
 const displaced=T.findIndex(t=>t[3]&&choices(t[3]).includes(k)&&norm(t[2])===norm(s.gear[k][0]));
 if(displaced>=0&&!held(displaced))s.owned.push(displaced);
 s.gear=swapped(i,k);s.owned.push(i)
 }else if(what!=='open')s[what].push(i)
 },({equip:'Gear updated',owned:'Saved in bags',later:'Saved for later',done:'Marked complete',open:'Back on your list'})[what])
}
function show(title,html){
 $('modalName').textContent=title;$('body').innerHTML=html;
 if(!pop.open){anchor=document.activeElement;pop.showModal()}
 pop.scrollTop=0;$('close').focus({preventScroll:true})
}
function dismiss(){pop.close();if(anchor?.isConnected)anchor.focus({preventScroll:true})}
pop.oncancel=e=>{e.preventDefault();dismiss()};
pop.onclick=e=>{if(e.target===pop){const b=pop.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()}};
const btn=(a,t,c='')=>'<button class="'+c+'" onclick="'+esc(a)+'">'+esc(t)+'</button>';
const panel=(a,t)=>'<div class="panel"><small>'+esc(a)+'</small>'+esc(t)+'</div>';
function goal(){const eligible=i=>T[i]?.[7]&&!done(i)&&!held(i)&&!late(i);return s.goal===-1?-1:eligible(s.goal)?s.goal:T.findIndex((_,i)=>eligible(i)&&taskGain(i)>=10)}
function money(){
 const i=goal();show('Undermine Reals','<h2>Booty Bay</h2><p>Pix Xizzix · 28.4, 75.8. Enter your balance after purchases. Equipping gear does not spend currency here.</p><form onsubmit="balance(event)"><label>Current Reals <input type="number" min="0" max="99999" id="cash" placeholder="?" value="'+(s.cash??'')+'"></label><label>Save for<select id="goal">'+T.map((t,j)=>t[7]&&!done(j)&&!held(j)&&!late(j)?'<option value="'+j+'" '+(j===i?'selected':'')+'>'+t[2]+' · '+t[7]+'</option>':'').join('')+('<option value="-1" '+(i<0?'selected':'')+'>No planned purchase</option>')+'</select></label><p class="tiny">Prices are planning estimates. Check the vendor before buying.</p><button class="main">Save changes</button></form>')
}
function balance(e){e.preventDefault();const cash=$('cash').value,goal=+$('goal').value;update(()=>{s.cash=cash===''?null:+cash;s.goal=goal},'Currency updated')}
function recentLoot(){
 const html=data[r].recent.map(([id,from,note])=>{
  const t=indexByRole[r].ids.get(id);
  if(!t)return '';
  const k=t.slot,active=slotNames().some(slot=>clean(equipped(s.gear,slot)[0])===t.key);
  const delta=rounded(score({...s.gear,[k]:asGear(t)})-score());
  const state=active?'Equipped':blocked(t,k)?'Inactive':delta?signed(delta)+(pal?' healing':'% hit'):'Compare';
  return '<button class="result q'+t.quality+'" onclick="compareRecent('+id+')"><span><span class="lootMeta">'+esc(from)+'</span><span class="lootName">'+esc(t.name)+'</span><span class="lootMeta">'+esc(note)+'</span></span><span class="rarity">'+esc(state)+' ›</span></button>'
 }).join('');
 const summary=pal?'Armory · 25 Dec, 23:08 Paris (Padre’s Trousers & Royal Seal equipped). Select a piece to compare or equip it.':'Arms DPS set · 26 Dec (Tombstone Breastplate confirmed in Syndicator; Prot set kept separate). Select a piece to compare or equip it.';
 show('Recent loot · '+(pal?'Hushnourse':'Hush'),'<h2>Gear and dungeon wins</h2><p>'+summary+'</p>'+html)
}
function compareRecent(id){
 const t=indexByRole[r].ids.get(id);
 if(!t)return;
 currentSlot=t.slot;priorQuery='';priorSort='';priorQuality=0;
 previewLoot(t,currentSlot,null,true)
}
function route(){
 if(!pal&&two(s.gear)){
  show('Upgrade route','<h2>Arms · Raid-Ready (~744 DPS)</h2><p>Saved 26 Dec reference results; these DPS figures are not recomputed after gear edits.</p><p>'+unit(score())+' hit against a level 63 boss. Aim for 8%.</p>'+panel('Main hand · 26 Dec comparison','With Tombstone Breastplate equipped, Demonshear averages 744 DPS w/ Windfury. Destiny averages 779 (+35) and Blackblade of Shahram averages 754 (+10).')+panel('Remaining pre-raid polish','Destiny (+35 DPS, AH) is the only big jump left. Timbermaw Tunic (+11), Lionheart Helm (+9), and HoJ + Bloodmail Boots (+8.6) are nice-to-haves. Savage Gladiator Chain is only +4 DPS over Tombstone — skip unless running BRD for fun.')+panel('Reals · Adaptive Combat Assistant bought','Adaptive Combat Assistant (125 Reals) is in bags for Prot tanking (+1.1% expertise + 450 absorb). Pair with Cloak of the Tidemistress when tanking; keep Rune of the Guard Captain for Arms raid DPS.')+panel('Gold tip','You can safely sell all 5 unbound Stormshroud Armor chests now that Tombstone Breastplate is owned.')+btn('recentLoot()','Recent loot'));
  return
 }

 show('Upgrade route',pal?'<h2>Raid-Ready · +486 heal · 32 MP5</h2>'+btn('recentLoot()','Check 25 Dec gear')+'<p>Padre’s Trousers and Royal Seal of Eldre’Thalas are both equipped! Combined with Masterwork Crimson Hammer + Penelope’s Rose and 3pc Soulforge (+8 MP5), you’re completely ready to heal Onyxia, Hyjal Summit &amp; Barrow Deeps.</p>'+panel('Optional pre-raid polish','Head: Living Crown (LW, +36 heal). Ring 2: Blessed Band of Light (75 Reals, +19 heal) or Band of Mending (Strat Live, +19 heal). Neck: Animated Chain Necklace (Strat UD, +11 heal). Shoulders: Mantle of Lost Hope (BRD).')+panel('Mana vs raw healing','Keep Mindtap Talisman + Padre’s Trousers for long raid fights. Martyr’s Legplates and Serenity Field trade MP5 for raw healing.')+'<p>Static healing alone cannot measure mana, crit or on-use effects. Keep alternatives for long fights.</p>':'<h2>Fury after UBRS</h2><p>Current hit · '+unit(score())+' against a level 63 boss. '+(score()>=8?'Special hit is covered. Dual-wield auto attacks can still miss.':'Check your slots and the Devilsaur bonus before replacing more hit.')+'</p>'+panel('20 Dec DPS set · both drops equipped','Truestrike and Brigam bring the reference set to 8.7% hit. Keep both Devilsaur pieces for 2% hit.')+panel('Next upgrade · chest','Replace Warrior’s Embrace. Savage Gladiator Chain from Gorosh in BRD adds about 27 DPS. Tombstone Breastplate from Gandling in Scholomance adds about 22 DPS.')+panel('Then check your cloak','Cape of the Black Baron from Baron Rivendare adds about 10 DPS. Swapping out Cloak of the Tidemistress leaves 8.2% hit. Keep Rune of the Guard Captain with that cloak.')+panel('How to read these gains','Each swap was tested separately in WoWSims Forever with the 20 Dec Fury set, raid buffs, Windfury and a three-minute fight. Other gear can change the results.'))
}
function gearList(){
 show('Equipped gear · '+(specName()),'<h2>'+unit(score())+'</h2><p class="tiny">'+(pal?'Estimated from the 25 Dec Armory and your edits. Counts healing or general spell power once per piece. Check custom gear and enchants against the character sheet.':'26 Dec Arms DPS set and your edits (Prot set kept separate). Hit from gear and the Devilsaur set counts here. Enter extra general melee hit below, excluding off-hand-only bonuses.')+'</p>'+Object.keys(s.gear).map((k,j)=>{let [n,v]=equipped(s.gear,k);return '<button class="line" onclick="editor('+j+')"><span>'+k+'</span><span>'+esc(n)+'</span><span class="hit">'+(v?'+'+v/(pal?1:10)+(pal?'':'%'):'—')+' ›</span></button>'}).join('')+(!pal?panel('Devilsaur set',score()-s.extra-Object.values(s.gear).reduce((a,x)=>a+x[1],0)/10>1?'Active · +2%':'Inactive · 0%'):'')+'<form onsubmit="extra(event)"><label>Additional '+(pal?'healing':'melee hit (%)')+'<input id="extra" type="number" required min="0" step="'+(pal?1:0.1)+'" max="'+(pal?9999:100)+'" value="'+s.extra+'"></label><button class="main">Save bonus</button></form>')
}
function extra(e){e.preventDefault();const x=+$('extra').value;update(()=>s.extra=x,'Bonus saved')}
function options(j){
 const k=Object.keys(s.gear)[j];
 return [data[r].base[k],...catalog[r].filter(t=>fits(t,k)).map(t=>[t.name,points(t)]),...T.filter(t=>t[3]&&choices(t[3]).includes(k)).map(t=>[t[2],t[4]])].filter((x,i,a)=>a.findIndex(y=>norm(y[0])===norm(x[0]))===i)
}
function editor(j){
 const k=Object.keys(s.gear)[j],v=s.gear[k];
 show('Change gear · '+k,'<h2>'+k+'</h2>'+btn('chooseSlot('+j+')','Search this slot')+(two(s.gear)&&k==='Off hand'?'<p>Stored off-hand. It only counts when a one-handed weapon is equipped.</p>':'')+'<form onsubmit="manual(event,'+j+')"><label>Known items<select id="known" onchange="fillGear('+j+')"><option value="">Custom item</option>'+options(j).map(([n],i)=>'<option value="'+i+'" '+(n===v[0]?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label><label>Item name<input required maxlength="90" id="item" value="'+esc(v[0])+'"></label><label>'+(pal?'Healing from item':'Hit from item (%)')+'<input required type="number" min="0" max="'+(pal?9999:100)+'" step="'+(pal?1:0.1)+'" id="points" value="'+v[1]/(pal?1:10)+'"></label><p class="tiny">'+(pal?'Use the healing line or general spell power if there is no healing line. Hammer of the Grand Crusader automatically stows your shield.':'Exclude the Devilsaur set bonus. It is calculated automatically.')+'</p><div id="actions"><button class="main">Save item</button><button type="button" onclick="gearList()">Back to gear</button></div></form>')
}
function fillGear(j){const o=options(j)[$('known').value];$('item').value=o?.[0]||'';$('points').value=(o?.[1]||0)/(pal?1:10)}
function manual(e,j){
 e.preventDefault();const k=Object.keys(s.gear)[j],name=$('item').value.trim(),v=Math.round(+$('points').value*(pal?1:10));
 if(!name)return;
 const known=options(j).find(x=>norm(x[0])===norm(name));
 if(known&&known[1]!==v&&!confirm('This value differs from the listed item. Use your manual value?'))return;
 if(choices(k).some(x=>x!==k&&norm(s.gear[x][0])===norm(name)&&name!=='Empty'))return alert('Already equipped in the other slot.');
 update(()=>{const model=findItem(name);
 const meta=norm(name)===norm(s.gear[k][0])?s.gear[k][2]:null;
 s.gear[k]=[name,v,meta||(model&&fits(model,k)?asGear(model)[2]:null)];s.later=s.later.filter(i=>!worn(i))},'Gear saved')
}
function inspect(i,k=target(i)){
 const [mode,zone,name,slot,value,source,note,price]=T[i],active=worn(i),peers=mode==='Group'?partners(zone):[];
 let body='<h2>'+name+'</h2><div class="done">'+source+'</div><p>'+note+'</p>';
 if(pal&&T[i][9])body+='<div class="tiny">'+T[i][9]+'</div>';
 if(slot==='Off hand'&&two(s.gear)&&!active){body+=panel('Inactive off-hand','Choose a one-handed weapon before equipping this item.')}else if(slot&&!active){
 if(choices(slot).length>1)body+='<label>Replace<select onchange="inspect('+i+',this.value)">'+choices(slot).map(x=>'<option value="'+x+'" '+(x===k?'selected':'')+'>'+x+' · '+esc(s.gear[x][0])+'</option>').join('')+'</select></label>';
 const g=swapped(i,k),delta=change(i,k);
 const ti=taskInfo(i,k);body+=panel(k+' · '+(ti.simNote||(ti.reviewEffect?'Re-sim weapon / proc':signed(ti.gain)+' pts'))+(delta?' · '+signed(delta)+(pal?' heal':'% hit'):'')+(ti.breaks?' · '+ti.breaks:''),s.gear[k][0]+(k==='Main hand'&&two(g)?' + '+s.gear['Off hand'][0]:k==='Main hand'&&two(s.gear)?' (off-hand restored)':'')+' → '+name+' · '+unit(score())+' → '+unit(score(g)));
 if(!pal&&score(g)<8)body+='<p class="tiny">'+Math.round((8-score(g))*10)/10+' percentage points below the special hit target after this swap.</p>'
 }
 if(price&&!active&&!held(i))body+=panel(price+' Reals',s.cash==null?'Enter your balance in Edit Reals.':s.cash>=price?'Enough saved. Update your balance after buying.':(price-s.cash)+' more needed.');
 if(peers.length)body+=panel((pal?warSpec():'Holy')+' · same run',peers.join(' · '));
 if(active)body+=panel('Equipped',active+' · '+unit(score())+' total');
 body+='<div id="actions">';
 if(slot)body+=btn('compareTask('+i+',"'+k+'")','Compare gear');
 if(active)body+=btn('editor('+Object.keys(s.gear).indexOf(active)+')','Change slot','main');
 else if(done(i))body+=btn("mark("+i+",'open')",'Reopen');
 else{
 if(slot!=='Off hand'||!two(s.gear))body+=btn("mark("+i+",'"+(slot?'equip':'done')+"','"+k+"')",slot?'Equip now':'Mark done','main');
 if(slot&&!held(i))body+=btn("mark("+i+",'owned')",'In bags');
 body+=late(i)||held(i)?btn("mark("+i+",'open')",'Return to plan'):btn("mark("+i+",'later')",'Later')
 }
 show(mode+' · '+zone,body+'</div>')
}
function filterBy(t){tab=tabs[r]=t;draw()}
function draw(){
 document.body.className=r;renderArmory();
 for(const n of ['holy','fury']){$(n).className=n===r?'on':'';$(n).setAttribute('aria-pressed',String(n===r))}
 $('who').textContent=pal?'WoW Forever  /  Hushnourse • 60':'WoW Forever  /  Hush • 60';
 $('fury').textContent=warSpec()+' Warrior';
 $('title').textContent=pal?'Holy Paladin':warSpec()+' Warrior';
 $('sub').textContent=pal?'Horde  ·  Healing  ·  25 Dec Armory':'Horde  ·  '+(two(s.gear)?'Two-handed':'Dual wield')+'  ·  26 Dec DPS set';
 const v=score(),j=goal(),g=T[j],price=g?.[7]||0,short=Math.max(0,Math.round((8-v)*10)/10);
 $('stat').textContent=pal?'Gear healing · est. ↗':'Special hit · boss 63 ↗';
 $('hit').textContent=pal?'+'+v+' healing':v+'% / 8%';
 const slots=Object.keys(s.gear),up=slots.filter(k=>norm(equipped(s.gear,k)[0])!==norm(data[r].base[k][0])&&!(k==='Off hand'&&two(s.gear))).length;
 $('meter').max=pal?slots.length:8;$('meter').value=pal?slots.filter(k=>equipped(s.gear,k)[1]>0).length:v;
 $('meter').setAttribute('aria-label',pal?'Slots with static healing':'Boss special hit');$('meter').title=pal?'Slots contributing static healing':'Special hit against level 63';
 $('count').textContent=(s.cash??'?')+(price?' / '+price:' saved');$('bar').max=price||1;$('bar').value=price?(s.cash||0):0;
 $('path').textContent=(pal?(up?up+' slots changed':'Armory gear · 25 Dec'):(short?short+' points short':'Special hit target reached'))+'  ·  '+(!g?'No pending purchases':s.cash==null?'Enter Reals for '+g[2]:s.cash<price?(price-s.cash)+' more Reals for '+g[2]:'Enough Reals for '+g[2]);
 const ids=T.map((_,i)=>i),ready=i=>!done(i)&&!late(i)&&!held(i),shared=i=>T[i][0]==='Group'&&partners(T[i][1]).length;
 const filters=['All','Solo','Duo','Group','Shared','Later','Bags','Done'];
 function match(i,t){return t==='All'||(t==='Later'?late(i):t==='Bags'?held(i)&&!done(i):t==='Done'?done(i):t==='Shared'?shared(i)&&ready(i):T[i][0]===t)}
 $('tabs').innerHTML=filters.map(t=>btn("filterBy('"+t+"')",t+(['Later','Bags','Done'].includes(t)?' '+ids.filter(i=>match(i,t)).length:''),tab===t?'on':'')).join('');
 const rows=ids.filter(i=>match(i,tab)&&(relevant(r,i)||held(i)||done(i)||late(i)));
 const byGain=(a,b)=>taskGain(b)-taskGain(a)||(T[a][7]||0)-(T[b][7]||0);
 const topUpgrades=rows.filter(i=>ready(i)&&taskGain(i)>=10&&!taskInfo(i).reviewEffect&&!(T[i][2].includes('Tribal Guardian')&&!worn(3))).sort(byGain);
 const sidegrades=rows.filter(i=>ready(i)&&!topUpgrades.includes(i)).sort(byGain);
 const bagged=rows.filter(i=>held(i)&&!done(i)).sort(byGain);
 const parked=rows.filter(i=>late(i)&&!done(i)).sort(byGain);
 const finished=rows.filter(i=>done(i));
 const affordable=i=>!T[i][7]||(s.cash!=null&&s.cash>=T[i][7]);
 const ownedUpgrade=bagged.find(i=>!late(i)&&taskGain(i)>=10&&!taskInfo(i).reviewEffect&&relevant(r,i));
 const next=ownedUpgrade??topUpgrades.find(affordable)??topUpgrades[0]??sidegrades.find(i=>affordable(i)&&(!T[i][3]||taskGain(i)>0||taskInfo(i).reviewEffect));
 renderRoadmap(topUpgrades);
 const t=T[next],nt=next!=null?taskInfo(next):null;
 $('card').hidden=!t;
 if(t)$('card').innerHTML='<b>Up next · '+(held(next)?'Already in bags':t[1])+(nt&&nt.gain>=10&&!nt.reviewEffect?' · '+(nt.simNote||'+'+nt.gain+' pts'):'')+'</b><h2>'+t[2]+'</h2><p>'+t[5]+(tab==='Shared'?' · '+(pal?warSpec():'Holy')+' wants '+partners(t[1]).join(', '):'')+'</p>'+btn('inspect('+next+')','View action →','main');
 function renderRow(i){
  const [m,z,n,k,,boss,,price]=T[i],ti=k&&!done(i)?taskInfo(i):{gain:0,simNote:'',breaks:''},delta=k&&!done(i)?change(i):0;
  const sub=m+' · '+z+' · '+boss+(ti.breaks?' · '+ti.breaks:'')+(delta&&!done(i)?' · '+signed(delta)+(pal?' heal':'% hit'):'');
  const badge=done(i)?worn(i)?'Equipped':'Done':held(i)?(ti.gain>=10&&!ti.reviewEffect?(ti.simNote||'+'+ti.gain+' pts')+' · Bag':'In bags'):late(i)?'Later':ti.simNote?ti.simNote:ti.reviewEffect?'Compare effect':k?(ti.gain>=10?'+'+ti.gain+' pts':ti.gain<0?ti.gain+' pts':'Sidegrade'):price?price+' Reals':'';
  return '<button id="task-'+i+'" class="row '+(i===next?'selected':'')+'" onclick="inspect('+i+')"><span class="num '+(done(i)?'done':'')+'">'+(done(i)?'✓':i===next?'★':'·')+'</span><span>'+n+'<em>'+sub+'</em></span><span class="hit">'+badge+'</span><span class="arrow">›</span></button>';
 }
 let html='';
 if(['Later','Bags','Done'].includes(tab)){
  const sorted=tab==='Bags'?bagged:tab==='Later'?parked:finished;
  html=sorted.map(renderRow).join('');
 }else{
  if(topUpgrades.length)html+='<h3>Top upgrades ('+topUpgrades.length+')</h3>'+topUpgrades.map(renderRow).join('');
  if(sidegrades.length)html+='<details class="bucket"><summary>Optional &amp; sidegrades ('+sidegrades.length+')</summary>'+sidegrades.map(renderRow).join('')+'</details>';
  if(bagged.length)html+='<details class="bucket"><summary>In bags ('+bagged.length+')</summary>'+bagged.map(renderRow).join('')+'</details>';
  if(parked.length)html+='<details class="bucket"><summary>Later ('+parked.length+')</summary>'+parked.map(renderRow).join('')+'</details>';
  if(finished.length)html+='<details class="bucket"><summary>Done &amp; equipped ('+finished.length+')</summary>'+finished.map(renderRow).join('')+'</details>';
 }
 $('list').innerHTML=html||'<p>'+({Later:'Choose Later in any action to park it here.',Bags:'Choose In bags to keep an item without equipping it.',Done:'Completed actions and equipped targets appear here.',Shared:'No remaining group targets in common.'}[tab]||'No actions here.')+'</p>';
 $('undo').disabled=!last[r];$('save').textContent=ok?'Saved in this browser · '+(specName()):'Storage unavailable · session only';
 $('note').innerHTML=(pal?'Holy · 25 Dec 2026 Armory, editable in Equipped gear. Healing excludes procs and talents.':'Hush · 26 Dec 2026 Arms set (Tombstone Breastplate confirmed; Prot set kept separate). Check expertise separately.')+' Bookmark: <a href="https://hushy.github.io/forever-raid-log/#'+r+'">hushy.github.io/forever-raid-log/#'+r+'</a> · <a target="_blank" rel="noopener" href="https://www.icy-veins.com/wow-forever/'+(pal?'holy-paladin-healer':'fury-warrior-melee-dps')+'-pve-gear-best-in-slot">Gear guide ↗</a>'
}
function renderRoadmap(topUpgrades){
 const el=$('roadmap');if(!el)return;
 const v=score(),keys=slotNames(),mp5=pal?keys.reduce((a,k)=>a+Number(gearStats(s.gear,k).mp5||0),0)+setStats(s.gear).mp5:0;
 const ready=pal?v>=450:v>=8;
 const pill=ready?'Raid-Ready':'Pre-Raid Gearing';
 const title=pal?('+'+v+' healing · '+mp5+' MP5'+(setStats(s.gear).tier>=3?' (3pc Soulforge)':'')):((two(s.gear)?'Arms 2H · ':'Fury DW · ')+v+'% hit'+(referenceArms()?' · ~744 DPS':''));
 const summary=pal
  ?'Core dungeon gear is done (Padre’s Trousers + Royal Seal + Masterwork Crimson Hammer + 3pc Soulforge). You’re completely ready to heal Onyxia, Hyjal Summit &amp; Barrow Deeps.'
  :'Dungeon grind is done (Demonshear + Tombstone + Shroud + Devilsaur). Skip tiny +0.5% farms—you’re ready for Onyxia, Hyjal Summit &amp; Barrow Deeps.';
 const cols=pal?[
  ['1 · Quick Solo / Crafts / Reals',['<strong>Living Crown</strong> (LW, +36 heal)','<strong>Blessed Band of Light</strong> (75 Reals, +19 heal)','<strong>Serenity Field</strong> (125 Reals, short fights)']],
  ['2 · Optional Duo Runs',['<strong>Strat Live</strong> — Band of Mending (+19 heal)','<strong>Strat UD</strong> — Animated Chain Neck (+11)','<strong>BRD</strong> — Mantle of Lost Hope','T0.5 Stages 3–4 optional']],
  ['3 · Next: Phase 1 Raids',['<strong>Onyxia</strong> — Matron’s Call','<strong>Hyjal Summit</strong> — Hood, Chest, Mantle, Ring','<strong>Barrow Deeps</strong> — Umbrinoth’s Heart &amp; Kilt']]
 ]:[
  ['1 · Solo / AH / Crafts',['<strong>Destiny</strong> (+35 DPS, only big pre-raid jump)','<strong>Timbermaw Tunic</strong> (+11 DPS, if cheap)','<strong>Lionheart Helm</strong> (+9 DPS, BS)','Sell 5× Stormshroud Armors on AH']],
  ['2 · Optional Duo Runs',['<strong>UBRS</strong> — Blackblade of Shahram (+10 DPS)','<strong>Scholo + BRD</strong> — Bloodmail + HoJ (+8.6 DPS)','Skip <strong>SGC</strong> (only +4 DPS vs Tombstone)']],
  ['3 · Next: Phase 1 Raids',['<strong>Hyjal Summit</strong> — Wyr’raendor (+47 DPS), Temerabor (+41), Warplate','<strong>Barrow Deeps</strong> — Strataspike, Eskhandar’s Pelt','<strong>Onyxia</strong> — Deathbringer (if DW)']]
 ];
 el.innerHTML='<div class="roadHead"><span class="stagePill'+(ready?'':' pre')+'">'+pill+'</span><h2>'+title+'</h2></div><p>'+summary+'</p><div class="roadGrid">'+cols.map(([h,items])=>'<div class="roadCol"><small>'+h+'</small><ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul></div>').join('')+'</div>';
}
function wornSlot(k){return choices(k).every(x=>norm(s.gear[x][0])!==norm(data[r].base[x][0]))}
/*LOOT*/
/*SHEET*/
/*PRIORITIES*/
/*DUNGEONS*/
readDungeonLink();
switchTo(r);
if(typeof fetch==="function")refreshDB();
