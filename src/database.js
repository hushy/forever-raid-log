// Public item metadata only. Character loadouts never leave this browser.
const embedded=/*EQUIPMENT*/;
const apiURL='https://gblaku.github.io/wow-forever-kb/api/items.json';
const tiers=['Poor','Common','Uncommon','Rare','Epic','Legendary','Artifact'];
const presets={fury:catalog.fury.slice(),holy:catalog.holy.slice()};
const indexByRole={};
let dbStatus='Offline catalog',dbSize=embedded.length,refreshing=false;
function itemKey(v){return String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function kbItem(x){
 if(!x||!Number.isInteger(x.id)||x.id<1||typeof x.name!=='string'||x.name.length>150||x.required_level>60)return null;
 const loc=itemKey(x.slot),sub=itemKey(x.subclass);
 const slot=({head:'Head',neck:'Neck',shoulder:'Shoulders',shoulders:'Shoulders',back:'Back',cloak:'Back',chest:'Chest',robe:'Chest',wrist:'Wrists',wrists:'Wrists',hands:'Hands',waist:'Waist',legs:'Legs',feet:'Feet',finger:'Ring 1',ring:'Ring 1',trinket:'Trinket 1',mainhand:'Main hand',onehand:'Main hand',twohand:'Main hand',offhand:'Off hand',shield:'Off hand',heldinoffhand:'Off hand',holdable:'Off hand',ranged:'Ranged',rangedright:'Ranged',thrown:'Ranged',relic:'Libram',libram:'Libram'})[loc];
 if(typeof slot!=='string'||['wand','totem','idol','sigil','fishingpole'].includes(sub)||slot==='Libram'&&sub!=='libram')return null;
 const stats={};for(const [field,key] of Object.entries({agility:'agi',strength:'str',stamina:'sta',intellect:'int',spirit:'spi',attack_power:'ap',mp5:'mp5',dps:'dps',speed:'speed'}))if(Number.isFinite(x[field])&&x[field])stats[key]=x[field];
 if(Number(x.healing)||Number(x.spell_power))stats.heal=Number(x.healing)||Number(x.spell_power);
 if(Number.isFinite(x.hit)&&x.hit)stats.hit=Math.round(Number(x.hit))/10;
 if(Number.isFinite(x.crit)&&x.crit)stats.critPct=Math.round(Number(x.crit)*100/14)/100;
 const fx=String(x.effects||'').slice(0,480);
 const hit=fx.match(/(?:chance to hit|hit chance) by (\d+(?:\.\d+)?)%/i);
 if(hit&&!stats.hit)stats.hit=Number(hit[1]);
 return {name:x.name,id:x.id,slot,level:+x.item_level||0,req:+x.required_level||0,quality:+x.quality||0,type:String(x.subclass||x.item_class||'').slice(0,55),mask:+x.class_mask||0,one:loc==='onehand',two:loc==='twohand',stats,note:fx,source:String(x.source_summary||'').slice(0,220),origin:x.estimated?'Classic estimate':'Forever KB'}
}
function usable(t,role){
 const holy=role==='holy';
 if(t.mask>0&&!(t.mask&(holy?2:1)))return false;
 if(holy&&(t.slot==='Ranged'||/dagger|fist|staff|bow|gun|thrown|warglaive/i.test(t.type)))return false;
 if(holy&&t.slot==='Off hand'&&/sword|mace|axe/i.test(t.type))return false;
 if(!holy&&t.slot==='Libram')return false;
 return true
}
function rebuild(extra=[]){
 const all=new Map();
 for(const [id,name,slot,type,quality,level,req,mask,loc,stats,source] of embedded){
 all.set(id,{id,name,slot,type,quality,level,req,mask,one:loc===13,two:loc===17,stats,source,origin:'Local estimate'})
 }
 for(const x of extra){
 const t=kbItem(x);if(!t)continue;
 const old=all.get(t.id);
 if(old&&t.origin==='Classic estimate')continue;
 if(old){t.source=t.source||old.source;t.mask=t.mask||old.mask;t.stats={...old.stats,...t.stats}}
 all.set(t.id,t)
 }
 dbSize=all.size;
 for(const role of ['fury','holy']){
 const rows=[...all.values()].filter(t=>usable(t,role));
 const byName=new Map(rows.map(t=>[itemKey(t.name),t]));
 const curated=presets[role].map(p=>{
 const other=(p.id&&all.get(p.id))||byName.get(itemKey(p.name));
 return {...other,...p,id:p.id||other?.id||null,quality:p.quality??other?.quality??3,origin:'Tracker',two:p.two??(other?.two||p.name==='Hammer of the Grand Crusader'),stats:{...other?.stats,...p.stats},note:p.note||other?.note||''}
 });
 const names=new Set(curated.map(t=>itemKey(t.name))),ids=new Set(curated.map(t=>t.id));
 const merged=[...curated,...rows.filter(t=>!ids.has(t.id)&&!names.has(itemKey(t.name)))].filter(t=>t.name!=='Empty');
 const map=new Map();
 for(const t of merged){const k=itemKey(t.name);t.key=k;tagTier(t);
   t.where=itemKey(t.source)+(t.tier?itemKey('Tier '+(t.tier.upgrade?'0.5':'0')+' '+(t.tier.base.drop.includes('UBRS')?'Upper Blackrock Spire':t.tier.base.drop.includes('LBRS')?'Lower Blackrock Spire':'')):'');if(!map.has(k))map.set(k,t)}
 indexByRole[role]={items:merged,names:map,ids:new Map(merged.filter(t=>t.id).map(t=>[t.id,t]))}
 }
}
rebuild();
function dbLabel(){
 const el=$('dbState');if(el)el.textContent=dbSize.toLocaleString('en-US')+' items · '+dbStatus;
}
async function refreshDB(manual=false){
 if(refreshing)return;
 refreshing=true;
 let cache=null;
 try{
 try{cache=await caches.open('forever-gear-v1')}catch{}
 const cached=cache&&!manual?await cache.match(apiURL):null;
 dbStatus=cached?'Reading cache':'Downloading update…';dbLabel();
 const response=cached||await fetch(apiURL,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error('HTTP '+response.status);
 const copy=cache&&!cached?response.clone():null, items=await response.json();
 if(!Array.isArray(items)||items.filter(x=>x?.slot&&x?.name&&Number.isInteger(x.id)).length<1000)throw Error('Unexpected catalog');
 rebuild(items);
 dbStatus=cached?'Cached + local':'Updated + local';
 if(copy)try{await cache.put(apiURL,copy)}catch{dbStatus='Updated for this session'}
 if(manual)toast('Item database refreshed')
 }catch{dbStatus=dbSize===embedded.length?'Offline catalog':'Saved catalog';if(manual)toast('Download unavailable. Kept the saved catalog.')}
 finally{refreshing=false;dbLabel();if($('armoryGrid'))renderArmory();if(pop.open&&$('dbQuery'))filterItems()}
}
function databaseInfo(){
 show('Item database','<h2>'+dbSize.toLocaleString('en-US')+' equipment records</h2><p>'+esc(dbStatus)+'. '+indexByRole[r].items.length.toLocaleString('en-US')+' searchable entries for this character including tracker items.</p>'+panel('Offline catalog','6,076 records from Forever client equipment and dungeon drops, December 19. Local stats are estimated from item budgets. Procs, weapon DPS, random suffixes and some bonuses can be missing. Check the tooltip before equipping.')+panel('Online update','On first use the app requests the public Forever KB dataset. Available equipment is merged and cached here. Classic estimates are labeled separately. No character data is sent.')+'<p class="tiny">Sources include the local Forever item cache, Forever Dungeon Journal and <a target="_blank" rel="noopener" href="https://github.com/gBlaku/wow-forever-kb">gBlaku’s WoW Forever KB</a>. <a href="'+apiURL+'" target="_blank" rel="noopener">View JSON</a></p><p class="tiny"><a download="Forever-Armory.html" href="./index.html">Download offline app</a> · Includes both starting sets and the local catalog. Progress stays in this browser.</p><div class="buttons">'+btn('dismiss();refreshDB(true)','Refresh database','main')+btn('dismiss()','Close')+'</div>')
}
