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
 roster:[ // Pokemon-style stats: hp,atk,def,spa,spd,spe. moves: k=slot, p=power, t=p(hysical)/s(pecial), u=button type name (fire, water, ...) (blank if empty)
  {id:"red",name:"Ryuken Crimson",role:"Brawler",color:"#ff3b30",desc:"Slow but specialized in attack, with high health.",
   stats:{hp:85,atk:70,def:60,spa:30,spd:40,spe:35},
   moves:[{k:"basic",n:"Iron Fist",u:"normal",p:45,t:"p"},{k:"ability",n:"Flame Knuckle",u:"fire",p:80,t:"s"},{k:"range",n:"Shockwave Punch",u:"fight",p:60,t:"s",range:1},{k:"final",n:"Last Inferno Crash",u:"rock",p:300,t:"p"},{k:"ult",n:"Crimson Meteor Fist",u:"fire",p:200,t:"p"}],
   form2:{name:"Ryuken: Berserk Rage",color:"#ff0a0a",desc:"Turns redder and bigger. Attack and speed x5, but health is cut in half.",mult:{atk:5,def:1,spa:1,spd:1,spe:5,hp:.5},names:["Berserk Fist","Blood Knuckle","Rage Wave","Final: Ragnarok Crash","Apocalypse Fist"],ui:["fight","dragon","fire","dark","dragon"]}},
  {id:"blue",name:"Kaito Azure",role:"Magic caster",color:"#0a84ff",desc:"Glass cannon: huge special attack and speed, low defense.",
   stats:{hp:45,atk:30,def:30,spa:90,spd:40,spe:80},
   moves:[{k:"basic",n:"Staff Strike",u:"normal",p:45,t:"p"},{k:"ability",n:"Arcane Bolt",u:"psychic",p:90,t:"s"},{k:"range",n:"Elemental Barrage",u:"electric",p:70,t:"s",range:1},{k:"final",n:"Genesis Beam",u:"ice",p:300,t:"s"},{k:"ult",n:"Cataclysm Spell",u:"water",p:180,t:"s"}],
   form2:{name:"Kaito: Elemental Ascension",color:"#cfe8ff",desc:"White eyes, floats with fire, water, earth and wind orbiting. Special attack and defense x5, but slower.",mult:{atk:1,def:5,spa:5,spd:5,spe:.5,hp:1},names:["Void Strike","Nova Bolt","Elemental Storm","Final: Genesis Nova","Cataclysm Prime"],ui:["psychic","ghost","water","dragon","electric"]}}
 ]};
const store={get:(k,d)=>{try{const v=localStorage.getItem('mba_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('mba_'+k,JSON.stringify(v))}catch(e){}}};
const idb={open:()=>new Promise((r,j)=>{const q=indexedDB.open('mba',1);q.onupgradeneeded=()=>q.result.createObjectStore('chars',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=()=>j()}),
 async all(){try{const d=await this.open();return await new Promise(r=>{const q=d.transaction('chars').objectStore('chars').getAll();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])})}catch(e){return[]}},
 async put(o){const d=await this.open();return new Promise(r=>{const t=d.transaction('chars','readwrite');t.objectStore('chars').put(o);t.oncomplete=r})},
 async del(id){const d=await this.open();return new Promise(r=>{const t=d.transaction('chars','readwrite');t.objectStore('chars').delete(id);t.oncomplete=r})}};
const allChars=async()=>CONFIG.roster.concat(await idb.all());
const statsOf=(c,f)=>{const s={...c.stats};if(f==2){const m=(c.form2&&c.form2.mult)||CONFIG.customForm;for(const k in s)if(k!='hp')s[k]=Math.round(s[k]*(m[k]??1))}return s};
const hpMult=c=>((c.form2&&c.form2.mult)||CONFIG.customForm).hp??1;
const maxHp=s=>s.hp*4+60;
function pickBg(file,cb){const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const s=Math.min(1,1000/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);store.set('menubg',c.toDataURL('image/jpeg',.8));cb&&cb()};i.src=r.result};r.readAsDataURL(file)}
function fig(c,f,pose){
 if(c.custom){const s=c.sprites||{};return `<img class="fig custom${f==2?' f2':''}" src="${(f==2&&s.transform)||s[pose]||s.stance}" alt="">`}
 const e=f==2?'#fff':'#0a2a6a',col=f==2?c.form2.color:c.color;
 if(c.id=='blue')return `<svg viewBox="0 0 100 120" class="fig blue${f==2?' f2':''}">${f==2?'<g class="orbs"><circle cx="50" cy="6" r="6" fill="#ff5a36"/><circle cx="94" cy="60" r="6" fill="#35a7ff"/><circle cx="50" cy="114" r="6" fill="#7bd957"/><circle cx="6" cy="60" r="6" fill="#f2f2ff"/></g>':''}<path d="M50 4 72 34H28Z" fill="${c.color}"/><circle cx="50" cy="42" r="14" fill="#f1d3b8"/><circle cx="44" cy="42" r="2.8" fill="${e}"/><circle cx="56" cy="42" r="2.8" fill="${e}"/><path d="M30 58Q50 50 70 58L78 112H22Z" fill="${col}"/><rect x="82" y="30" width="3" height="84" fill="#8b5a2b"/><circle cx="83.5" cy="28" r="6" fill="${f==2?'#fff':'#7bd9ff'}"/></svg>`;
 return `<svg viewBox="0 0 100 120" class="fig red${f==2?' f2':''}"><path d="M30 24 38 6 46 20 54 4 62 20 72 8 70 34H30Z" fill="#7a0d0d"/><circle cx="50" cy="40" r="16" fill="#f1c9a5"/><path d="M38 34 62 38" stroke="#222" stroke-width="3"/><circle cx="44" cy="42" r="2.2"/><circle cx="56" cy="42" r="2.2"/><rect x="24" y="58" width="52" height="38" rx="10" fill="${col}"/><circle cx="17" cy="78" r="12" fill="#f1c9a5"/><circle cx="83" cy="78" r="12" fill="#f1c9a5"/><rect x="30" y="96" width="16" height="20" rx="4" fill="#3a0a0a"/><rect x="54" y="96" width="16" height="20" rx="4" fill="#3a0a0a"/></svg>`}
