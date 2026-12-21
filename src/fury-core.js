/* Fury recommendations use transparent comparisons, not a simulated DPS score. */
(function(root){
'use strict';
const KEY='forever-warrior-Fury-v1';
const norm=s=>String(s||'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]/g,'');
const clone=x=>JSON.parse(JSON.stringify(x));
function initialize(data,old,saved){
 const eq=clone(data.baseline.equipment);
 for(const [slot,item] of Object.entries(old.lootEquipped||{}))if(slot in eq&&slot!=='Off hand')eq[slot]=typeof item==='string'?{name:item,stats:null}:clone(item);
 if(!saved.equipment&&data.baseline.confirmedWeapons&&['greatflankflayer','skullforgereaver'].includes(norm(eq['Main hand'].name))){eq['Main hand']=clone(data.baseline.equipment['Main hand']);eq['Off hand']=clone(data.baseline.equipment['Off hand']);}
 const state={...clone(old),...clone(saved),equipment:{...eq,...clone(saved.equipment||{})},owned:{...(saved.owned||{})},dismissed:{...(saved.dismissed||{})},quests:{...data.baseline.initial,...old,...(saved.quests||{})}};
 if(data.baseline.confirmedReward==='mark'&&!saved.furyRewardChoiceConfirmed){state.quests.mark=true;state.quests.rend=true;state.quests.breadth=false;state.owned.breadth=false;state.furyRewardChoiceConfirmed=true;}
 if(data.baseline.confirmedSoldClassRewards&&!saved.furySoldRewardsRecorded){state.quests.voodooDone=true;state.sold={...(state.sold||{})};for(const id of data.baseline.confirmedSoldClassRewards){state.sold[id]=true;state.owned[id]=false;const item=data.items.find(x=>x.id===id);if(item?.legacy)state[item.legacy]=false;for(const [slot,e] of Object.entries(state.equipment))if(norm(e.name)===norm(item?.name))state.equipment[slot]={name:'Unconfirmed',stats:null};}state.furySoldRewardsRecorded=true;}
 return state;
}
const numeric=['dps','str','agi','ap','hit','crit','expertise','hitPct','critPct','sta','def','armor'];
const labels={dps:'weapon DPS',str:'Strength',agi:'Agility',ap:'AP',hit:'hit rating',crit:'crit rating',expertise:'expertise rating',hitPct:'% hit',critPct:'% crit',sta:'Stamina',def:'Defense',armor:'armor'};
function statLine(s){return s?[...numeric.filter(k=>Number(s[k])).map(k=>`${s[k]} ${labels[k]}`),...(s.speed?[`${s.speed.toFixed(2)} speed`]:[])].join(' · ')||'No static offensive stats':'Stats unconfirmed';}
function slots(item){return item.hand?[item.hand]:item.slot==='Weapon'?['Main hand','Off hand']:item.slot==='Ring'?['Ring 1','Ring 2']:item.slot==='Trinket'?['Trinket 1','Trinket 2']:[item.slot];}
function currentStats(data,item){return item?.stats??data.items.find(x=>norm(x.name)===norm(item?.name))?.stats??null;}
function owned(data,s,item){return s.owned[item.id]||Object.values(s.equipment).some(x=>norm(x.name)===norm(item.name))||item.legacy&&s[item.legacy]===true;}
function compare(data,s,item,slot){
 const old=s.equipment[slot]||{name:'Unconfirmed'},a=currentStats(data,old),b=item.stats;
 const delta=a&&b?Object.fromEntries(numeric.filter(k=>item.slot!=='Ranged'||k!=='dps').map(k=>[k,Math.round(((b[k]||0)-(a[k]||0))*100)/100]).filter(([k,v])=>v)):null;
 // Hide only clear stat-dominated alternatives; mixed trades and procs remain reviewable.
 const offense=['dps','str','agi','ap','hit','crit','expertise','hitPct','critPct'];
 const known=!!a&&!!b;
 const dominated=known&&!item.proc&&!item.set&&offense.every(k=>(b[k]||0)<=(a[k]||0));
 return {old,slot,delta,dominated,unknown:!known,text:delta?numeric.filter(k=>delta[k]).map(k=>`${delta[k]>0?'+':''}${delta[k]} ${labels[k]}`).join(' · ')||'Same listed stats':'Compare in game — current stats unconfirmed'};
}
function candidates(data,s,activity,showAll=false){return activity.targets.map(id=>data.items.find(x=>x.id===id)).filter(Boolean).filter(item=>showAll||(!owned(data,s,item)&&!s.dismissed[item.id]&&!(item.id==='breadth'&&(s.quests.mark||s.quests.rend&&!s.quests.breadth))&&!(item.id==='omokk'&&s.quests.command)&&!(['visor','flask'].includes(item.id)&&s.quests.voodooDone)&&!(item.id==='ford'&&s.quests.escort))).map(item=>{
 const cs=slots(item).map(slot=>compare(data,s,item,slot));
 return {...item,comparisons:cs};
 }).filter(item=>showAll||item.comparisons.some(c=>!c.dominated));}
function activities(data,s,filter='all',showAll=false){return data.activities.map(a=>{
 let x={...a};
 if(x.id==='voodoo'&&s.quests.voodoo){x.size='5-player';x.next='Run Sunken Temple with Voodoo Feathers active; kill the six troll guardians and loot all six required feathers.';}
 if(x.id==='voodoo'&&s.quests.feathers){x.size='Solo';x.next='Return the completed feather quest to Fallen Hero of the Horde for your class rewards.';}
 if(x.id==='mirah')x.next=s.quests.jandice?'Accept Kirtonos the Herald from Eva; bring Blood of Innocents, summon and kill him, then choose Mirah’s Song.':s.quests.eva?'Accept Krastinov’s Bag of Horrors, kill Jandice, then return to Eva before attempting the Kirtonos quest.':x.next;
 if(x.id==='fordring'&&s.quests.tirion){x.size='Duo / group';x.next='Do Of Forgotten Memories with help at the grave ambush, then turn it in to Tirion.';}
 if(x.id==='fordring'&&s.quests.hammer){x.size='Solo';x.next='Complete Of Lost Honor, then visit Artist Renfray at Caer Darrow for the actual painting objective. Stop before entering Stratholme.';}
 if(x.id==='fordring'&&s.quests.artist){x.size='5-player';x.next='Run Stratholme Living and collect the painting behind the twin moons in Galford’s room.';}
 if(x.id==='fordring'&&s.quests.painting){x.size='Duo / group';x.next='Return to Tirion; follow Find Myranda and Scarlet Subterfuge, then complete In Dreams with help for the escort.';}
 if(x.id.startsWith('vendor-')){const cost=data.items.find(i=>i.id===x.targets[0]).cost.amount,balance=Number(s.reals)||0;x.size=balance>=cost?'Solo':'5-player';x.next=balance>=cost?`You have ${balance}/${cost} Reals. Visit Pix Xizzix and buy the upgrade if it still improves this slot.`:`You have ${balance}/${cost} Reals. Earn the missing ${cost-balance} from eligible dungeon bosses, then visit Pix independently.`;}
 if(x.id==='ubrs'&&(s.quests.mark||s.quests.rend)){x.title='UBRS · weapons, hit & crit';x.priority=25;x.loot='Loot RNG';x.next='Kill Emberseer for Truestrike; Rend for Dal’Rend swords and Battleborn. Continue to Drakkisath for Painweaver.';x.steps=x.steps.filter(t=>!t.includes('head / reward'));x.prereqs='One member with Seal of Ascension opens UBRS. Your completed Onyxia attunement is not required for loot. For The Horde! is already turned in.';}
 else if(x.id==='ubrs'&&s.quests.head&&!s.quests.rend){x.next='Turn Rend’s head in to Thrall now and choose Blackhand’s Breadth; the other targets still come from UBRS.';}
 if(x.id==='mirah'&&s.quests.kirtonos){x.size='Solo';x.next='Return to Eva Sarkhoff at Caer Darrow and choose Mirah’s Song.';x.loot='Guaranteed turn-in';}
 return {...x,items:candidates(data,s,x,showAll)};
 }).filter(a=>(a.items.length||showAll)&&(filter==='all'||a.size===filter)).sort((a,b)=>a.priority-b.priority);}
function equip(data,s,id,slot){
 const item=data.items.find(x=>x.id===id);if(!item||!slots(item).includes(slot))throw Error('Invalid equipment slot');
 if(item.hand==='Main hand'&&slot!=='Main hand'||item.hand==='Off hand'&&slot!=='Off hand')throw Error('Wrong weapon hand');
 // A single owned weapon/ring cannot silently occupy both slots.
 for(const [k,v] of Object.entries(s.equipment))if(k!==slot&&norm(v.name)===norm(item.name))s.equipment[k]={name:'Unconfirmed',stats:null};
 s.equipment[slot]={name:item.name,stats:clone(item.stats),id:item.id};s.owned[id]=true;if(s.sold)delete s.sold[id];
}
const api={KEY,norm,initialize,statLine,slots,currentStats,owned,compare,candidates,activities,equip};
if(typeof module!=='undefined')module.exports=api;else root.FuryCore=api;
})(typeof window==='undefined'?globalThis:window);
