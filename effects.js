/* Status effects, sprite animation helpers and transformation visuals (shared by battle + Custom maker) */
const FXLIB=[
 // ---- Pokemon-style ----
 {cat:'Pokémon-style',id:'burn',name:'Burn',icon:'🔥',color:'#ff6a00',target:'foe',turns:3,dot:6,mods:{atk:.6}},
 {cat:'Pokémon-style',id:'poison',name:'Poison',icon:'☠️',color:'#a040c0',target:'foe',turns:4,dot:8},
 {cat:'Pokémon-style',id:'paralysis',name:'Paralysis',icon:'⚡',color:'#ffd60a',target:'foe',turns:3,skip:.25,mods:{spe:.5}},
 {cat:'Pokémon-style',id:'sleep',name:'Sleep',icon:'💤',color:'#8ab4ff',target:'foe',turns:2,skip:1},
 {cat:'Pokémon-style',id:'freeze',name:'Freeze',icon:'❄️',color:'#7fe0ff',target:'foe',turns:2,skip:.8},
 {cat:'Pokémon-style',id:'confusion',name:'Confusion',icon:'💫',color:'#ff8cf0',target:'foe',turns:3,selfhit:.33},
 {cat:'Pokémon-style',id:'atkup',name:'Attack Up',icon:'⬆️',color:'#ff3b30',target:'self',turns:3,mods:{atk:1.5}},
 {cat:'Pokémon-style',id:'defup',name:'Defense Up',icon:'🛡️',color:'#4da3ff',target:'self',turns:3,mods:{def:1.5,spd:1.25}},
 {cat:'Pokémon-style',id:'spaup',name:'Sp. Atk Up',icon:'🔮',color:'#bf5af2',target:'self',turns:3,mods:{spa:1.5}},
 {cat:'Pokémon-style',id:'speup',name:'Speed Up',icon:'💨',color:'#7bd957',target:'self',turns:3,mods:{spe:1.6}},
 {cat:'Pokémon-style',id:'atkdown',name:'Attack Down',icon:'⬇️',color:'#ff8a4c',target:'foe',turns:3,mods:{atk:.67}},
 {cat:'Pokémon-style',id:'defdown',name:'Defense Down',icon:'💔',color:'#e8584c',target:'foe',turns:3,mods:{def:.67,spd:.8}},
 {cat:'Pokémon-style',id:'spedown',name:'Speed Down',icon:'🐌',color:'#9aa5b8',target:'foe',turns:3,mods:{spe:.5}},
 // ---- Anime-style ----
 {cat:'Anime-style',id:'bleed',name:'Bleed',icon:'🩸',color:'#c0102a',target:'foe',turns:4,dot:5},
 {cat:'Anime-style',id:'curse',name:'Curse',icon:'👁️',color:'#6a2c91',target:'foe',turns:4,dot:3,mods:{atk:.8,spa:.8}},
 {cat:'Anime-style',id:'seal',name:'Seal',icon:'🔒',color:'#ffd9a0',target:'foe',turns:3,seal:['big']},
 {cat:'Anime-style',id:'rage',name:'Rage',icon:'😡',color:'#ff2020',target:'self',turns:3,mods:{atk:1.6,spa:1.3,def:.7}},
 {cat:'Anime-style',id:'barrier',name:'Barrier',icon:'🔰',color:'#5ad1ff',target:'self',turns:2,take:.5},
 {cat:'Anime-style',id:'regen',name:'Aura Regen',icon:'✨',color:'#9dffb0',target:'self',turns:3,dot:-8},
 {cat:'Anime-style',id:'timeslow',name:'Time Slow',icon:'⌛',color:'#c9b8ff',target:'foe',turns:3,skip:.15,mods:{spe:.4}},
 {cat:'Anime-style',id:'vulnerable',name:'Vulnerable',icon:'💥',color:'#ffb347',target:'foe',turns:3,take:1.4},
 {cat:'Anime-style',id:'awakening',name:'Awakening',icon:'🌟',color:'#fff176',target:'self',turns:3,mods:{atk:1.25,def:1.25,spa:1.25,spd:1.25,spe:1.25}},
 {cat:'Anime-style',id:'gearup',name:'Gear Up',icon:'⚙️',color:'#ffa726',target:'self',turns:3,mods:{spe:1.5,atk:1.2}},
 {cat:'Anime-style',id:'domain',name:'Domain Field',icon:'🌌',color:'#5e35b1',target:'foe',turns:3,mods:{spe:.6,spa:.7}},
 // ---- JoJo-style (inspired by every part) ----
 {cat:'JoJo-style',id:'timestop',name:'Time Stop',icon:'🕐',color:'#ffd54f',target:'foe',turns:1,skip:1},
 {cat:'JoJo-style',id:'hamon',name:'Hamon Overdrive',icon:'🌞',color:'#ffca28',target:'self',turns:3,dot:-5,mods:{atk:1.3,spa:1.3}},
 {cat:'JoJo-style',id:'barrage',name:'Stand Barrage',icon:'👊',color:'#7e57c2',target:'self',turns:3,mods:{atk:1.8,spe:1.3,def:.8}},
 {cat:'JoJo-style',id:'bombmark',name:'Bomb Mark',icon:'💣',color:'#ff7043',target:'foe',turns:3,boom:25},
 {cat:'JoJo-style',id:'lifegiver',name:'Life Giver',icon:'🌿',color:'#66bb6a',target:'self',turns:3,dot:-10},
 {cat:'JoJo-style',id:'vampire',name:'Vampiric Bite',icon:'🧛',color:'#b71c1c',target:'foe',turns:3,dot:6,drain:true},
 {cat:'JoJo-style',id:'menacing',name:'Menacing Aura',icon:'😨',color:'#8d6e63',target:'foe',turns:3,mods:{atk:.75,spa:.75}},
 {cat:'JoJo-style',id:'steelspin',name:'Golden Spin',icon:'🌀',color:'#ffd740',target:'self',turns:3,mods:{atk:1.3,spe:1.3},take:.85},
 {cat:'JoJo-style',id:'gravity',name:'Gravity Shift',icon:'🪐',color:'#9575cd',target:'foe',turns:3,mods:{spe:.5},take:1.2},
 // ---- Fantasy mage (inspired by Frieren-style magic journeys) ----
 {cat:'Fantasy mage',id:'manasup',name:'Mana Suppression',icon:'🤫',color:'#80cbc4',target:'self',turns:3,take:.8,mods:{spe:1.4}},
 {cat:'Fantasy mage',id:'flower',name:'Flower Field',icon:'🌸',color:'#f48fb1',target:'self',turns:3,dot:-6,mods:{spd:1.2}},
 {cat:'Fantasy mage',id:'petrify',name:'Petrify',icon:'🪨',color:'#90a4ae',target:'foe',turns:2,skip:.7},
 {cat:'Fantasy mage',id:'illusion',name:'Illusion',icon:'🪞',color:'#ce93d8',target:'foe',turns:3,selfhit:.4},
 {cat:'Fantasy mage',id:'hero',name:"Hero's Resolve",icon:'🗡️',color:'#4fc3f7',target:'self',turns:3,mods:{atk:1.4,def:1.3}},
 {cat:'Fantasy mage',id:'magebar',name:'Mage Barrier',icon:'🔷',color:'#29b6f6',target:'self',turns:2,take:.6},
 {cat:'Fantasy mage',id:'manaburn',name:'Mana Burn',icon:'🔻',color:'#ef5350',target:'foe',turns:3,en:-30},
 {cat:'Fantasy mage',id:'manasurge',name:'Mana Surge',icon:'💧',color:'#26c6da',target:'self',turns:3,en:30},
 {cat:'Fantasy mage',id:'wardbreak',name:'Ward Break',icon:'🔓',color:'#ffb74d',target:'foe',turns:3,take:1.3,mods:{def:.8,spd:.8}},
 // ---- Elemental statuses (set up reactions, see REACT in skills.js) ----
 {cat:'Elemental',id:'wet',name:'Soaked',icon:'💧',color:'#4da3ff',target:'foe',turns:3,mods:{spe:.9}},
 {cat:'Elemental',id:'toxic',name:'Toxic',icon:'🧪',color:'#7b1fa2',target:'foe',turns:5,dot:4,stack:3},
 {cat:'Elemental',id:'leech',name:'Leech Seed',icon:'🌱',color:'#66bb6a',target:'foe',turns:4,dot:6,drain:1},
 // ---- Competitive tools (shields, sustain, evasion, cleanse...) ----
 {cat:'Competitive',id:'shield',name:'Energy Shield',icon:'🛡️',color:'#4dd0e1',target:'self',turns:3,shield:25,cost:20},
 {cat:'Competitive',id:'aegis',name:'Aegis',icon:'🔰',color:'#ffd54f',target:'self',turns:2,shield:40,cost:35},
 {cat:'Competitive',id:'thornarmor',name:'Thorn Armor',icon:'🌵',color:'#7cb342',target:'self',turns:3,thorns:25,take:.9,cost:20},
 {cat:'Competitive',id:'bloodlust',name:'Bloodthirst',icon:'🩸',color:'#c62828',target:'self',turns:3,steal:25,mods:{atk:1.1},cost:25},
 {cat:'Competitive',id:'mirage',name:'Mirage',icon:'🌫️',color:'#b0bec5',target:'self',turns:3,eva:.3,cost:20},
 {cat:'Competitive',id:'focus',name:'Focus',icon:'🎯',color:'#ff7043',target:'self',turns:2,mods:{atk:1.3,spa:1.3},cost:15},
 {cat:'Competitive',id:'haste',name:'Haste',icon:'💨',color:'#80deea',target:'self',turns:3,mods:{spe:1.4},en:10,cost:15},
 {cat:'Competitive',id:'purify',name:'Purify',icon:'🧼',color:'#e1f5fe',target:'self',cleanse:1,cost:20},
 {cat:'Competitive',id:'recover',name:'Recover',icon:'💚',color:'#69f0ae',target:'self',iheal:12,cost:15},
 {cat:'Competitive',id:'surge',name:'Energy Surge',icon:'🔋',color:'#ffee58',target:'self',ien:50,cost:30},
 {cat:'Competitive',id:'disrupt',name:'Dispel',icon:'🌀',color:'#9575cd',target:'foe',dispel:1,cost:15},
 {cat:'Competitive',id:'siphon',name:'Mana Siphon',icon:'🕳️',color:'#5c6bc0',target:'foe',ien:-40},
 {cat:'Competitive',id:'regen',name:'Regrowth',icon:'🌿',color:'#81c784',target:'self',turns:3,dot:-7,cost:20},
 {cat:'Competitive',id:'vulnerable',name:'Vulnerable',icon:'🎯',color:'#ff8a65',target:'foe',turns:3,take:1.25},
 {cat:'Competitive',id:'timestop',name:'Time Stop',icon:'⏳',color:'#fff176',target:'foe',turns:1,skip:1},
 // ---- Advanced (v16 mechanics: miss, reflect, endure, deal, instant damage) ----
 {cat:'Advanced',id:'blind',name:'Blind',icon:'🕶️',color:'#9e9e9e',target:'foe',turns:3,miss:.35},
 {cat:'Advanced',id:'reflectward',name:'Reflect Ward',icon:'🪞',color:'#80d8ff',target:'self',turns:3,reflect:30,cost:25},
 {cat:'Advanced',id:'endure',name:'Endure',icon:'🧱',color:'#bcaaa4',target:'self',turns:2,endure:1,cost:25},
 {cat:'Advanced',id:'empower',name:'Empower',icon:'💪',color:'#ff7043',target:'self',turns:3,deal:1.3,cost:20},
 {cat:'Advanced',id:'weaken',name:'Weaken',icon:'🥀',color:'#a1887f',target:'foe',turns:3,deal:.7},
 {cat:'Advanced',id:'smite',name:'Smite',icon:'⚡',color:'#ffee58',target:'foe',idmg:14,cost:25},
 {cat:'Advanced',id:'timebomb',name:'Time Bomb',icon:'⏱️',color:'#ff5722',target:'foe',turns:3,dot:4,boom:15},
 // ---- Clash Arena rules (v18): advantage, heads chance, taunt, sanity, action advance, elemental weakness ----
 {cat:'Clash',id:'provoke',name:'Provoke',icon:'📢',color:'#ff8a65',target:'self',turns:2,taunt:1,take:.85},
 {cat:'Clash',id:'exposed',name:'Exposed',icon:'🎯',color:'#ff5252',target:'foe',turns:3,advt:1,take:1.1},
 {cat:'Clash',id:'inspire',name:'Inspired',icon:'🎵',color:'#ffd54a',target:'self',turns:3,heads:.15,deal:1.1},
 {cat:'Clash',id:'dread',name:'Dread',icon:'😨',color:'#7e57c2',target:'foe',turns:3,san:-8,heads:-.15},
 {cat:'Clash',id:'serenity',name:'Serenity',icon:'🕊️',color:'#b3e5fc',target:'self',turns:3,san:8,heads:.1},
 {cat:'Clash',id:'quicken',name:'Quicken',icon:'⏩',color:'#69f0ae',target:'self',adv:35},
 {cat:'Clash',id:'hinder',name:'Hinder',icon:'⏪',color:'#90a4ae',target:'foe',dly:30},
 {cat:'Clash',id:'brittle',name:'Brittle',icon:'🧊',color:'#b3e5fc',target:'foe',turns:3,wkto:['fight','rock','steel']},
 {cat:'Clash',id:'drenched',name:'Drenched',icon:'💦',color:'#4fc3f7',target:'foe',turns:3,wkto:['electric','grass']},
 {cat:'Clash',id:'scorched',name:'Scorched',icon:'🌋',color:'#ff7043',target:'foe',turns:3,wkto:['water','ground','rock']},
 {cat:'Clash',id:'ironclad',name:'Ironclad',icon:'🔩',color:'#b0bec5',target:'self',turns:3,rs:['normal','fight','flying','bug'],ac:2},
 {cat:'Clash',id:'lucky',name:'Lucky Star',icon:'🍀',color:'#76ff03',target:'self',turns:3,advg:1},
 {cat:'Clash',id:'jinx',name:'Jinx',icon:'🌀',color:'#ce93d8',target:'foe',turns:3,advg:-1,heads:-.1},
 {cat:'Clash',id:'overcharge',name:'Overcharge',icon:'🔋',color:'#ffeb3b',target:'self',turns:3,ultm:1.6},
 // ---- Clash passives: every fighter has one permanent rule ----
 {cat:'Clash passive',trait:1,id:'ct_bastion',name:'Bastion',icon:'🏰',color:'#90a4ae',target:'self',turns:99,take:.86,ac:2},
 {cat:'Clash passive',trait:1,id:'ct_blaze',name:'Cinder Heart',icon:'🔥',color:'#ff7043',target:'self',turns:99,heads:.08,deal:1.08},
 {cat:'Clash passive',trait:1,id:'ct_storm',name:'Stormcharge',icon:'⚡',color:'#ffd60a',target:'self',turns:99,ultm:1.3,mods:{spe:1.08}},
 {cat:'Clash passive',trait:1,id:'ct_bloom',name:'Evergreen',icon:'🌿',color:'#69f0ae',target:'self',turns:99,dot:-3,san:2},
 {cat:'Clash passive',trait:1,id:'ct_veil',name:'Shadow Veil',icon:'🌑',color:'#9575cd',target:'self',turns:99,eva:.12},
 {cat:'Clash passive',trait:1,id:'ct_halo',name:'Halo',icon:'😇',color:'#fff59d',target:'self',turns:99,san:3,heads:.05},
 {cat:'Clash passive',trait:1,id:'ct_scale',name:'Dragonscale',icon:'🐉',color:'#ff8a65',target:'self',turns:99,thorns:8,mods:{atk:1.08}},
 {cat:'Clash passive',trait:1,id:'ct_rime',name:'Rime Mantle',icon:'❄️',color:'#b3e5fc',target:'self',turns:99,take:.93,reflect:8},
 {cat:'Clash passive',trait:1,id:'ct_venom',name:'Toxic Blood',icon:'🧪',color:'#ba68c8',target:'self',turns:99,steal:8},
 {cat:'Clash passive',trait:1,id:'ct_arcane',name:'Arcane Focus',icon:'🔮',color:'#7986cb',target:'self',turns:99,heads:.1,ultm:1.2},
 {cat:'Clash passive',trait:1,id:'ct_oath',name:'Oathkeeper',icon:'⚔️',color:'#cfd8dc',target:'self',turns:99,take:.92,advt:0,ac:1,heads:.05},
 {cat:'Clash passive',trait:1,id:'ct_mend',name:'Moonlit Grace',icon:'🌙',color:'#d1c4e9',target:'self',turns:99,san:3,ultm:1.25},
 {cat:'Clash passive',trait:1,id:'ct_tide',name:'Rolling Tide',icon:'🌊',color:'#4fc3f7',target:'self',turns:99,mods:{spd:1.12},dot:-2},
 {cat:'Clash passive',trait:1,id:'ct_trick',name:'Wild Card',icon:'🃏',color:'#f06292',target:'self',turns:99,advg:1,heads:-.05},
 {cat:'Clash passive',trait:1,id:'ct_quake',name:'Tremor',icon:'🪨',color:'#bcaaa4',target:'self',turns:99,mods:{atk:1.1},thorns:6},
 // ---- Fighter signature effects ----
 {cat:'Signature',id:'soulmark',name:'Soul Mark',icon:'🔖',color:'#b388ff',target:'foe',turns:3,take:1.2,dot:3},
 // ---- Form traits: permanent perks while in Form 2 (pick one in the Custom maker's Stats tab) ----
 {cat:'Form trait',trait:1,id:'tr_berserk',name:'Berserker Blood',icon:'💢',color:'#ff1744',target:'self',turns:99,mods:{atk:1.15,spa:1.15},steal:10},
 {cat:'Form trait',trait:1,id:'tr_regen',name:'Regeneration',icon:'💚',color:'#69f0ae',target:'self',turns:99,dot:-6},
 {cat:'Form trait',trait:1,id:'tr_armor',name:'Aura Armor',icon:'🛡️',color:'#90caf9',target:'self',turns:99,take:.85},
 {cat:'Form trait',trait:1,id:'tr_overdrive',name:'Overdrive',icon:'⚙️',color:'#ffca28',target:'self',turns:99,en:20},
 {cat:'Form trait',trait:1,id:'tr_vamp',name:'Vampiric Aura',icon:'🧛',color:'#d50000',target:'self',turns:99,steal:20},
 {cat:'Form trait',trait:1,id:'tr_haste',name:'Phantom Step',icon:'👣',color:'#b39ddb',target:'self',turns:99,eva:.15,mods:{spe:1.15}},
 {cat:'Form trait',trait:1,id:'tr_thorn',name:'Thorn Aura',icon:'🥀',color:'#8bc34a',target:'self',turns:99,thorns:20,take:.95},
 {cat:'Form trait',trait:1,id:'tr_sage',name:'Arcane Insight',icon:'🔮',color:'#ba68c8',target:'self',turns:99,mods:{spa:1.2,spd:1.15},en:10},
 {cat:'Form trait',trait:1,id:'tr_glass',name:'Glass Cannon',icon:'💎',color:'#ff80ab',target:'self',turns:99,mods:{atk:1.25,spa:1.25},take:1.1},
 {cat:'Form trait',trait:1,id:'tr_iron',name:'Iron Will',icon:'🪨',color:'#b0bec5',target:'self',turns:99,mods:{def:1.2,spd:1.2,spe:.95}},
 {cat:'Form trait',trait:1,id:'tr_lucky',name:'Lucky Star',icon:'🍀',color:'#9ccc65',target:'self',turns:99,eva:.2},
 {cat:'Form trait',trait:1,id:'tr_focus',name:'Laser Focus',icon:'🎯',color:'#ffab40',target:'self',turns:99,mods:{atk:1.15,spa:1.15},en:5},
 {cat:'Form trait',trait:1,id:'tr_phoenix',name:'Phoenix Heart',icon:'🔥',color:'#ff7043',target:'self',turns:99,dot:-4,take:.9},
 {cat:'Form trait',trait:1,id:'tr_siphon',name:'Soul Siphon',icon:'👻',color:'#9575cd',target:'self',turns:99,steal:15,mods:{spa:1.1}},
 {cat:'Form trait',trait:1,id:'tr_titan',name:'Titan Skin',icon:'🗿',color:'#8d6e63',target:'self',turns:99,take:.8,mods:{spe:.9}},
 {cat:'Form trait',trait:1,id:'tr_gale',name:'Gale Force',icon:'🌪️',color:'#4dd0e1',target:'self',turns:99,mods:{spe:1.25},eva:.1},
 {cat:'Form trait',trait:1,id:'tr_zen',name:'Inner Peace',icon:'🧘',color:'#80cbc4',target:'self',turns:99,en:15,dot:-3},
 {cat:'Form trait',trait:1,id:'tr_bulwark',name:'Bulwark',icon:'🏰',color:'#90a4ae',target:'self',turns:99,mods:{def:1.15},thorns:15,take:.92},
 {cat:'Form trait',trait:1,id:'tr_predator',name:'Predator',icon:'🐺',color:'#ef5350',target:'self',turns:99,mods:{atk:1.15,spe:1.1},steal:8}];
const TRNAME={atk:'Attack',def:'Defense',spa:'Sp. Atk',spd:'Sp. Def',spe:'Speed'};
/* plain-language description of a trait (built-in or custom), used by the FAQ, stats tab and trait maker */
const traitDesc=d=>d?fxDesc(d).join(', '):'';
const FXTRAITS=()=>fxAll().filter(e=>e.trait);
const FXEXTRA=[];
const fxAll=()=>FXLIB.concat(store.get('fx',[]).map(e=>({cat:'Custom',...e})),FXEXTRA);
const fxDef=id=>fxAll().find(e=>e.id==id);
const TSTYLE={red:'fire',blue:'sparkle'};
const tstyle=c=>c.tstyle||TSTYLE[c.id]||'aura';
/* ---- sprite animation: frames cycle at a custom speed ---- */
/* Per-frame settings live in parallel arrays on the animation: h = hold beats, s = size (1 = normal), ox/oy = offset in % of the sprite, fl = flipped.
   Playback options: fps, mode (loop / once / pingpong / reverse / revonce / bounce / random), ls = loop from, stop = last frame, rep = repeat count (0 = forever), dl = start delay (ms), px = crisp pixels. */
const ANIM_MODES=[['loop','Loop'],['once','Play once (hold last frame)'],['pingpong','Ping-pong'],['reverse','Reverse loop'],['revonce','Reverse once (hold first frame)'],['bounce','Bounce once (there and back)'],['random','Random frames']];
function showFrame(img,a,i){if(!img||!a||!a.f||!a.f[i])return;img.src=a.f[i];
 const s=(a.s&&a.s[i])||1,x=(a.ox&&a.ox[i])||0,y=(a.oy&&a.oy[i])||0,fl=a.fl&&a.fl[i];
 if(s!=1||x||y||fl){img.style.transformOrigin=img.classList.contains('fig')?'50% 100%':'50% 50%';img.style.scale=(fl?-s:s)+' '+s;img.style.translate=x+'% '+(-y)+'%'}else{img.style.scale=img.style.translate=img.style.transformOrigin=''}}
function animImg(img,a){if(!img)return;clearInterval(img._t);clearTimeout(img._d);img.style.scale=img.style.translate=img.style.transformOrigin=img.style.imageRendering='';
 if(!a||!a.f||a.f.length<2)return;
 const n=a.f.length,mode=a.mode||'loop',ls=Math.min(Math.max((a.ls||1)-1,0),n-1),en=a.stop>0?Math.min(a.stop,n)-1:n-1,rep=a.rep||0;
 let i=(mode=='reverse'||mode=='revonce')?en:0,d=(mode=='reverse'||mode=='revonce')?-1:1,w=0,cyc=0;
 if(a.px)img.style.imageRendering='pixelated';
 showFrame(img,a,i);
 const stop=()=>clearInterval(img._t),done=()=>{if(rep&&++cyc>=rep){stop();return true}return false};
 const step=()=>{
  if(mode=='once'){if(i>=en){stop();return}i++}
  else if(mode=='revonce'){if(i<=0){stop();return}i--}
  else if(mode=='bounce'){i+=d;if(d>0&&i>=en){i=en;d=-1}else if(d<0&&i<=0){i=0;stop()}}
  else if(mode=='pingpong'){i+=d;if(i>=en){i=en;d=-1}else if(i<=0){i=0;d=1;if(done())return}}
  else if(mode=='reverse'){i--;if(i<0){i=en;if(done())return}}
  else if(mode=='random'){i=Math.floor(Math.random()*(en+1));if(++w2>en&&done())return}
  else{i++;if(i>en){if(done()){i=en;return}i=Math.min(ls,en)}}
  showFrame(img,a,i)};
 let w2=0;
 const run=()=>{img._t=setInterval(()=>{if(!img.isConnected){stop();return}
  if(++w<((a.h&&a.h[i])||1))return;w=0;step()},1000/Math.max(1,a.fps||8))};
 if(a.dl>0)img._d=setTimeout(run,a.dl);else run()}
// which stored slot a pose uses (form 2 falls back to its stance, then the Transformation sprite, then form 1)
function slotKey(c,f,k){const s=c.sprites||{},t=c.sprites2||{};if(k=='transform')return s.transform?'transform':slotKey(c,f,'stance');if(f==2){if(t[k])return 'f2_'+k;if(t.stance)return 'f2_stance';if(s.transform)return 'transform'}return s[k]?k:'stance'}
const slotAnim=(c,f,k)=>(c.anim||{})[slotKey(c,f,k)];
/* ---- mid-transformation visual: charge-up, rings, particles (or your own VFX sprite), flash, then swap ---- */
const TPART={aura:'●',lightning:'⚡',fire:'🔥',ice:'❄️',sparkle:'✨'};
function playTransform(arena,f,style,color,swap,vfx){return new Promise(res=>{
 const o=document.createElement('div');o.className='tfx t-'+style;o.style.setProperty('--c',color);
 const r=f.getBoundingClientRect(),a=arena.getBoundingClientRect();o.style.left=(r.left-a.left+r.width/2)+'px';o.style.top=(r.top-a.top+r.height/2)+'px';
 let h='<i class="ring"></i><i class="ring r2"></i><i class="ring r3"></i><i class="flash"></i>';
 if(vfx&&vfx.src){const z=Math.round(150*(vfx.s||1));h+=`<img class="tv" src="${vfx.src}" alt="" style="width:${z}px;height:${z}px;left:${-z/2}px;top:${-z*.75}px">`}
 else for(let k=0;k<16;k++)h+=`<b style="--x:${Math.round(Math.random()*120-60)}px;--d:${(Math.random()*.9).toFixed(2)}s">${TPART[style]||'●'}</b>`;
 o.innerHTML=h;arena.appendChild(o);const tv=o.querySelector('.tv');if(tv)animImg(tv,vfx.a);f.classList.add('charging');f.style.setProperty('--c',color);
 setTimeout(()=>{swap&&swap()},1150);setTimeout(()=>{f.classList.remove('charging');o.remove();res()},2100)})}

/* ---- v16: effect description + power meter shared by the maker ---- */
const FXSTAT={atk:'Attack',def:'Defense',spa:'Sp. Atk',spd:'Sp. Def',spe:'Speed'};
const PASSIVES={red:'ct_blaze',blue:'ct_arcane',p_sora:'ct_storm',p_mira:'ct_bloom',p_zeke:'ct_veil',p_gorath:'ct_bastion',p_lumi:'ct_halo',p_drako:'ct_scale',p_yuki:'ct_rime',p_nyx:'ct_venom',p_aegis:'ct_oath',p_sera:'ct_mend',p_marin:'ct_tide',p_jinx:'ct_trick',p_rex:'ct_quake'};
function fxDesc(d){if(!d)return[];const p=[],self=d.target=='self',pc=v=>Math.round(v*100);
 Object.entries(d.mods||{}).forEach(([k,v])=>{const n=Math.round((v-1)*100);if(n)p.push((n>0?'+':'')+n+'% '+(FXSTAT[k]||k))});
 if(d.dot>0)p.push(d.dot+'% max HP damage each turn'+(d.drain?', healing the caster':''));if(d.dot<0)p.push('heals '+(-d.dot)+'% max HP each turn');
 if(d.stack)p.push('damage grows +'+d.stack+'% each turn');
 if(d.en)p.push((d.en>0?'+':'')+d.en+' energy each turn');
 if(d.take&&d.take!=1)p.push('takes x'+d.take+' damage');if(d.deal&&d.deal!=1)p.push('deals x'+d.deal+' damage');
 if(d.eva)p.push(pc(d.eva)+'% evasion');if(d.miss)p.push(pc(d.miss)+'% chance attacks miss');
 if(d.skip)p.push(pc(d.skip)+'% chance to lose the turn');if(d.selfhit)p.push(pc(d.selfhit)+'% chance to hurt itself');
 if(d.thorns)p.push('thorns '+d.thorns+'% (melee)');if(d.reflect)p.push('reflects '+d.reflect+'% of damage taken');if(d.steal)p.push('lifesteal '+d.steal+'%');
 if(d.shield)p.push('absorbs '+d.shield+'% max HP');if(d.endure)p.push('survives one lethal hit at 1 HP');if(d.seal)p.push('seals big skills');
 if(d.cleanse)p.push('cleanses ailments');if(d.dispel)p.push('dispels buffs');
 if(d.idmg)p.push('instant '+d.idmg+'% max HP damage');if(d.iheal)p.push('instant heal '+d.iheal+'%');if(d.ien)p.push('instant '+(d.ien>0?'+':'')+d.ien+' energy');
 if(d.boom)p.push('explodes for '+d.boom+'% when it ends');
 if(d.heads)p.push((d.heads>0?'+':'')+Math.round(d.heads*100)+'% coin heads chance');if(d.san)p.push((d.san>0?'+':'')+d.san+' sanity each turn');
 if(d.advg)p.push(d.advg>0?'attacks with advantage':'attacks with disadvantage');if(d.advt)p.push('attacks against it have advantage');if(d.ac)p.push('+'+d.ac+' armor class');
 if(d.taunt)p.push('foes must target it');if(d.ultm&&d.ultm!=1)p.push('x'+d.ultm+' ultimate charge');if(d.adv)p.push('acts '+d.adv+'% sooner');if(d.dly)p.push('acts '+d.dly+'% later');
 if(d.wkto&&d.wkto.length)p.push('weak to '+d.wkto.join('/'));if(d.rs&&d.rs.length)p.push('resists '+d.rs.join('/'));return p}
function fxPower(d){const sg=d.target=='self'?1:-1;let t=0;
 Object.values(d.mods||{}).forEach(v=>t+=sg*(v-1)*10);
 if(d.dot)t+=(d.target=='self'?(d.dot<0?-d.dot*.5:-d.dot*.3):(d.dot>0?d.dot*.6:-d.dot*.3))+(d.stack||0)*.3;
 if(d.en)t+=Math.abs(d.en)/6;
 if(d.take&&d.take!=1)t+=(d.target=='self'?(1-d.take)*20:(d.take-1)*15);
 if(d.deal&&d.deal!=1)t+=(d.target=='self'?(d.deal-1)*14:(1-d.deal)*14);
 t+=(d.eva||0)*25+(d.miss||0)*18+(d.skip||0)*20+(d.selfhit||0)*10+(d.thorns||0)/12+(d.reflect||0)/8+(d.steal||0)/6+(d.seal?3:0);
 t+=Math.abs(d.heads||0)*30+Math.abs(d.san||0)*.4+(d.advg?5:0)+(d.advt?5:0)+(d.ac||0)*2+(d.taunt?4:0)+((d.ultm||1)-1)*8+(d.adv||0)/8+(d.dly||0)/8+((d.wkto||[]).length+(d.rs||[]).length)*2;
 t=t*Math.pow(Math.max(1,Math.min(d.turns||1,6)),.8);
 t+=(d.shield||0)/4+(d.endure?6:0)+(d.cleanse?4:0)+(d.dispel?4:0)+(d.idmg||0)*.7+(d.iheal||0)*.5+Math.abs(d.ien||0)/8+(d.boom||0)/5;
 return Math.max(0,Math.round(t*10)/10)}
const fxTier=p=>p<6?['Light','#8bc34a']:p<14?['Solid','#ffd54f']:p<24?['Strong','#ff9800']:['Overtuned','#ff5252'];
const fxAutoCost=p=>p<8?0:Math.min(60,Math.round((p-5)*1.6/5)*5);

/* Clash Arena kit overrides: support skills for the older healers/buffers (classic mode keeps their original skills) */
const CKIT={
 p_lumi:{s2:{n:'Sanctuary Light',kind:'sup',tgt:'allies',heal:16,p:0,fx:[{id:'purify',ch:1}]},s3:{n:'Holy Mend',kind:'sup',tgt:'ally',heal:40,p:0,fx:[]},s5:{n:'Divine Descent',kind:'sup',rl:'ult',tgt:'allies',heal:34,p:0,fx:[{id:'inspire',ch:1},{id:'aegis',ch:1}]}},
 p_mira:{s3:{n:'Verdant Touch',kind:'sup',tgt:'ally',heal:32,p:0,fx:[{id:'regen',ch:1}]},s4:{n:'Thorn Garden',kind:'sup',tgt:'allies',p:0,heal:6,fx:[{id:'thornarmor',ch:1}]}},
 p_gorath:{s3:{n:'Bulwark Stance',kind:'sup',tgt:'self',p:0,fx:[{id:'provoke',ch:1},{id:'aegis',ch:1}]}},
 p_nyx:{s3:{n:'Quicken Brew',kind:'sup',tgt:'ally',p:0,heal:10,fx:[{id:'quicken',ch:1},{id:'haste',ch:1}]}},
 p_sora:{s3:{n:'Tempest Call',kind:'sup',tgt:'self',p:0,fx:[{id:'quicken',ch:1},{id:'lucky',ch:1}]}},
 p_yuki:{s3:{n:'Frost Barrier',kind:'sup',tgt:'allies',p:0,heal:6,fx:[{id:'ironclad',ch:1}]}},
 red:{s3:{n:'Battle Cry',kind:'sup',tgt:'allies',p:0,fx:[{id:'inspire',ch:1}]}},
 blue:{s2:{n:'Mana Tide',kind:'sup',tgt:'ally',p:0,heal:12,ultg:30,fx:[{id:'serenity',ch:1}]}}};
