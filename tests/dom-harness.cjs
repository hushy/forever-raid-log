/* Node-only local HTML smoke harness. Models DOM events and storage, not layout. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'../dist');
const VOID=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const decode=s=>String(s).replace(/&(#\d+|#x[0-9a-f]+|amp|lt|gt|quot|apos);/gi,(_,m)=>m[0]==='#'?String.fromCodePoint(m[1].toLowerCase()==='x'?parseInt(m.slice(2),16):parseInt(m.slice(1),10)):({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[m]||''));
function camel(k){return k.replace(/-([a-z])/g,(_,x)=>x.toUpperCase())}
class E{
 constructor(t,txt=''){this.tagName=t;this._txt=txt;this.children=[];this.attrs={};this.listeners={};this.dataset={};this.className='';this.hidden=false;this.value='';this.style={};this.scrollTop=0;this.offsetTop=0;this.offsetHeight=10;this.clientHeight=200;this.classList={
 add:(...n)=>this.className=[...new Set([...this.className.split(/\s+/).filter(Boolean),...n])].join(' '),
 remove:(...n)=>this.className=this.className.split(/\s+/).filter(k=>!n.includes(k)).join(' '),
 contains:n=>this.className.split(/\s+/).includes(n),
 toggle:(n,v)=>{const on=v===undefined?!this.classList.contains(n):!!v;if(on)this.classList.add(n);else this.classList.remove(n);return on}
 };}
 get isConnected(){return this.tagName==='document'||!!this.parent?.isConnected}
 set textContent(v){this._txt=String(v);this.children=[]}get textContent(){return this._txt+this.children.map(e=>e.textContent).join(' ')}
 set innerHTML(v){this._inner=String(v);this._txt='';this.children=[];parseFragment(String(v),this)}get innerHTML(){return this._inner||''}
 setAttribute(n,v){v=String(v);this.attrs[n]=v;if(n==='id')this.id=v;if(n==='class')this.className=v;if(n==='value')this.value=v;if(n==='href')this.href=v;if(n==='src')this.src=v;if(n==='type')this.type=v;if(n==='hidden')this.hidden=true;if(n==='checked')this.checked=true;if(n==='disabled')this.disabled=true;if(n==='open')this.open=true;if(n.startsWith('data-'))this.dataset[camel(n.slice(5))]=v}
 getAttribute(n){return Object.hasOwn(this.attrs,n)?this.attrs[n]:null}
 hasAttribute(n){return Object.hasOwn(this.attrs,n)}
 removeAttribute(n){delete this.attrs[n];if(n==='hidden')this.hidden=false;if(n==='checked')this.checked=false;if(n==='disabled')this.disabled=false;if(n==='open')this.open=false}
 append(...es){for(let e of es){if(typeof e==='string')e=new E('#text',e);this.children.push(e);e.parent=this;if(e.tagName==='iframe'&&e.srcdoc&&iframeLoader)e.contentWindow=iframeLoader(e.srcdoc).ctx;}}
 appendChild(e){this.append(e);return e}
 replaceChildren(...es){this.children.forEach(e=>e.parent=null);this.children=[];this._txt='';this.append(...es)}
 before(e){const i=this.parent.children.indexOf(this);this.parent.children.splice(i,0,e);e.parent=this.parent}
 after(e){const i=this.parent.children.indexOf(this);this.parent.children.splice(i+1,0,e);e.parent=this.parent}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}}
 addEventListener(n,cb){(this.listeners[n]??=[]).push(cb)}
 fire(n,e={}){const event={target:this,preventDefault(){this.defaultPrevented=true},stopPropagation(){this.stop=true},...e};for(let cur=this;cur;cur=cur.parent){for(const cb of cur.listeners[n]||[])cb(event);if(event.stop)break}return event}
 matches(s){
  s=s.trim();
  if(s.includes(','))return s.split(',').some(p=>this.matches(p));
  const terms=s.match(/(?:\[[^\]]*\]|[^\s])+/g)||[];
  if(terms.length>1){const part=terms.pop();if(!this.matches(part))return false;return !!this.parent?.closest(terms.join(' '))}
  for(const expr of s.matchAll(/\[([^=\]]+)(?:=['"]?([^'"\]]*)['"]?)?\]/g)){const attr=expr[1];if(!this.hasAttribute(attr)||(expr[2]!==undefined&&this.attrs[attr]!==expr[2]))return false;}
  s=s.replace(/\[[^\]]*\]/g,'');
  const id=s.match(/#([\w-]+)/);if(id&&this.id!==id[1])return false;
  for(const c of s.matchAll(/\.([\w-]+)/g))if(!this.classList.contains(c[1]))return false;
  const tag=s.match(/^[\w-]+/);if(tag&&this.tagName!==tag[0])return false;return true;
 }
 querySelectorAll(s){return this.children.flatMap(e=>[...(e.tagName!=='#text'&&e.matches(s)?[e]:[]),...e.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 closest(s){return this.matches(s)?this:this.parent?.closest(s)}
 contains(e){return this===e||this.children.some(n=>n.contains(e))}
 getBoundingClientRect(){return {top:10,height:10}}
 click(){this.fire('click')}focus(){}select(){}scrollIntoView(){}showModal(){this.open=true}close(){this.open=false}
 cloneNode(deep=false){const e=new E(this.tagName,this._txt);Object.assign(e,{attrs:{...this.attrs},dataset:{...this.dataset},id:this.id,hidden:this.hidden,checked:this.checked,className:this.className,value:this.value});if(deep)e.append(...this.children.map(c=>c.cloneNode(true)));return e}
 get outerHTML(){if(this.tagName==='#text')return this._txt;const attrs=Object.entries(this.attrs).map(([k,v])=>' '+k+'="'+v.replace(/"/g,'&quot;')+'"').join('');return '<'+this.tagName+attrs+'>'+this._txt+this.children.map(e=>e.outerHTML).join('')+'</'+this.tagName+'>'}
}
function parseFragment(html,host){
 const stack=[host];
 // Local HTML with quoted data URLs and inline data attributes. Script/style contents
 // parsed separately by boot(), never as fragments.
 for(const tok of html.matchAll(/<!--[\s\S]*?-->|<\/?[a-zA-Z][\w-]*(?:[^"'<>]|"[^"]*"|'[^']*')*>|[^<]+|</g)){
  const t=tok[0];if(t.startsWith('<!--'))continue;
  const end=t.match(/^<\/([\w-]+)/);
  if(end){const idx=stack.findLastIndex(e=>e.tagName===end[1].toLowerCase());if(idx>0)stack.length=idx;continue;}
  const tag=t.match(/^<([\w-]+)/);if(!tag){stack.at(-1).append(new E('#text',decode(t)));continue;}
  const e=new E(tag[1].toLowerCase());
  for(const a of t.slice(tag[0].length,-1).matchAll(/([^\s"'<>=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))e.setAttribute(a[1],decode(a[2]??a[3]??a[4]??''));
  stack.at(-1).append(e);if(!VOID.has(e.tagName)&&!t.endsWith('/>'))stack.push(e);
 }
}
const shared=new Map();let iframeLoader=null,downloadBlob=null;
function boot(f,pathname='/',raw=null){
 const html=raw??fs.readFileSync(f,'utf8'),doc=new E('document');
 doc.createElement=t=>new E(t);doc.createTextNode=t=>new E('#text',t);doc.getElementById=id=>doc.querySelector('#'+id);
 const scripts=[];
 let markup=html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi,(all,attrs,src)=>{scripts.push({attrs,src});return '<script'+attrs+'></script>'}).replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'');
 parseFragment(markup,doc);doc.body=doc.querySelector('body');doc.documentElement=doc.querySelector('html');doc.head=doc.querySelector('head');doc.readyState='complete';
 const scriptEls=doc.querySelectorAll('script');
 scripts.forEach((s,i)=>scriptEls[i].textContent=s.src);
 const storage={getItem:k=>shared.get(String(k))??null,setItem:(k,v)=>shared.set(String(k),String(v)),removeItem:k=>shared.delete(String(k))};
 let href='https://example.invalid'+pathname;
 const loc={get href(){return href},set href(v){href=new URL(v,href).href},get origin(){return new URL(href).origin},get pathname(){return new URL(href).pathname},get hash(){return new URL(href).hash},set hash(v){let u=new URL(href);u.hash=v;href=u.href;},get search(){return new URL(href).search},assign(v){this.href=v},replace(v){this.href=v},reload(){}};
 const winEvents={}; class TestURL extends URL {static createObjectURL(blob){downloadBlob=blob;return 'blob:test'} static revokeObjectURL(){}};const ctx=vm.createContext({document:doc,console,URL:TestURL,Blob,URLSearchParams,localStorage:new Proxy(storage,{ownKeys:()=>[...shared.keys()],getOwnPropertyDescriptor:()=>({configurable:true,enumerable:true})}),sessionStorage:storage,location:loc,history:{replaceState(a,b,u){if(u)loc.href=u},pushState(a,b,u){if(u)loc.href=u}},navigator:{clipboard:{writeText:async()=>{}}},setTimeout,clearTimeout,requestAnimationFrame:cb=>cb(),scrollTo(){},scrollBy(){},addEventListener(n,cb){(winEvents[n]??=[]).push(cb)},innerWidth:1000});
 ctx.window=ctx;ctx.self=ctx;doc.defaultView=ctx;
 for (const {attrs,src} of scripts.filter(s=>!s.attrs.includes('application/json'))){const file=attrs.match(/src="([^"]+)"/);vm.runInContext(file?fs.readFileSync(path.join(ROOT,file[1]),'utf8'):src,ctx,{filename:f+' '+attrs});}
 doc.fire('DOMContentLoaded');for(const cb of winEvents.load||[])cb();
 return {ctx,doc,loc,storage,winEvents,eval:s=>vm.runInContext(s,ctx),find:s=>doc.querySelector(s),all:s=>doc.querySelectorAll(s)};
}
function click(p,sel){const el=typeof sel==='string'?p.find(sel):sel;assert.ok(el,'Missing target: '+sel);el.fire('click');return el}
function change(p,sel,value){const el=typeof sel==='string'?p.find(sel):sel;assert.ok(el,'Missing target: '+sel);if(typeof value==='boolean')el.checked=value;else el.value=value;el.fire('change');return el}
function persisted(spec,id){const key={holy:'forever-paladin-Holy-v1',ret:'forever-paladin-Retribution-v1',war:'warrior-protection-tracker-v1'}[spec];return JSON.parse(shared.get(key)||'{}')[id]}
function child(shell){
 const f=shell.find('#active-role');assert.ok(f);assert.ok(f.contentWindow);
 const c=f.contentWindow,d=c.document;return {ctx:c,doc:d,find:s=>d.querySelector(s),all:s=>d.querySelectorAll(s),eval:s=>vm.runInContext(s,c)};
}


module.exports={boot,shared,click,change,child,ROOT,setIframeLoader:f=>iframeLoader=f};
