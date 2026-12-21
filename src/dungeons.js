// The local journal supplies the source even when an online stat refresh omits it.
const runZones={
 ubrs:'Upper Blackrock Spire',lbrs:'Lower Blackrock Spire',brd:'Blackrock Depths',
 scholo:'Scholomance',stratlive:'Stratholme: Living',stratud:'Stratholme: Undead',
 dme:'Dire Maul: East',dmw:'Dire Maul: West',dmn:'Dire Maul: North',
 shapers:"Shaper's Terrace",blackmaw:'Blackmaw Hold',mara:'Maraudon',temple:'Sunken Temple'
};
const runAbbr={ubrs:'UBRS',lbrs:'LBRS',brd:'BRD',dme:'DM East',dmw:'DM West',dmn:'DM North'};
const runIndex=new Map();
function journalEntry(zone,id,boss,quest=false){
 if(!runIndex.has(zone))runIndex.set(zone,new Map());
 runIndex.get(zone).set(id,{zone,id,boss,quest})
}
for(const row of embedded){
 const [zone,boss]=row[10].split(' · ');
 if(zone&&boss&&zone!=='Ruins of Lordaeron')journalEntry(zone,row[0],boss);
}
journalEntry(runZones.shapers,280010,"Titanosaur");
for(const zone of [...runIndex.keys()].sort()){
 if(!Object.values(runZones).includes(zone))runZones[itemKey(zone)]=zone
}
// Multi-wing trash and dungeon quest rewards are distinct from direct boss drops.
journalEntry(runZones.stratud,16736,'Venom Belchers, Bile Spewers or Patchwork Horrors');
journalEntry(runZones.stratud,16723,'Rockwing Gargoyles or Screechers');
journalEntry(runZones.ubrs,16735,'Blackhand Iron Guards');
journalEntry(runZones.scholo,15805,'Kirtonos the Herald · choose one reward',true);
journalEntry(runZones.scholo,15806,'Kirtonos the Herald · choose one reward',true);
journalEntry(runZones.dmn,18472,'Dire Maul library · The Light and How to Swing It',true);
journalEntry(runZones.lbrs,13959,'Warlord’s Command · Horde quest',true);
journalEntry(runZones.ubrs,13965,'For The Horde! · exclusive with Mark of Tyranny',true);
journalEntry(runZones.temple,20521,'Voodoo Feathers · warrior quest',true);
journalEntry(runZones.temple,20517,'Voodoo Feathers · warrior quest',true);
journalEntry(runZones.temple,20130,'Voodoo Feathers · warrior quest',true);
const bossHints={
 'Jed Runewatcher':'Rare spawn', 'Stonespine':'Rare spawn', 'Lord Valthalak':'Optional summon · bring the brazier to The Beast’s room',
 'Solakar Flamewreath':'Optional egg event','Kirtonos the Herald':'Summon · Blood of Innocents at the porch brazier',
 'Kormok':'Optional T0.5 summon','Mor Grayhoof':'Optional T0.5 summon','Isalien':'Optional T0.5 summon · after Alzzin',
 'Jarien and Sothos':'Optional T0.5 summon','Urok Doomhowl':'Optional summon','Death Knight Darkreaver':'Paladin mount event',
 'Gorosh the Dervish':'Random arena boss','Theldren':'Optional T0.5 arena event',
 'Gordok Tribute Chest':'Tribute run',"Cho'Rush the Observer":'Kill him for this drop',
 'Princess Moira Bronzebeard':'Agree before killing her','Crimson Hammersmith':'Optional summon',
 'Ghok Bashguud':'Rare spawn','Bannok Grimaxe':'Rare spawn','Crystal Fang':'Rare spawn','Skul':'Rare spawn',
 'Panzor the Invincible':'Rare spawn'
};
const runNotes={
 12960:'Check random enchant',22225:'Check random enchant',22267:'Spell hit is for DPS',18103:'Mana and crit option',
 12939:'Pair with Sacred Charge for 50 AP',12940:'Pair with Tribal Guardian for 50 AP',
 22321:'Fire proc',11815:'Extra attack proc',12590:'Crit proc',11684:'Extra attack proc',
 22268:'Harmful spell proc',23201:'Judgement heals nearby allies',22401:'Longer Seals',
 22253:'Replaces shield',22334:'Low drop chance'
};
let instanceKey='ubrs',partyRun=false,runCards=[];
function readDungeonLink(){
 const [,view,slug,team]=location.hash.split('/');
 viewingGear=view==='loot'?'dungeons':true;
 if(Object.hasOwn(runZones,slug))instanceKey=slug;
 partyRun=team==='both';
}
function syncDungeonLink(){
 const suffix=viewingGear==='dungeons'?'/loot/'+instanceKey+(partyRun?'/both':''):'';
 try{history.replaceState(null,'','#'+r+suffix)}catch{}
}
function pickDungeon(key){
 if(!Object.hasOwn(runZones,key))return;
 instanceKey=key;syncDungeonLink();renderDungeon()
}
function toggleParty(){partyRun=!partyRun;syncDungeonLink();renderDungeon()}
// The comparison engine uses the active character. Temporarily bind the second
// loadout for a synchronous read, without changing its storage, UI, or history.
function runFor(role,fn){
 const saved=[r,s,pal,T,priorities];
 try{
  if(r!==role){r=role;s=states[r];pal=r==='holy';T=data[r].tasks;rankSlots()}
  return fn()
 }finally{[r,s,pal,T,priorities]=saved}
}
function runSwap(t,k,now,baseline){
 const old=equipped(s.gear,k),g={...s.gear,[k]:asGear(t)},same=clean(old[0])===t.key;
 const reason=blocked(t,k),before=gearStats(s.gear,k),after=gearStats(g,k);
 const missing=old[0]!=='Empty'&&!old[2]?.stats&&!findItem(old[0]);
 const delta=rounded(score(g)-now),gain=rounded(gearValue(g)-baseline);
 const paired=k==='Main hand'&&(two(g)||two(s.gear));
 const offNew=paired?gearStats(g,'Off hand'):{},offOld=paired?gearStats(s.gear,'Off hand'):{};
 const diff=f=>(after[f]||0)-(before[f]||0)+(offNew[f]||0)-(offOld[f]||0);
 const parts=[];
 function change(n,name){if(rounded(n))parts.push(signed(rounded(n))+name)}
 if(pal){
  change(delta,' heal');change(diff('mp5')+setStats(g).mp5-setStats(s.gear).mp5,' MP5');
  change(diff('critPct'),'% crit');change(diff('int'),' Int')
 }else{
  change(delta,'% hit');
  if(['Main hand','Off hand'].includes(k))change(diff('dps'),' DPS');
  change(diff('ap')+2*diff('str')+setAP(g)-setAP(s.gear),' AP');
  change(diff('critPct'),'% crit');change(diff('agi'),' Agi');change(diff('expertise'),'% expertise')
 }
 const unscored=!pal&&['Main hand','Off hand'].includes(k)&&(!after.dps||(!before.dps&&old[0]!=='Empty'));
 return {k,old:old[0],same,reason,missing,unscored,delta,gain,parts}
}
function runItems(){
 const zone=runZones[instanceKey],now=score(),baseline=gearValue(s.gear),items=[];
 const wornKeys=new Set(slotNames().map(k=>clean(equipped(s.gear,k)[0])));
 const handles=new Set();
 for(const entry of runIndex.get(zone)?.values()||[]){
  const t=indexByRole[r].ids.get(entry.id);
  if(!t||handles.has(t.key))continue;
  if(entry.quest&&!presets[r].some(c=>c.id===entry.id))continue;
  const slots=slotNames().filter(k=>fits(t,k));
  if(!slots.length)continue;
  handles.add(t.key);
  const swaps=slots.map(k=>runSwap(t,k,now,baseline));
  const choice=swaps.find(a=>a.same)||swaps.filter(a=>!a.reason).sort((a,b)=>b.gain-a.gain)[0]||swaps[0];
  const {k,same,reason,missing,unscored,delta,gain,parts}=choice;
  const tier=t.tier?.base.role===r&& !t.tier.upgrade?t.tier.base:null;
  const plan=priorities[k]?.ranked.find(a=>a.t.key===t.key);
  const inBag=T.some((a,i)=>a[3]&&clean(a[2])===t.key&&held(i));
  const locked=plan?.unavailable||t.id===13965&&!inBag;
  const upgraded=tier&&(pal?/^soulforge /i:/ of heroism$/i).test(choice.old);
  const notes=[bossHints[entry.boss],runNotes[t.id]].filter(Boolean);
  if(data[r].recent.some(([id,,note])=>t.id===id&&note.startsWith('Won')))notes.push('Loot roll won · see Recent loot');
  if(t.id===15806||t.id===15805)notes.push('Requires Blood of Innocents');
  if(t.two)notes.push('Two-handed');
  if(!pal&&hasDevilsaur(s.gear)&&['Hands','Legs'].includes(k)&&!same)notes.push('Breaks Devilsaur');
  if(!pal&&delta<0&&now+delta<8&&!same)notes.push('Below 8% hit');
  const effect=!pal&&k.startsWith('Trinket');
  const useful=pal?(delta>0||t.stats.mp5||t.stats.critPct&&t.stats.heal):true;
  const unknown=unscored||missing||(!Object.keys(t.stats).length&&!t.note);
  const potential=gain>0&&useful&&!effect&&!unknown&&!(!pal&&t.two);
  let group='other',state='';
  if(same||wornKeys.has(t.key))state='Equipped';
  else if(inBag)state='In bags';
  else if(!pal&&two(s.gear)&&['Main hand','Off hand'].includes(k)&&!t.two)state='Dual wield';
  else if(!pal&&two(s.gear)&&t.two&&plan){group='check';state='Compare'}
  else if(locked)state='Quest locked';
  else if(reason)state='Needs 1H';
  else if(upgraded)state='T0.5 worn';
  else if(tier){group='tier';state='T0.5 · stage '+tier.stage;if(gain>=2)notes.push('Also improves equipped stats')}
  else if(entry.quest){group='quest';state='Quest'}
  else if(potential){group='up';state='Upgrade'}
  else if((plan||[12590,11684,23201,22321,11815,12939].includes(t.id)||pal&&delta>0||gain>0&&effect)&&!t.two){
   group='check';state='Compare'
  }else if(unknown)state='Check stats';
  if(group==='up'&&(pal?delta<=0:delta<0&&now+delta<8)){group='check';state='Trade-off'}
  if(group==='up'&&gain<2){group='check';state='Small gain'}
  const rank=plan?priorities[k].ranked.indexOf(plan)+1:0;
  if(rank)notes.push('Pre-raid #'+rank);
  if(tier)notes.push(tier.bind);
  const raw=unknown||reason||same;
  const detail=raw?(shortStats(t)||'Check tooltip'):parts.slice(0,3).join(' · ')||'No core stat change';
  items.push({...entry,...choice,t,role:r,group,state,tier,detail,note:notes.join(' · '),est:t.origin.includes('estimate')||!!equipped(s.gear,k)[2]?.estimate});
 }
 return items.sort((a,b)=>b.gain-a.gain||a.t.name.localeCompare(b.t.name))
}
function runCompare(i){
 const a=runCards[i];if(!a)return;
 if(a.role!==r)switchTo(a.role);
 currentSlot=a.k;priorQuery='';priorSort='';priorQuality=0;
 previewLoot(a.t,a.k,a)
}
function runRow(a){
 const i=runCards.push(a)-1;
 const {t,k,old,boss,group,note,state,tier,detail,est}=a;
 let info=(est?'~ ':'')+detail;
 if(group==='tier'){
  const dest=indexByRole[r].items.find(z=>z.tier?.upgrade&&z.tier.base.role===r&&z.slot===k&&z.id>=(pal?226977:226857)&&z.id<=(pal?226984:226864));
  info=dest?'For '+dest.name:'For '+tier.quest
 }
 const metrics=info.split(' · '),main=metrics.shift();
 return '<button class="runRow q'+t.quality+'" id="drop-'+r+'-'+t.id+'" onclick="runCompare('+i+')">'+
 '<span class="ico">'+glyph(k)+'</span><span class="runName"><span class="lootName">'+esc(t.name)+'</span><em>'+esc(k+' · '+(group==='tier'?state:'vs '+old))+'</em></span>'+
 '<span class="runBoss">'+esc(boss)+(note?'<em>'+esc(note)+'</em>':'')+'</span>'+
 '<span class="runGain">'+esc(main)+'<em>'+esc(state&&group==='other'?state:metrics.join(' · '))+'</em></span></button>'
}
function runColumn(){
 const rows=runItems(),groups={};
 for(const a of rows)(groups[a.group]??=[]).push(a);
 const best=new Map(),alternatives=[];
 for(const a of groups.up||[]){
  if(best.has(a.k))alternatives.push(a);
  else best.set(a.k,a)
 }
 const slots=best.size;
 groups.up=[...best.values()];
 groups.alt=alternatives.sort((a,b)=>a.k.localeCompare(b.k)||b.gain-a.gain);
 function block(key,title,closed=false){
  const list=groups[key];if(!list?.length)return '';
  const label=title+' · '+list.length;
  const items=list.map(runRow).join('');
  return closed?'<details><summary>'+label+'</summary>'+items+'</details>':'<h3>'+label+'</h3>'+items
 }
 return '<div class="runColumn"><div class="runHead"><strong>'+(pal?'Hushnourse':'Hush')+'</strong><span>'+slots+' upgrade slot'+(slots===1?'':'s')+' · '+(groups.tier?.length||0)+' tier pieces</span></div>'+
 (slots?block('up','Best upgrade per slot')+block('alt','More upgrades for the same slots',true):'<p class="tiny">No clear upgrades from the recorded stats.</p>')+
 block('tier','Keep for T0.5')+block('check','Compare first')+block('quest','Quest rewards')+block('other','Other recorded items',true)+'</div>'
}
function renderDungeon(){
 $('instance').innerHTML=Object.entries(runZones).map(([v,n])=>'<option value="'+v+'">'+esc((runAbbr[v]?runAbbr[v]+' · ':'')+n)+'</option>').join('');
 $('instance').value=instanceKey;
 $('bothRuns').setAttribute('aria-pressed',String(partyRun));$('bothRuns').className=partyRun?'on':'';
 runCards=[];
 const roles=partyRun?['holy','fury']:[r];
 $('runLoot').className=partyRun?'duoLoot':'';
 $('runLoot').innerHTML=roles.map(role=>runFor(role,runColumn)).join('')+
 '<p class="tiny runFoot">Each item is compared separately against equipped gear. ~ marks estimated stats. Rankings use weighted stats and exclude procs and enchants. Open a row to compare or equip. The local journal may omit drops and weapon stats.</p>'
}
