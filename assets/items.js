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
 {id:'stone',cat:'raw',sub:'mineral',name:'Stone',scarcity:'Abundant',value:2,unit:'tonne',source:'Every rocky planet, moon and asteroid',
  uses:'Construction, ballast, radiation shielding',desc:'Quarried rock used in bulk for building and shielding.'},
 {id:'ice',cat:'raw',sub:'mineral',name:'Ice',scarcity:'Abundant',value:3,unit:'tonne',source:'Icy moons, comets, outer-system bodies',
  uses:'Water supply, propellant feedstock, shielding',desc:'Frozen water and volatiles; most is melted down for water and fuel.'},
 {id:'sand',cat:'raw',sub:'mineral',name:'Sand',scarcity:'Abundant',value:2,unit:'tonne',source:'Deserts, shorelines and dusty planetary surfaces',
  uses:'Glass, concrete, silicon production',desc:'Fine-grained rock and silica.'},
 {id:'copper',cat:'raw',sub:'mineral',name:'Copper',scarcity:'Plentiful',value:40,unit:'tonne',source:'Rocky planets and metallic asteroids',
  uses:'Wiring, electronics, heat exchangers',desc:'A conductive metal used in nearly all electrical systems.'},
 {id:'tin',cat:'raw',sub:'mineral',name:'Tin',scarcity:'Limited',value:60,unit:'tonne',source:'Rocky planets with volcanic history',
  uses:'Solder, bronze, coatings',desc:'A soft metal used mostly in alloys and solder.'},
 {id:'cobalt',cat:'raw',sub:'mineral',name:'Cobalt',scarcity:'Limited',value:120,unit:'tonne',source:'Metallic asteroids and planetary crusts',
  uses:'High-strength alloys, batteries, magnets',desc:'A hard metal valued for heat-resistant alloys and power cells.'},
 {id:'gold',cat:'raw',sub:'mineral',name:'Gold',scarcity:'Scarce',value:2500,unit:'tonne',source:'Planetary crusts and metallic asteroids',
  uses:'Electronics, contacts, currency reserves',desc:'A corrosion-proof precious metal used in electronics and as a store of value.'},
 {id:'silver',cat:'raw',sub:'mineral',name:'Silver',scarcity:'Limited',value:400,unit:'tonne',source:'Planetary crusts, often alongside lead and copper',
  uses:'Electronics, mirrors, medical equipment',desc:'The most conductive metal; used in electronics and optics.'},
 {id:'platinum',cat:'raw',sub:'mineral',name:'Platinum',scarcity:'Scarce',value:3000,unit:'tonne',source:'Metallic asteroids and deep planetary deposits',
  uses:'Catalysts, fuel cells, precision instruments',desc:'A dense precious metal prized as a catalyst.'},
 {id:'lithium',cat:'raw',sub:'mineral',name:'Lithium',scarcity:'Limited',value:150,unit:'tonne',source:'Salt flats, brines and certain rocky planets',
  uses:'Batteries, power storage, light alloys',desc:'A light metal central to energy storage.'},
 {id:'lead',cat:'raw',sub:'mineral',name:'Lead',scarcity:'Plentiful',value:25,unit:'tonne',source:'Planetary crusts and metallic asteroids',
  uses:'Radiation shielding, batteries, ballast',desc:'A heavy, soft metal used mostly for radiation shielding.'},
 {id:'tungsten',cat:'raw',sub:'mineral',name:'Tungsten',scarcity:'Limited',value:200,unit:'tonne',source:'Rocky planets and metallic asteroids',
  uses:'Armour, kinetic penetrators, heat-resistant parts',desc:'An extremely dense metal with the highest melting point of any metal.'},
 {id:'iridescium',cat:'raw',sub:'mineral',name:'Iridescium',scarcity:'',source:'',uses:'',desc:''}, // lore to be written
 {id:'derethium',cat:'raw',sub:'mineral',name:'Derethium',scarcity:'',source:'',uses:'',desc:''}, // lore to be written
 {id:'bretonium',cat:'raw',sub:'mineral',name:'Bretonium',scarcity:'',source:'',uses:'',desc:''}, // lore to be written
 {id:'malcenium',cat:'raw',sub:'mineral',name:'Malcenium',scarcity:'',source:'',uses:'',desc:''}, // lore to be written
 {id:'crops',cat:'raw',sub:'organic',name:'Crops',scarcity:'Abundant',value:8,unit:'tonne',source:'Agricultural worlds and hydroponic stations',
  uses:'Food, animal feed, biofuel',desc:'Harvested food plants, the basis of every food supply.'},
 {id:'timber',cat:'raw',sub:'organic',name:'Timber',scarcity:'Plentiful',value:10,unit:'tonne',source:'Forested worlds',
  uses:'Construction, furniture, fuel',desc:'Felled wood, mostly used for building on frontier worlds.'},
 {id:'livestock',cat:'raw',sub:'organic',name:'Livestock',scarcity:'Plentiful',value:30,unit:'tonne',source:'Agricultural worlds and ranch stations',
  uses:'Meat, leather, dairy',desc:'Farm animals raised for food and materials.'},
 {id:'seeds',cat:'raw',sub:'organic',name:'Seeds',scarcity:'Plentiful',value:50,unit:'tonne',source:'Agricultural worlds and seed vaults',
  uses:'Planting new crops, colony establishment',desc:'Stored seed stock, essential for starting farms on new colonies.'},
 {id:'resins',cat:'raw',sub:'organic',name:'Resins',scarcity:'Limited',value:35,unit:'tonne',source:'Forested worlds',
  uses:'Adhesives, varnishes, composites',desc:'Plant secretions processed into glues, coatings and composites.'},
 {id:'rubber',cat:'raw',sub:'organic',name:'Rubber',scarcity:'Limited',value:30,unit:'tonne',source:'Tropical and forested worlds',
  uses:'Seals, tyres, insulation',desc:'Elastic plant latex used for seals and insulation.'},
 {id:'goldwood',cat:'raw',sub:'organic',name:'Goldwood',scarcity:'',source:'',uses:'',desc:''}, // lore to be written
 {id:'bacteria',cat:'raw',sub:'organic',name:'Bacteria',scarcity:'Plentiful',value:80,unit:'culture',source:'Labs, soil and ocean samples',
  uses:'Medicine, fermentation, waste processing, terraforming',desc:'Microbial cultures grown for industry, medicine and soil treatment.'},
 {id:'alien-lifeforms',cat:'raw',sub:'organic',name:'Alien Lifeforms',scarcity:'Exotic',source:'Newly surveyed worlds',
  uses:'Research, medicine, collection',desc:'Living organisms from non-terrestrial biospheres, valued mainly for research.'},
 {id:'prisoners',cat:'raw',sub:'organic',name:'Prisoners',scarcity:'',source:'',uses:'',desc:''}, // details to be written
 {id:'water',cat:'raw',sub:'chemical',name:'Water',scarcity:'Abundant',value:2,unit:'tonne',source:'Oceans, ice deposits, comets',
  uses:'Drinking water, agriculture, propellant, coolant',desc:'The most important resource for any settlement or ship.'},
 {id:'brine',cat:'raw',sub:'chemical',name:'Brine',scarcity:'Abundant',value:1,unit:'tonne',source:'Oceans and salt lakes',
  uses:'Salt, lithium and mineral extraction',desc:'Salt-saturated water processed for dissolved minerals.'},
 {id:'sulfur',cat:'raw',sub:'chemical',name:'Sulfur',scarcity:'Plentiful',value:15,unit:'tonne',source:'Volcanic worlds and moons',
  uses:'Sulfuric acid, explosives, fertiliser',desc:'A yellow element common around volcanic activity.'},
 {id:'phosphates',cat:'raw',sub:'chemical',name:'Phosphates',scarcity:'Limited',value:20,unit:'tonne',source:'Sedimentary rock on rocky planets',
  uses:'Fertiliser, detergents',desc:'Phosphorus-bearing minerals, essential for farming.'},
 {id:'crude-oil',cat:'raw',sub:'chemical',name:'Crude Oil',scarcity:'Limited',value:25,unit:'tonne',source:'Planets with ancient biospheres',
  uses:'Fuel, plastics, lubricants',desc:'Unrefined petroleum, found only on worlds that once held life.'},
 {id:'methane',cat:'raw',sub:'chemical',name:'Methane',scarcity:'Plentiful',value:10,unit:'tonne',source:'Gas giants, icy moons, swamp worlds',
  uses:'Fuel, chemical feedstock',desc:'A simple hydrocarbon gas burned as fuel.'},
 {id:'ammonia',cat:'raw',sub:'chemical',name:'Ammonia',scarcity:'Plentiful',value:18,unit:'tonne',source:'Gas giants and icy moons',
  uses:'Fertiliser, coolant, explosives',desc:'A nitrogen compound used for fertiliser and cooling.'},
 {id:'carbon-dioxide',cat:'raw',sub:'chemical',name:'Carbon Dioxide',scarcity:'Abundant',value:3,unit:'tonne',source:'Planetary atmospheres, volcanic vents',
  uses:'Plant growth, carbon feedstock, fire suppression',desc:'A common atmospheric gas used in hydroponics and chemistry.'},
 {id:'nitrogen',cat:'raw',sub:'chemical',name:'Nitrogen',scarcity:'Abundant',value:4,unit:'tonne',source:'Planetary atmospheres',
  uses:'Breathable air mixes, fertiliser, inert atmospheres',desc:'The main buffer gas in breathable air.'},
 {id:'oxygen',cat:'raw',sub:'chemical',name:'Oxygen',scarcity:'Plentiful',value:6,unit:'tonne',source:'Water and ice electrolysis, planetary atmospheres',
  uses:'Life support, oxidiser for engines',desc:'Needed for breathing and for burning fuel.'},
 {id:'hydrogen',cat:'raw',sub:'chemical',name:'Hydrogen',scarcity:'Abundant',value:8,unit:'tonne',source:'Gas giants, water electrolysis, stars',
  uses:'Fuel, fusion reactors, chemical feedstock',desc:'The lightest and most common element; the main fuel of space travel.'},
 {id:'helium',cat:'raw',sub:'chemical',name:'Helium',scarcity:'Limited',value:60,unit:'tonne',source:'Gas giants',
  uses:'Coolant, fusion fuel (helium-3), lifting gas',desc:'A light inert gas; its isotope helium-3 is a fusion fuel.'},
 {id:'argon',cat:'raw',sub:'chemical',name:'Argon',scarcity:'Limited',value:30,unit:'tonne',source:'Planetary atmospheres',
  uses:'Welding shield gas, lighting',desc:'An inert gas used for welding and lighting.'},
 {id:'xenon',cat:'raw',sub:'chemical',name:'Xenon',scarcity:'Scarce',value:900,unit:'tonne',source:'Planetary atmospheres in trace amounts',
  uses:'Ion drive propellant, lighting, anaesthetic',desc:'A rare heavy gas valued as ion thruster propellant.'},
 {id:'om-11',cat:'raw',sub:'chemical',name:'Om-11',scarcity:'',source:'',uses:'',desc:''}, // lore to be written
 {id:'tau-lacrima',cat:'raw',sub:'chemical',name:'Tau-Lacrima',scarcity:'',source:'',uses:'',desc:''}, // lore to be written
 {id:'telemetry',cat:'raw',sub:'digital',name:'Telemetry',scarcity:'Abundant',source:'Ships, stations and probes',
  uses:'Navigation, traffic control, maintenance',desc:'Routine sensor and status readings from ships and installations.'},
 {id:'survey-data',cat:'raw',sub:'digital',name:'Survey Data',scarcity:'Plentiful',source:'Survey ships and probes',
  uses:'Mapping, mining prospects, colonisation planning',desc:'Scans and maps of systems, planets and resources.'},
 {id:'software',cat:'raw',sub:'digital',name:'Software',scarcity:'Plentiful',source:'Developers, shipyards and corporations',
  uses:'Ship systems, automation, computing',desc:'Programs and system code.'},
 {id:'raw-data',cat:'raw',sub:'digital',name:'Raw Data',scarcity:'Abundant',source:'Any sensor or archive',
  uses:'Analysis, research',desc:'Unprocessed recordings awaiting analysis.'},
 {id:'personal-records',cat:'raw',sub:'digital',name:'Personal Records',scarcity:'Plentiful',source:'Civil registries, employers, medical services',
  uses:'Identification, history, medical care',desc:'Records of individuals: identity, history and health.'},
 {id:'scientific-data',cat:'raw',sub:'digital',name:'Scientific Data',scarcity:'Limited',source:'Research stations and expeditions',
  uses:'Research and development',desc:'Results of experiments and observations.'},
 {id:'military-orders',cat:'raw',sub:'digital',name:'Military Orders',scarcity:'Scarce',source:'Military commands',
  uses:'Directing fleets and forces',desc:'Encrypted instructions passed through a chain of command.'},
 {id:'top-secret-data',cat:'raw',sub:'digital',name:'Top Secret Data',scarcity:'Exotic',source:'Intelligence services and high commands',
  uses:'Intelligence, leverage',desc:'Classified information of the highest sensitivity.'},
];
// Recipes. type: how it is made (one of RECIPE_TYPES). in / out / with: [item id, quantity]; 'with' items are also used up.
const RECIPE_TYPES=[{key:'reprocessing',name:'Reprocessing',color:'#7fd4ff'},{key:'processing',name:'Processing',color:'#9dffbf'},{key:'refinement',name:'Refinement',color:'#ffc85c'},{key:'construction',name:'Construction',color:'#ff8f7a'}];
const RECIPES=[
 {type:'reprocessing',in:[['stone',1]],out:[['sand',1]]},
 {type:'reprocessing',in:[['ice',1]],out:[['water',1]]},
 {type:'reprocessing',in:[['crops',1]],out:[['seeds',1]]},
 {type:'reprocessing',in:[['crops',1]],out:[['methane',1],['carbon-dioxide',1]],note:'from crop waste'},
 {type:'reprocessing',in:[['livestock',1]],out:[['methane',1],['carbon-dioxide',1]],note:'from manure'},
 {type:'reprocessing',in:[['seeds',1]],out:[['crops',1]],with:[['water',1]]},
 {type:'reprocessing',in:[['water',1]],out:[['ice',1]]},
 {type:'reprocessing',in:[['water',2]],out:[['oxygen',1],['hydrogen',2]]},
 {type:'reprocessing',in:[['brine',1]],out:[['water',1]]},
 {type:'reprocessing',in:[['methane',1]],out:[['hydrogen',1],['carbon-dioxide',1]],with:[['water',1]]},
 {type:'reprocessing',in:[['methane',1]],out:[['carbon-dioxide',1],['water',1]],with:[['oxygen',1]]},
 {type:'reprocessing',in:[['ammonia',1]],out:[['nitrogen',1],['hydrogen',1]]},
 {type:'reprocessing',in:[['carbon-dioxide',1]],out:[['methane',1],['water',1]],with:[['hydrogen',1]]},
 {type:'reprocessing',in:[['nitrogen',1]],out:[['ammonia',1]],with:[['hydrogen',1]]},
 {type:'reprocessing',in:[['oxygen',1]],out:[['water',2]],with:[['hydrogen',2]]},
 {type:'reprocessing',in:[['hydrogen',2]],out:[['water',2]],with:[['oxygen',1]]},
 {type:'reprocessing',in:[['telemetry',1]],out:[['raw-data',1]]},
 {type:'reprocessing',in:[['survey-data',1]],out:[['raw-data',1]]},
 {type:'reprocessing',in:[['raw-data',1]],out:[['scientific-data',1]]},
 {type:'reprocessing',in:[['personal-records',1]],out:[['raw-data',1]]},
 {type:'reprocessing',in:[['scientific-data',1]],out:[['raw-data',1]]},
 {type:'reprocessing',in:[['military-orders',1]],out:[['top-secret-data',1]]},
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
<dl>${it.scarcity?`<dt>Scarcity</dt><dd>${scTag(it.scarcity,1)}</dd>`:''}${it.value!=null&&it.value!==''?`<dt>Typical value</dt><dd>${Number(it.value).toLocaleString('en-US')} CR per ${esc(it.unit||'unit')}</dd>`:''}${it.source?`<dt>Found in</dt><dd>${esc(it.source)}</dd>`:''}${it.uses?`<dt>Used for</dt><dd>${esc(it.uses)}</dd>`:''}</dl><p>${esc(it.desc)}</p>`
  :`<span class="rqi-eb">${esc(cat?cat.name:'')}</span><p style="margin-top:8px">${esc(cat?cat.desc:'')}</p>`;
}
function open(){if(!root)build();lastFocus=document.activeElement;root.hidden=false;render();root.querySelector('input').focus({preventScroll:true});}
function close(){if(!root)return;root.hidden=true;hideTip();if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});}
// scarcity chart shown while the pointer (or keyboard focus) is on an item's scarcity
let tip=null;
function showTip(el){if(!tip){tip=document.createElement('div');tip.className='rqi-tip';tip.setAttribute('role','tooltip');}
 const host=el.closest('dialog[open]')||document.body;if(tip.parentNode!==host)host.appendChild(tip); // inside an open dialog so it shows above it
 const cur=el.textContent;tip.innerHTML='<b>Scarcity</b>'+SCARCITY.map(x=>`<div aria-current="${x.name===cur}"><i style="background:${x.color}"></i><strong style="color:${x.color}">${esc(x.name)}</strong><span>${esc(x.desc)}</span></div>`).join('');
 tip.hidden=false;const r=el.getBoundingClientRect(),t=tip.getBoundingClientRect();let x=r.left,y=r.bottom+6;
 if(x+t.width>innerWidth-8)x=innerWidth-8-t.width;if(y+t.height>innerHeight-8)y=r.top-6-t.height;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px';}
function hideTip(){if(tip)tip.hidden=true;}
document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('[data-scar]');if(el)showTip(el);else hideTip();});
document.addEventListener('focusin',e=>{const el=e.target.closest&&e.target.closest('[data-scar]');if(el)showTip(el);else hideTip();});
// the item's article (used by the main page's Items sidebar): big icon, profile facts and description
function article(it){const cat=CATEGORIES.find(c=>c.key===it.cat);
 return `<div class="rqi-art-icon">${icon(it.sub)}</div><p class="eyebrow">Item profile</p><dl class="facts"><dt>Category</dt><dd>${esc(cat?cat.name:'')}</dd><dt>Type</dt><dd>${esc(subName(it.cat,it.sub))}</dd>${it.scarcity?`<dt>Scarcity</dt><dd>${scTag(it.scarcity,1)}</dd>`:''}${it.value!=null&&it.value!==''?`<dt>Typical value</dt><dd>${Number(it.value).toLocaleString('en-US')} CR per ${esc(it.unit||'unit')}</dd>`:''}${it.source?`<dt>Found in</dt><dd>${esc(it.source)}</dd>`:''}${it.uses?`<dt>Used for</dt><dd>${esc(it.uses)}</dd>`:''}</dl>${it.desc?`<p class="subtext">${esc(it.desc)}</p>`:''}`;}
window.ReliquaryItems={open,close,CATEGORIES,ITEMS,SCARCITY,RECIPES,RECIPE_TYPES,icon,scTag,subName,article,color:SC_COL};
})();
