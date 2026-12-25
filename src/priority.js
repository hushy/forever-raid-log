// Row zero is the overall reference. Pre-raid rows follow in recommended order.
// Each contains name, acquisition, guide keys, relative effort, optional Reals cost and quest lock.
const slotPaths={
 fury:{
  "Head":[
   ["Thaloruun, Crown of the Wild King", "Hyjal Summit · The Wild King"],
   ["Lionheart Helm", "Blacksmithing · expensive craft · +2% hit", "IMB", 4],
   ["Fury Visor", "Sunken Temple · Voodoo Feathers reward", "MB", 1],
   ["Eye of Rend", "UBRS · Rend Blackhand · trades hit for crit", "IMB", 2]
  ],
  "Neck":[
   ["Locket of Forbidden Love", "Barrow Deeps · Ravus and Darlissa"],
   ["Mark of Fordring", "In Dreams · Western Plaguelands escort", "IMB", 1],
   ["Pendant of Celerity", "UBRS · Lord Valthalak summon · for hit", "B", 3],
   ["Imperial Jewel", "BRD · Emperor Dagran Thaurissan", "M", 2]
  ],
  "Shoulders":[
   ["Shoulders of Glory", "Hyjal · Kathris → The Weight of the World"],
   ["Dark Warder's Pauldrons", "BRD · Warder Stilgiss · when hit is covered", "IMB", 2],
   ["Truestrike Shoulders", "UBRS · Pyroguard Emberseer · prefer below 8% hit", "IMB", 1],
   ["Premier Mortarplate Shoulders", "Horde PvP · pair with Mortarplate boots for +40 AP", "B", 4],
   ["Razorsteel Shoulders", "Sunken Temple · warrior quest · 1% hit", "M", 3]
  ],
  "Back":[
   ["Eskhandar's Pelt", "Barrow Deeps · Chillhowl"],
   ["Cape of the Black Baron", "Stratholme undead · Baron Rivendare · +1.5 DPS vs Shroud", "IM", 2],
   ["Shroud of Domination", "UBRS · Lord Valthalak · 17 Str · 0% hit", "P", 2],
   ["Howler's Furs", "Pix Xizzix · only if needing +1% hit for HoJ", "IMB", 3, 75],
   ["Cloak of the Tidemistress", "Saved in bags · +0.5% hit swap for HoJ / Prot", "P", 1]
  ],
  "Chest":[
   ["Warplate of Burden", "Hyjal Summit"],
   ["Timbermaw Tunic", "Leatherworking / AH · #1 pre-raid Chest (+32 DPS)", "IMB", 4],
   ["Savage Gladiator Chain", "BRD · arena · Gorosh (+25 DPS)", "IB", 3],
   ["Tombstone Breastplate", "Scholomance · Darkmaster Gandling (+21 DPS)", "B", 1],
   ["Breastplate of Heroism", "T0.5 · Unstoppable stage 4 (+17 DPS)", "MB", 5]
  ],
  "Wrists":[
   ["Nightwarden Bindings", "Barrow Deeps · Sonya Darkhallow"],
   ["Battleborn Armbraces", "UBRS · Rend Blackhand", "IMB", 2],
   ["Bracers of the Eclipse", "Dire Maul West · Prince Tortheldrin", "B", 3],
   ["Vambraces of the Sadist", "Stratholme live · Timmy the Cruel", "B", 1]
  ],
  "Hands":[
   ["Great-Horn Gauntlets", "Hyjal · Sylvestris Dusksong"],
   ["Devilsaur Gauntlets", "Leatherworking or AH · pair with leggings for 2% hit", "IMB", 2],
   ["Gauntlets of Heroism", "T0.5 · Unstoppable stage 2 · standalone crit", "MB", 4],
   ["Death Grips", "Stratholme undead · Magistrate Barthilas", "MB", 1]
  ],
  "Waist":[
   ["Moonsplitter Cord", "Hyjal · Anara Chillwind"],
   ["Valiant's Waistguard", "Pix Xizzix · Booty Bay", "IMB", 4, 100],
   ["Brigam Girdle", "UBRS · General Drakkisath · prefer below 8% hit", "M", 1],
   ["Omokk's Girth Restrainer", "LBRS · Warlord’s Command reward", "MB", 2],
   ["Belt of Heroism", "T0.5 · Unstoppable stage 2 · set option", "T", 3]
  ],
  "Legs":[
   ["Mortal King Legguards", "Hyjal Summit · The Wild King"],
   ["Devilsaur Leggings", "Leatherworking or AH · pair with gloves for 2% hit", "IMB", 2],
   ["Legplates of Heroism", "T0.5 · Unstoppable stage 3 · standalone Strength", "M", 4],
   ["Legplates of Reinforced Crystal", "Shaper’s Terrace · Nanaya", "M", 1]
  ],
  "Feet":[
   ["Greaves of Glory", "Hyjal · Tracker Stillwind → The Path of Frost"],
   ["Furbolg Berserker's Boots", "Blackmaw Hold trash or AH · expertise", "IMB", 4],
   ["Battleboots of Heroism", "T0.5 · Unstoppable stage 3 · 1% hit", "B", 3],
   ["Bloodmail Boots", "Scholomance · six guardians before Gandling", "IM", 1],
   ["Premier Mortarplate Boots", "Horde PvP · pair with Mortarplate shoulders for +40 AP", "B", 5]
  ],
  "Ring 1":[
   ["Band of Fallen Ambition", "Hyjal Summit · The Wild King"],
   ["Don Julio's Band", "Alterac Valley · Frostwolf Exalted · keeps hit cap (+7 DPS)", "IMB", 4],
   ["Blackstone Ring", "Maraudon · Princess Theradras · 1% hit", "MB", 1],
   ["Painweaver Band", "UBRS · General Drakkisath · crit when hit is covered", "MB", 2],
   ["Cutthroat's Signet", "Pix Xizzix · ~+1 DPS over Blackstone · low Reals priority", "IMB", 4, 75]
  ],
  "Ring 2":[
   ["Ring of Last Light", "Hyjal · Anara Chillwind"],
   ["Painweaver Band", "UBRS · General Drakkisath · crit when hit is covered", "MB", 2],
   ["Don Julio's Band", "Alterac Valley · Frostwolf Exalted · 1% hit + crit", "IMB", 4],
   ["Blackstone Ring", "Maraudon · Princess Theradras · 1% hit", "MB", 1],
   ["Cutthroat's Signet", "Pix Xizzix · ~+1 DPS over Blackstone · low Reals priority", "IMB", 4, 75]
  ],
  "Trinket 1":[
   ["Heart of Wyrmthalak", "Group · LBRS · Overlord Wyrmthalak · fire proc"],
   ["Heart of Wyrmthalak", "LBRS · Overlord Wyrmthalak · fire proc", "IMB", 1],
   ["Darkmoon Card: Maelstrom", "Darkmoon Faire · Elementals Deck · nature proc", "B", 4],
   ["Hand of Justice", "BRD · Emperor Dagran Thaurissan · extra attacks", "M", 2],
   ["Rune of the Guard Captain", "Hinterlands · Job Opening · 0.7% hit", "P", 3]
  ],
  "Trinket 2":[
   ["Darkmoon Card: Maelstrom", "Darkmoon Faire · turn in the Elementals Deck"],
   ["Blackhand's Breadth", "For The Horde! · locked if you chose Mark of Tyranny", "IMB", 4, 0, "locked"],
   ["Darkmoon Card: Maelstrom", "Darkmoon Faire · Elementals Deck · nature proc", "B", 5],
   ["Hand of Justice", "BRD · Emperor Dagran Thaurissan · extra attacks", "M", 2],
   ["Rune of the Guard Captain", "Hinterlands · Job Opening · 0.7% hit", "P", 1]
  ],
  "Main hand":[
   ["Deathbringer", "Onyxia’s Lair · Onyxia"],
   ["Persuader", "Blacksmithing · 1% hit and crit", "IMB", 4],
   ["Dal'Rend's Sacred Charge", "UBRS · Rend Blackhand · +50 AP with the pair", "IB", 2],
   ["Frostbite", "Alterac Valley · Frostwolf Clan Revered", "I", 3],
   ["Cho'Rush's Blade", "Dire Maul North · kill Cho’Rush · stronger vs humanoids", "P", 1]
  ],
  "Off hand":[
   ["Rumination", "Hyjal · Vaelorian · extra attacks on misses"],
   ["Flurry Axe", "BoE · AH · extra attacks excluded from points", "IMB", 4],
   ["Frostbite", "Alterac Valley · Frostwolf Clan Revered", "IB", 3],
   ["Dal'Rend's Tribal Guardian", "UBRS · Rend · use with Sacred Charge", "IB", 2],
   ["Mirah's Song", "Scholomance · Eva Sarkhoff quest chain", "B", 1]
  ],
  "Ranged":[
   ["Crystalstring Hornbow", "Barrow Deeps · Chillhowl"],
   ["Bloodseeker", "The Battle of Alterac · win Alterac Valley", "IMB", 3],
   ["Satyr's Bow", "Dire Maul East · Zevrim Thornhoof · if short on hit", "MB", 1],
   ["Blackcrow", "LBRS · Shadow Hunter Vosh’gajin", "M", 2]
  ],
 },
 holy:{
  "Head":[
   ["Hood of Twisted Renewal", "Hyjal · Ancient of Decay"],
   ["Living Crown", "Leatherworking · high healing, expensive", "IMB", 4],
   ["Soulforge Crown", "T0.5 · Merciful stage 4 · crit option", "IB", 3],
   ["Whitesoul Helm", "Blacksmithing or AH · compare prices", "MB", 1]
  ],
  "Neck":[
   ["Umbrinoth's Heart", "Barrow Deeps · Umbrinoth"],
   ["Animated Chain Necklace", "Stratholme undead · Ramstein the Gorger", "IMB", 2],
   ["Jeweled Amulet of Cainwyn", "World BoE · AH · Intellect option", "M", 3],
   ["Heart of the Fiend", "Scholomance · Kirtonos · bring Blood of Innocents", "B", 1]
  ],
  "Shoulders":[
   ["Spritewing Mantle", "Hyjal · Time-Lost Battalion"],
   ["Premier Lamellar Shoulders", "Horde PvP · with gloves for +44 healing", "IMB", 4],
   ["Mantle of Lost Hope", "BRD · Lord Roccor · strong without PvP set", "B", 1],
   ["Soulforge Epaulets", "T0.5 · Merciful stage 3", "B", 3]
  ],
  "Back":[
   ["Shroud of Vitality", "Hyjal · Elder Minderel"],
   ["Hide of the Wild", "Leatherworking · compare crafting quote with AH", "IMB", 4],
   ["Drape of Recovery", "Pix Xizzix · Booty Bay", "IMB", 2, 75],
   ["Cloak of the Cosmos", "Dire Maul West · Immol’thar", "IB", 1]
  ],
  "Chest":[
   ["Gloomhide Chestguard", "Hyjal · Old Gloomlurker"],
   ["Breastplate of Salvation", "Blacksmithing · check MP5 trade-off", "IMB", 4],
   ["Crownroar Chestplate", "Shaper’s Terrace · Snowtalon, King Op or Vitrix", "IMB", 1],
   ["Soulforge Embrace", "T0.5 · Merciful stage 4", "B", 3],
   ["Robes of the Exalted", "Stratholme undead · Baron Rivendare", "B", 2]
  ],
  "Wrists":[
   ["Snowdrift Bindings", "Hyjal · Elder Minderel"],
   ["Loomguard Armbraces", "Scholomance · Kirtonos · bring Blood of Innocents", "IMB", 3],
   ["Bracers of Prosperity", "Dire Maul North · King Gordok", "B", 2],
   ["Soulforge Bindings", "T0.5 · Merciful stage 1 · 15 Silithus Venom Samples and 20g", "B", 1]
  ],
  "Hands":[
   ["Gloves of Flourishing Grace", "Hyjal · Council of Thorns"],
   ["Premier Lamellar Gauntlets", "Horde PvP · +2% Flash of Light crit · +44 healing with shoulders", "IM", 4],
   ["Hands of the Exalted Herald", "BRD · Princess Moira · agree before killing her", "B", 1],
   ["Harmonious Gauntlets", "Dire Maul North · King Gordok", "B", 2],
   ["Soulforge Fists", "T0.5 · Merciful stage 2", "B", 3]
  ],
  "Waist":[
   ["Grovemender's Cinch", "Hyjal · Council of Thorns"],
   ["Sash of Mercy", "World BoE · AH", "IMB", 4],
   ["Whipvine Cord", "Dire Maul East · Alzzin the Wildshaper", "IMB", 1],
   ["Soulforge Cord", "T0.5 · Merciful stage 2", "B", 3]
  ],
  "Legs":[
   ["Kilt of Eternal Devotion", "Barrow Deeps"],
   ["Martyr's Legplates", "Blacksmithing · top craft for raw healing", "IM", 4],
   ["Padre's Trousers", "Dire Maul West · Illyanna Ravenoak · mana sustain", "IMB", 1],
   ["Soulforge Leggings", "T0.5 · Merciful stage 3", "B", 3]
  ],
  "Feet":[
   ["Broodweaver's Sabatons", "Barrow Deeps · Khalith"],
   ["Verdant Footpads", "Stratholme undead · Stonespine is a rare spawn", "IMB", 2],
   ["Soulforge Treads", "T0.5 · Merciful stage 3", "T", 3]
  ],
  "Ring 1":[
   ["Votive Ring", "Hyjal · Bandalar"],
   ["Band of Mending", "Stratholme live · Dathrohan · low drop rate", "IMB", 3],
   ["Rosewine Circle", "LBRS · Urok Doomhowl summon · mana sustain", "B", 2],
   ["Blessed Band of Light", "Pix Xizzix · Booty Bay", "B", 1, 75]
  ],
  "Ring 2":[
   ["Astraea's Promise", "Hyjal · Time-Lost Battalion"],
   ["Fordring's Seal", "In Dreams · Western Plaguelands escort", "IMB", 1],
   ["Rosewine Circle", "LBRS · Urok Doomhowl summon · mana sustain", "B", 3],
   ["Blessed Band of Light", "Pix Xizzix · Booty Bay", "B", 2, 75]
  ],
  "Trinket 1":[
   ["Jewel of the Guard Captain", "Horde · Hinterlands quest · strongest in forest or grassland"],
   ["Serenity Field", "Pix Xizzix · first Reals purchase", "IMB", 4, 125],
   ["Second Wind", "BRD · Golem Lord Argelmach · mana cooldown", "IMB", 2],
   ["Jewel of the Guard Captain", "Hinterlands · Job Opening · strongest in forests and grasslands", "P", 1]
  ],
  "Trinket 2":[
   ["Burst of Knowledge", "Group · BRD · Ambassador Flamelash · mana cooldown"],
   ["Royal Seal of Eldre'Thalas", "Dire Maul library · The Light and How to Swing It", "IB", 1],
   ["Second Wind", "BRD · Golem Lord Argelmach · mana cooldown", "IMB", 2],
   ["Briarwood Reed", "UBRS · Jed Runewatcher is a rare spawn", "P", 3]
  ],
  "Main hand":[
   ["Matron's Call", "Onyxia’s Lair · Onyxia · one hand"],
   ["Hammer of the Grand Crusader", "Stratholme live · Balnazzar · two-handed, replaces both slots", "IMB", 1],
   ["Hammer of Revitalization", "Dire Maul East · Isalien summon · add an off-hand", "IB", 3],
   ["Masterwork Crimson Hammer", "Stratholme live · Crimson Hammersmith · add an off-hand", "IB", 2]
  ],
  "Off hand":[
   ["Evergreen Shield", "Blacksmithing or AH · pair with Matron’s Call"],
   ["Lei of the Lifegiver", "Alterac Valley · Frostwolf Exalted · one-hand setups only", "IB", 4],
   ["Penelope's Rose", "Scholomance · Kirtonos quest · alternative to Mirah’s Song", "IB", 1],
   ["Thaurissan's Royal Scepter", "BRD · Emperor Dagran Thaurissan", "IB", 2],
   ["Rhombeard Protector", "LBRS · Gizrul the Slavener · shield option", "B", 3]
  ],
  "Libram":[
   ["Libram of Economy", "Pix Xizzix · Holy Light costs 5% less", 50],
   ["Libram of Economy", "Pix Xizzix · Holy Light costs 5% less", "IMB", 2, 50],
   ["Libram of Infusion", "Enchanting or AH · +6% Holy Shock crit", "IM", 1]
  ],
 },
};

// Only deterministic, always-active effects are added to stat totals.
function setStats(g){
 const count=re=>['Head','Shoulders','Chest','Wrists','Hands','Waist','Legs','Feet'].filter(k=>re.test(norm(g[k][0]))).length;
 if(pal){
  const n=count(/^soulforge /),pvp=count(/^premier lamellar /)>=2;
  return {heal:(pvp?44:0)+(n>=6?23:0),mp5:n>=3?8:0,ap:0,str:0,tier:n,pvp}
 }
 const n=count(/ of heroism$/),pvp=count(/^premier mortarplate /)>=2;
 return {heal:0,mp5:0,ap:pvp?40:0,str:n>=6?20:0,tier:n,pvp}
}
function setChange(g){
 const old=setStats(s.gear),neu=setStats(g),msg=[];
 if(old.pvp!==neu.pvp)msg.push((neu.pvp?'Gain ':'Lose ')+(pal?'44 healing from Premier Lamellar.':'40 AP from Premier Mortarplate.'));
 for(const [n,effect] of (pal?[[3,'8 MP5'],[4,'healing proc'],[6,'23 healing']]:[[4,'healing and Rage proc'],[6,'20 Strength']])){
  if((old.tier>=n)!==(neu.tier>=n))msg.push((neu.tier>=n?'Gain ':'Lose ')+(pal?'Soulforge':'Heroism')+' '+n+'-piece '+effect+'.')
 }
 return msg.join(' ')
}
function gearValue(g){
 const hit=score(g),set=setStats(g);
 if(pal){
  let v=set.heal+2*set.mp5;
  for(const k of Object.keys(g)){
   const {heal=0,int=0,mp5=0,critPct=0}=gearStats(g,k);
   v+=heal+.6*int+2*mp5+12*critPct
  }
  return v
 }
 const arms=two(g);
 let v=set.ap+2.2*set.str+(arms?50.3*Math.min(hit,8)+.9*Math.max(0,hit-8):setAP(g)+35*Math.min(hit,8)+16.9*Math.max(0,hit-8));
 for(const k of Object.keys(g)){
  if(arms&&k==='Off hand')continue;
  const {ap=0,str=0,agi=0,critPct=0,expertise=0,dps=0}=gearStats(g,k);
  v+=arms?ap+2.2*str+1.76*agi+32.5*critPct+15.7*expertise+(k==='Main hand'?16.7*dps:0):
    ap+2.2*str+1.7*agi+31.6*critPct+23.5*expertise+dps*(k==='Main hand'?12.6:k==='Off hand'?2.7:0)
 }
 return v
}
function pathFor(k){
 if(!pal&&two(s.gear)&&k==='Main hand')return [
  ["Premier High Warlord's Greatsword","PvP · Rank 14"],
  ["Destiny","World drop · auction house · Strength proc", "W",4],
  ["Blackblade of Shahram","UBRS · General Drakkisath", "P",2],
  ["Demonshear","Stratholme live · Balnazzar · 3.80 sword", "P",1],
  ["Blackhand Doomsaw","UBRS · Warchief Rend Blackhand · Fatal Wound proc", "P",2]
 ];
 const path=slotPaths[r][k].slice();
 const other=choices(k)[1];
 if(other){
  const pair=slotPaths[r][other],has=(key,entry)=>clean(s.gear[key][0])===clean(entry[0]);
  // The target pair is independent of which order the rings/trinkets were saved in.
  for(let i=0;i<2;i++)if(has(other,path[i])||has(k,pair[i]))path[i]=pair[i];
 }
 return path
}
let priorities={};
function rankSlots(){
 const current=gearValue(s.gear),total=score(),paths={};
 for(const k of slotNames()){
  const active=equipped(s.gear,k),locked=k==='Off hand'&&two(s.gear);
  const items=pathFor(k).map(([name,source,refs='I',effort=0,cost,restriction])=>{
   const t=findItem(name),same=clean(active[0])===t.key;
   const owned=T.some((a,i)=>a[3]&&clean(a[2])===t.key&&held(i));
   const elsewhere=!!blocked(t,k)&&!locked;
   const unavailable=locked||elsewhere||(restriction==='locked'&&!owned&&!same);
   const g={...s.gear,[k]:asGear(t)},gain=same?0:Math.round((gearValue(g)-current)*10)/10;
   const delta=rounded(score(g)-total);
   const ready=!!cost&&s.cash!=null&&s.cash>=cost;
   if(t.tier?.upgrade)source='Farm '+tierRoute(t.tier.base)+' · '+source;
   if(cost)source+=' · '+cost+' Reals'+(s.cash==null?'':ready?' · enough saved':' · '+(cost-s.cash)+' more');
   if(owned&&!same&&!elsewhere)source='In bags · 0g · '+source;
   return {t,same,owned,unavailable,elsewhere,ready,gain,delta,source,refs,effort}
  });
  const [bis,...ranked]=items,pre=ranked[0],utility=k==='Libram',proc=!pal&&(k.startsWith('Trinket')||two(s.gear)&&k==='Main hand');
  const unknown=active[0]!=='Empty'&&!active[2]?.stats&&!findItem(active[0]);
  const options=ranked.filter(a=>!a.unavailable&&!a.same);
  const candidates=options.filter(a=>a.gain>0||utility&&active[0]==='Empty');
  const best=candidates.slice().sort((a,b)=>b.gain-a.gain)[0];
  const effort=a=>a.owned?-2:a.ready?-1:a.effort;
  let easy=candidates.sort((a,b)=>effort(a)-effort(b))[0];
  if(proc)easy=active[0]==='Empty'?options[0]:null;
  if(locked||unknown||bis.same)easy=null;
  const gain=locked||unknown||bis.same||proc?0:best?.gain||0;
  let label=locked?'2H':bis.same?'BiS':unknown?'Check':pre.same?'Pre-BiS':utility||proc?'Effect':'Keep';
  paths[k]={label,gain,locked,unknown,bis,pre,ranked,easy,best,proc}
 }
 const order=Object.values(paths).filter(x=>x.gain>=10).sort((a,b)=>b.gain-a.gain);
 order.forEach(v=>{v.label='#'+(order.findIndex(w=>w.gain===v.gain)+1)});
 priorities=paths
}
function comparePath(i){
 const p=priorities[currentSlot],pick=[p.easy,p.pre,p.bis,...p.ranked.slice(1)][i];
 if(pick&&!p.locked)previewLoot(pick.t,currentSlot)
}
function guideNotes(p){
 const spec=pal?'holy-paladin':'fury-warrior';
 const guides={
  W:['Wowhead Arms','https://www.wowhead.com/forever/guide/classes/warrior/arms/bis-gear'],
  I:['Icy Veins','https://www.icy-veins.com/wow-forever/'+spec+(pal?'-healer':'-melee-dps')+'-pve-gear-best-in-slot'],
  M:['Method','https://www.method.gg/wow-forever/class-guides/'+spec+'/bis-gear-and-stats'],
  B:['Mobalytics','https://mobalytics.gg/wow-forever/bis-lists/'+spec],
  T:['BattlePost','https://battlepost.net/en/tips/tier-05/'+(pal?'paladin':'warrior')]
 };
 const links=p.ranked.map((a,i)=>(i+1)+'. '+esc(a.t.name)+' · '+[...a.refs].map(key=>{
   if(key==='P')return 'Personal alternative';
   const [label,url]=guides[key];
   return '<a href="'+url+'" target="_blank" rel="noopener">'+label+'</a>'
 }).join(' / ')).join('<br>');
 const weights=pal?'Healing + 0.6 per Intellect, 2 per MP5 and 12 per 1% crit. Two-handers replace both weapons. Premier Lamellar adds 44 healing at two pieces. Soulforge 3-piece adds 8 MP5.':
 two(s.gear)?'WoWSims Forever Arms EP weights: AP + 2.2 per Strength, 1.76 per Agility, 32.5 per 1% crit, 15.7 per 1% expertise, 50.3 per 1% hit up to 8% (0.9 past cap), and 16.7 per weapon DPS. Includes Devilsaur 2pc.':
 'WoWSims Forever Fury DW EP weights: AP + 2.2 per Strength, 1.7 per Agility, 31.6 per 1% crit, 23.5 per 1% expertise, 35 per 1% hit up to 8% (16.9 past cap), and 12.6/2.7 per MH/OH DPS. Includes Devilsaur & Dal’Rend bonuses.';
 return '<details class="tiny"><summary>Sources &amp; ranking · 25 Dec 2026 (WoWSims EP)</summary><p>Pre-raid order combines guide picks and alternatives for Horde PvE. A complete set can rank higher than a single swap. Equivalent Horde PvP pieces replace Alliance picks.</p>'+links+'<p>Slot priority uses the largest estimated pre-raid gain with your gear. Points are approximate. '+weights+' Procs and cooldowns are excluded. Easiest favors owned gear, affordable Reals purchases and practical routes. AH prices vary.</p></details>'
}
function slotRecommendations(k){
 const p=priorities[k];
 const tip=p.locked?'Off hand inactive · equip a one-hander first':p.unknown?'Check equipped stats before ranking this slot':
 p.bis.same?'Overall BiS equipped':p.proc&&k==='Main hand'?'25 Dec Arms sim · Destiny 759 DPS · Blackblade 734 · Demonshear 723 · Doomsaw 700. Raid buffs and Windfury.':p.proc?'Compare procs by fight · keep enough hit':
 p.gain>=10?'Priority '+p.label+' · biggest static gain from '+p.best.t.name+' (+'+p.gain+' pts)':p.gain>0?'Minor sidegrade · '+p.best.t.name+' (+'+p.gain+' pts)':
 k==='Libram'?'Pick for the spell you use most':p.pre.same?'Pre-raid BiS equipped':'No clear static gain from the listed pre-raid swaps';
 const extra=p.locked||p.easy?'':' · Easiest '+(p.unknown?'action is to check stats':'option is to keep your gear');
 const linked=pal&&['Shoulders','Hands'].includes(k)?['Shoulders','Hands']:!pal&&['Shoulders','Feet'].includes(k)?['Shoulders','Feet']:null;
 let pair='';
 if(linked&&!setStats(s.gear).pvp&&!p.unknown){
  const g={...s.gear};
  for(const slot of linked)g[slot]=asGear(priorities[slot].ranked.find(a=>a.t.name.startsWith('Premier ')).t);
  const delta=rounded(score(g)-score());
  pair='<div class="tiny">'+(pal?'Lamellar shoulders + gloves together':'Mortarplate shoulders + boots together')+' · '+signed(delta)+(pal?' healing vs current gear':'% hit vs current gear · includes +40 AP set bonus')+'</div>'
 }
 function row(a,i){
  const overall=i===-1,sameOverall=!overall&&p.bis.t.key===a.t.key;
  const title=overall?'Overall BiS':(i+1)+'. '+(i===0?'Pre-raid BiS':'Pre-raid')+(sameOverall?' · Overall BiS':'')+(a===p.easy?' · Easiest':'');
  const detail=p.locked?'Inactive':a.same?'Equipped':a.elsewhere?'Other slot':a.unavailable?'Locked':p.unknown?'Check stats':
   p.proc||k==='Libram'?'Effect':signed(a.gain)+' pts';
  const diff=!a.unavailable&&!a.same&&!p.unknown&&a.delta?' · '+signed(a.delta)+(pal?' heal':'% hit'):'';
  const tag=p.locked?'div':'button',id=overall?2:i===0?1:i+2;
  const caveat=(!pal&&!a.same&&hasDevilsaur(s.gear)&&(k==='Hands'||k==='Legs'))?' · breaks Devilsaur':'';
  return '<'+tag+' class="result q'+a.t.quality+'" '+(p.locked?'':'onclick="comparePath('+id+')"')+'><span><span class="lootMeta">'+title+esc(diff+caveat)+'</span><span class="lootName">'+esc(a.t.name)+'</span><span class="lootMeta">'+esc(a.source)+'</span></span><span class="rarity">'+esc(detail)+(p.locked?'':' ›')+'</span></'+tag+'>'
 }
 return '<div class="tiny">'+esc(tip+extra)+'</div>'+pair+p.ranked.map(row).join('')+
  (p.ranked.some(a=>a.t.key===p.bis.t.key)?'':row(p.bis,-1))+tierGuide(r,k,true)+guideNotes(p)+(p.locked?'':'<div class="tiny">All items</div>')
}
