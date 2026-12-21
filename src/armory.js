let viewingGear=true;
const iconPaths={
 Head:'M5 18V10a7 7 0 0 1 14 0v8l-5 3v-8l5-3M5 10l5 3v8zM12 3v7',
 Neck:'M3 4q2 8 9 10 7-2 9-10M12 14l-3 3 3 4 3-4z',
 Shoulders:'M2 14l3-7 5-2 2 4 2-4 5 2 3 7-6 3-4-5-4 5zM4 13l4 1 2-4m4 0 2 4 4-1',
 Back:'M8 3h8l2 5 3 12-9 1-9-1L6 8zM8 3l4 5 4-5M10 12l-2 8m6-8 2 8',
 Chest:'M8 3l4 3 4-3 5 3-3 6-1 8-5 2-5-2-1-8-3-6zM6 11l6 3 6-3M12 6v8',
 Wrists:'M4 8l12-5 4 13-12 5zM5 11l12-5M7 18l12-5M11 12l2-1 1 2-2 1z',
 Hands:'M7 21l-1-6-4-6 3-1 3 3V4h3v6-8h3v8-6h3v7-5h3v8l-3 7zM7 17h10',
 Waist:'M2 8h6v9H2zm14 0h6v9h-6zM8 6h8v13H8zM10 12h4',
 Legs:'M6 3h12l2 18h-6L12 9l-2 12H4zM6 6h12',
 Feet:'M7 3h11l-2 11 5 3v4H4v-5l4-3zM7 7h10M4 18h17M8 13h8',
 Ring:'M8 8a7 7 0 1 0 8 0M6 6l3-3h6l3 3-6 6zM6 6h12',
 Trinket:'M12 2l8 6-2 9-6 5-6-5-2-9zM8 10l4-4 4 4-4 7z',
 'Main hand':'M8 13L16 3l5-1-1 5-10 9M5 10l9 9M3 21l6-6M2 18l4 4',
 'Off hand':'M12 2l8 3v7q0 6-8 10-8-4-8-10V5zM12 3v18M5 9h14',
 Ranged:'M4 4q17-1 16 16L4 4zm0 16L19 5m-6 0h6v6',
 Libram:'M5 4l13-2v16L5 21q-2-1 0-4l13-3M4 5v13m5-9 5-1m-2-2v5'
};
function glyph(k){
 return '<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+iconPaths[k.replace(/ [12]$/,'')]+'"/></svg>'
}
function crest(){
 const mark=pal?'<path fill="#b5f9ef" d="M66 31h12v17h14v11H78v23H66V59H52V48h14z"/>':'<g stroke="#ffce91" stroke-width="5" stroke-linecap="round"><path d="M48 36l47 47M96 36L49 83M40 43l9-10 10 3M85 36l10-3 9 10M40 72l18 16M104 72L86 88"/></g>';
 return '<svg class="crest" viewBox="0 0 144 128" aria-hidden="true"><circle cx="72" cy="61" r="52" stroke="currentColor" stroke-opacity=".32" fill="none" stroke-dasharray="1 4"/><path fill="currentColor" opacity=".55" d="M6 34l39 14 3 12-30-10zm10 24 32 9 6 12-26-8zm15 22 24 6 7 13-16-6zM138 34L99 48l-3 12 30-10zm-10 24-32 9-6 12 26-8zm-15 22-24 6-7 13 16-6z"/><path fill="#131b20" stroke="currentColor" stroke-width="2" d="M72 12l34 13v36q0 27-34 51Q38 88 38 61V25z"/><path stroke="currentColor" fill="currentColor" fill-opacity=".09" d="M72 19l28 11v31q0 24-28 43Q44 85 44 61V30z"/>'+mark+'</svg>'
}
function gearButton(k){
 const a=equipped(s.gear,k),t=record(a),name=a[0]+(a[2]?.estimate?' ~':'');
 return '<button class="gearTile q'+(t?.quality||0)+'" onclick="chooseSlot('+slotNames().indexOf(k)+')"><span class="ico">'+glyph(k)+'</span><span class="gearText"><small>'+esc(k)+' · '+priorities[k].label+'</small><span>'+esc(name)+'</span></span></button>'
}
function record(a){return (a[2]?.id&&indexByRole[r].ids.get(a[2].id))||findItem(a[0])}
function renderArmory(){
 rankSlots();
 const keys=slotNames(),stat=a=>keys.reduce((v,k)=>v+Number(gearStats(s.gear,k)[a]||0),0);
 const attributes=pal?[['Healing','+'+score()],['Intellect',stat('int')],['MP5',stat('mp5')+setStats(s.gear).mp5]]:[['Special hit',score()+'%'],['Strength',stat('str')+setStats(s.gear).str],['Agility',stat('agi')]];
 const extras=keys.filter(k=>equipped(s.gear,k)[2]?.estimate).length;
 $('armoryGrid').innerHTML='<div class="rail">'+['Head','Neck','Shoulders','Back','Chest','Wrists','Hands'].map(gearButton).join('')+'</div><div class="identity">'+crest()+'<h2>'+(pal?'Hushnourse':'Hush')+'</h2><small>60 · '+(specName())+'</small><div class="attrs">'+attributes.map(([a,b])=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>').join('')+'</div><div class="tiny">Gear only'+(extras?' · '+extras+' estimated':'')+'</div></div><div class="rail right">'+['Waist','Legs','Feet','Ring 1','Ring 2','Trinket 1','Trinket 2'].map(gearButton).join('')+'</div><div class="weapons">'+['Main hand','Off hand',pal?'Libram':'Ranged'].map(gearButton).join('')+'</div>';
 $('sheet').hidden=viewingGear!==true;$('plan').hidden=viewingGear!==false;
 $('dungeons').hidden=viewingGear!=='dungeons';
 if(viewingGear==='dungeons')renderDungeon();
 for(const [id,view] of [['showGear',true],['showPlan',false],['showDungeons','dungeons']]){
 const active=view===viewingGear;$(id).className=active?'on':'';$(id).setAttribute('aria-pressed',String(active))
 }
 dbLabel()
}
function setView(b){viewingGear=b;syncDungeonLink();renderArmory()}
function chooseSlot(j){const k=slotNames()[j];if(two(s.gear)&&k==='Off hand'){
 show('Off hand','<h2>Two-handed weapon equipped</h2><p>Your previous off-hand stays saved. Equip a one-handed weapon to use it again.</p>'+slotRecommendations(k)+btn('chooseSlot('+slotNames().indexOf('Main hand')+')','Choose main hand','main'));return
 }openPicker(k,'')}
function listFor(q,k=''){
 const query=clean(plain(q)).replace(/^mira(?:h|s|hs)?song$/,'mirahssong'),id=lookupId(q);
 const result=indexByRole[r].items.filter(t=>(!k||fits(t,k))&&(!query||t.key.includes(query)||id&&id===t.id||t.where.includes(query)));
 if(query)result.sort((a,b)=>Number(b.key===query||b.id===id)-Number(a.key===query||a.id===id));
 return result
}
let currentSlot='',seenResults=[],limit=36,priorQuery='',priorSort='',priorQuality=0;
function openPicker(k,q='',back=false){
 currentSlot=k;pending=null;
 const slot=k?'<span class="equippedLabel">'+glyph(k)+'<span><small>'+esc(k)+' · equipped</small><br>'+esc(s.gear[k][0])+'</span></span>':'<h2>Find a drop</h2>';
 const actions=k?btn('editor('+slotNames().indexOf(k)+')','Edit slot')+btn('clearSlot()','Unequip'):'';
 show('Equipment · '+(specName()),slot+'<div class="lootInput"><input type="search" aria-label="Search items" id="dbQuery" value="'+esc(q)+'" placeholder="Item, boss, dungeon, link or ID" autocomplete="off" oninput="filterItems()" onkeydown="if(event.key===\'Enter\')firstResult()">'+btn('customLoot(null,currentSlot||null)','Custom')+'</div><div class="pickerFilters"><select aria-label="Item quality" id="quality" onchange="filterItems()"><option value="0">All qualities</option><option value="3">Rare and up</option><option value="4">Epic and up</option></select><select id="sort" aria-label="Order items" onchange="filterItems()"><option value="">Plan first</option><option value="level">Item level</option>'+(pal?'<option value="heal">Healing</option><option value="mp5">MP5</option><option value="int">Intellect</option>':'<option value="hit">Hit</option><option value="ap">AP with Strength</option><option value="agi">Agility</option><option value="dps">Weapon DPS</option>')+'</select></div><div class="tiny" id="found"></div><div id="hits"></div><div class="buttons">'+actions+btn('dismiss()','Close')+'</div>');
 $('quality').value=back?String(priorQuality):'0';$('sort').value=back?priorSort:'';filterItems();
 if(!k)$('dbQuery').focus({preventScroll:true})
}
function clearSlot(){
 const k=currentSlot;if(!k||!confirm('Unequip '+s.gear[k][0]+' in this tracker?'))return;
 update(()=>applyItem({name:'Empty',slot:k,stats:{}},k),k+' cleared')
}
function shortStats(t){
 const keys=pal?{heal:'heal',int:'Int',mp5:'MP5',critPct:'% crit',spi:'Spi'}:{hit:'% hit',str:'Str',ap:'AP',agi:'Agi',critPct:'% crit',dps:'DPS'};
 return Object.entries(keys).filter(([a])=>t.stats[a]).map(([a,b])=>'+'+t.stats[a]+(b.startsWith('%')?'':' ')+b).join(' · ')
}
function filterItems(more=false){
 if(!more)limit=36;else limit+=60;
 const q=priorQuery=$('dbQuery').value,sort=priorSort=$('sort').value,qual=priorQuality=Number($('quality').value);
 const rank=t=>sort==='level'?t.level||0:sort==='ap'?(t.stats.ap||0)+2*(t.stats.str||0):sort?t.stats[sort]||0:(t.origin==='Tracker'?10000+(T.some(a=>a[3]&&clean(a[2])===t.key)?500:0):0)+(t.level||0);
 seenResults=listFor(q,currentSlot).filter(t=>t.quality>=qual);
 if(!q||sort)seenResults.sort((a,b)=>rank(b)-rank(a)||(b.quality-a.quality));
 $('found').textContent=seenResults.length.toLocaleString('en-US')+' matches · ~ estimated · compare before equipping';
 const scroll=$('hits').scrollTop;
 $('hits').innerHTML=seenResults.slice(0,limit).map((t,j)=>{
 const detail=[currentSlot?t.type||t.slot:t.slot.replace(/ [12]$/,''),t.level?'iLvl '+t.level:'',shortStats(t)||(!t.note?'Check stats':'Effect')].filter(Boolean).join(' · ');
 return '<button class="result q'+t.quality+'" onclick="selectDrop('+j+')"><span><span class="lootName">'+esc(t.name)+'</span><span class="lootMeta">'+esc((t.origin.includes('estimate')?'~ ':'')+detail)+'</span>'+(t.tier?'<span class="lootMeta">'+esc(t.source)+'</span>':'')+'</span><span class="rarity">'+esc(tiers[t.quality]||'Gear')+' ›</span></button>'
 }).join('')+(seenResults.length>limit?btn('filterItems(true)','More items'):'')||'<p>No match. Try a shorter name or choose Custom.</p>';
 if(currentSlot&&!q&&!sort&&!qual)$('hits').innerHTML=slotRecommendations(currentSlot)+$('hits').innerHTML;
 $('hits').scrollTop=more?scroll:0
}
function selectDrop(j){const t=seenResults[j];if(t)previewLoot(t,currentSlot||t.slot)}
function backToResults(){openPicker(currentSlot,priorQuery,true)}
function infoFor(t,pick){
 let msg=t.origin==='Local estimate'?'Estimated static stats from the Forever client. Some effects and DPS may be missing.':t.origin==='Classic estimate'?'Classic fallback. Verify stats against the Forever tooltip.':t.origin==='Forever KB'?'Community database. Verify random bonuses and special effects.':'';
 if(t.origin!=='Tracker'&&!Object.keys(t.stats).length)msg='No static stats recorded. Use Edit stats to enter the tooltip values before comparing.';
 const meta=[tiers[t.quality],t.type,t.level?'Item level '+t.level:'',t.req?'Requires '+t.req:'',t.two?'Two-handed':''].filter(Boolean).join(' · ');
 return (meta?'<div class="tiny">'+esc(meta)+'</div>':'')+(t.source&&!(pick&&t.tier?.upgrade)?'<p class="tiny">'+esc(t.source)+'</p>':'')+(msg?'<p class="tiny estimate">'+esc(msg)+'</p>':'')
}

