/* Status effects + transformation visuals (shared by the battle and the Custom maker) */
const FXLIB=[
 // ---- Pokemon-style ----
 {id:'burn',name:'Burn',icon:'🔥',color:'#ff6a00',target:'foe',turns:3,dot:6,mods:{atk:.6}},
 {id:'poison',name:'Poison',icon:'☠️',color:'#a040c0',target:'foe',turns:4,dot:8},
 {id:'paralysis',name:'Paralysis',icon:'⚡',color:'#ffd60a',target:'foe',turns:3,skip:.25,mods:{spe:.5}},
 {id:'sleep',name:'Sleep',icon:'💤',color:'#8ab4ff',target:'foe',turns:2,skip:1},
 {id:'freeze',name:'Freeze',icon:'❄️',color:'#7fe0ff',target:'foe',turns:2,skip:.8},
 {id:'confusion',name:'Confusion',icon:'💫',color:'#ff8cf0',target:'foe',turns:3,selfhit:.33},
 {id:'atkup',name:'Attack Up',icon:'⬆️',color:'#ff3b30',target:'self',turns:3,mods:{atk:1.5}},
 {id:'defup',name:'Defense Up',icon:'🛡️',color:'#4da3ff',target:'self',turns:3,mods:{def:1.5,spd:1.25}},
 {id:'spaup',name:'Sp. Atk Up',icon:'🔮',color:'#bf5af2',target:'self',turns:3,mods:{spa:1.5}},
 {id:'speup',name:'Speed Up',icon:'💨',color:'#7bd957',target:'self',turns:3,mods:{spe:1.6}},
 {id:'atkdown',name:'Attack Down',icon:'⬇️',color:'#ff8a4c',target:'foe',turns:3,mods:{atk:.67}},
 {id:'defdown',name:'Defense Down',icon:'💔',color:'#e8584c',target:'foe',turns:3,mods:{def:.67,spd:.8}},
 {id:'spedown',name:'Speed Down',icon:'🐌',color:'#9aa5b8',target:'foe',turns:3,mods:{spe:.5}},
 // ---- Anime-style ----
 {id:'bleed',name:'Bleed',icon:'🩸',color:'#c0102a',target:'foe',turns:4,dot:5},
 {id:'curse',name:'Curse',icon:'👁️',color:'#6a2c91',target:'foe',turns:4,dot:3,mods:{atk:.8,spa:.8}},
 {id:'seal',name:'Seal',icon:'🔒',color:'#ffd9a0',target:'foe',turns:3,seal:['ult','final']},
 {id:'rage',name:'Rage',icon:'😡',color:'#ff2020',target:'self',turns:3,mods:{atk:1.6,spa:1.3,def:.7}},
 {id:'barrier',name:'Barrier',icon:'🔰',color:'#5ad1ff',target:'self',turns:2,take:.5},
 {id:'regen',name:'Aura Regen',icon:'✨',color:'#9dffb0',target:'self',turns:3,dot:-8},
 {id:'timeslow',name:'Time Slow',icon:'⌛',color:'#c9b8ff',target:'foe',turns:3,skip:.15,mods:{spe:.4}},
 {id:'vulnerable',name:'Vulnerable',icon:'💥',color:'#ffb347',target:'foe',turns:3,take:1.4}];
const fxAll=()=>FXLIB.concat(store.get('fx',[]));
const fxDef=id=>fxAll().find(e=>e.id==id);
// default effects for the built-in fighters (custom fighters pick their own in the maker)
const DEFAULT_FX={red:{ability:[{id:'burn',ch:.35}],range:[{id:'defdown',ch:.3}],final:[{id:'curse',ch:1}],ult:[{id:'bleed',ch:.5},{id:'rage',ch:1}]},
 blue:{ability:[{id:'paralysis',ch:.3}],range:[{id:'spedown',ch:.35}],final:[{id:'seal',ch:1}],ult:[{id:'freeze',ch:.35},{id:'spaup',ch:1}]}};
const TSTYLE={red:'fire',blue:'sparkle'};
const tstyle=c=>c.tstyle||TSTYLE[c.id]||'aura';
// mid-transformation visual: charge-up, rings, rising particles, flash, then swap (not a move)
const TPART={aura:'●',lightning:'⚡',fire:'🔥',ice:'❄️',sparkle:'✨'};
function playTransform(arena,f,style,color,swap){return new Promise(res=>{
 const o=document.createElement('div');o.className='tfx t-'+style;o.style.setProperty('--c',color);
 const r=f.getBoundingClientRect(),a=arena.getBoundingClientRect();o.style.left=(r.left-a.left+r.width/2)+'px';o.style.top=(r.top-a.top+r.height/2)+'px';
 let h='<i class="ring"></i><i class="ring r2"></i><i class="ring r3"></i><i class="flash"></i>';
 for(let k=0;k<16;k++)h+=`<b style="--x:${Math.round(Math.random()*120-60)}px;--d:${(Math.random()*.9).toFixed(2)}s">${TPART[style]||'●'}</b>`;
 o.innerHTML=h;arena.appendChild(o);f.classList.add('charging');f.style.setProperty('--c',color);
 setTimeout(()=>{swap&&swap()},1150);setTimeout(()=>{f.classList.remove('charging');o.remove();res()},2100)})}
