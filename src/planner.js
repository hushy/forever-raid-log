'use strict';
const $=id=>document.getElementById(id), esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const norm=x=>String(x).toLowerCase().replace(/['’]/g,'').trim(),clone=x=>JSON.parse(JSON.stringify(x));
const key=r=>'raidlog.19dec.v1.'+r;
const fresh=r=>({gear:clone(data[r].base),cash:r==='fury'?114:null,extra:0,revision:7,done:r==='holy'?[1]:[2],later:[],owned:r==='fury'?[1,4,5,10,28,29,30]:[],goal:r==='fury'?26:null});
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
const two=g=>g['Main hand'][2]?.two===true||['blackhand doomsaw','ice barbed spear','hammer of the grand crusader','blackblade of shahram','destiny','arcanite reaper'].includes(norm(g['Main hand'][0]));
const warSpec=()=>two(states.fury.gear)?'Arms':'Fury';
const specName=()=>pal?'Holy':warSpec();
const relevant=(role,i)=>role!=='fury'||(two(states.fury.gear)?![3,4,16,24].includes(i):![27,28,30].includes(i));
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
  const eye=choices('Trinket 2').find(k=>norm(s.gear[k][0])==='eye of the beast');
  if(eye)return eye
 }
 if(!pal&&(i===7||i===29)){const band=choices('Ring 2').find(k=>norm(s.gear[k][0])==='band of flesh');if(band)return band}
 if(!pal&&i===12){const slot=choices('Trinket 2').find(k=>norm(s.gear[k][0])==='rune of the guard captain');if(slot&&score(swapped(i,slot))>=8)return slot}
 let a=choices(T[i][3]);return a.length>1&&s.gear[a[1]][1]<s.gear[a[0]][1]?a[1]:a[0]}
function swapped(i,k=target(i)){let g=clone(s.gear);g[k]=T[i].slice(2,3).concat(+T[i][4]);return g}
function change(i,k=target(i)){return Math.round((score(swapped(i,k))-score())*10)/10}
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
function goal(){const eligible=i=>T[i]?.[7]&&!done(i)&&!held(i)&&!late(i);return eligible(s.goal)?s.goal:T.findIndex((_,i)=>eligible(i))}
function money(){
 const i=goal();show('Undermine Reals','<h2>Booty Bay</h2><p>Pix Xizzix · 28.4, 75.8. Enter your balance after purchases. Equipping gear does not spend currency here.</p><form onsubmit="balance(event)"><label>Current Reals <input type="number" min="0" max="99999" id="cash" placeholder="?" value="'+(s.cash??'')+'"></label><label>Save for<select id="goal">'+T.map((t,j)=>t[7]&&!done(j)&&!held(j)&&!late(j)?'<option value="'+j+'" '+(j===i?'selected':'')+'>'+t[2]+' · '+t[7]+'</option>':'').join('')+(i<0?'<option value="-1">No outstanding purchases</option>':'')+'</select></label><p class="tiny">Prices are planning estimates. Check the vendor before buying.</p><button class="main">Save changes</button></form>')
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
 const summary=pal?'Armory · 20 Dec, 23:43 Paris. Dungeon wins are listed separately. Select a piece to compare or equip it.':'Armory DPS set verified in bags · 22 Dec, 12:41 Paris (Prot tank set kept separate). Select a piece to compare or equip it.';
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
  show('Upgrade route','<h2>Arms · two-handed</h2><p>'+unit(score())+' hit against a level 63 boss. Aim for 8%.</p>'+panel('Main hand · 20 Dec comparison','Blackhand Doomsaw averaged 695 DPS (+14 over Ice Barbed Spear at 681). Destiny averaged 742 and Blackblade of Shahram averaged 718. These are separate three-minute WoWSims tests with the 20 Dec Arms set, raid buffs and Windfury.')+panel('Next dungeon targets','Painweaver Band is equipped. Look for Hand of Justice from Emperor Dagran Thaurissan in BRD and a chest upgrade from Scholomance or BRD.')+panel('Reals · optional tank trinket','Save for Adaptive Combat Assistant at 125 if you tank regularly. Howler’s Furs and Valiant’s Waistguard each added about 1% DPS in the spear setup.')+btn('recentLoot()','Recent loot'));
  return
 }

 show('Upgrade route',pal?'<h2>Prioritize healing uptime</h2>'+btn('recentLoot()','Check UBRS drops')+'<p>Blood of the Martyr adds 3 healing and 4 Intellect over Bloodmaster’s Ring. Dragonrider Boots add 18 healing over Worgbinder’s Treads. Keep the Lightforge pieces for Soulforge.</p><p>Keep Mindtap Talisman for long fights. Compare Royal Seal of Eldre’Thalas with Eye of the Beast for 22 healing in exchange for 1% spell crit.</p>'+panel('Stratholme Living','The painting and In Dreams are done. Balnazzar’s hammer adds 19 healing over Yaely’s Mending Tool and Penelope’s Rose combined.')+panel('Crafts','Get a Living Crown quote. For legs, compare Martyr’s Legplates with the mana regeneration on Padre’s Trousers.')+'<p>Static healing alone cannot measure mana, crit or on-use effects. Keep alternatives for long fights.</p>':'<h2>Fury after UBRS</h2><p>Current hit · '+unit(score())+' against a level 63 boss. '+(score()>=8?'Special hit is covered. Dual-wield auto attacks can still miss.':'Check your slots and the Devilsaur bonus before replacing more hit.')+'</p>'+panel('20 Dec DPS set · both drops equipped','Truestrike and Brigam bring the reference set to 8.7% hit. Keep both Devilsaur pieces for 2% hit.')+panel('Next upgrade · chest','Replace Warrior’s Embrace. Savage Gladiator Chain from Gorosh in BRD adds about 27 DPS. Tombstone Breastplate from Gandling in Scholomance adds about 22 DPS.')+panel('Then check your cloak','Cape of the Black Baron from Baron Rivendare adds about 10 DPS. Swapping out Cloak of the Tidemistress leaves 8.2% hit. Keep Rune of the Guard Captain with that cloak.')+panel('How to read these gains','Each swap was tested separately in WoWSims Forever with the 20 Dec Fury set, raid buffs, Windfury and a three-minute fight. Other gear can change the results.'))
}
function gearList(){
 show('Equipped gear · '+(specName()),'<h2>'+unit(score())+'</h2><p class="tiny">'+(pal?'Estimated from the 20 Dec Armory and your edits. Counts healing or general spell power once per piece. Check custom gear and enchants against the character sheet.':'20 Dec equipment and your edits. Hit from gear and the Devilsaur set counts here. Enter extra general melee hit below, excluding off-hand-only bonuses.')+'</p>'+Object.keys(s.gear).map((k,j)=>{let [n,v]=equipped(s.gear,k);return '<button class="line" onclick="editor('+j+')"><span>'+k+'</span><span>'+esc(n)+'</span><span class="hit">'+(v?'+'+v/(pal?1:10)+(pal?'':'%'):'—')+' ›</span></button>'}).join('')+(!pal?panel('Devilsaur set',score()-s.extra-Object.values(s.gear).reduce((a,x)=>a+x[1],0)/10>1?'Active · +2%':'Inactive · 0%'):'')+'<form onsubmit="extra(event)"><label>Additional '+(pal?'healing':'melee hit (%)')+'<input id="extra" type="number" required min="0" step="'+(pal?1:0.1)+'" max="'+(pal?9999:100)+'" value="'+s.extra+'"></label><button class="main">Save bonus</button></form>')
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
 body+=panel(k+' · '+(delta?signed(delta)+(pal?' healing':'% hit'):'No change to '+(pal?'healing':'hit')),s.gear[k][0]+(k==='Main hand'&&two(g)?' + '+s.gear['Off hand'][0]:k==='Main hand'&&two(s.gear)?' (off-hand restored)':'')+' → '+name+' · '+unit(score())+' → '+unit(score(g)));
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
 $('sub').textContent=pal?'Horde  ·  Healing  ·  20 Dec Armory':'Horde  ·  '+(two(s.gear)?'Two-handed':'Dual wield')+'  ·  20 Dec gear';
 const v=score(),j=goal(),g=T[j],price=g?.[7]||0,short=Math.max(0,Math.round((8-v)*10)/10);
 $('stat').textContent=pal?'Gear healing · est. ↗':'Special hit · boss 63 ↗';
 $('hit').textContent=pal?'+'+v+' healing':v+'% / 8%';
 const slots=Object.keys(s.gear),up=slots.filter(k=>norm(equipped(s.gear,k)[0])!==norm(data[r].base[k][0])&&!(k==='Off hand'&&two(s.gear))).length;
 $('meter').max=pal?slots.length:8;$('meter').value=pal?slots.filter(k=>equipped(s.gear,k)[1]>0).length:v;
 $('meter').setAttribute('aria-label',pal?'Slots with static healing':'Boss special hit');$('meter').title=pal?'Slots contributing static healing':'Special hit against level 63';
 $('count').textContent=(s.cash??'?')+(price?' / '+price:' saved');$('bar').max=price||1;$('bar').value=price?(s.cash||0):0;
 $('path').textContent=(pal?(up?up+' slots changed':'Armory gear · 20 Dec'):(short?short+' points short':'Special hit target reached'))+'  ·  '+(!g?'No pending purchases':s.cash==null?'Enter Reals for '+g[2]:s.cash<price?(price-s.cash)+' more Reals for '+g[2]:'Enough Reals for '+g[2]);
 const ids=T.map((_,i)=>i),ready=i=>!done(i)&&!late(i)&&!held(i),shared=i=>T[i][0]==='Group'&&partners(T[i][1]).length;
 const filters=['All','Solo','Duo','Group','Shared','Later','Bags','Done'];
 function match(i,t){return t==='All'||(t==='Later'?late(i):t==='Bags'?held(i)&&!done(i):t==='Done'?done(i):t==='Shared'?shared(i)&&ready(i):T[i][0]===t)}
 $('tabs').innerHTML=filters.map(t=>btn("filterBy('"+t+"')",t+(['Later','Bags','Done'].includes(t)?' '+ids.filter(i=>match(i,t)).length:''),tab===t?'on':'')).join('');
 const rows=ids.filter(i=>match(i,tab)&&(relevant(r,i)||held(i)||done(i)||late(i)));
 const next=(!pal&&two(s.gear)?[12,29,27,13,8].find(i=>rows.includes(i)&&ready(i)&&!wornSlot(T[i][3])):undefined)??rows.find(i=>ready(i)&&(!T[i][7]||(s.cash!=null&&s.cash>=T[i][7]))&&(!T[i][3]||!wornSlot(T[i][3]))&&!(T[i][2].includes('Tribal Guardian')&&!worn(3)))??rows.find(ready);
 const t=T[next];
 $('card').hidden=!t;
 if(t)$('card').innerHTML='<b>Up next · '+t[1]+'</b><h2>'+t[2]+'</h2><p>'+t[5]+(tab==='Shared'?' · '+(pal?warSpec():'Holy')+' wants '+partners(t[1]).join(', '):'')+'</p>'+btn('inspect('+next+')','View action →','main');
 let prev='';$('list').innerHTML=rows.map(i=>{
 const [m,z,n,k,,boss,,price]=T[i],hd=prev===z?'':'<h3>'+z+'</h3>';prev=z;
 const delta=k&&!done(i)?change(i):0;
 const badge=done(i)?worn(i)?'Equipped':'Done':held(i)?'In bags':late(i)?'Later':delta?signed(delta)+(pal?' heal':'% hit'):price?price+' Reals':'';
 return hd+'<button id="task-'+i+'" class="row '+(i===next?'selected':'')+'" onclick="inspect('+i+')"><span class="num '+(done(i)?'done':'')+'">'+(done(i)?'✓':String(i+1).padStart(2,'0'))+'</span><span>'+n+'<em>'+m+' · '+boss+'</em></span><span class="hit">'+badge+'</span><span class="arrow">›</span></button>'
 }).join('')||'<p>'+({Later:'Choose Later in any action to park it here.',Bags:'Choose In bags to keep an item without equipping it.',Done:'Completed actions and equipped targets appear here.',Shared:'No remaining group targets in common.'}[tab]||'No actions here.')+'</p>';
 $('undo').disabled=!last[r];$('save').textContent=ok?'Saved in this browser · '+(specName()):'Storage unavailable · session only';
 $('note').innerHTML=(pal?'Holy · 20 Dec 2026 Armory, editable in Equipped gear. Healing excludes procs and talents.':'Hush · 20 Dec 2026 snapshot. Hit changes are percentage points. Check expertise separately.')+' Shared shows group runs with targets for both characters on this device. No live sync. <a target="_blank" rel="noopener" href="https://www.icy-veins.com/wow-forever/'+(pal?'holy-paladin-healer':'fury-warrior-melee-dps')+'-pve-gear-best-in-slot">Gear guide ↗</a>'
}
function wornSlot(k){return choices(k).every(x=>norm(s.gear[x][0])!==norm(data[r].base[x][0]))}
/*LOOT*/
/*SHEET*/
/*PRIORITIES*/
/*DUNGEONS*/
readDungeonLink();
switchTo(r);
if(typeof fetch==="function")refreshDB();
