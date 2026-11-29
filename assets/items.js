// Project RELIQUARY: Item Encyclopedia, shared by the main page (index.html) and the starmap (starmap.html).
// Open it with ReliquaryItems.open(). To add items, add entries to ITEMS below; to add a category or subcategory,
// add it to CATEGORIES (each item names its category and subcategory by key).
(function(){
'use strict';
if(window.ReliquaryItems)return;
const CATEGORIES=[
 {key:'raw',name:'Raw Materials',desc:'Unprocessed resources gathered from planets, moons, asteroids and gas giants, traded by the tonne and refined into everything else.',
  subs:[{key:'mineral',name:'Mineral'},{key:'organic',name:'Organic'},{key:'chemical',name:'Chemical'}]}
];
// rarity: Common, Uncommon, Rare, Very rare. value: typical price per tonne in credits (CR).
const ITEMS=[
 {id:'iron-ore',name:'Iron Ore',cat:'raw',sub:'mineral',rarity:'Common',value:12,unit:'tonne',source:'Rocky planets, metallic and iron-rich asteroids',
  uses:'Steel, hull plating, construction alloys',desc:'The most widely mined ore in settled space. Bulk freighters carry it from asteroid fields to the foundries in almost every system.'},
 {id:'nickel-ore',name:'Nickel Ore',cat:'raw',sub:'mineral',rarity:'Common',value:18,unit:'tonne',source:'Metallic asteroids',
  uses:'Corrosion-resistant alloys, reactor casings',desc:'Usually found mixed with iron in metallic asteroids and separated at the refinery.'},
 {id:'titanium-ore',name:'Titanium Ore',cat:'raw',sub:'mineral',rarity:'Uncommon',value:64,unit:'tonne',source:'Volcanic and rocky worlds, some asteroid belts',
  uses:'Lightweight hull frames, engine parts',desc:'Valued for its strength and low weight; most of it goes to shipyards.'},
 {id:'silicate-sand',name:'Silicate Sand',cat:'raw',sub:'mineral',rarity:'Common',value:6,unit:'tonne',source:'Desert worlds, rocky moons',
  uses:'Glass, ceramics, solar panels',desc:'Cheap and plentiful. Shipped in volume to habitat and station builders.'},
 {id:'crystal-quartz',name:'Resonant Quartz',cat:'raw',sub:'mineral',rarity:'Rare',value:420,unit:'tonne',source:'Crystalline worlds and crystalline asteroids',
  uses:'Sensor arrays, communication relays, navigation equipment',desc:'A naturally tuned crystal used in precision electronics. Large, flawless pieces are rare.'},
 {id:'water-ice',name:'Water Ice',cat:'raw',sub:'mineral',rarity:'Common',value:9,unit:'tonne',source:'Ice worlds, frozen moons, icy asteroids',
  uses:'Drinking water, life support, reaction mass',desc:'Every station and habitat needs it. Ice haulers keep most systems supplied.'},
 {id:'grain',name:'Grain',cat:'raw',sub:'organic',rarity:'Common',value:20,unit:'tonne',source:'Terran and agricultural worlds, agri rings',
  uses:'Food, livestock feed, fermentation',desc:'The staple food crop of settled space and one of the most common cargoes on the lanes.'},
 {id:'timber',name:'Timber',cat:'raw',sub:'organic',rarity:'Uncommon',value:55,unit:'tonne',source:'Jungle and terran worlds',
  uses:'Construction on planets, furniture, luxury fittings',desc:'Heavy to ship, so most of it is used near where it grows. Fine hardwoods sell well on stations.'},
 {id:'algae-mass',name:'Algae Mass',cat:'raw',sub:'organic',rarity:'Common',value:8,unit:'tonne',source:'Ocean and swamp worlds, station vats',
  uses:'Food paste, bio-plastics, oxygen production',desc:'Fast-growing and easy to farm, it feeds many stations and frontier outposts.'},
 {id:'fibre-crop',name:'Fibre Crop',cat:'raw',sub:'organic',rarity:'Common',value:16,unit:'tonne',source:'Terran and tundra worlds',
  uses:'Textiles, rope, composite filler',desc:'Spun into the cloth used for uniforms, clothing and soft furnishings.'},
 {id:'coral-extract',name:'Coral Extract',cat:'raw',sub:'organic',rarity:'Rare',value:310,unit:'tonne',source:'Alien worlds with pink seas',
  uses:'Medicines, dyes',desc:'Harvested from reef colonies in alien seas. Supply is limited and prices rise sharply in wartime.'},
 {id:'hydrogen',name:'Hydrogen',cat:'raw',sub:'chemical',rarity:'Common',value:5,unit:'tonne',source:'Gas giants, ice giants, water electrolysis',
  uses:'Reactor fuel, reaction mass, chemical feedstock',desc:'Skimmed from gas giants by fuel depots. The most used fuel in settled space.'},
 {id:'helium-3',name:'Helium-3',cat:'raw',sub:'chemical',rarity:'Rare',value:880,unit:'tonne',source:'Gas giants, airless moons',
  uses:'Fusion reactor fuel',desc:'Clean-burning fusion fuel. A small cargo is worth a great deal, so it often travels under escort.'},
 {id:'sulfur',name:'Sulfur',cat:'raw',sub:'chemical',rarity:'Common',value:14,unit:'tonne',source:'Volcanic worlds, toxic worlds',
  uses:'Industrial acids, explosives, rubber treatment',desc:'Collected around volcanic vents. A basic ingredient of the chemical industry.'},
 {id:'ammonia',name:'Ammonia',cat:'raw',sub:'chemical',rarity:'Uncommon',value:38,unit:'tonne',source:'Ice giants, cold moons',
  uses:'Fertiliser, coolant, industrial chemicals',desc:'Used on farming worlds as fertiliser and on stations as a coolant.'},
 {id:'xenon',name:'Xenon',cat:'raw',sub:'chemical',rarity:'Very rare',value:1500,unit:'tonne',source:'Trace amounts in gas giant atmospheres',
  uses:'Ion drives, lighting, medical anaesthetic',desc:'Rare noble gas used as propellant in ion engines. Large stocks are usually held by navies.'}
];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RAR={Common:'#9fb3c4',Uncommon:'#7fe0a0',Rare:'#8fc4ff','Very rare':'#e7b6ff'};
const ICON={mineral:'<path d="M12 3 4 9l3 11h10l3-11Z"/><path d="M4 9h16M9 9l3 11 3-11"/>',organic:'<path d="M12 21V10"/><path d="M12 14c-5 0-7-4-7-8 4 0 7 2 7 8Zm0-3c4 0 7-3 7-7-4 0-7 2-7 7Z"/>',chemical:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7 15h10"/>'};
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
 const match=it=>!q||[it.name,it.desc,it.source,it.uses,it.rarity,subName(it.cat,it.sub)].join(' ').toLowerCase().includes(q);
 nav.innerHTML=CATEGORIES.map(c=>`<button type="button" class="rqi-cat" data-cat="${c.key}" aria-current="${state.cat===c.key&&!state.sub}">${esc(c.name)}<span class="rqi-n">${ITEMS.filter(i=>i.cat===c.key&&match(i)).length}</span></button>`+
  c.subs.map(s=>`<button type="button" class="rqi-sub" data-cat="${c.key}" data-sub="${s.key}" aria-current="${state.cat===c.key&&state.sub===s.key}">${icon(s.key)}${esc(s.name)}<span class="rqi-n">${ITEMS.filter(i=>i.cat===c.key&&i.sub===s.key&&match(i)).length}</span></button>`).join('')).join('');
 const shown=ITEMS.filter(i=>i.cat===state.cat&&(!state.sub||i.sub===state.sub)&&match(i)).sort((a,b)=>a.name.localeCompare(b.name));
 if(!shown.some(i=>i.id===state.sel))state.sel=shown[0]?.id||null;
 list.innerHTML=shown.length?shown.map(i=>`<button type="button" role="listitem" class="rqi-card" data-id="${i.id}" aria-current="${i.id===state.sel}"><b>${esc(i.name)}</b><span>${icon(i.sub)}${esc(subName(i.cat,i.sub))}</span><i style="color:${RAR[i.rarity]||'#9fb3c4'}">${esc(i.rarity)}</i></button>`).join(''):'<p class="rqi-none">No items match.</p>';
 const it=ITEMS.find(i=>i.id===state.sel),cat=CATEGORIES.find(c=>c.key===state.cat);
 det.innerHTML=it?`<span class="rqi-eb">${esc(cat?cat.name:'')} · ${esc(subName(it.cat,it.sub))}</span><h3>${esc(it.name)}</h3><div class="rqi-big">${icon(it.sub)}</div>
<dl><dt>Rarity</dt><dd style="color:${RAR[it.rarity]||'inherit'}">${esc(it.rarity)}</dd><dt>Typical value</dt><dd>${Number(it.value).toLocaleString('en-US')} CR per ${esc(it.unit)}</dd><dt>Found in</dt><dd>${esc(it.source)}</dd><dt>Used for</dt><dd>${esc(it.uses)}</dd></dl><p>${esc(it.desc)}</p>`
  :`<span class="rqi-eb">${esc(cat?cat.name:'')}</span><p style="margin-top:8px">${esc(cat?cat.desc:'')}</p>`;
}
function open(){if(!root)build();lastFocus=document.activeElement;root.hidden=false;render();root.querySelector('input').focus({preventScroll:true});}
function close(){if(!root)return;root.hidden=true;if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});}
window.ReliquaryItems={open,close,CATEGORIES,ITEMS};
})();
