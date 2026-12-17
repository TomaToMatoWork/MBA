/* ===== MULTIVERSAL BATTLE ARENA - CONFIG (edit me) ===== */
const CONFIG={
 music:{file:"menu.mp3",title:"Hibana",artist:"Ren-kitty Renzo"},
 title:"Multiversal Battle Arena",
 creators:[["Thomas Omer Aga","Lead Coder / Idea's"],["Dwyne Robredillo","Assistant Coder / Designer"]],
 maxDmg:250,dmgScale:.8,                       // dmg = power*ATK/(DEF+40)*dmgScale, capped at maxDmg
 energy:{max:400,turn:25,onHit:15,onHurt:25,ability:40,range:30},
 ult:{min:150,max:300,oneShot:350,lowDmg:100,highDmg:250}, // ultimate cost scales with its dmg (150-300, 350 if one-shot)
 gauge:{max:100,attack:10,defend:15,hurt:10,counter:30},   // transformation gauge fill
 defense:{blockBase:.4,counterDmg:.8,dodgeBase:.35},
 finalHp:.2,passScreen:true,
 customBudget:330,customForm:{atk:5,def:5,spa:5,spd:5,spe:2,hp:1}, // custom fighters: stat budget + form 2 multipliers
 items:{potion:{count:2,heal:.3},drink:{count:2,energy:60}},
 roster:[ // Pokemon-style stats + types. Skills: k=slot, u=type (and button look), t=p(hysical)/s(pecial), p=power,
  // ra=range, sh=shape, dl=delivery, cond:'low'|'f2', lim:'once', exh:1 (exhausting), fx=status effects. Energy cost is automatic.
  {id:"red",name:"Ryuken Crimson",role:"Brawler",color:"#ff3b30",desc:"Slow but specialized in attack, with high health.",types:["fire","fight"],
   stats:{hp:85,atk:70,def:60,spa:30,spd:40,spe:35},
   moves:[
    {k:"s1",n:"Iron Fist",u:"fight",t:"p",p:45,ra:"melee",sh:"single",dl:""},
    {k:"s2",n:"Flame Knuckle",u:"fire",t:"p",p:80,ra:"melee",sh:"pb",dl:"",fx:[{id:"burn",ch:.35}]},
    {k:"s3",n:"Shockwave Punch",u:"fight",t:"p",p:60,ra:"ranged",sh:"cone",dl:"hitscan",fx:[{id:"defdown",ch:.3}]},
    {k:"s4",n:"Meteor Barrage",u:"rock",t:"p",p:55,ra:"ranged",sh:"spray",dl:"arc"},
    {k:"s5",n:"Crimson Meteor Fist",u:"fire",t:"p",p:180,ra:"melee",sh:"single",dl:"",fx:[{id:"bleed",ch:.5},{id:"rage",ch:1}]},
    {k:"s6",n:"Last Inferno Crash",u:"dragon",t:"p",p:230,ra:"melee",sh:"pbaoe",dl:"",cond:"low",lim:"once",exh:1,fx:[{id:"curse",ch:1}]}],
   form2:{name:"Ryuken: Berserk Rage",color:"#ff0a0a",desc:"Turns redder and bigger. Attack and speed x5, but health is cut in half.",mult:{atk:5,def:1,spa:1,spd:1,spe:5,hp:.5},
    names:["Berserk Fist","Blood Knuckle","Rage Wave","Rage Barrage","Apocalypse Fist","Final: Ragnarok Crash"],ui:["dragon","dark","fight","rock","dragon","dark"]}},
  {id:"blue",name:"Kaito Azure",role:"Magic caster",color:"#0a84ff",desc:"Glass cannon: huge special attack and speed, low defense.",types:["water","psychic"],
   stats:{hp:45,atk:30,def:30,spa:90,spd:40,spe:80},
   moves:[
    {k:"s1",n:"Staff Strike",u:"normal",t:"p",p:45,ra:"melee",sh:"single",dl:""},
    {k:"s2",n:"Arcane Bolt",u:"psychic",t:"s",p:80,ra:"ranged",sh:"single",dl:"homing",fx:[{id:"paralysis",ch:.3}]},
    {k:"s3",n:"Elemental Barrage",u:"electric",t:"s",p:60,ra:"ranged",sh:"cone",dl:"straight",fx:[{id:"spedown",ch:.35}]},
    {k:"s4",n:"Frost Lance",u:"ice",t:"s",p:85,ra:"ranged",sh:"line",dl:"pierce",fx:[{id:"freeze",ch:.25}]},
    {k:"s5",n:"Cataclysm Spell",u:"water",t:"s",p:170,ra:"global",sh:"gaoe",dl:"beam",fx:[{id:"freeze",ch:.35},{id:"spaup",ch:1}]},
    {k:"s6",n:"Genesis Beam",u:"dragon",t:"s",p:220,ra:"ranged",sh:"line",dl:"beam",cond:"low",lim:"once",exh:1,fx:[{id:"seal",ch:1}]}],
   form2:{name:"Kaito: Elemental Ascension",color:"#cfe8ff",desc:"White eyes, floats with fire, water, earth and wind orbiting. Special attack and defense x5, but slower.",mult:{atk:1,def:5,spa:5,spd:5,spe:.5,hp:1},
    names:["Void Strike","Nova Bolt","Elemental Storm","Absolute Zero","Cataclysm Prime","Final: Genesis Nova"],ui:["psychic","ghost","water","ice","electric","dragon"]}}
 ]};
const store={get:(k,d)=>{try{const v=localStorage.getItem('mba_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('mba_'+k,JSON.stringify(v))}catch(e){}}};
const idb={open:()=>new Promise((r,j)=>{const q=indexedDB.open('mba',1);q.onupgradeneeded=()=>q.result.createObjectStore('chars',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=()=>j()}),
 async all(){try{const d=await this.open();return await new Promise(r=>{const q=d.transaction('chars').objectStore('chars').getAll();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])})}catch(e){return[]}},
 async put(o){const d=await this.open();return new Promise(r=>{const t=d.transaction('chars','readwrite');t.objectStore('chars').put(o);t.oncomplete=r})},
 async del(id){const d=await this.open();return new Promise(r=>{const t=d.transaction('chars','readwrite');t.objectStore('chars').delete(id);t.oncomplete=r})}};
const allChars=async()=>{const pk=typeof packChars=='function'?await packChars():[],ids=new Set(pk.map(x=>x.id));return CONFIG.roster.filter(r=>!ids.has(r.id)).concat(pk,await idb.all())};
/* Pokemon-style nature: +10% to one stat, -10% to another (never HP) */
const natMod=(s,n)=>{if(n&&n.up&&n.dn&&n.up!=n.dn&&s[n.up]!=null&&s[n.dn]!=null){s[n.up]=Math.round(s[n.up]*1.1);s[n.dn]=Math.round(s[n.dn]*.9)}return s};
const statsOf=(c,f)=>{const s=natMod({...c.stats},c.nature);if(f==2){const m=(c.form2&&c.form2.mult)||CONFIG.customForm;for(const k in s)if(k!='hp')s[k]=Math.round(s[k]*(m[k]??1))}if(c._star>1)for(const k in s)s[k]=Math.round(s[k]*c._star);if(c.skinOf){const b=({SR:1.04,SSR:1.06,UR:1.08})[c.gacha]||1.04;for(const k in s)s[k]=Math.round(s[k]*b)};return s};
const hpMult=c=>((c.form2&&c.form2.mult)||CONFIG.customForm).hp??1;
const maxHp=s=>s.hp*4+60;
function pickBg(file,cb){const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const s=Math.min(1,1000/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);store.set('menubg',c.toDataURL('image/jpeg',.8));cb&&cb()};i.src=r.result};r.readAsDataURL(file)}
function fig(c,f,pose){
 if(c.custom){const s=c.sprites||{},t=c.sprites2||{};return `<img class="fig custom${f==2?' f2':''}" src="${f==2?(t.stance||s.transform||s.stance):(s[pose]||s.stance)}" alt="">`}
 const e=f==2?'#fff':'#0a2a6a',col=f==2?c.form2.color:c.color,K='#1a0a0a';
 if(c.id=='blue')return `<svg viewBox="0 0 100 120" class="fig blue${f==2?' f2':''}"><defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f==2?'#ffffff':'#4da3ff'}"/><stop offset="1" stop-color="${col}"/></linearGradient><radialGradient id="bg2"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#7bd9ff"/></radialGradient></defs>${f==2?'<g class="orbs"><circle cx="50" cy="6" r="6" fill="#ff5a36"/><circle cx="94" cy="60" r="6" fill="#35a7ff"/><circle cx="50" cy="114" r="6" fill="#7bd957"/><circle cx="6" cy="60" r="6" fill="#f2f2ff"/></g><ellipse cx="50" cy="14" rx="18" ry="4" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/>':''}
 <path d="M26 62Q50 50 74 62L84 114H16Z" fill="url(#bg1)" stroke="${K}" stroke-width="2"/><path d="M50 58V114" stroke="#0a2a6a" stroke-width="1.5" opacity=".5"/><path d="M34 66Q50 74 66 66" fill="none" stroke="#ffd54f" stroke-width="3"/><rect x="40" y="84" width="20" height="5" rx="2" fill="#ffd54f"/>
 <g class="armR"><path d="M70 64Q86 70 84 86" fill="none" stroke="url(#bg1)" stroke-width="10" stroke-linecap="round"/><circle cx="84" cy="88" r="5" fill="#f1d3b8"/></g><rect x="86" y="26" width="3" height="88" rx="1.5" fill="#8b5a2b"/><circle class="crystal" cx="87.5" cy="24" r="7" fill="url(#bg2)" stroke="#2b7fd0" stroke-width="1.5"/>
 <path d="M28 66Q14 74 16 90" fill="none" stroke="url(#bg1)" stroke-width="10" stroke-linecap="round"/><circle cx="16" cy="92" r="5" fill="#f1d3b8"/>
 <circle cx="50" cy="44" r="14" fill="#f1d3b8" stroke="${K}" stroke-width="2"/><path d="M36 40Q50 26 64 40L62 36Q50 30 38 36Z" fill="${f==2?'#fff':'#16406e'}"/><path d="M32 38Q50 10 50 4Q50 10 68 38Q50 32 32 38Z" fill="${f==2?'#e8f4ff':c.color}" stroke="${K}" stroke-width="2"/><path d="M26 40Q50 30 74 40Q50 36 26 40Z" fill="${f==2?'#cfe8ff':'#0a4fa0'}" stroke="${K}" stroke-width="1.5"/><circle cx="50" cy="12" r="2.5" fill="#ffd54f"/>
 <ellipse cx="44" cy="45" rx="2.8" ry="3.4" fill="${e}"/><ellipse cx="56" cy="45" rx="2.8" ry="3.4" fill="${e}"/><circle cx="45" cy="44" r="1" fill="#fff"/><circle cx="57" cy="44" r="1" fill="#fff"/><path d="M47 52Q50 54 53 52" fill="none" stroke="#7a4a3a" stroke-width="1.2"/></svg>`;
 return `<svg viewBox="0 0 100 120" class="fig red${f==2?' f2':''}"><defs><linearGradient id="rg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f==2?'#ff8a65':'#ff7a6e'}"/><stop offset="1" stop-color="${col}"/></linearGradient><linearGradient id="rg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9b8"/><stop offset="1" stop-color="#e9ad84"/></linearGradient></defs>
 ${f==2?'<path class="flame" d="M10 110Q4 70 22 52Q16 78 30 70Q26 40 50 14Q52 44 70 70Q84 78 78 52Q96 70 90 110Z" fill="#ff5722" opacity=".55"/>':''}
 <path d="M30 98h16l-2 18H28z M54 98h16l2 18H56z" fill="#2b1414" stroke="${K}" stroke-width="2"/><rect x="26" y="112" width="22" height="6" rx="3" fill="#111"/><rect x="52" y="112" width="22" height="6" rx="3" fill="#111"/>
 <path d="M24 58Q50 48 76 58L72 100H28Z" fill="url(#rg1)" stroke="${K}" stroke-width="2"/><path d="M50 60l8 10-8 10-8-10z" fill="#ffd54f" stroke="${K}" stroke-width="1.5"/><rect x="27" y="88" width="46" height="9" fill="#151515"/><rect x="45" y="87" width="10" height="11" rx="2" fill="#ffd54f" stroke="${K}"/>
 <g class="armL"><rect x="6" y="56" width="20" height="32" rx="10" fill="url(#rg2)" stroke="${K}" stroke-width="2"/><rect x="5" y="76" width="22" height="7" rx="3" fill="#f5f5f5" stroke="${K}" stroke-width="1.5"/><circle cx="14" cy="92" r="12" fill="url(#rg2)" stroke="${K}" stroke-width="2"/><path d="M8 90h12M8 95h12" stroke="${K}" stroke-width="1.5"/></g>
 <g class="armR"><rect x="74" y="56" width="20" height="32" rx="10" fill="url(#rg2)" stroke="${K}" stroke-width="2"/><rect x="73" y="76" width="22" height="7" rx="3" fill="#f5f5f5" stroke="${K}" stroke-width="1.5"/><circle cx="86" cy="92" r="12" fill="url(#rg2)" stroke="${K}" stroke-width="2"/><path d="M80 90h12M80 95h12" stroke="${K}" stroke-width="1.5"/></g>
 <circle cx="50" cy="40" r="16" fill="url(#rg2)" stroke="${K}" stroke-width="2"/>
 <path d="M32 36L28 ${f==2?4:12}L40 24L45 ${f==2?-2:4}L54 22L65 ${f==2?0:8}L66 26L74 ${f==2?8:16}L68 38Q50 28 32 38Z" fill="${f==2?'#ffb300':'#8c1111'}" stroke="${K}" stroke-width="2"/>
 <path d="M33 35Q50 28 67 35L67 41Q50 34 33 41Z" fill="#f5f5f5" stroke="${K}" stroke-width="1.5"/><path d="M67 37l10 4-9 3zM67 37l8-4 0 6z" fill="#f5f5f5" stroke="${K}" stroke-width="1"/>
 <path d="M38 45l8 2M62 45l-8 2" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="44" cy="48" rx="2.4" ry="2.8" fill="${f==2?'#ff1744':'#222'}"/><ellipse cx="56" cy="48" rx="2.4" ry="2.8" fill="${f==2?'#ff1744':'#222'}"/><path d="M42 55Q50 52 58 55" fill="none" stroke="#7a3a2a" stroke-width="1.6"/><path d="M58 40l4 9" stroke="#b23a2a" stroke-width="1.5"/></svg>`}
