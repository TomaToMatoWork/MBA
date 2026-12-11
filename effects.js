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
const traitDesc=d=>{if(!d)return'';const p=[];Object.entries(d.mods||{}).forEach(([k,v])=>{const n=Math.round((v-1)*100);if(n)p.push((n>0?'+':'')+n+'% '+(TRNAME[k]||k))});if(d.steal)p.push('heal '+d.steal+'% of damage dealt');if(d.dot<0)p.push('recover '+Math.abs(d.dot)+'% HP each turn');if(d.take){const n=Math.round((1-d.take)*100);if(n)p.push(n>0?n+'% less damage taken':-n+'% more damage taken')}if(d.en)p.push('+'+d.en+' energy each turn');if(d.thorns)p.push('reflect '+d.thorns+'% damage to melee attackers');if(d.eva)p.push(Math.round(d.eva*100)+'% chance to evade');return p.join(', ')};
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
