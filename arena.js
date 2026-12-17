/* ===== CLASH ARENA (v17) =====
   One combat system built from five games:
   - Honkai Star Rail: speed timeline (action value), shared Skill Points, toughness (guard) break, ultimates that can cut in
   - Persona: hit a weakness -> ONE MORE turn or BATON PASS; break every foe -> ALL-OUT ATTACK
   - Expedition 33: real-time parry / dodge on enemy attacks, free-aim weak-point shots
   - Limbus Company: coin skills, sanity (heads chance), CLASH stance (coin-vs-coin duels)
   - Baldur's Gate 3: Action / Bonus / Movement each turn, d20 hit rolls with advantage, front & back line positioning */
const C=CONFIG,$=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wait0=ms=>new Promise(r=>setTimeout(r,ms));
let SPD=+store.get('arena_spd',1)||1;const wait=ms=>wait0(ms/SPD);
let SEED=(Date.now()^0x5bd1e995)>>>0;
const RNG=()=>{SEED=(SEED+0x6D2B79F5)|0;let t=Math.imul(SEED^SEED>>>15,1|SEED);t=(t+Math.imul(t^t>>>7,61|t))^t;return((t^t>>>14)>>>0)/4294967296};
const d20=()=>1+Math.floor(RNG()*20);
const QS=new URLSearchParams(location.search),AUTO=QS.get('auto')=='1';
const SPMAX=6,GAINS={basic:18,skill:24,hurt:10,weak:15};
/* ---- sprite helpers (same data as the classic battle) ---- */
const spr=(c,f,k)=>{const s=c.sprites||{},t=c.sprites2||{};if(k=='transform')return s.transform||spr(c,f,'stance');return f==2?(t[k]||t.stance||s.transform||s[k]||s.stance):(s[k]||s.stance)};
const scl=(c,f,k)=>(c.scales&&c.scales[(f==2?'f2_':'')+k])||c.scale||1;
const cwT=(c,f,k)=>`transform-origin:50% 100%;transform:scale(${scl(c,f,k)})${c.flip?' scaleX(-1)':''}`;
const figB=(c,f)=>c.custom?`<div class="cw" style="${cwT(c,f,'stance')}"><img class="fig custom${c.pack?' pk':' cu'}${f==2?' f2':''}" src="${spr(c,f,'stance')}" alt=""></div>`:fig(c,f);
/* ---- state ---- */
let IT0=null;const FORCE={};let ROS=[],T=[[],[]],SP=[3,3],IT=[{potion:2,drink:2},{potion:2,drink:2}],CT=['human','ai'],TN={},over=0,turnN=0,ST={},logs=[],busy=0;
let LV=store.get('arena_lv','normal'),TPM=store.get('arena_tp','on'),SIZE=+store.get('arena_size',3)||3,PICK=[];
const allU=()=>T[0].concat(T[1]),alive=s=>T[s].filter(x=>x.alive),uById=id=>allU().find(x=>x.id==id);
const un=u=>u.form==2&&u.c.form2?u.c.form2.name:u.c.name,ucol=u=>u.form==2&&u.c.form2?u.c.form2.color:u.c.color,tys=u=>u.c.types||['normal'];
const log=t=>{logs.push(t);const l=$('#log');if(l){l.innerHTML=logs.slice(-3).map(x=>`<div>${x}</div>`).join('')}};
/* ---- statuses (the same Effect Forge data as before) ---- */
const ef=u=>u.fx.map(e=>({e,d:fxDef(e.id)})).filter(x=>x.d);
const mods=u=>{const m={atk:1,def:1,spa:1,spd:1,spe:1};ef(u).forEach(x=>{if(x.d.mods)for(const k in x.d.mods)m[k]*=x.d.mods[k]});return m};
const es=(u,k)=>u.s[k]*(mods(u)[k]||1);
const fxSum=(u,k)=>ef(u).reduce((t,x)=>t+(x.d[k]||0),0);
const fxMul=(u,k)=>ef(u).reduce((a,x)=>a*(x.d[k]||1),1);
const mm=(m,d)=>{let v=moveMult(m,tys(d));ef(d).forEach(x=>{if(x.d.wkto&&x.d.wkto.includes(m.u))v*=1.5;if(x.d.rs&&x.d.rs.includes(m.u))v*=.6});return v};
const atkSk=u=>{const l=skills(u).filter(s=>s.kind!='sup');return l.find(s=>s.role=='basic')||l[0]};
const spdOf=u=>Math.max(20,es(u,'spe')+35);
/* ---- fighters ---- */
function mkU(c,side,slot,n){const s=statsOf(c,1),max=maxHp(s),fr=Math.ceil(n/2),gm=clamp(2+Math.round((s.def+s.spd)/90),3,5);
 return{c,side,slot,id:side*10+slot,form:1,s,max,hp:max,ult:0,g:0,san:0,gm,guard:gm,fx:[],av:0,stance:null,used:{},line:(n<=1||slot<fr)?'f':'b',broken:0,baton:0,alive:1,stun:0};}
function withPassive(u){const p=(typeof PASSIVES!='undefined'&&PASSIVES[u.c.id])||u.c.passive;if(p&&fxDef(p)&&!u.fx.some(e=>e.id==p))u.fx.push({id:p,t:99,from:u.id});return u}
/* old 6-skill fighters -> basic / skill / ultimate / final, with coins */
function skills(u){const f=u.form==2&&u.c.form2,kit=CKIT[u.c.id]||u.c.kit||{};let ultSet=0;
 return u.c.moves.map(m0=>kit[m0.k]?{...m0,...kit[m0.k],ra:'ranged',sh:'single'}:m0).map((m,i)=>({...m,n:(m.kind=='sup'?m.n:(f&&f.names&&f.names[i]))||m.n,u:m.kind=='sup'?m.u:(f&&f.ui&&f.ui[i])||m.u,...((f&&f.mv&&f.mv[i])||{})})).filter(m=>!m.off).map((m,i)=>{
  const sup=m.kind=='sup',I=sup?{hits:[1],sum:1,mult:1}:skillInfo(m),sc=sup?(m.rl=='ult'?160:m.heal>=35?90:40):skillCost(m);let role;
  if(sup)role=m.rl||'skill';else if(m.rl){role=m.rl;if(role=='ult')ultSet=1}else if(m.cond=='low'||m.lim=='once')role='final';else if(i==0||sc<=10)role='basic';else if(sc>=150&&!ultSet){role='ult';ultSet=1}else role='skill';
  return{...m,I,role,sp:role=='skill'?(sc>=80?2:1):0,coins:sup?0:clamp(I.hits.length,1,4),brk:role=='basic'?1:role=='skill'?2:3,aim:!!(m.t=='s'&&m.ra=='ranged'&&(m.sh||'single')=='single'&&role!='basic')}})}
function can(u,m){if(m.cond=='f2'&&u.form!=2)return'Form 2 only';
 if(m.role=='skill'&&SP[u.side]<m.sp)return'Need '+m.sp+' SP';
 if(m.role=='ult'&&u.ult<100)return'Charge '+Math.floor(u.ult)+'%';
 if(m.role=='final'&&u.used[m.k])return'Used';if(m.role=='final'&&u.hp>u.max*.35)return'HP ≤ 35%';
 if((m.role=='ult'||m.role=='final')&&ef(u).some(x=>x.d.seal))return'Sealed';
 if(m.ra=='melee'&&m.kind!='sup'&&u.line!='f')return'Step forward';return''}
const targetsFor=(u,m)=>{if(m.kind=='sup')return m.tgt=='self'?[u]:alive(u.side);const f=alive(1-u.side),tn=f.filter(x=>ef(x).some(e=>e.d.taunt));if(tn.length&&(m.sh||'single')=='single'&&m.ra!='global')return tn;if(m.ra=='melee'){const fr=f.filter(x=>x.line=='f');return fr.length?fr:f}return f};
function shapeT(u,m,t,det){const foes=alive(1-u.side).sort((a,b)=>a.slot-b.slot),sh=m.sh||'single',i=foes.indexOf(t);
 if(m.ra=='global'||sh=='gaoe')return foes.map(x=>[x,x==t?1:.8]);
 if(sh=='spray'){if(det)return[[t,1.4]];const o=[],c=targetsFor(u,m);for(let k=0;k<3;k++)o.push([c[Math.floor(RNG()*c.length)],.55]);return o}
 if(sh=='line'||sh=='trample')return foes.filter(x=>x.line==t.line).map(x=>[x,x==t?1:.8]);
 if(['pb','pbaoe','cone','box'].includes(sh))return foes.filter(x=>Math.abs(foes.indexOf(x)-i)<=1).map(x=>[x,x==t?1:.7]);
 return[[t,1]]}
/* ---- d20 hit rolls (Baldur's Gate) ---- */
function advOf(a,d){let n=0;if(d.broken)n++;if(ef(d).some(x=>x.d.take>1))n++;if(a.san>=30)n++;if(ef(a).some(x=>x.d.miss||x.d.selfhit))n--;if(fxSum(d,'eva')>0)n--;n+=Math.sign(fxSum(a,'advg'));if(fxSum(d,'advt')>0)n++;if(a.san<=-30)n--;return Math.sign(n)}
const needOf=(a,d,m)=>{const acc=4+es(a,'spe')/25+(m.role=='basic'?2:0)+(m.I&&m.I.nodge?4:0)-fxSum(a,'miss')*8,ac=9+es(d,'spe')/25+fxSum(d,'eva')*8+fxSum(d,'ac')+(d.stance=='brace'?2:0);return clamp(Math.ceil(ac-acc),2,20)};
function hitP(a,d,m){const p=(21-needOf(a,d,m))/20,v=advOf(a,d);return v>0?1-(1-p)*(1-p):v<0?p*p:p}
function rollHit(a,d,m,force){const v=advOf(a,d),r1=d20(),r2=d20(),roll=v>0?Math.max(r1,r2):v<0?Math.min(r1,r2):r1;if(force)return{hit:1,crit:force=='perfect'||roll==20,roll};if(roll==20)return{hit:1,crit:1,roll};if(roll==1)return{hit:0,roll};return{hit:roll>=needOf(a,d,m),roll}}
/* ---- sanity (Limbus): heads chance of every coin ---- */
const headsP=u=>clamp(.5+u.san/150+fxSum(u,'heads'),.15,.85);
const san=(u,v)=>{u.san=clamp(u.san+v,-45,45)};
/* ---- damage ---- */
const cpow=(m,u)=>m.p*(.6+(m.t=='p'?es(u,'atk'):es(u,'spa'))/220);
function totalDmg(a,d,m){const I=m.I,A=m.t=='p'?es(a,'atk'):es(a,'spa'),D=m.t=='p'?es(d,'def'):es(d,'spd');
 return m.p*I.mult*I.sum*A/(D+40)*C.dmgScale*.36*mm(m,d)*moveStab(m,tys(a))*(m.ux?.9:1)*fxMul(d,'take')*fxMul(a,'deal')*reactMult(d,m)*(d.broken?1.3:1)*(1+a.baton*.25)*(a.san>=45?1.15:1)*(1+Math.max(0,turnN-45)/20)}
const approx=(a,d,m)=>Math.min(C.maxDmg*1.6,totalDmg(a,d,m));
/* ---- ui helpers ---- */
const elOf=(a,m)=>(m&&m.u)||(a&&a.c.types&&a.c.types[0])||'normal',stThumb=u=>(u.c.sprites&&u.c.sprites.stance)||'',el=u=>$('#u'+u.id),vs=u=>(typeof ME!='undefined'&&u.side==ME)?0:1;
const pop=(u,t,c,cls)=>{const e=el(u);if(!e)return;try{SFX.pop(t,cls);if(/^\+\d/.test(t))AFX.rise(e,'#5fe08a');else if(c&&!/^-\d|MISS|Recovering|BREAK/.test(t))AFX.ring(e,c)}catch(x){}const p=document.createElement('div');p.className='pop '+(cls||'');p.textContent=t;p.style.setProperty('--c',c||'#fff');e.appendChild(p);setTimeout(()=>p.remove(),1250)};
const say=t=>{const e=document.createElement('div');e.className='sw';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),1400)};
const poseU=(u,k)=>{const e=el(u);if(!e||!u.c.custom)return;const im=e.querySelector('img');if(!im)return;im.src=spr(u.c,u.form,k);animImg(im,slotAnim(u.c,u.form,k));const w=im.parentNode;if(w&&w.classList.contains('cw'))w.style.cssText=cwT(u.c,u.form,k);if(k!='stance')setTimeout(()=>{if(u.alive&&!u.broken)poseU(u,'stance')},900)};
const flash=(u,c)=>{const e=el(u);if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),600)};
function fly(a,d,color){const x=el(a),y=el(d);if(!x||!y)return Promise.resolve();const r=x.getBoundingClientRect(),q=y.getBoundingClientRect(),o=document.createElement('div');
 o.style.cssText=`position:fixed;left:${r.left+r.width/2}px;top:${r.top+r.height/3}px;width:18px;height:18px;border-radius:50%;background:${color};box-shadow:0 0 16px 6px ${color};z-index:30;pointer-events:none`;document.body.appendChild(o);
 const an=o.animate([{transform:'translate(0,0) scale(.6)'},{transform:`translate(${q.left-r.left}px,${q.top-r.top}px) scale(1.4)`}],{duration:320/SPD,easing:'ease-in'});return an.finished.then(()=>o.remove(),()=>o.remove())}
async function lunge(a,d,m){const e=el(a);try{SFX.cast(elOf(a,m),m.role);SFX.voice(a.c.id,'atk');AFX.cast(e,elOf(a,m))}catch(x){}poseU(a,m.k);if(m.ra=='melee'){if(e){e.classList.add('lunge'+vs(a));setTimeout(()=>e.classList.remove('lunge'+vs(a)),520)}await wait(260)}else{await fly(a,d,ucol(a))}}
/* ===================== status effects ===================== */
function giveFx(p,id,src){const d=fxDef(id);if(!d||!p.alive)return;
 if(d.cleanse){const n=p.fx.filter(e=>(fxDef(e.id)||{}).target=='foe').length;p.fx=p.fx.filter(e=>(fxDef(e.id)||{}).target!='foe');log(`${d.icon} ${un(p)} is cleansed${n?' of '+n:''}!`);pop(p,d.icon+' Cleanse',d.color)}
 if(d.dispel){p.fx=p.fx.filter(e=>{const x=fxDef(e.id);return!x||x.target!='self'||x.trait});log(`${d.icon} ${un(p)}'s buffs are dispelled!`);pop(p,d.icon+' Dispel',d.color)}
 if(d.idmg){const h=Math.round(p.max*d.idmg/100);hurt(null,p,h,null,{fixed:1});log(`${d.icon} ${un(p)} takes ${h} from ${d.name}.`)}
 if(d.iheal){const h=Math.round(p.max*d.iheal/100);p.hp=Math.min(p.max,p.hp+h);pop(p,'+'+h,d.color);log(`${d.icon} ${un(p)} recovers ${h} HP.`)}
 if(d.ien){p.ult=clamp(p.ult+d.ien/4,0,100);pop(p,(d.ien>0?'+':'')+d.ien/4+'% ULT',d.color)}
 if(d.adv){p.av=Math.max(0,p.av-10000/spdOf(p)*d.adv/100);pop(p,'⏩ '+d.adv+'%',d.color)}if(d.dly){p.av+=10000/spdOf(p)*d.dly/100;pop(p,'⏪ '+d.dly+'%',d.color)}
 if(!d.turns||!p.alive)return;
 const e=p.fx.find(x=>x.id==id),ne=e||{id,t:d.turns,from:src};if(e){e.t=d.turns;e.from=src}else p.fx.push(ne);
 if(d.shield)ne.sh=Math.round(p.max*d.shield/100);
 log(`${d.icon} ${un(p)} is affected by ${d.name}!`);pop(p,d.icon+' '+d.name,d.color)}
function applyFx(a,d,m,landed){(m.fx||[]).forEach(f=>{if(!f)return;const x=fxDef(f.id);if(!x||RNG()>=f.ch)return;if(x.target=='self')giveFx(a,f.id,a.id);else if(landed&&d)giveFx(d,f.id,a.id)})}
function addTrait(u){const t=u.c.form2&&u.c.form2.trait,d=t&&fxDef(t);if(!d)return;u.fx=u.fx.filter(e=>e.id!=t);u.fx.push({id:t,t:99,from:u.id});log(`${d.icon} ${un(u)} gains ${d.name}!`);pop(u,d.icon+' '+d.name,d.color)}
/* ===================== damage application ===================== */
function hurt(a,d,dmg,m,fl){fl=fl||{};dmg=Math.max(1,Math.round(dmg));
 for(const x of ef(d)){if(x.e.sh>0&&dmg>0){const ab=Math.min(x.e.sh,dmg);x.e.sh-=ab;dmg-=ab;pop(d,'-'+ab+' 🛡','#4dd0e1');if(x.e.sh<=0)d.fx=d.fx.filter(f=>f!==x.e)}}
 const en=ef(d).find(x=>x.d.endure);if(en&&dmg>=d.hp&&d.hp>1){dmg=d.hp-1;d.fx=d.fx.filter(f=>f!==en.e);pop(d,en.d.icon+' Endure!',en.d.color);log(`${en.d.icon} ${un(d)} endures with 1 HP!`)}
 if(dmg>0){d.hp-=dmg;try{if(d.stance=='brace'){AFX.shield(el(d),'block');SFX.block&&SFX.block()}}catch(x){}try{const E=elOf(a,m);SFX.hit(E,{crit:fl.crit,weak:fl.weak,big:fl.weak});SFX.voice(d.c.id,'hurt');AFX.hit(el(d),E,{crit:fl.crit,big:fl.weak,melee:!!(m&&m.ra=='melee')})}catch(x){}flash(d,'hit');poseU(d,'hit');pop(d,'-'+dmg,fl.crit?'#ffd54a':fl.weak?'#ffb300':'#fff',fl.crit?'crit':fl.weak?'big':'');ST.dmg[d.side^1]+=dmg}
 if(a&&dmg>0){const gm=m&&m.role=='basic'?GAINS.basic:GAINS.skill;a.ult=Math.min(100,a.ult+gm*.5*fxMul(a,'ultm'));if(a.form==1)a.g=Math.min(100,a.g+8)}
 if(dmg>0){d.ult=Math.min(100,d.ult+(fl.weak?GAINS.weak:GAINS.hurt)*fxMul(d,'ultm'));if(d.form==1)d.g=Math.min(100,d.g+12);san(d,fl.weak?-8:-3)}
 if(a&&dmg>0){
  const rf=fxSum(d,'reflect');if(rf){const t=Math.max(1,Math.round(dmg*rf/100));a.hp-=t;pop(a,'🪞-'+t,'#80d8ff');if(a.hp<=0)kill(a,d)}
  const th=fxSum(d,'thorns');if(th&&m&&m.ra=='melee'){const t=Math.max(1,Math.round(dmg*th/100));a.hp-=t;pop(a,'🌵-'+t,'#7cb342');if(a.hp<=0)kill(a,d)}
  const ls=fxSum(a,'steal');if(ls){const h=Math.max(1,Math.round(dmg*ls/100));a.hp=Math.min(a.max,a.hp+h);pop(a,'+'+h,'#ff5252')}}
 if(d.hp<=0)kill(d,a);return dmg}
function kill(u,by){if(!u.alive)return;try{SFX.ko();SFX.voice(u.c.id,'ko');AFX.dust(el(u))}catch(x){}u.alive=0;u.hp=0;u.fx=[];log(`${un(u)} is defeated!`);ST.ko[u.side]++;if(by&&by.alive)san(by,6);T[u.side].forEach(x=>{if(x.alive)san(x,-8)});relines(u.side);upd();layout()}
function relines(s){const a=alive(s);if(a.length&&!a.some(x=>x.line=='f'))a.forEach(x=>x.line='f')}
function sideDead(s){return!T[s].some(x=>x.alive)}
/* ===================== real-time prompts (Expedition 33) ===================== */
function timing(kind,u){return new Promise(res=>{const ov=document.createElement('div');ov.className='ov';ov.style.background='#0003';document.body.appendChild(ov);let done=0,t0=performance.now();
 const fin=r=>{if(done)return;done=1;document.removeEventListener('keydown',kd);const msg={perfect:kind=='def'?'PARRY!':'PERFECT!',good:kind=='def'?'DODGE':'GOOD',fail:kind=='def'?'HIT':'MISSED'}[r];ov.innerHTML=`<div class="ovt" style="top:30%;color:${r=='perfect'?'#ffd54a':r=='good'?'#69f0ae':'#ff5252'}">${msg}</div>`;setTimeout(()=>{ov.remove();res(r)},380/SPD)};
 const kd=e=>{if(e.code=='Space'||e.key=='Enter'){e.preventDefault();ov.onpointerdown()}};document.addEventListener('keydown',kd);
 if(kind=='def'){const e=el(u),r=e.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,D=900;
  ov.innerHTML=`<div class="ovt">TAP when the ring closes!</div><div class="tm" style="left:${cx}px;top:${cy}px;width:60px;height:60px"></div><div class="tmr" style="left:${cx}px;top:${cy}px;width:60px;height:60px"></div>`;
  const ring=ov.querySelector('.tmr');ring.animate([{width:'240px',height:'240px',opacity:.2},{width:'60px',height:'60px',opacity:1}],{duration:D,easing:'linear',fill:'forwards'});
  ov.onpointerdown=()=>{const err=Math.abs(performance.now()-t0-D);fin(err<95?'perfect':err<230?'good':'fail')};setTimeout(()=>fin('fail'),D+260)}
 else{const P=1100;ov.innerHTML=`<div class="ovt" style="top:30%">🎯 TAP in the gold zone for a weak-point shot!</div><div class="aimb"><div class="z" style="left:30%;width:40%"></div><div class="z p" style="left:44%;width:12%"></div><i></i></div>`;
  const mk=ov.querySelector('i');let raf;const loop=()=>{const ph=((performance.now()-t0)%P)/P,pos=ph<.5?ph*2:2-ph*2;mk.style.left=`calc(${pos*100}% - 3px)`;mk.dataset.p=pos;if(!done)raf=requestAnimationFrame(loop)};loop();
  ov.onpointerdown=()=>{const pos=+mk.dataset.p,e=Math.abs(pos-.5);cancelAnimationFrame(raf);fin(e<.06?'perfect':e<.2?'good':'fail')};setTimeout(()=>fin('fail'),P*3)}})}
async function defend(a,d){ // perfect | good | fail
 if(CT[d.side]=='remote'){const m=await NET.wait('tm');return m?m.r:'fail'}let r;
 if(CT[d.side]=='human'&&!AUTO)r=TPM=='off'?'fail':TPM=='auto'?'good':await timing('def',d);
 else{const P={easy:[.04,.18],normal:[.1,.3],hard:[.18,.42],adaptive:[.26,.5]}[LV]||[.1,.3],q=RNG();r=q<P[0]?'perfect':q<P[0]+P[1]?'good':'fail'}
 if(PLAY=='online'&&CT[d.side]=='human')NET.send({t:'tm',r});return r}
/* ===================== clash (Limbus) ===================== */
async function clash(a,m,d){const dm=atkSk(d);let ca=m.coins,cd=dm.coins;
 const ov=document.createElement('div');ov.className='ov';
 const side=(u,mv,k)=>`<div class="cside ${k}" style="--c:${ucol(u)}"><img src="${stThumb(u)}" alt=""><b>${un(u)}</b><small>${mv.n}</small><div class="pips" id="p${k}">${Array.from({length:mv.coins},()=>'<i class="pip"></i>').join('')}</div></div>`;
 ov.innerHTML=`<div class="cl2"><div class="ck">⚔️ CLASH!</div><div class="cfr">${side(a,m,'a')}<div class="cvs"><i class="csp"></i><span>VS</span></div>${side(d,dm,'d')}</div><div id="clr" class="crl"></div></div>`;document.body.appendChild(ov);
 const box=ov.querySelector('#clr'),cfr=ov.querySelector('.cfr'),pa=ov.querySelector('#pa'),pd=ov.querySelector('#pd');
 try{SFX.click&&SFX.click();AFX.shake(ov.querySelector('.cl2'),8)}catch(x){}
 log(`⚔️ CLASH! ${un(a)} (${m.n}) vs ${un(d)} (${dm.n})`);ST.clash++;await wait(420);
 const coin=(cl)=>`<div class="cn ${cl} spin"><i></i></div>`;
 while(ca>0&&cd>0){const ha=RNG()<headsP(a),hd=RNG()<headsP(d),va=cpow(m,a)*(ha?1.35:.75),vd=cpow(dm,d)*(hd?1.35:.75),aw=va>=vd;if(aw)cd--;else ca--;
  box.insertAdjacentHTML('beforeend',`<div class="crd"><div class="cn a spin"><i></i></div><div class="pw"><span>${Math.round(va)}</span><em>vs</em><span>${Math.round(vd)}</span></div><div class="cn d spin"><i></i></div></div>`);
  const row=box.lastElementChild;box.scrollTop=box.scrollHeight;try{SFX.coin&&SFX.coin(ha);setTimeout(()=>SFX.coin&&SFX.coin(hd),90)}catch(x){}
  await wait(620);
  const [c1,,c2]=row.children;c1.classList.remove('spin');c2.classList.remove('spin');c1.classList.add(ha?'h':'t');c2.classList.add(hd?'h':'t');c1.firstChild.textContent=ha?'●':'○';c2.firstChild.textContent=hd?'●':'○';
  row.classList.add(aw?'wa':'wd');(aw?c2:c1).classList.add('lose');(aw?c1:c2).classList.add('won');
  const tgt=aw?pd:pa,pip=[...tgt.querySelectorAll('.pip:not(.brk)')].pop();if(pip)pip.classList.add('brk');
  cfr.classList.remove('hitA','hitD');void cfr.offsetWidth;cfr.classList.add(aw?'hitD':'hitA');
  try{SFX.hit&&SFX.hit(elOf(aw?a:d,aw?m:dm),{});AFX.shake(ov.querySelector('.cl2'),5)}catch(x){}
  await wait(430)}
 const win=ca>0;ov.querySelector('.ck').textContent=win?`${un(a)} WINS!`:`${un(d)} WINS!`;ov.classList.add(win?'wA':'wD');try{SFX.parry&&SFX.parry()}catch(x){}await wait(620);ov.remove();san(win?a:d,8);san(win?d:a,-8);d.stance=null;
 log(win?`${un(a)} wins the clash!`:`${un(d)} wins the clash and strikes back!`);
 if(!win){const dmg=Math.min(C.maxDmg,Math.round(totalDmg(d,a,dm)*cd/dm.coins*.9));hurt(d,a,dmg,dm,{});ST.clashW[d.side]++}else ST.clashW[a.side]++;
 return{win,left:win?ca:0}}
/* ===================== using a skill ===================== */
async function useSkill(u,m,t,o){o=o||{};const res={weak:0,brk:0,kills:0,hit:0};
 if(m.role=='skill')SP[u.side]-=m.sp;if(m.role=='basic')SP[u.side]=Math.min(SPMAX,SP[u.side]+1);
 if(m.role=='ult')u.ult=0;if(m.role=='final')u.used[m.k]=1;
 say(m.n);log(`${un(u)} uses ${m.n}.`);upd();
 if(m.role=='ult'||m.role=='final'){try{SFX.ult(elOf(u,m));AFX.tint(elOf(u,m),1100);if(!AUTO)await AFX.cutin(m.n,un(u).toUpperCase()+(m.role=='ult'?' · ULTIMATE':' · FINAL SKILL'),AFX.COL[elOf(u,m)]||ucol(u),stThumb(u))}catch(x){}}
 if(m.kind=='sup')return supSkill(u,m,t,res);
 let cm=1;
 if(t.stance=='clash'&&t.alive&&m.role!='ult'&&(m.sh||'single')=='single'){const r=await clash(u,m,t);if(!r.win){upd();return res}cm=r.left/m.coins}
 let aim=null;if(m.aim&&!AUTO){if(CT[u.side]=='remote'){const q=await NET.wait('tm');aim=q?q.r:null}else if(CT[u.side]=='human'){aim=TPM=='on'?await timing('aim',u):TPM=='auto'?'good':null;if(PLAY=='online')NET.send({t:'tm',r:aim})}}
 await lunge(u,t,m);
 const list=shapeT(u,m,t,0),prim=t;let primDone=0;
 for(const[d,sm]of list){if(!d.alive)continue;
  const force=(d===prim&&aim=='perfect')?'perfect':0,hr=rollHit(u,d,m,force);
  if(!hr.hit){pop(d,'MISS','#b0bec5');poseU(d,'dodge');try{AFX.shield(el(d),'dodge')}catch(x){}san(u,-2);log(`${un(u)}'s ${m.name||m.n} misses ${un(d)}.`);continue}
  res.hit++;let df='fail';if(d===prim&&!primDone){primDone=1;df=await defend(u,d)}
  if(df=='perfect'){pop(d,'⚔️ PARRY','#ffd54a','big');log(`${un(d)} PARRIES ${m.n}!`);poseU(d,'counter');try{AFX.shield(el(d),'parry');SFX.parry&&SFX.parry()}catch(x){}await wait(260);ST.parry[d.side]++;d.ult=Math.min(100,d.ult+20);san(d,8);
   const ct=Math.min(C.maxDmg,Math.round(totalDmg(d,u,atkSk(d))*.5));hurt(d,u,ct,atkSk(d),{});if(!u.alive)break;continue}
  const mult=mm(m,d),weak=mult>1.01,res2=mult<.99;
  let dm=0;const heads=headsP(u),hs=[];
  for(let j=0;j<m.coins;j++){const w=(m.I.hits[j%m.I.hits.length]||1)/m.I.sum,h=RNG()<heads;hs.push(h);dm+=totalDmg(u,d,m)*w*(h?1.35:.75)}
  if(d===prim&&!AUTO){try{const ms=AFX.coins(el(u),hs);if(ms)await wait(Math.min(ms,320+hs.length*60))}catch(x){}}
  dm*=sm*cm*(df=='good'?.45:1)*(hr.crit?1.5:1)*(aim=='good'&&d===prim?1.15:1);dm=Math.min(dm,C.maxDmg*1.6);
  if(df=='good'){pop(d,'DODGE','#69f0ae');poseU(d,'dodge');try{AFX.shield(el(d),'dodge')}catch(x){}d.ult=Math.min(100,d.ult+8)}
  if(hr.crit){pop(d,'CRIT!','#ffd54a','crit');log('Critical hit!')}
  const fin=hurt(u,d,dm,m,{weak,crit:hr.crit});
  if(weak){res.weak=1;san(u,6);if(d.guard>0&&!d.broken){d.guard=Math.max(0,d.guard-m.brk);if(d.guard<=0){d.broken=1;d.av+=2500;res.brk=1;try{SFX.brk();AFX.shatter(el(d));AFX.shake($('#fld'),9)}catch(x){}pop(d,'💥 BREAK','#ff5252','big');log(`💥 ${un(d)}'s guard is BROKEN!`);ST.brk[u.side]++;san(u,8)}}if(d.alive)pop(d,'WEAK','#ffd54a');ST.weak[u.side]++}
  else if(res2){san(u,-3);pop(d,'Resist','#90a4ae')}
  log(`${un(u)} hits ${un(d)} for ${fin}${weak?' (weakness!)':res2?' (resisted)':''}.`);
  if(!d.alive)res.kills++;else{applyFx(u,d,m,true)}
  upd()}
 applyFx(u,null,m,false);
 if(u.baton)u.baton=0;
 if(m.exh){u.stun=1;log(`${un(u)} is exhausted!`);if(u.form==2)revertForm(u)}
 await wait(380);upd();return res}
async function supSkill(u,m,t,res){poseU(u,m.k);await wait(300);const ts=m.tgt=='allies'?alive(u.side):[t];
 for(const x of ts){if(!x.alive)continue;
  if(m.heal){const h=Math.round(x.max*m.heal/100*.7*(1+es(u,'spa')/250));x.hp=Math.min(x.max,x.hp+h);pop(x,'+'+h,'#69f0ae','big');log(`✚ ${un(x)} recovers ${h} HP.`)}
  if(m.guard){x.guard=Math.min(x.gm,x.guard+m.guard);pop(x,'+'+m.guard+' guard','#4dd0e1')}
  if(m.san){san(x,m.san)}if(m.ultg){x.ult=Math.min(100,x.ult+m.ultg);pop(x,'+'+m.ultg+'% ULT','#ffd54a')}
  (m.fx||[]).forEach(f=>{if(f&&RNG()<f.ch)giveFx(x,f.id,u.id)});flash(x,'hit');upd()}
 u.ult=Math.min(100,u.ult+14);if(u.form==1)u.g=Math.min(100,u.g+8);ST.sup=(ST.sup||0)+1;await wait(380);upd();return res}
/* ===================== forms, All-Out Attack ===================== */
function ascend(u){try{SFX.form();SFX.voice(u.c.id,'form');AFX.ring(el(u),'#ffd54a',1)}catch(x){}const r=u.hp/u.max;u.form=2;u.s=statsOf(u.c,2);u.max=Math.round(maxHp(statsOf(u.c,1))*hpMult(u.c));u.hp=Math.max(1,Math.round(r*u.max));u.g=0;addTrait(u);rebuildFig(u);say('ASCEND!');log(`${un(u)} TRANSFORMS!`)}
function revertForm(u){const r=u.hp/u.max;u.fx=u.fx.filter(e=>!(fxDef(e.id)||{}).trait);u.form=1;u.s=statsOf(u.c,1);u.max=maxHp(u.s);u.hp=Math.max(1,Math.round(r*u.max));rebuildFig(u)}
function rebuildFig(u){const e=el(u);if(!e)return;e.querySelector('.mir').innerHTML=figB(u.c,u.form);const im=e.querySelector('img');if(im)animImg(im,slotAnim(u.c,u.form,'stance'));upd()}
const allBroken=s=>{const a=alive(s);return a.length>0&&a.every(x=>x.broken)};
async function allOut(side){try{SFX.allout()}catch(x){}const ov=document.createElement('div');ov.className='ov';ov.style.background='#300a';ov.innerHTML='<div class="aoab">ALL-OUT ATTACK!</div>';document.body.appendChild(ov);log('💥 ALL-OUT ATTACK!');await wait(900);ov.remove();
 for(const u of alive(side)){const m=atkSk(u);for(const d of alive(1-side).slice()){const dm=Math.min(C.maxDmg,Math.round(totalDmg(u,d,m)*.95));flash(u,'lunge'+vs(u));poseU(u,m.k);hurt(u,d,dm,m,{weak:1});await wait(120)}await wait(160);upd()}
 alive(1-side).forEach(d=>{d.broken=0;d.guard=d.gm;poseU(d,'stance')});upd()}
/* ===================== turn order (Honkai Star Rail) ===================== */
function nextActor(){const l=allU().filter(x=>x.alive).sort((a,b)=>a.av-b.av||a.id-b.id),f=l[0],dt=f.av;l.forEach(x=>x.av-=dt);return f}
function preview(n){const l=allU().filter(x=>x.alive).map(x=>({u:x,av:x.av,sp:10000/spdOf(x)}));const out=[];for(let i=0;i<n;i++){l.sort((a,b)=>a.av-b.av);const f=l[0];out.push(f.u);const dt=f.av;l.forEach(x=>x.av-=dt);f.av=f.sp}return out}
/* ===================== turn flow ===================== */
async function tick(u){let lost=false;
 for(const x of ef(u)){const d=x.d;
  if(d.dot){const dv=d.dot+(d.stack?d.stack*(x.e.n||0):0);x.e.n=(x.e.n||0)+1;const v=Math.round(u.max*Math.abs(dv)/100);
   if(d.dot>0){const src=x.e.from!=null?uById(x.e.from):null;hurt(null,u,v,null,{fixed:1});if(d.drain&&src&&src.alive)src.hp=Math.min(src.max,src.hp+v);log(`${d.icon} ${un(u)} takes ${v} from ${d.name}.`)}
   else{u.hp=Math.min(u.max,u.hp+v);pop(u,'+'+v,'#69f0ae');log(`${d.icon} ${un(u)} recovers ${v} HP.`)}}
  if(d.en)u.ult=clamp(u.ult+d.en/4,0,100);if(d.san)san(u,d.san);
  if(d.skip&&RNG()<d.skip)lost=true;x.e.t--;if(!u.alive)return true}
 u.fx.filter(e=>e.t<=0).forEach(e=>{const d=fxDef(e.id);if(d){log(`${d.icon} ${d.name} wore off ${un(u)}.`);if(d.boom){hurt(null,u,Math.round(u.max*d.boom/100),null,{fixed:1});log(`💥 ${d.name} explodes on ${un(u)}!`)}}});u.fx=u.fx.filter(e=>e.t>0);
 upd();return lost}
async function runTurn(u,ex){ex=ex||{};if(over||!u.alive)return;CUR=u;turnN++;if(u.stance&&!ex.extra)u.stance=null;
 el(u)&&el(u).classList.add('act');
 if(!ex.extra){const lost=await tick(u);if(!u.alive){upd();return}
  if(u.broken){u.broken=0;u.guard=u.gm;log(`${un(u)} gets back up.`);poseU(u,'stance');pop(u,'Recovering…','#b0bec5');await wait(600);return endTurn(u)}
  if(u.stun){u.stun=0;log(`${un(u)} is exhausted and rests.`);await wait(500);return endTurn(u)}
  if(u.san<=-45){u.san=-20;log(`😵 ${un(u)} panics and loses the turn!`);pop(u,'PANIC','#ff5252','big');await wait(700);return endTurn(u)}
  if(lost){log(`${un(u)} can't move!`);await wait(700);return endTurn(u)}}
 if(ex.baton)u.baton=ex.baton;
 TN={act:1,bonus:ex.extra?0:1,move:ex.extra?0:1,om:0,omUsed:0,u,extra:ex.extra};
 let guardN=0;
 while(!over&&u.alive&&guardN++<30){upd();
  if(allBroken(1-u.side)&&!TN.aoaDone){TN.aoaOk=1}
  const a=await getAct(u);
  if(!a||a.t=='end')break;
  const r=await doAct(u,a);if(over)return;
  if(r&&r.passed)return endTurn(u,true);
  if(!TN.act&&!TN.bonus&&!TN.move)break;
  if(!TN.act&&!TN.bonus&&CT[u.side]=='ai')break}
 endTurn(u)}
function endTurn(u,passed){const e=el(u);e&&e.classList.remove('act');if(!passed){if(!u.stun||1){u.av=10000/spdOf(u)}}else u.av=10000/spdOf(u);g_end()}
const g_end=()=>{};
async function getAct(u){const c=CT[u.side];if(c=='remote')return remoteAct(u);if(c=='human'){try{SFX.turn()}catch(x){}const a=await askHuman(u);if(PLAY=='online'&&a)NET.send({t:'act',a:ser(a,u)});return a}return aiAct(u)}
async function doAct(u,a){
 if(a.t=='atk'){TN.act=0;const r=await useSkill(u,a.m,a.tg);post(u,r);if(r&&r.weak&&!TN.omUsed&&u.alive&&!over){TN.omUsed=1;TN.act=1;TN.om=1;say('ONE MORE!');log(`⚡ ONE MORE for ${un(u)}!`)}return r}
 if(a.t=='ultx'){const r=await useSkill(a.who,a.m,a.tg);post(a.who,r);return r}
 if(a.t=='aoa'){TN.act=0;TN.aoaDone=1;await allOut(u.side);checkEnd();return}
 if(a.t=='move'){TN.move=0;const w=a.w;const l=u.line;u.line=w.line;w.line=l;log(`${un(u)} swaps places with ${un(w)}.`);layout();await wait(300);return}
 if(a.t=='baton'){TN.act=0;TN.bonus=0;const w=a.w;log(`🏃 BATON PASS! ${un(u)} → ${un(w)}`);say('BATON PASS!');await wait(500);await runTurn(w,{extra:1,baton:Math.min(3,(u.baton||0)+1)});return{passed:1}}
 if(a.t=='bonus'){TN.bonus=0;const s=u.side;
  if(a.k=='brace'){u.stance='brace';u.ult=Math.min(100,u.ult+12);log(`${un(u)} braces (takes less, harder to hit).`);pop(u,'🛡 Brace','#4dd0e1');try{AFX.shield(el(u),'brace');SFX.block&&SFX.block()}catch(x){}giveFx(u,'barrier',u.id)}
  else if(a.k=='clash'){u.stance='clash';pop(u,'⚔️ Clash ready','#ffd54a');log(`${un(u)} readies a CLASH stance.`)}
  else if(a.k=='focus'){SP[s]=Math.min(SPMAX,SP[s]+1);san(u,10);pop(u,'+1 SP','#35e0ff');log(`${un(u)} focuses: +1 SP, +sanity.`)}
  else if(a.k=='ascend'){ascend(u);await wait(700)}
  else if(a.k=='potion'){IT[s].potion--;const h=Math.round(u.max*.35);u.hp=Math.min(u.max,u.hp+h);pop(u,'+'+h,'#69f0ae');log(`${un(u)} heals ${h} HP.`)}
  else if(a.k=='elixir'){IT[s].elixir--;const h=Math.round(u.max*.7);u.hp=Math.min(u.max,u.hp+h);const n=u.fx.filter(e=>(fxDef(e.id)||{}).target=='foe').length;u.fx=u.fx.filter(e=>(fxDef(e.id)||{}).target!='foe');pop(u,'+'+h,'#69f0ae');log(`${un(u)} drinks an elixir (+${h} HP${n?', cleansed':''}).`)}
  else if(a.k=='charm'){IT[s].charm--;u.sh=(u.sh||0)+Math.round(u.max*.25);pop(u,'🛡 Barrier','#4dd0e1');log(`${un(u)} activates an Aegis Charm.`)}
  else if(a.k=='cell'){IT[s].cell--;SP[s]=Math.min(SPMAX,SP[s]+2);pop(u,'+2 SP','#35e0ff');log(`${un(u)} uses a Spirit Cell: +2 SP.`)}
  else if(a.k=='drink'){IT[s].drink--;u.ult=Math.min(100,u.ult+40);san(u,10);pop(u,'+40% ULT','#ffd54a');log(`${un(u)} drinks an energy tonic.`)}
  upd();await wait(250);return}}
function post(u,r){checkEnd();upd()}
function checkEnd(){if(over)return;if(sideDead(1)){over=1;finish(0)}else if(sideDead(0)){over=1;finish(1)}}
async function loop(){while(!over){const u=nextActor();await runTurn(u);upd();await wait(120);checkEnd()}}
/* ===================== CPU brain ===================== */
function aiOptions(u){const o=[];for(const m of skills(u)){if(can(u,m))continue;if(m.kind=='sup'){targetsFor(u,m).forEach(t=>{const sc=supScore(u,m,t);if(sc>.2)o.push({m,t,sc})});continue}for(const t of targetsFor(u,m)){let sc=0,kills=0,wk=0;
  for(const[x,w]of shapeT(u,m,t,1)){const d=approx(u,x,m)*w*hitP(u,x,m),mult=mm(m,x);sc+=Math.min(d,x.hp)/x.max;if(d>=x.hp){kills++;sc+=.6}if(mult>1.01){wk++;sc+=.35;if(x.guard<=m.brk&&!x.broken)sc+=.5}if(x.broken)sc+=.12;if(mult<.99)sc-=.25}
  if(m.role=='basic'&&SP[u.side]<=1)sc+=.2;if(m.role=='skill'&&SP[u.side]>=3)sc+=.1;if(m.role=='final')sc+=.7;if(m.role=='ult'&&kills==0&&sc<.6)sc-=.3;
  if(t.stance=='clash'&&m.role!='ult')sc-=.15;
  o.push({m,t,sc})}}return o}
function supScore(u,m,t){const L=m.tgt=='allies'?alive(u.side):[t];let sc=0;for(const x of L){if(m.heal){const ms=(x.max-x.hp)/x.max;if(ms>.28)sc+=ms*Math.min(1.6,m.heal/22)}if(m.guard)sc+=(x.gm-x.guard)*.1;(m.fx||[]).forEach(f=>{const d=f&&fxDef(f.id);if(d&&!x.fx.some(e=>e.id==f.id))sc+=.22*(f.ch||1)*(d.taunt&&x.hp<x.max*.5?.3:1)});if(m.ultg)sc+=(100-x.ult)/260;if(x.hp<x.max*.3&&m.heal)sc+=.3}
 if(m.rl=='ult')sc-=.1;return sc}
async function aiAct(u){await wait(350);const s=u.side,lv=LV;
 if(TN.aoaOk&&!TN.aoaDone&&TN.act){return{t:'aoa'}}
 if(TN.bonus){const sd=skills(u);
  if(u.g>=100&&u.form==1&&u.c.form2&&(lv!='easy'||RNG()<.4)){return{t:'bonus',k:'ascend'}}
  if(u.hp<u.max*.38&&IT[s].potion>0&&RNG()<(lv=='easy'?.3:lv=='normal'?.65:.95)){return{t:'bonus',k:'potion'}}
  if(lv!='easy'&&u.ult<60&&IT[s].drink>0&&lv!='normal'&&RNG()<.3){return{t:'bonus',k:'drink'}}
  if(!sd.some(m=>!can(u,m))&&SP[s]<1){return{t:'bonus',k:'focus'}}
  if((lv=='hard'||lv=='adaptive')&&u.hp<u.max*.45&&RNG()<.35){return{t:'bonus',k:'brace'}}
  if((lv=='hard'||lv=='adaptive')&&!TN.stanceTried&&RNG()<.22&&u.line=='f'){TN.stanceTried=1;return{t:'bonus',k:'clash'}}}
 if(TN.move&&lv!='easy'&&alive(s).length>1){const sd=skills(u).filter(m=>m.role!='basic'),allR=sd.length&&sd.every(m=>m.ra!='melee');
  if(u.line=='b'&&sd.length&&sd.every(m=>m.ra=='melee')){const w=alive(s).find(x=>x!=u&&x.line=='f');if(w)return{t:'move',w}}
  if(u.line=='f'&&allR&&u.hp<u.max*.6){const w=alive(s).find(x=>x!=u&&x.line=='b');if(w)return{t:'move',w}}}
 if(TN.om&&(lv=='hard'||lv=='adaptive')&&TN.bonus&&alive(s).length>1&&RNG()<.45){const w=alive(s).filter(x=>x!=u).sort((a,b)=>b.s.atk+b.s.spa-a.s.atk-a.s.spa)[0];if(w)return{t:'baton',w}}
 if(!TN.act)return{t:'end'};
 const opts=aiOptions(u);if(!opts.length)return TN.bonus?{t:'bonus',k:'focus'}:{t:'end'};
 const nz={easy:1.2,normal:.3,hard:.1,adaptive:.04}[lv];opts.forEach(x=>x.v=x.sc*(1+(RNG()-.5)*nz*2)+(lv=='easy'?RNG()*.8:0));
 opts.sort((a,b)=>b.v-a.v);const b=opts[0];return{t:'atk',m:b.m,tg:b.t}}
/* ===================== human menu ===================== */
function pickTarget(u,m){return new Promise(res=>{const valid=targetsFor(u,m);const hint=$('#menu');hint.innerHTML=`<div class="hint2">🎯 Tap a target for <b>${m.n}</b>${m.aim?' (free-aim shot!)':''}</div><div class="row2"><button id="cn">Cancel</button></div>`;
 const done=v=>{allU().forEach(x=>{const e=el(x);if(e){e.classList.remove('tg','no');e.onclick=null;const b=e.querySelector('.wk');if(b)b.remove()}});res(v)};
 valid.forEach(x=>{const e=el(x);if(!e)return;e.classList.add('tg');if(m.kind=='sup'){e.insertAdjacentHTML('beforeend',`<span class="wk w" style="background:#69f0ae">✚ ${Math.round(x.hp)}/${x.max}</span>`);e.onclick=()=>done(x);return}const mult=mm(m,x),hp=Math.round(hitP(u,x,m)*100);e.insertAdjacentHTML('beforeend',`<span class="wk ${mult>1.01?'w':mult<.99?'r':'n'}">${mult>1.01?'▲ WEAK':mult<.99?'▼ RESIST':'—'} · ${hp}%</span>`);e.onclick=()=>done(x)});
 $('#cn').onclick=()=>done(null)})}
function askHuman(u){return new Promise(resolve=>{let view='main';const s=u.side,sk=skills(u);
 const R=async()=>{const M=$('#menu');const eco=`<div class="eco"><span class="${TN.act?'on':'off'}">ACTION</span><span class="${TN.bonus?'on':'off'}">BONUS</span><span class="${TN.move?'on':'off'}">MOVE</span></div>`;
  const hd=`<div class="mh"><span><b>${un(u)}</b> · ${u.line=='f'?'Front':'Back'} line · Sanity ${u.san>0?'+':''}${u.san} (${Math.round(headsP(u)*100)}% heads)</span>${eco}</div>`;
  if(view=='main'){
   const ready=T[s].filter(x=>x.alive&&x!=u&&x.ult>=100&&skills(x).some(m=>m.role=='ult'&&!can(x,m)));
   M.innerHTML=hd+`<div class="sk">${sk.map((m,i)=>{const why=!TN.act?'No action':can(u,m);const ro=m.role;return`<button class="skb ${ro=='ult'?'ult':ro=='final'?'fin':''}" data-i="${i}" ${why?'disabled':''} style="--tc:${TCOL[m.u]||'#888'}"><b>${ro=='ult'?'⚡ ':ro=='final'?'☠ ':''}${m.n}</b><small><span>${m.kind=='sup'?'✚ support':'●'.repeat(m.coins)}</span><span>${ro=='basic'?'+1 SP':ro=='skill'?m.sp+' SP':ro=='ult'?'ULT':'FINAL'}</span>${m.kind=='sup'?'<span>'+(m.tgt=='allies'?'all allies':m.tgt=='self'?'self':'1 ally')+'</span>':`<span>${m.ra=='melee'?'⚔ melee':m.ra=='global'?'🌐 global':'🏹 ranged'}</span>`}${m.aim?'<span>🎯</span>':''}${why&&TN.act?`<span style="color:#ff8a80">${why}</span>`:''}</small></button>`}).join('')}</div>
    <div class="row2">${TN.om?'<button class="baton" id="bp" '+(alive(s).length>1?'':'disabled')+'>🏃 Baton Pass</button>':''}${TN.aoaOk&&TN.act&&!TN.aoaDone?'<button class="aoa" id="aoa">💥 ALL-OUT ATTACK</button>':''}${ready.map(x=>`<button class="ultq" data-ux="${x.id}">⚡ ${un(x).split(' ')[0]} ULT</button>`).join('')}
    <button id="bn" ${TN.bonus?'':'disabled'}>✦ Bonus</button><button id="mv" ${TN.move&&alive(s).length>1?'':'disabled'}>↔ Move</button><button class="end" id="en">End turn ▸</button></div>`;
   M.querySelectorAll('[data-i]').forEach(b=>b.onclick=async()=>{const m=sk[+b.dataset.i],t=await pickTarget(u,m);if(!t)return R();M.innerHTML='';resolve({t:'atk',m,tg:t})});
   M.querySelectorAll('[data-ux]').forEach(b=>b.onclick=async()=>{const who=uById(+b.dataset.ux),m=skills(who).find(q=>q.role=='ult'),t=await pickTarget(who,m);if(!t)return R();M.innerHTML='';resolve({t:'ultx',who,m,tg:t})});
   $('#en').onclick=()=>{M.innerHTML='';resolve({t:'end'})};$('#bn').onclick=()=>{view='bonus';R()};$('#mv').onclick=()=>{view='move';R()};
   if($('#bp'))$('#bp').onclick=()=>{view='baton';R()};if($('#aoa'))$('#aoa').onclick=()=>{M.innerHTML='';resolve({t:'aoa'})}}
  else if(view=='bonus'){const o=[['brace','🛡 Brace','Take less damage and get harder to hit until your next turn',1],['clash','⚔️ Clash stance','The next single-target attack on you becomes a coin clash',1],['focus','🎯 Focus','+1 Skill Point and +10 sanity',SP[s]<SPMAX],['ascend','🌟 Ascend (Form 2)','Transform now',u.g>=100&&u.form==1&&!!u.c.form2],['potion','🧪 Potion ('+IT[s].potion+')','Heal 35% HP',IT[s].potion>0&&u.hp<u.max],['drink','⚡ Tonic ('+IT[s].drink+')','+40% ultimate charge',IT[s].drink>0],['elixir','💊 Elixir ('+(IT[s].elixir||0)+')','Heal 70% HP and cleanse',(IT[s].elixir||0)>0&&u.hp<u.max],['charm','🛡 Aegis Charm ('+(IT[s].charm||0)+')','Barrier worth 25% max HP',(IT[s].charm||0)>0],['cell','🔋 Spirit Cell ('+(IT[s].cell||0)+')','+2 Skill Points',(IT[s].cell||0)>0&&SP[s]<SPMAX]];
   M.innerHTML=hd+`<div class="sk">${o.map(([k,n,d,ok])=>`<button class="skb" data-k="${k}" ${ok?'':'disabled'}><b>${n}</b><small>${d}</small></button>`).join('')}</div><div class="row2"><button id="bk">◂ Back</button></div>`;
   M.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{M.innerHTML='';resolve({t:'bonus',k:b.dataset.k})});$('#bk').onclick=()=>{view='main';R()}}
  else{const mate=alive(s).filter(x=>x!=u);M.innerHTML=hd+`<div class="hint2">${view=='move'?'Swap lines with which ally? (melee skills need the front line)':'Pass the extra turn to which ally? They deal +25% damage.'}</div><div class="sk">${mate.map(x=>`<button class="skb" data-w="${x.id}"><b>${un(x)}</b><small>${x.line=='f'?'Front':'Back'} · ${Math.round(x.hp)}/${x.max} HP</small></button>`).join('')}</div><div class="row2"><button id="bk">◂ Back</button></div>`;
   M.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{M.innerHTML='';resolve({t:view=='move'?'move':'baton',w:uById(+b.dataset.w)})});$('#bk').onclick=()=>{view='main';R()}}};
 R()})}
/* ===================== board rendering ===================== */
function build(){$('#sel').hidden=true;$('#bt').hidden=false;
 $('#bt').innerHTML=`<div class="topb"><div class="tl" id="tl"></div><div class="spb" id="spb"></div><div class="tools">${PLAY=='online'?'<button id="emo">💬</button>':''}<button id="snd">${SFX.on?'🔊':'🔇'}</button><button id="spd">${SPD}x</button><button id="qt">✕</button></div></div>
 <div class="field" id="fld"><div class="side s0" id="sd0"><div class="col" id="c0b"></div><div class="col" id="c0f"></div></div><div class="side s1" id="sd1"><div class="col" id="c1b"></div><div class="col" id="c1f"></div></div></div><div id="log"></div><div id="menu"></div>`;
 allU().forEach(u=>{const d=document.createElement('div');d.className='u s'+vs(u)+(u.side==ME?' me':'');d.id='u'+u.id;d.style.setProperty('--c',ucol(u));
  d.innerHTML=`<span class="stc"></span><div class="nm">${un(u)}</div><div class="ufig ${u.c.pack?'pk':u.c.custom?'cu':''}"><div class="mir">${figB(u.c,1)}</div></div><div class="bars"><div class="hp"><i></i><i class="sh"></i></div><div class="ub"><i></i></div><div class="gd"></div></div><div class="sts"></div>`;
  $('#c'+vs(u)+(u.line=='f'?'f':'b')).appendChild(d);const im=d.querySelector('img');if(im)animImg(im,slotAnim(u.c,1,'stance'))});
 allU().forEach(u=>{const e=el(u);if(e)e.addEventListener('click',()=>{if(!e.classList.contains('tg')&&!busy)inspect(u)})});
 if($('#emo'))$('#emo').onclick=emoPanel;
 $('#snd').onclick=e=>{SFX.toggle();e.target.textContent=SFX.on?'🔊':'🔇'};
 $('#spd').onclick=()=>{SPD=SPD==1?2:SPD==2?3:1;store.set('arena_spd',SPD);$('#spd').textContent=SPD+'x'};
 $('#qt').onclick=()=>{if(confirm('Leave this battle? It counts as a loss.')){if(!over){over=1;finish(1,1)}else location.href='arena.html'}};
 layout();upd()}
function layout(){allU().forEach(u=>{const e=el(u);if(!e)return;const c=$('#c'+vs(u)+(u.line=='f'?'f':'b'));if(c&&e.parentNode!==c)c.appendChild(e)})}
function upd(){allU().forEach(u=>{const e=el(u);if(!e)return;const r=Math.max(0,u.hp)/u.max,h=e.querySelector('.hp');h.className='hp'+(r<.25?' low':r<.5?' mid':'');h.querySelector('i').style.width=r*100+'%';
  const shv=ef(u).reduce((t,x)=>t+(x.e.sh||0),0);h.querySelector('.sh').style.width=Math.min(100,shv/u.max*100)+'%';
  const ub=e.querySelector('.ub');ub.className='ub'+(u.ult>=100?' full':'');ub.querySelector('i').style.width=Math.min(100,u.ult)+'%';
  e.querySelector('.gd').innerHTML=Array.from({length:u.gm},(_,i)=>`<b class="${i<u.guard?'':'x'}"></b>`).join('');
  e.querySelector('.sts').innerHTML=ef(u).map(x=>`<em title="${x.d.name}">${x.d.icon}${x.e.t<90?x.e.t:''}</em>`).join('')+(u.stance?`<em>${u.stance=='clash'?'⚔️':'🛡'}</em>`:'');
  e.querySelector('.stc').textContent=u.form==2?'🌟':'';
  e.classList.toggle('dead',!u.alive);e.classList.toggle('brk',!!u.broken&&!!u.alive);e.classList.toggle('act',CUR===u&&u.alive&&!over)});
 const tl=$('#tl');if(tl)tl.innerHTML=preview(9).map(x=>`<i class="${x.side==ME?'a':'e'}" style="color:${ucol(x)}" title="${un(x)}">${un(x).trim()[0]}</i>`).join('');
 const sp=$('#spb');if(sp)sp.innerHTML=[ME,1-ME].map((s,k)=>`<span class="${k?'e':'a'}">${PLAY=='local'?'P'+(s+1):k?'FOE':'YOU'} ${Array.from({length:SPMAX},(_,i)=>`<b class="${i<SP[s]?'on':''}"></b>`).join('')}</span>`).join('')}
let CUR=null;
function inspect(u){const w=weakness(tys(u)),chip=t=>`<span class="tchip" style="background:${TCOL[t]||'#777'}">${t}</span>`;
 const ov=document.createElement('div');ov.className='ov';ov.innerHTML=`<div class="res" style="text-align:left;max-width:min(92vw,420px)"><h3 style="margin:0;color:${ucol(u)}">${un(u)}</h3><small>${u.c.role||''} · ${u.line=='f'?'Front':'Back'} line · ${u.form==2?'Form 2':'Form 1'}</small>
 <div>${tys(u).map(chip).join(' ')}</div><div class="st"><span>HP ${Math.round(u.hp)}/${u.max}</span><span>Guard ${u.guard}/${u.gm}</span><span>ATK ${Math.round(es(u,'atk'))}</span><span>DEF ${Math.round(es(u,'def'))}</span><span>SP.ATK ${Math.round(es(u,'spa'))}</span><span>SP.DEF ${Math.round(es(u,'spd'))}</span><span>SPEED ${Math.round(spdOf(u))}</span><span>Sanity ${u.san} (${Math.round(headsP(u)*100)}% heads)</span></div>
 <div><b>Weak to</b> ${w.w.map(([t,m])=>chip(t)+(m>2?'x4':'')).join(' ')||'—'}</div><div><b>Resists</b> ${w.r.map(([t])=>chip(t)).join(' ')||'—'}</div>
 <div><b>Effects</b> ${ef(u).map(x=>`<div style="font-size:12px">${x.d.icon} <b>${x.d.name}</b>: ${fxDesc(x.d).join(', ')||'—'}</div>`).join('')||'<small>None</small>'}</div>
 <div><b>Skills</b> ${skills(u).map(m=>`<div style="font-size:12px">${m.role=='ult'?'⚡':m.role=='final'?'☠':m.kind=='sup'?'✚':'●'} ${m.n} <small style="color:${TCOL[m.u]||'#888'}">${m.u||''}</small></div>`).join('')}</div><button class="btn alt" id="inx">Close</button></div>`;
 document.body.appendChild(ov);ov.onclick=e=>{if(e.target==ov||e.target.id=='inx')ov.remove()}}
/* ===================== result ===================== */
async function finish(loser,quit,dc){const w=1-loser,won=PLAY=='local'?w==0:w==ME,mi=PLAY=='local'?0:ME;try{won?SFX.win():SFX.lose()}catch(x){}
 try{if(PLAY!='local')trackUse(T[mi].map(u=>u.c),won)}catch(e){}
 try{if(PLAY=='cpu'){const o={name:'CPU · '+({easy:'Easy',normal:'Normal',hard:'Hard',adaptive:'Adaptive'}[LV]),pfp:{k:'emoji',v:'🤖'},bg:{k:'grad',v:1},card:'#1e88e5'};profMatch(won?'win':'loss',{kind:'cpu',lvl:LV,mode:'clash',opp:o,me:un(T[0][0]),foe:un(T[1][0]),sur:quit?1:0})}
  else if(PLAY=='online'&&PEER){profMatch(won?'win':'loss',{kind:'online',mode:'clash',opp:PEER,me:un(T[ME][0]),foe:un(T[1-ME][0]),sur:dc?1:0})}}catch(e){}
 $('#menu').innerHTML='';
 let RW=null;try{if(IT0&&PLAY!='local'){for(const k in IT0){const used=(IT0[k]||0)-(IT[mi][k]||0),extra=Math.max(0,used-({potion:1,drink:1}[k]||0));if(extra>0)ECO.consume(k,extra);if(used>0)ECO.track('item',used)}}if(!AUTO)RW=ECO.reward({won,mode:'clash',lvl:PLAY=='cpu'?LV:null,online:PLAY=='online',local:PLAY=='local'||quit&&!won&&0})}catch(e){}
 const rwH=RW&&(RW.gold||RW.gems||RW.ticket)?`<div class="rw">${RW.gold?`<span>🪙 +${RW.gold}</span>`:''}${RW.gems?`<span>💎 +${RW.gems}</span>`:''}${RW.ticket?`<span>🎫 +${RW.ticket}</span>`:''}${RW.notes.map(n=>`<small>${n}</small>`).join('')}</div>`:'';
 const ttl=PLAY=='local'?`🏆 PLAYER ${w+1} WINS`:won?'🏆 VICTORY':'💀 DEFEAT';
 const ov=document.createElement('div');ov.className='ov';ov.innerHTML=`<div class="res"><h2>${ttl}</h2>${dc?'<small>The other player left the match.</small>':''}<div class="st"><span>Turns: ${turnN}</span><span>Weakness hits: ${ST.weak[mi]}</span><span>Guard breaks: ${ST.brk[mi]}</span><span>Parries: ${ST.parry[mi]}</span><span>Clashes won: ${ST.clashW[mi]}/${ST.clash}</span><span>Damage dealt: ${ST.dmg[mi]}</span><span>Heals/buffs: ${ST.sup||0}</span></div>${rwH}${dc?'':'<button class="btn" id="rm">Rematch</button>'}<a class="btn alt" href="arena.html">Back to hub</a><a class="btn alt" href="index.html">Main menu</a></div>`;
 document.body.appendChild(ov);const rm=$('#rm');if(rm)rm.onclick=()=>{if(PLAY=='online')return onlineRematch();ov.remove();if(PLAY=='cpu')startFight(PICK.map(i=>ROS[i]));else launch(LAST)}}
/* ===================== team builder ===================== */
let LAST=null;
async function startFight(mine){if(PLAY=='cpu'&&!AUTO)mine=mine.map(c=>({...c,_star:ECO.bonus(c.id)}));const foes=FORCE.foe?FORCE.foe.map(id=>ROS.find(c=>c.id==id)||(window.ALLBASE||[]).find(c=>c.id==id)).filter(Boolean):pickFoes(mine);return launch([mine,foes])}
async function launch(teams){LAST=teams;const[mine,foes]=teams;
 $('#sel').hidden=false;$('#sel').insertAdjacentHTML('beforeend','<div class="ov"><b>Loading fighters…</b></div>');await wait0(30);
 for(const c of mine.concat(foes))if(c.pack&&!c._full){packFull(c);await wait0(10)}
 document.querySelectorAll('.ov').forEach(x=>x.remove());
 T=[mine.map((c,i)=>withPassive(mkU(c,0,i,mine.length))),foes.map((c,i)=>withPassive(mkU(c,1,i,foes.length)))];SP=[3,3];IT=[{potion:2,drink:2},{potion:2,drink:2}];IT0=null;if(PLAY!='local'&&!AUTO){IT[ME]=ECO.loadout();IT0={...IT[ME]}}
 CT=PLAY=='local'?['human','human']:PLAY=='online'?(ME==0?['human','remote']:['remote','human']):['human','ai'];if(AUTO)CT=['ai','ai'];
 over=0;turnN=0;logs=[];CUR=null;ST={weak:[0,0],brk:[0,0],parry:[0,0],clash:0,clashW:[0,0],dmg:[0,0],ko:[0,0],sup:0};allU().forEach(u=>u.av=10000/spdOf(u)*(.7+RNG()*.3));
 build();$('#fld').classList.toggle('fl',false);log('Battle start! Break their guard with weaknesses.');await wait(500);loop()}
function pickFoes(mine){const n=mine.length,pool=(window.ALLBASE||ROS).filter(c=>!mine.some(m=>m.id==c.id||m.skinOf==c.id||m._base&&m._base.id==c.id));const cand=pool.length>=n?pool:ROS;
 if(LV=='hard'||LV=='adaptive'){const sc=c=>{let s=RNG()*.6;mine.forEach(m=>{(c.moves||[]).forEach(mv=>{s+=typeMult(mv.u,m.types||['normal'])>1?.3:0})});return s};return cand.slice().sort((a,b)=>sc(b)-sc(a)).slice(0,n)}
 return cand.slice().sort(()=>RNG()-.5).slice(0,n)}
let PS=0,P1=[];
function drawSel(){$('#bt').hidden=true;const s=$('#sel');s.hidden=false;const on=PLAY=='online',loc=PLAY=='local';
 const chipT=c=>(c.types||['normal']).slice(0,2).map(t=>`<span class="tchip" style="background:${TCOL[t]||'#777'}">${t}</span>`).join('');
 s.innerHTML=`<div class="hd2"><h2>⚔️ ${on?'Online duel':loc?'Player '+(PS+1)+' picks':'vs CPU'}</h2><span><a class="chp" href="arena.html">◂ Hub</a></span></div>
 <div class="cfg">${on?`<b>Team size: ${SIZE}</b>`:`<b>Team size</b><div class="seg" id="szs">${[1,2,3,4].map(n=>`<button data-n="${n}" class="${SIZE==n?'on':''}">${n}</button>`).join('')}</div>`}${PLAY=='cpu'?`<b>CPU</b><div class="seg" id="lvs">${['easy','normal','hard','adaptive'].map(l=>`<button data-l="${l}" class="${LV==l?'on':''}">${l[0].toUpperCase()+l.slice(1)}</button>`).join('')}</div>
  </div>`:''}<b>Timing prompts</b><div class="seg" id="tps">${[['on','Full'],['auto','Assist'],['off','Off']].map(([v,l])=>`<button data-t="${v}" class="${TPM==v?'on':''}">${l}</button>`).join('')}</div></div>
 ${on&&PEER?`<div class="peer">vs ${plateHTML(PEER)}</div>`:''}<div class="info">Pick ${SIZE} fighter${SIZE>1?'s':''}. Hit enemy <b>weaknesses</b> to break guard, earn <b>One More</b> turns and <b>Baton Passes</b>. Tap the screen on a ring to <b>parry</b> enemy attacks. Front line fights melee, back line shoots. </div>
 <div class="team" id="tm">${Array.from({length:SIZE},(_,i)=>{const c=ROS[PICK[i]];return`<div class="slot ${c?'f':''}" data-s="${i}">${c?figB(c,1):i<Math.ceil(SIZE/2)?'FRONT':'BACK'}</div>`}).join('')}</div>
 <div class="grid2" id="gr">${ROS.map((c,i)=>`<button class="tile ${PICK.includes(i)?'in':''}" data-i="${i}" style="--c:${c.color}"><div class="tf">${figB(c,1)}</div><em>${clsI(c)} ${c.name}</em>${skBadge(c,i)}</button>`).join('')}${(window.ALLBASE||[]).length>ROS.length?`<a class="lkt" href="shop.html#gacha"><span>🔒</span>${ALLBASE.length-ROS.length} more fighters<small>Unlock in Resonance</small></a>`:''}</div>
 <div class="row2" style="justify-content:center"><button class="chp" id="rn">🎲 Random team</button><button class="chp" id="cl">Clear</button></div>
 <button class="btn go" id="go" ${PICK.length==SIZE?'':'disabled'} style="${PICK.length==SIZE?'':'opacity:.4'}">${on?'Ready!':loc&&PS==0?'Next: Player 2':'Fight!'}</button>`;
 if(s.querySelector('#szs'))s.querySelectorAll('#szs [data-n]').forEach(b=>b.onclick=()=>{SIZE=+b.dataset.n;store.set('arena_size',SIZE);PICK=PICK.slice(0,SIZE);drawSel()});
 if(s.querySelector('#lvs'))s.querySelectorAll('#lvs [data-l]').forEach(b=>b.onclick=()=>{LV=b.dataset.l;store.set('arena_lv',LV);drawSel()});
 s.querySelectorAll('#tps [data-t]').forEach(b=>b.onclick=()=>{TPM=b.dataset.t;store.set('arena_tp',TPM);drawSel()});
 s.querySelectorAll('.skb').forEach(sb=>sb.onclick=e=>{e.stopPropagation();const i=+sb.dataset.k;toggleSkin(ROS,i);SFX.click&&SFX.click();drawSel()});s.querySelectorAll('#gr [data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,k=PICK.indexOf(i);if(k>=0)PICK.splice(k,1);else if(PICK.length<SIZE)PICK.push(i);drawSel()});
 s.querySelectorAll('#tm [data-s]').forEach(b=>b.onclick=()=>{PICK.splice(+b.dataset.s,1);drawSel()});
 $('#rn').onclick=()=>{PICK=ROS.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,SIZE);drawSel()};$('#cl').onclick=()=>{PICK=[];drawSel()};
 $('#go').onclick=()=>{if(PICK.length!=SIZE)return;if(on)return onlineReady();if(loc){if(PS==0){P1=PICK.map(i=>ROS[i]);PICK=[];PS=1;return drawSel()}const p2=PICK.map(i=>ROS[i]);PS=0;return launch([P1,p2])}startFight(PICK.map(i=>ROS[i]))}}
function drawHub(){$('#bt').hidden=true;const s=$('#sel');s.hidden=false;PLAY='cpu';PS=0;PICK=[];
 s.innerHTML=`<div class="hd2"><h2>⚔️ Play</h2><a class="chp" href="index.html">Menu</a></div>
 <div class="hub"><a class="hc casual" href="start.html"><b>🎮 Casual</b><span>Classic combat</span><small>1v1 active fighter with a 6-fighter bench, items, elements and arena buffs. Relaxed, Pokémon-style. Also has the old online play.</small></a>
 <div class="hc comp"><b>🏆 Competitive</b><span>Clash Arena combat</span><small>Party battles with a turn-order timeline, weakness breaks, One More and Baton Pass, parry timing, coin clashes, sanity, d20 rolls and support skills.</small>
  <button class="btn" data-m="cpu">⚔ vs CPU</button><button class="btn alt" data-m="local">👥 Local 2 players</button><button class="btn alt" data-m="host">🌐 Create online room</button><button class="btn alt" data-m="join">🔗 Join online room</button><a class="chp" href="faq.html">📖 How Clash Arena works</a></div></div>`;
 s.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=b.dataset.m;if(m=='cpu'){PLAY='cpu';drawSel()}else if(m=='local'){PLAY='local';drawSel()}else if(m=='host')onlineHost();else onlineJoin()})}
allChars().then(r=>{ROS=buildRoster(r.map(migrateChar));ROS.forEach(c=>{const t=c.form2&&c.form2.traitDef;if(t&&!fxDef(t.id))FXEXTRA.push({cat:'Custom',...t})});
 if(AUTO){PICK=[0,1,2].map(i=>i%ROS.length);SIZE=+QS.get('n')||3;LV=QS.get('lv')||'normal';PICK=Array.from({length:SIZE},(_,i)=>i%ROS.length);if(QS.get('team')){PICK=QS.get('team').split(',').map(id=>ROS.findIndex(c=>c.id==id)).filter(i=>i>=0);FORCE.foe=(QS.get('foe')||'').split(',').filter(Boolean);SIZE=PICK.length}if(QS.get('rand'))PICK=ROS.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,SIZE);startFight(PICK.map(i=>ROS[i]))}else{const q=QS.get('challenge'),ac=QS.get('accept');if(ac){const w=()=>CLOUD.init().then(()=>setTimeout(()=>window.acceptInvite(ac),400));w()}else if(QS.get('room')){onlineJoin(QS.get('room'))}else if(q){const f=getFr().find(x=>x.u==q);if(f){setTimeout(()=>onlineHost(f),200)}else drawHub()}else drawHub()}});
window.ARENA={get T(){return T},get SP(){return SP},get over(){return over},get ST(){return ST},get turnN(){return turnN}};
