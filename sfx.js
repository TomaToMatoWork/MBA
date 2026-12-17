/* SFX: synthesized sound effects (no audio files). Element casts, hits, heals, ults, break, KO, UI, and a unique voice per fighter. */
const SFX=(()=>{let ctx=null,master=null,on=(()=>{try{return localStorage.getItem('mba_sfx_off')!='1'}catch(e){return true}})(),vol=(()=>{try{return +(localStorage.getItem('mba_sfx_vol')||.7)}catch(e){return .7}})(),last={};
 const ac=()=>{if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=vol*.6;master.connect(ctx.destination)}catch(e){return null}}if(ctx.state=='suspended')ctx.resume();return ctx};
 const gate=(k,ms)=>{const n=performance.now();if(last[k]&&n-last[k]<ms)return false;last[k]=n;return on};
 function tone(f,d,type,v,slide,delay,dest){const c=ac();if(!c||!on)return;const t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.3,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+d+.05)}
 function noise(d,ft,f0,f1,v,delay,q){const c=ac();if(!c||!on)return;const t=c.currentTime+(delay||0),n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type=ft||'lowpass';f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);if(q)f.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(v||.3,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(master);s.start(t)}
 const hash=s=>{let h=2166136261;s=String(s||'x');for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
 /* element signatures: [cast sound, impact sound] */
 const CAST={fire:()=>{noise(.5,'bandpass',500,1800,.32,0,1);tone(180,.4,'sawtooth',.12,2)},water:()=>{[500,650,820].forEach((f,i)=>tone(f,.16,'sine',.2,1.6,i*.06));noise(.3,'lowpass',2500,600,.1)},grass:()=>{noise(.35,'highpass',2000,5000,.15);tone(330,.3,'triangle',.15,1.5)},
  electric:()=>{for(let i=0;i<5;i++)tone(900+Math.random()*1400,.06,'sawtooth',.16,.4,i*.04)},ice:()=>{[1400,1900,2500].forEach((f,i)=>tone(f,.25,'sine',.14,.8,i*.05))},fight:()=>{noise(.15,'lowpass',900,200,.4)},poison:()=>{tone(200,.5,'sawtooth',.14,.5);tone(215,.5,'sawtooth',.14,.5)},
  ground:()=>{tone(70,.5,'sine',.4,.5);noise(.4,'lowpass',500,100,.3)},rock:()=>{noise(.3,'lowpass',700,150,.4);tone(90,.3,'square',.15,.6)},flying:()=>{noise(.45,'bandpass',600,2400,.22,0,2)},psychic:()=>{tone(500,.5,'sine',.2,1.8);tone(503,.5,'sine',.2,1.8)},bug:()=>{for(let i=0;i<6;i++)tone(1200+i*60,.05,'square',.08,1,i*.03)},
  ghost:()=>{tone(300,.7,'sine',.2,.4);tone(450,.7,'sine',.1,.35)},dragon:()=>{tone(110,.6,'sawtooth',.25,.6);noise(.5,'bandpass',300,900,.25,0,3)},dark:()=>{tone(90,.6,'sawtooth',.22,.5);noise(.5,'lowpass',400,80,.2)},steel:()=>{tone(1200,.3,'square',.1,.9);noise(.12,'highpass',3000,6000,.25)},fairy:()=>{[1000,1300,1700,2100].forEach((f,i)=>tone(f,.2,'triangle',.12,1.2,i*.05))},
  sound:()=>{tone(440,.4,'square',.12,1.5);tone(660,.4,'square',.1,1.5,.05)},crystal:()=>{[1800,2400,3000].forEach((f,i)=>tone(f,.3,'sine',.12,.9,i*.04))},cosmic:()=>{tone(150,.8,'sine',.25,3);tone(300,.8,'triangle',.12,2.5)},normal:()=>{noise(.2,'bandpass',800,400,.25,0,1)}};
 const IMP={fire:()=>noise(.25,'lowpass',2500,300,.42),water:()=>{noise(.22,'lowpass',1800,300,.4);tone(260,.18,'sine',.25,.5)},electric:()=>{noise(.18,'highpass',2000,6000,.35);tone(120,.15,'sawtooth',.3,.5)},ice:()=>{noise(.2,'highpass',3500,7000,.35);tone(1800,.15,'triangle',.15,.6)},ground:()=>{tone(60,.3,'sine',.55,.5);noise(.25,'lowpass',400,100,.4)},rock:()=>{tone(80,.25,'square',.3,.5);noise(.2,'lowpass',600,100,.4)},steel:()=>{noise(.1,'highpass',3000,5000,.4);tone(900,.2,'square',.12,.6)},ghost:()=>{tone(220,.3,'sine',.3,.4)},dark:()=>{tone(70,.3,'sawtooth',.3,.5);noise(.2,'lowpass',500,100,.3)}};
 const API={
  get on(){return on},get vol(){return vol},
  toggle(){on=!on;try{localStorage.setItem('mba_sfx_off',on?'0':'1')}catch(e){}if(on){ac();API.click()}API.sync();return on},
  setVol(v){vol=v;try{localStorage.setItem('mba_sfx_vol',v)}catch(e){}if(master)master.gain.value=v*.6},
  unlock(){ac()},
  click(){if(!gate('click',40))return;tone(900,.05,'square',.1,1.4);tone(1350,.05,'square',.06,1.2,.025)},
  back(){if(!gate('back',60))return;tone(700,.07,'square',.1,.6)},
  select(){if(!gate('sel',50))return;tone(660,.08,'triangle',.18,1.5);tone(990,.1,'triangle',.14,1.3,.06)},
  turn(){if(!gate('turn',300))return;tone(523,.1,'sine',.2);tone(784,.16,'sine',.2,1,.09)},
  cast(el,role){if(!gate('cast',120))return;(CAST[el]||CAST.normal)();if(role=='skill')tone(260,.18,'sine',.1,1.6)},
  hit(el,o){o=o||{};if(!gate('hit',50))return;const p=o.big?1.3:1;noise(.12,'lowpass',2200,300,.38*p);tone(140*p,.12,'sine',.45,.5);(IMP[el]||(()=>{}))();if(o.crit){tone(1500,.12,'square',.14,.5,.02);noise(.25,'highpass',3000,7000,.3)}if(o.weak)tone(880,.1,'triangle',.18,1.5,.05);if(o.resist)tone(120,.15,'sine',.2,.7,.04)},
  miss(){if(!gate('miss',120))return;noise(.25,'bandpass',900,2500,.15,0,2)},
  dodge(){if(!gate('dodge',120))return;noise(.2,'bandpass',500,3000,.18,0,2);tone(700,.12,'sine',.1,1.8)},
  parry(){if(!gate('parry',100))return;noise(.08,'highpass',3500,6000,.4);tone(2200,.25,'triangle',.22,.7);tone(1400,.3,'sine',.14,.8,.03)},
  block(){if(!gate('block',100))return;tone(200,.12,'square',.25,.5);noise(.1,'bandpass',1200,500,.25)},
  heal(){if(!gate('heal',150))return;[523,659,784,1047].forEach((f,i)=>tone(f,.22,'sine',.18,1,i*.07))},
  buff(){if(!gate('buff',120))return;tone(440,.12,'triangle',.18,1.5);tone(660,.16,'triangle',.18,1.4,.08)},
  debuff(){if(!gate('debuff',120))return;tone(420,.15,'sawtooth',.14,.6);tone(300,.22,'sawtooth',.14,.6,.1)},
  shield(){if(!gate('shield',120))return;tone(500,.25,'sine',.2,1.5);noise(.2,'bandpass',2000,3000,.12)},
  coin(){if(!gate('coin',60))return;tone(1568,.08,'square',.12);tone(2093,.18,'square',.12,1,.07)},
  brk(){if(!gate('brk',200))return;noise(.45,'highpass',2500,8000,.45);tone(200,.35,'sawtooth',.3,.3);[2400,3000,3600].forEach((f,i)=>tone(f,.15,'triangle',.12,.6,.05+i*.05))},
  ult(el){if(!gate('ult',500))return;tone(120,.9,'sawtooth',.22,5);noise(.9,'bandpass',300,4000,.28,0,2);setTimeout(()=>{tone(70,.7,'sine',.6,.4);noise(.5,'lowpass',1500,100,.5);(CAST[el]||CAST.normal)()},650)},
  extra(){if(!gate('extra',200))return;[660,880,1320].forEach((f,i)=>tone(f,.14,'square',.12,1,i*.07))},
  allout(){if(!gate('allout',500))return;for(let i=0;i<4;i++){noise(.15,'lowpass',2000,200,.45,i*.12);tone(110,.2,'sine',.45,.5,i*.12)}},
  form(){if(!gate('form',400))return;tone(200,1.1,'sawtooth',.22,6);noise(1,'bandpass',300,5000,.2,0,2);setTimeout(()=>{[523,784,1047,1568].forEach((f,i)=>tone(f,.4,'triangle',.18,1,i*.05))},900)},
  ko(){if(!gate('ko',150))return;tone(400,.6,'sawtooth',.25,.25);noise(.5,'lowpass',1500,100,.35,.05)},
  win(){if(!gate('win',800))return;[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,i==6?.7:.2,'square',.16,1,i*.14))},
  lose(){if(!gate('lose',800))return;[440,392,349,294].forEach((f,i)=>tone(f,.4,'triangle',.22,.97,i*.22))},
  coin(h){if(!gate('coin',50))return;tone(h?2100:1500,.14,'triangle',.16,1.25);tone(h?3100:2300,.2,'sine',.07,1.1,.05)},
  gBoom(){if(!on)return;tone(70,.9,'sine',.55,.25);noise(.7,'lowpass',3000,120,.4,0,1);tone(1200,.5,'triangle',.12,.5,.05)},
  gCharge(){if(!on)return;tone(80,2.2,'sine',.25,6);noise(2.2,'bandpass',200,5000,.2,0,3);for(let i=0;i<8;i++)tone(60,.12,'sine',.5,.6,i*.28)},
  gReveal(r){if(r=='R'){tone(700,.1,'triangle',.2);tone(900,.12,'triangle',.15,1,.07)}else if(r=='SR'){[784,988,1175].forEach((f,i)=>tone(f,.35,'triangle',.2,1,i*.08));noise(.3,'highpass',4000,8000,.15)}
   else if(r=='SSR'){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.6,'triangle',.22,1,i*.09));tone(90,.8,'sine',.5,.5);noise(.6,'highpass',3000,9000,.25)}
   else{tone(55,1.4,'sine',.7,.4);noise(.8,'lowpass',2500,100,.5);[392,494,587,784,988,1175,1568].forEach((f,i)=>tone(f,.9,'sawtooth',.1,1,.15+i*.1));[784,1175,1568,2093].forEach((f,i)=>tone(f,1.2,'triangle',.18,1,.9+i*.12))}},
  claim(){if(!gate('claim',150))return;[880,1175,1568].forEach((f,i)=>tone(f,.18,'triangle',.18,1,i*.07));tone(2093,.3,'sine',.12,1,.2)},
  buy(){if(!gate('buy',120))return;tone(1568,.07,'square',.12);tone(2093,.1,'square',.12,1,.06);tone(1568,.07,'square',.08,1,.12)},
  emote(){if(!gate('emo',200))return;tone(880,.08,'sine',.15);tone(1175,.1,'sine',.15,1,.07)},
  /* every fighter has their own voice: pitch, wave and phrasing come from their id */
  voice(id,kind){if(!gate('v'+kind,110))return;const h=hash(id),base=170+(h%330),wave=['square','sawtooth','triangle','square'][(h>>9)%4],len=2+((h>>12)%2);
   if(kind=='atk'){for(let i=0;i<len;i++)tone(base*(1+i*.22),.09,wave,.1,1.3,i*.065)}
   else if(kind=='hurt'){tone(base*1.1,.16,wave,.12,.55)}
   else if(kind=='ko'){tone(base*1.2,.7,wave,.14,.3);tone(base*.6,.7,wave,.08,.3,.05)}
   else if(kind=='win'){for(let i=0;i<3;i++)tone(base*(1+i*.33),.14,wave,.12,1.1,i*.11)}
   else if(kind=='form'){tone(base*.7,.9,wave,.16,2.4)}
   else tone(base,.1,wave,.1,1)},
  sync(){document.querySelectorAll('.sfxbtn').forEach(b=>b.textContent=on?'🔊':'🔇')},
  button(){const b=document.createElement('button');b.className='sfxbtn';b.type='button';b.setAttribute('aria-label','Sound on/off');b.onclick=e=>{e.stopPropagation();API.toggle()};b.textContent=on?'🔊':'🔇';return b}};
 /* pop text router for engines */
 API.pop=(t,cls)=>{t=String(t);if(/^-\d/.test(t)&&!/🛡/.test(t))return;if(/🛡/.test(t))return API.shield();if(/^\+\d/.test(t))return API.heal();if(/MISS/.test(t))return API.miss();if(/PARRY/i.test(t))return API.parry();if(/DODGE/i.test(t))return API.dodge();if(/BREAK/.test(t))return;if(/ONE MORE|EXTRA|BATON/i.test(t))return API.extra();if(/Cleanse|Dispel/.test(t))return API.buff();if(/⏪|Slow|Down|Weak|Brittle|Expos|Dread|Hinder|Burn|Poison|Curse|Stun|Sleep|Bleed|Blind|Jinx|Drench|Scorch/i.test(t))return API.debuff();return API.buff()};
 addEventListener('pointerdown',()=>ac(),{once:true,capture:true});
 addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,.btn,.tl,.hc,.chip,[data-m],[data-n]');if(b&&!b.classList.contains('sfxbtn')&&!b.disabled)API.click()},true);
 const css=document.createElement('style');css.textContent='.sfxbtn{position:fixed;left:8px;bottom:8px;z-index:80;width:34px;height:34px;border-radius:50%;border:1px solid #fff4;background:#000a;color:#fff;font-size:16px;line-height:1;opacity:.7;padding:0}.sfxbtn:hover{opacity:1}';document.head.appendChild(css);
 document.addEventListener('DOMContentLoaded',()=>{if(!window.SFX_NOFLOAT)document.body.appendChild(API.button())});
 return API})();
