// Forever dungeon set 1 drops and the matching dungeon set 2 turn-ins.
// Keys are slots, since every reward specialization uses the same base item.
const tierStages=[
 {quest:'An Earnest Proposition',slots:['Wrists']},
 {quest:'Just Compensation',slots:['Waist','Hands']},
 {quest:'Anthion’s Parting Words',slots:['Feet','Legs','Shoulders']},
 {quest:'Saving the Best for Last',slots:['Head','Chest']}
];
const tierBases={
 fury:{
  Wrists:[16735,'Bracers of Valor','LBRS · Quartermaster Zigris or Smolderthorn Axe Throwers'],
  Waist:[16736,'Belt of Valor','Stratholme undead · Venom Belchers, Bile Spewers or Patchwork Horrors. Also LBRS · Smolderthorn Berserkers'],
  Hands:[16737,'Gauntlets of Valor','Stratholme undead · Ramstein the Gorger'],
  Feet:[16734,'Boots of Valor','Scholomance · Kirtonos the Herald · summon with Blood of Innocents at the porch brazier'],
  Legs:[16732,'Legplates of Valor','Stratholme undead · Baron Rivendare'],
  Shoulders:[16733,'Spaulders of Valor','UBRS · Warchief Rend Blackhand · arena'],
  Head:[16731,'Helm of Valor','Scholomance · Darkmaster Gandling'],
  Chest:[16730,'Breastplate of Valor','UBRS · General Drakkisath']
 },
 holy:{
  Wrists:[16722,'Lightforge Bracers','Scholomance · Risen Protectors, Risen Warriors or Lord Alexei Barov'],
  Waist:[16723,'Lightforge Belt','Stratholme live · Crimson Guardsmen or Gallants. Undead side · Rockwing Gargoyles or Screechers'],
  Hands:[16724,'Lightforge Gauntlets','Stratholme live · Timmy the Cruel'],
  Feet:[16725,'Lightforge Boots','Stratholme live · Grand Crusader Dathrohan / Balnazzar'],
  Legs:[16728,'Lightforge Legplates','Stratholme undead · Baron Rivendare'],
  Shoulders:[16729,'Lightforge Spaulders','UBRS · The Beast'],
  Head:[16727,'Lightforge Helm','Scholomance · Darkmaster Gandling'],
  Chest:[16726,'Lightforge Breastplate','UBRS · General Drakkisath']
 }
};
const tierMap=new Map();
for(const role of Object.keys(tierBases)){
 tierStages.forEach(({slots,quest},i)=>{
  for(const slot of slots){
   const [id,name,drop]=tierBases[role][slot];
   const bind=i<2?'BoE · AH or farm':'BoP · dungeon drop';
   tierMap.set(role+slot,{id,name,drop,bind,slot,role,quest,stage:i+1});
  }
 })
}
function tagTier(t){
 const role=t.id>=16722&&t.id<=16729||/^Soulforge /i.test(t.name)?'holy':
  t.id>=16730&&t.id<=16737||/ of Heroism$/i.test(t.name)?'fury':null;
 const base=role&&tierMap.get(role+t.slot);
 if(!base)return;
 const upgrade=t.id!==base.id;
 if(upgrade&&!(role==='holy'?/^Soulforge /i:/ of Heroism$/i).test(t.name))return;
 t.tier={base,upgrade};
 t.source=(upgrade?'T0.5 · requires '+base.name:'T0')+' · '+base.drop+' · '+base.bind;
}
function tierRoute(b){
 return b.name+' · '+b.drop+' · '+b.bind
}
function tierRow(b){
 const worn=norm(s.gear[b.slot]?.[0])===norm(b.name);
 return '<p class="tiny"><a target="_blank" rel="noopener" href="https://www.wowhead.com/forever/item='+b.id+'">'+esc(b.name)+' ↗</a>'+(worn?' · Equipped':'')+'<br>'+esc(b.drop)+'<br>'+esc(b.bind)+'</p>'
}
function tierGuide(role,slot,showAll=false){
 const base=tierMap.get(role+slot);
 if(!base)return '';
 const spec=role==='holy'?'Merciful (Holy)':'Unstoppable (Fury)';
 const title=showAll?'T0 drops &amp; T0.5 turn-ins · '+(role==='holy'?'Lightforge':'Valor'):'Stage '+base.stage+' · '+esc(base.quest)+' · '+tierStages[base.stage-1].slots.length+' '+(base.stage===1?'piece':'pieces');
 const stages=tierStages.map(({slots,quest},i)=>{
  if(!showAll&&i+1!==base.stage)return '';
  return (showAll?'<strong>Stage '+(i+1)+' · '+esc(quest)+'</strong>':'')+
   slots.map(k=>tierRow(tierMap.get(role+k))).join('')+
   (!i?'<p class="tiny">Also bring 15 Silithus Venom Samples and 20g.</p>':'')
 }).join('');
 const href='https://battlepost.net/en/tips/tier-05/'+(role==='holy'?'paladin':'warrior');
 return '<details class="tiny"><summary>'+title+'</summary><p>Farm the base pieces anytime. Complete the quest chain in order and hand in each stage’s pieces together to Mokvar in Grommash Hold, Orgrimmar (35, 38). Choose '+spec+'.</p>'+stages+
 '<a target="_blank" rel="noopener" href="'+href+'">Tier guide ↗</a> · <a target="_blank" rel="noopener" href="https://battlepost.net/en/tips/tier-05">Quest walkthrough ↗</a></details>'
}
