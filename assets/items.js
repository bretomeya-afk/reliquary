// Project RELIQUARY: Item Encyclopedia, shared by the main page (index.html) and the starmap (starmap.html).
// Open it with ReliquaryItems.open(). To add items, add entries to ITEMS below; to add a category or subcategory,
// add it to CATEGORIES (each item names its category and subcategory by key).
(function(){
'use strict';
if(window.ReliquaryItems)return;
const CATEGORIES=[
 {key:'raw',name:'Raw Materials',desc:'Unprocessed resources gathered from planets, moons, asteroids and gas giants, traded by the tonne and refined into everything else.',
  subs:[{key:'mineral',name:'Mineral'},{key:'organic',name:'Organic'},{key:'chemical',name:'Chemical'},{key:'digital',name:'Digital'}]}
];
// scarcity: Abundant, Plentiful, Limited, Scarce or Exotic (see SCARCITY). value: typical price per unit in credits (CR).
const ITEMS=[
 {id:'iron',cat:'raw',sub:'mineral',name:'Iron',scarcity:'Abundant',value:12,unit:'tonne',source:'Rocky planets, moons and metallic asteroids',
  uses:'Steel, hull plating, station frames, heavy machinery',desc:'The most widely mined metal in settled space. Nearly every rocky body holds some, and most industrial supply chains start with it.'},
];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SCARCITY=[ // lowest to highest; hovering an item's scarcity shows this chart
 {name:'Abundant',color:'#f2f6fa',desc:'Found almost everywhere'},
 {name:'Plentiful',color:'#6fe08f',desc:'Common in many systems'},
 {name:'Limited',color:'#6fb2ff',desc:'Found in only some systems'},
 {name:'Scarce',color:'#ff6464',desc:'Rare and hard to source'},
 {name:'Exotic',color:'#ff8fd6',desc:'Extremely rare, few known sources'}];
const SC_COL=n=>(SCARCITY.find(x=>x.name===n)||{}).color||'#9fb3c4';
const scTag=(n,f)=>`<span class="rqi-sc" data-scar${f?' tabindex="0"':''} style="color:${SC_COL(n)}">${esc(n)}</span>`;
const ICON={mineral:'<path d="M12 3 4 9l3 11h10l3-11Z"/><path d="M4 9h16M9 9l3 11 3-11"/>',organic:'<path d="M12 21V10"/><path d="M12 14c-5 0-7-4-7-8 4 0 7 2 7 8Zm0-3c4 0 7-3 7-7-4 0-7 2-7 7Z"/>',chemical:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7 15h10"/>',digital:'<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 10h4v4h-4zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>'};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICON[k]||ICON.mineral}</svg>`;
let root=null,state={cat:'raw',sub:'',q:'',sel:null},lastFocus=null;
function build(){
 const css=document.createElement('style');css.textContent=`
#rq-items{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(0,6,14,.72);backdrop-filter:blur(3px);font-family:'Segoe UI',Arial,sans-serif;color:#dcefff}
#rq-items[hidden]{display:none}
.rqi-win{position:relative;display:grid;grid-template-columns:210px minmax(0,1fr) 340px;grid-template-rows:auto minmax(0,1fr);width:min(1180px,calc(100vw - 32px));height:min(760px,calc(100vh - 32px));border:1px solid rgba(152,220,255,.45);border-radius:8px;background:linear-gradient(180deg,rgba(6,26,44,.97),rgba(2,12,24,.97));box-shadow:0 0 0 1px rgba(0,0,0,.5),0 0 40px rgba(80,180,255,.18),0 20px 60px rgba(0,0,0,.6);overflow:hidden}
.rqi-win:before{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(152,220,255,.035) 0 1px,transparent 1px 3px)}
.rqi-head{grid-column:1/-1;display:flex;align-items:center;gap:14px;padding:12px 16px;border-bottom:1px solid rgba(152,220,255,.25)}
.rqi-head h2{margin:0;font-size:17px;letter-spacing:.22em;text-transform:uppercase;color:#d8f2ff;text-shadow:0 0 10px rgba(120,210,255,.45)}
.rqi-head small{display:block;font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:#7fb6d8}
.rqi-search{flex:1;max-width:360px;margin-left:auto}.rqi-search input{width:100%;box-sizing:border-box;padding:7px 10px;border:1px solid rgba(152,220,255,.35);border-radius:4px;background:rgba(0,10,20,.85);color:inherit;font:inherit;font-size:13px}
.rqi-search input:focus{outline:2px solid #98dcff;outline-offset:1px}
.rqi-x{border:1px solid rgba(152,220,255,.35);border-radius:4px;background:rgba(0,10,20,.6);color:#cfe9ff;font:inherit;font-size:13px;padding:6px 12px;cursor:pointer}.rqi-x:hover{border-color:#98dcff;background:rgba(40,100,150,.35)}
.rqi-nav{overflow:auto;padding:10px;border-right:1px solid rgba(152,220,255,.2)}
.rqi-nav button{display:flex;align-items:center;gap:8px;width:100%;padding:7px 9px;margin:1px 0;border:1px solid transparent;border-radius:4px;background:none;color:#bcd8ee;font:inherit;font-size:13px;text-align:left;cursor:pointer}
.rqi-nav button:hover{background:rgba(152,220,255,.08)}.rqi-nav button[aria-current="true"]{border-color:rgba(152,220,255,.45);background:rgba(152,220,255,.14);color:#fff}
.rqi-nav .rqi-cat{font-weight:600;letter-spacing:.06em;text-transform:uppercase;font-size:12px;color:#ffcf6b}.rqi-nav .rqi-sub{padding-left:22px}.rqi-nav svg{width:16px;height:16px;flex:none;color:#98dcff}
.rqi-nav .rqi-n{margin-left:auto;font-size:11px;color:#7fa7c4}
.rqi-list{overflow:auto;padding:10px 12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;align-content:start}
.rqi-card{display:flex;flex-direction:column;gap:4px;padding:10px 11px;border:1px solid rgba(152,220,255,.22);border-radius:6px;background:rgba(4,22,38,.7);color:inherit;font:inherit;text-align:left;cursor:pointer}
.rqi-card:hover,.rqi-card:focus-visible{border-color:#98dcff;background:rgba(20,60,95,.55);outline:none}.rqi-card[aria-current="true"]{border-color:#ffcf6b;box-shadow:0 0 12px rgba(255,207,107,.18)}
.rqi-card b{font-size:14px;color:#eaf6ff}.rqi-card span{display:flex;align-items:center;gap:6px;font-size:11px;color:#8fb4cf}.rqi-card svg{width:14px;height:14px;color:#98dcff}
.rqi-card i{font-style:normal;font-size:11px}
.rqi-none{grid-column:1/-1;padding:20px;color:#8fb4cf;font-size:13px}
.rqi-det{overflow:auto;padding:14px 16px;border-left:1px solid rgba(152,220,255,.2);font-size:13px;line-height:1.5}
.rqi-det h3{margin:0 0 2px;font-size:20px;color:#fff}.rqi-det .rqi-eb{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#7fb6d8}
.rqi-det .rqi-big{display:flex;align-items:center;justify-content:center;height:110px;margin:12px 0;border:1px solid rgba(152,220,255,.2);border-radius:6px;background:radial-gradient(circle at 50% 45%,rgba(80,170,240,.22),transparent 65%)}
.rqi-det .rqi-big svg{width:62px;height:62px;color:#9fdcff;filter:drop-shadow(0 0 8px rgba(120,200,255,.6))}
.rqi-det dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 14px;margin:12px 0}.rqi-det dt{font-size:11px;color:#8fb4cf}.rqi-det dd{margin:0}
.rqi-det p{margin:0;color:#cfe3f2}
.rqi-sc{cursor:help;border-bottom:1px dotted currentColor;font-style:normal}
.rqi-tip{position:fixed;z-index:100;min-width:230px;padding:9px 11px;border:1px solid rgba(152,220,255,.35);border-radius:6px;background:rgba(4,12,24,.97);box-shadow:0 8px 24px rgba(0,0,0,.5);font-size:12px;line-height:1.35;color:#cfe3f2;pointer-events:none}
.rqi-tip b{display:block;margin-bottom:6px;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#7fb6d8}
.rqi-tip div{display:grid;grid-template-columns:12px 72px 1fr;align-items:center;gap:8px;padding:3px 4px;border-radius:3px}
.rqi-tip div[aria-current="true"]{background:rgba(152,220,255,.12)}
.rqi-tip i{width:10px;height:10px;border-radius:2px}
.rqi-tip span{color:#8fb4cf}
@media(max-width:900px){.rqi-win{grid-template-columns:1fr;grid-template-rows:auto auto minmax(0,1fr) auto}.rqi-nav{display:flex;flex-wrap:wrap;gap:4px;border-right:0;border-bottom:1px solid rgba(152,220,255,.2)}.rqi-nav button{width:auto}.rqi-nav .rqi-sub{padding-left:9px}.rqi-det{border-left:0;border-top:1px solid rgba(152,220,255,.2);max-height:40vh}}
@media(prefers-reduced-transparency:reduce){#rq-items{backdrop-filter:none}}
body.cmd-eisdon .rqi-win{border-color:#6f8f5a;background:linear-gradient(180deg,#232a22,#151a15)}body.cmd-eisdon .rqi-head h2{color:#d8f5c8}
body.cmd-gallia .rqi-win{border-color:#6c86a3;background:linear-gradient(180deg,#22272d,#16191d)}
body.cmd-secara .rqi-win{border-color:#7aa6d6;background:linear-gradient(180deg,#252a30,#191d22)}`;
 document.head.appendChild(css);
 root=document.createElement('div');root.id='rq-items';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Item Encyclopedia');
 root.innerHTML=`<div class="rqi-win"><div class="rqi-head"><div><small>Project Reliquary</small><h2>Item Encyclopedia</h2></div><label class="rqi-search"><span style="position:absolute;left:-9999px">Search items</span><input type="search" placeholder="Search items, sources or uses…" autocomplete="off"></label><button class="rqi-x" type="button">Close (Esc)</button></div>
<nav class="rqi-nav" aria-label="Item categories"></nav><div class="rqi-list" role="list"></div><section class="rqi-det" aria-live="polite"></section></div>`;
 document.body.appendChild(root);
 root.querySelector('.rqi-x').onclick=close;
 root.addEventListener('mousedown',e=>{if(e.target===root)close();});
 root.querySelector('input').addEventListener('input',e=>{state.q=e.target.value.trim().toLowerCase();render();});
 root.querySelector('.rqi-nav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;state.cat=b.dataset.cat;state.sub=b.dataset.sub||'';render();});
 root.querySelector('.rqi-list').addEventListener('click',e=>{const b=e.target.closest('.rqi-card');if(!b)return;state.sel=b.dataset.id;render();});
 document.addEventListener('keydown',e=>{if(!root||root.hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
  if(!(e.target&&e.target.closest&&e.target.closest('input,textarea,select')))e.stopPropagation();},true); // keep the page's own shortcuts from firing behind the window
}
const subName=(c,s)=>(CATEGORIES.find(x=>x.key===c)?.subs.find(x=>x.key===s)||{}).name||'';
function render(){
 const nav=root.querySelector('.rqi-nav'),list=root.querySelector('.rqi-list'),det=root.querySelector('.rqi-det'),q=state.q;
 const match=it=>!q||[it.name,it.desc,it.source,it.uses,it.scarcity,subName(it.cat,it.sub)].join(' ').toLowerCase().includes(q);
 nav.innerHTML=CATEGORIES.map(c=>`<button type="button" class="rqi-cat" data-cat="${c.key}" aria-current="${state.cat===c.key&&!state.sub}">${esc(c.name)}<span class="rqi-n">${ITEMS.filter(i=>i.cat===c.key&&match(i)).length}</span></button>`+
  c.subs.map(s=>`<button type="button" class="rqi-sub" data-cat="${c.key}" data-sub="${s.key}" aria-current="${state.cat===c.key&&state.sub===s.key}">${icon(s.key)}${esc(s.name)}<span class="rqi-n">${ITEMS.filter(i=>i.cat===c.key&&i.sub===s.key&&match(i)).length}</span></button>`).join('')).join('');
 const shown=ITEMS.filter(i=>i.cat===state.cat&&(!state.sub||i.sub===state.sub)&&match(i)).sort((a,b)=>a.name.localeCompare(b.name));
 if(!shown.some(i=>i.id===state.sel))state.sel=shown[0]?.id||null;
 list.innerHTML=shown.length?shown.map(i=>`<button type="button" role="listitem" class="rqi-card" data-id="${i.id}" aria-current="${i.id===state.sel}"><b>${esc(i.name)}</b><span>${icon(i.sub)}${esc(subName(i.cat,i.sub))}</span><i>${scTag(i.scarcity)}</i></button>`).join(''):(ITEMS.length?'<p class="rqi-none">No items match.</p>':'<p class="rqi-none">No items have been added yet.</p>');
 const it=ITEMS.find(i=>i.id===state.sel),cat=CATEGORIES.find(c=>c.key===state.cat);
 det.innerHTML=it?`<span class="rqi-eb">${esc(cat?cat.name:'')} · ${esc(subName(it.cat,it.sub))}</span><h3>${esc(it.name)}</h3><div class="rqi-big">${icon(it.sub)}</div>
<dl><dt>Scarcity</dt><dd>${scTag(it.scarcity,1)}</dd><dt>Typical value</dt><dd>${Number(it.value).toLocaleString('en-US')} CR per ${esc(it.unit)}</dd><dt>Found in</dt><dd>${esc(it.source)}</dd><dt>Used for</dt><dd>${esc(it.uses)}</dd></dl><p>${esc(it.desc)}</p>`
  :`<span class="rqi-eb">${esc(cat?cat.name:'')}</span><p style="margin-top:8px">${esc(cat?cat.desc:'')}</p>`;
}
function open(){if(!root)build();lastFocus=document.activeElement;root.hidden=false;render();root.querySelector('input').focus({preventScroll:true});}
function close(){if(!root)return;root.hidden=true;hideTip();if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});}
// scarcity chart shown while the pointer (or keyboard focus) is on an item's scarcity
let tip=null;
function showTip(el){if(!tip){tip=document.createElement('div');tip.className='rqi-tip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);}
 const cur=el.textContent;tip.innerHTML='<b>Scarcity</b>'+SCARCITY.map(x=>`<div aria-current="${x.name===cur}"><i style="background:${x.color}"></i><strong style="color:${x.color}">${esc(x.name)}</strong><span>${esc(x.desc)}</span></div>`).join('');
 tip.hidden=false;const r=el.getBoundingClientRect(),t=tip.getBoundingClientRect();let x=r.left,y=r.bottom+6;
 if(x+t.width>innerWidth-8)x=innerWidth-8-t.width;if(y+t.height>innerHeight-8)y=r.top-6-t.height;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px';}
function hideTip(){if(tip)tip.hidden=true;}
document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('[data-scar]');if(el)showTip(el);else hideTip();});
document.addEventListener('focusin',e=>{const el=e.target.closest&&e.target.closest('[data-scar]');if(el)showTip(el);else hideTip();});
window.ReliquaryItems={open,close,CATEGORIES,ITEMS,SCARCITY};
})();
