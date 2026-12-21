// Item comparisons use the loadout calculation for hit and healing, including set and off-hand effects.
const clean=x=>norm(x).replace(/[^a-z0-9]/g,'');
const plain=x=>String(x).trim().replace(/^.*?\|h\[([^\]]+)\].*$/,'$1').replace(/^.*?\[([^\]]+)\].*$/,'$1');
const findItem=n=>indexByRole[r].names.get(clean(n));
const points=t=>pal?(t.stats.heal||0):Math.round((t.stats.hit||0)*10);
const fits=(t,k)=>choices(t.slot).includes(k)||(!pal&&['Main hand','Off hand'].includes(k)&&(t.one||[15806,871,13183].includes(t.id)));
const slotNames=()=>Object.keys(s.gear);
const optionsFor=(arr,selected)=>arr.map(k=>'<option value="'+esc(k)+'" '+(k===selected?'selected':'')+'>'+esc(k)+'</option>').join('');
const statFields=()=>pal?{heal:'Healing',int:'Intellect',mp5:'MP5',spi:'Spirit',critPct:'Crit %',sta:'Stamina'}:{hit:'Hit %',expertise:'Expertise %',ap:'Attack power',str:'Strength',agi:'Agility',critPct:'Crit %',dps:'Weapon DPS',speed:'Speed',sta:'Stamina'};
const lookupId=q=>+(q.match(/(?:item[:=/]|^)(\d{3,8})(?:\D|$)/i)?.[1]||0);
function searchLoot(q){return listFor(q,'')}
function compareLoot(query=''){openPicker('',query)}
function firstResult(){if(seenResults.length)selectDrop(0);else customLoot(null,currentSlot||null)}
let pending=null,staged=[];
function pickLoot(idx){const t=catalog[r][idx];previewLoot(t,t.slot)}
function compareTask(i,k){currentSlot=k;priorQuery='';priorSort='';priorQuality=0;const t=findItem(T[i][2]);if(t)previewLoot(t,k)}
function customLoot(prefill=null,k=null){
 const t=prefill||{name:plain($('dbQuery')?.value||''),stats:{}};
 show('Custom loot','<form onsubmit="readCustom(event)"><label>Item name<input id="customName" required maxlength="90" value="'+esc(t.name)+'"></label><label>Slot<select id="customSlot" onchange="toggleHand()">'+optionsFor(slotNames(),k||t.slot)+'</select></label><div id="twoOption"><label><input id="isTwo" type="checkbox" '+(t.two||norm(t.name)==='hammer of the grand crusader'?'checked':'')+'>Two-handed weapon</label></div><p class="tiny">Use item stats only. Blank fields count as zero. Enter percentages as shown in game. '+(pal?'Count healing or general spell power once.':'Leave out the Devilsaur and Dal’Rend set bonuses.')+'</p><div class="statFields">'+Object.entries(statFields()).map(([a,b])=>'<label>'+b+'<input type="number" step="'+(a==='hit'?'.1':'.01')+'" min="0" max="9999" placeholder="0" id="stat_'+a+'" value="'+esc(t.stats[a]??'')+'"></label>').join('')+'</div><div class="buttons"><button class="main">Compare with equipped</button></div></form>');toggleHand()
}
function toggleHand(){$('twoOption').hidden=$('customSlot').value!=='Main hand'}
function readCustom(e){
 e.preventDefault();const name=plain($('customName').value),slot=$('customSlot').value;
 if(!name)return;const stats={};for(const key of Object.keys(statFields()))stats[key]=+$('stat_'+key).value;
 previewLoot({name,slot,stats,custom:true,two:slot==='Main hand'&&$('isTwo').checked},slot)
}
function asGear(t){return [t.name,points(t),{id:t.id||null,stats:clone(t.stats),two:!!t.two,custom:!!t.custom,estimate:t.origin?.includes('estimate')||false}]}
function gearStats(g,k){const item=equipped(g,k);return {...(item[2]?.stats||findItem(item[0])?.stats||{}),...(pal?{heal:item[1]}:{hit:item[1]/10})}}
const setAP=g=>clean(g['Main hand'][0])==='dalrendssacredcharge'&&clean(g['Off hand'][0])==='dalrendstribalguardian'?50:0;
const rounded=n=>Math.round(n*100)/100;
function statRow(label,a,b,suffix=''){
 const diff=rounded(b-a);return '<tr><td>'+label+'</td><td>'+rounded(a)+suffix+'</td><td>'+rounded(b)+suffix+'</td><td class="'+(diff<0?'loss':diff?'done':'')+'">'+(diff?signed(diff)+suffix:'—')+'</td></tr>'
}
function comparison(g,k){
 const pair=k==='Main hand'&&(two(g)||two(s.gear)),scope=pair?[k,'Off hand']:[k];
 const display=gear=>scope.filter(x=>x!=='Off hand'||!two(gear)).map(x=>equipped(gear,x)[0]).join(' + ');
 const stat=(gear,key)=>scope.reduce((a,x)=>a+(Number(gearStats(gear,x)[key])||0),0);
 const old=s.gear;
 let rows=statRow(pal?'Total healing':'Total hit',score(old),score(g),pal?'':'%');
 for(const [key,label] of Object.entries(statFields())){
 const a=stat(old,key),b=stat(g,key);if(a||b)rows+=statRow(label,a,b)
 }
 const bonus=setChange(g);
 if(!pal){
 const power=gear=>stat(gear,'ap')+2*stat(gear,'str')+(['Main hand','Off hand'].includes(k)?setAP(gear):0);
 if(power(old)||power(g))rows+=statRow('AP incl. Str',power(old),power(g))
 }
 let msg=pal?'Static healing only. Check spell crit, mana and cooldowns before swapping.':score(g)<8?rounded(8-score(g))+' points below the 8% special hit target.':'The new set covers 8% special hit.';
 if(!pal&&['Legs','Hands'].includes(k)&&Math.abs(score(g)-score(old)-(stat(g,'hit')-stat(old,'hit')))>1)msg+=' Includes the change in the 2% Devilsaur set bonus.';
 return '<div class="pair">'+panel('Equipped',display(old))+panel('New loot',display(g))+'</div><table class="cmp"><thead><tr><th>Stat</th><th>Now</th><th>New</th><th>Change</th></tr></thead><tbody>'+rows+'</tbody></table><p class="tiny">'+esc(bonus)+(bonus?' ':'')+msg+' Item rows show the affected slots. Procs and enchants are excluded.</p>'
}
function blocked(t,k,g=s.gear){
 if(k==='Off hand'&&two(g))return 'Equip a one-handed main weapon first.';
 if(['Ring 1','Ring 2','Trinket 1','Trinket 2','Main hand','Off hand'].includes(k)&&slotNames().some(x=>x!==k&&clean(g[x][0])===clean(t.name)))return 'Already equipped in another slot. Select that slot or compare a different item.';
 return ''
}
function previewLoot(t,k,run=null,recent=false){
 pending={t,k,run,recent};const g=clone(s.gear);g[k]=asGear(t);
 const valid=slotNames().filter(x=>fits(t,x)),reason=blocked(t,k),old=findItem(s.gear[k][0]);
 let html='<h2>'+esc(t.name)+'</h2>'+(valid.length>1?'<label>Compare with<select onchange="previewLoot(pending.t,this.value,pending.run,pending.recent)">'+optionsFor(valid,k)+'</select></label>':'');
 if(run)html+=panel((pal?'Hushnourse':'Hush')+' · '+run.zone,run.boss+(run.note?' · '+run.note:''));
 const pick=priorities[k]?.ranked.find(a=>a.t.key===t.key);
 if(pick)html+=panel('Pre-raid · rank '+(priorities[k].ranked.indexOf(pick)+1),pick.source);
 if(t.tier)html+=tierGuide(t.tier.base.role,k);
 html+=infoFor(t,pick);html+=reason?panel(k,reason):comparison(g,k);
 if(!old&&!s.gear[k][2]&&s.gear[k][0]!=='Empty')html+='<p class="tiny">Only the primary stat is known for your current item.</p>';
 if(old?.note)html+=panel('Current effect',old.note);
 if(t.note)html+=panel('Loot effect',t.note);
 if(!reason&&norm(t.name)===norm(s.gear[k][0])&&!t.custom)html+='<p class="done">Already equipped</p>';
 html+='<div class="buttons">'+(!reason&&(norm(t.name)!==norm(s.gear[k][0])||t.custom)?btn('commitLoot()','Update gear','main'):'')+btn('customLoot(pending.t,pending.k)','Edit stats')+(recent?btn('recentLoot()','Back to loot'):run?btn('dismiss()','Back to dungeon'):btn('backToResults()','Other loot'))+'</div>';
 if(t.id)html+='<a class="noteLink" target="_blank" rel="noopener" href="https://www.wowhead.com/forever/item='+Number(t.id)+'">View item ↗</a>';
 show('Compare · '+k,html)
}
function applyItem(t,k){
 const old=T.findIndex(a=>a[3]&&clean(a[2])===clean(s.gear[k][0]));
 if(old!==-1&&!held(old))s.owned.push(old);
 s.gear[k]=asGear(t);
 const i=T.findIndex(a=>a[3]&&clean(a[2])===clean(t.name));
 if(i!==-1){if(!held(i))s.owned.push(i);s.later=s.later.filter(j=>j!==i)}
}
function commitLoot(){
 const {t,k}=pending;if(blocked(t,k))return;
 update(()=>applyItem(t,k),t.name+' equipped')
}
const profileSlug=()=>pal?'hushnourse-knod':'hush-knod';
function armory(){
 const url='https://worldofwarcraft.blizzard.com/en-us/forever/eu/armory/character/'+profileSlug();
 show('Import gear · '+(specName()),'<h2>Import equipped gear</h2><p>Open the character page, save it as HTML, then choose the file here. You can also paste item names or page source below.</p><a class="noteLink" href="'+url+'" target="_blank" rel="noopener noreferrer">Open '+(pal?'Hushnourse':'Hush')+' · EU Armory ↗</a><p><label>Armory HTML or gear JSON<input type="file" id="armoryFile" accept=".html,.htm,.json" onchange="readProfileFile(this)"></label></p><p class="tiny">Read on this device. No login or HAR needed. Review changes before saving. Unknown items stay unchanged. Enchants are excluded.</p><textarea id="paste" aria-label="Armory items" placeholder="One item per line"></textarea><div class="buttons">'+btn('reviewPaste()','Review changes','main')+btn('compareLoot()','Compare one item')+'</div>')
}
async function readProfileFile(input){
 const f=input.files?.[0];if(!f)return;
 if(f.size>8000000||!/\.(html?|json)$/i.test(f.name)){alert('Choose an Armory HTML or gear JSON file under 8 MB.');return}
 try{
  const value=await f.text();
  if(input!==$('armoryFile')||!pop.open)return;
  reviewPaste(value);
 }catch{alert('Could not read the file. Try the Armory page source.')}
}
function profileItems(raw){
 // Use only character identity, slot types and numeric item IDs. Never execute saved scripts.
 const marker=/\b(?:var|const|let)\s+characterProfileInitialState\s*=\s*/.exec(raw);
 if(!marker&&!/^\s*\{/.test(raw))return null;
 const fail=reason=>({out:[],unknown:[reason]});
 let p;
 try{
  const text=marker?raw.slice(marker.index+marker[0].length).split(/<\/script\s*>/i,1)[0].trim().replace(/;\s*$/,''):raw;
  const value=JSON.parse(text);p=value?.character||value;
 }catch{return fail('Could not read this profile. Use the original Armory HTML or a gear JSON export.')}
 if(!p?.gear||typeof p.gear!=='object')return fail('No equipped items found. Use the saved character page.');
 if(p.slug!==profileSlug()||(p.region&&String(p.region).toLowerCase()!=='eu'))return fail('Wrong character. Select the matching profile first.');
 const slots=new Map(Object.entries({HEAD:'Head',NECK:'Neck',SHOULDER:'Shoulders',BACK:'Back',CHEST:'Chest',WRIST:'Wrists',HANDS:'Hands',WAIST:'Waist',LEGS:'Legs',FEET:'Feet',FINGER_1:'Ring 1',FINGER_2:'Ring 2',TRINKET_1:'Trinket 1',TRINKET_2:'Trinket 2',MAIN_HAND:'Main hand',OFF_HAND:'Off hand',RANGED:pal?'Libram':'Ranged',RELIC:'Libram',RANGEDRIGHT:pal?'Libram':'Ranged'}));
 const used=new Set(),out=[],unknown=[];
 for(const a of Object.values(p.gear).slice(0,40)){
  const type=a?.slot?.type;
  if(type==='SHIRT'||type==='TABARD')continue;
  const k=slots.get(type),t=indexByRole[r].ids.get(a?.id);
  if(!k||!slotNames().includes(k)||!t||!fits(t,k)||used.has(k)){unknown.push((k||'Unknown slot')+' · '+(Number.isSafeInteger(a?.id)?a.id:'unrecognized item'));continue}
  used.add(k);out.push({t,k})
 }
 return {out,unknown}
}
function parsePaste(raw){
 const profile=profileItems(raw);if(profile)return profile;
 const names=[...raw.matchAll(/CharacterProfile-itemName[^>]*>([^<]{1,160})</gi)].map(m=>m[1].replace(/&#0?39;|&apos;/g,"'").replace(/&amp;/g,'&'));
 const list=names.length?names:raw.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!/^(?:\d+|Enchanted:.*)$/i.test(x));
 const used=new Set(),out=[],unknown=[];
 for(const n of list.slice(0,100)){
 const t=indexByRole[r].ids.get(lookupId(n))||findItem(plain(n));
 if(!t){unknown.push(n.slice(0,90));continue}
 const opts=slotNames().filter(k=>fits(t,k)&&!used.has(k));
 const k=opts.find(k=>clean(s.gear[k][0])===clean(t.name))||opts.find(k=>k===t.slot)||opts[0];
 if(!k){unknown.push(n);continue}used.add(k);out.push({t,k})
 }
 return {out,unknown}
}
function reviewPaste(raw=$('paste').value){
 const {out,unknown}=parsePaste(raw);staged=out.filter(({t,k})=>clean(s.gear[k][0])!==clean(t.name));
 show('Review import','<h2>'+staged.length+' changes</h2><p>'+out.length+' items matched. Check which replacements to apply.</p>'+staged.map(({t,k},i)=>'<label class="checkline"><input type="checkbox" checked id="use'+i+'"><span>'+esc(t.name)+(t.origin?.includes("estimate")?" ~":"")+'<span class="tiny">'+k+' · replaces '+esc(s.gear[k][0])+'</span></span></label>').join('')+(unknown.length?panel('Skipped · use Custom for new drops',unknown.join(' · ')):'')+'<div class="buttons">'+(staged.length?btn('commitPaste()','Update gear','main'):'')+btn('armory()','Paste again')+'</div>')
}
function commitPaste(){
 const list=staged.filter((_,i)=>$('use'+i).checked);if(!list.length)return dismiss();
 let g=clone(s.gear);for(const {k,t} of list)g[k]=asGear(t);
 for(const {k,t} of list){const msg=blocked(t,k,g);if(msg)return alert(msg)}
 update(()=>list.forEach(({k,t})=>applyItem(t,k)),'Updated '+list.length+' slots')
}
