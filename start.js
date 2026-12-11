const C=CONFIG,E=C.energy,G=C.gauge,DF=C.defense,$=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wait=ms=>new Promise(r=>setTimeout(r,ms));
let ROS=[],P=[],cur=0,logs=[];
let MODE=null,PARTY=[[],[]],ACT=[0,0],FIELD=null,ROUND=1,SET=store.get('set',{stage:'rot',field:1});
/* ---- custom sprite helpers (frames, scale, flip) ---- */
const spr=(c,f,k)=>{const s=c.sprites||{},t=c.sprites2||{};if(k=='transform')return s.transform||spr(c,f,'stance');return f==2?(t[k]||t.stance||s.transform||s[k]||s.stance):(s[k]||s.stance)};
const scl=(c,f,k)=>(c.scales&&c.scales[(f==2?'f2_':'')+k])||c.scale||1;
const cwT=(c,f,k)=>`transform-origin:50% 100%;transform:scale(${scl(c,f,k)})${c.flip?' scaleX(-1)':''}`;
const figB=(c,f)=>c.custom?`<div class="cw" style="${cwT(c,f,'stance')}"><img class="fig custom${f==2?' f2':''}" src="${spr(c,f,'stance')}" alt=""></div>`:fig(c,f);
/* ---- status effects ---- */
const mods=p=>{const m={atk:1,def:1,spa:1,spd:1,spe:1};p.fx.forEach(e=>{const d=fxDef(e.id);if(d&&d.mods)for(const k in d.mods)m[k]*=d.mods[k]});return m};
const es=(p,k)=>p.s[k]*(mods(p)[k]||1);
const takeM=p=>p.fx.reduce((a,e)=>{const d=fxDef(e.id);return a*((d&&d.take)||1)},1);
const big=m=>skillCost(m)>=150||m.cond=='low'||m.exh;
const sealed=(p,m)=>big(m)&&p.fx.some(e=>{const d=fxDef(e.id);return d&&d.seal});
const ef=p=>p.fx.map(e=>({e,d:fxDef(e.id)})).filter(x=>x.d);
const mfx=(c,m)=>m.fx||[];
const pop=(i,t,c)=>{const e=document.createElement('div');e.className='fxpop';e.textContent=t;e.style.setProperty('--c',c);const f=$('#f'+i);if(f){f.appendChild(e);setTimeout(()=>e.remove(),1400)}};
const isFoeFx=d=>d&&d.target=='foe';
function giveFx(p,pi,id,src){const d=fxDef(id);if(!d)return;
 if(d.cleanse){const n=p.fx.filter(e=>isFoeFx(fxDef(e.id))).length;p.fx=p.fx.filter(e=>!isFoeFx(fxDef(e.id)));log(`${d.icon} ${nm(p)} is cleansed${n?' of '+n+' ailment'+(n>1?'s':''):''}!`);pop(pi,d.icon+' '+d.name,d.color)}
 if(d.dispel){const n=p.fx.filter(e=>{const x=fxDef(e.id);return x&&x.target=='self'&&!x.trait}).length;p.fx=p.fx.filter(e=>{const x=fxDef(e.id);return !x||x.target!='self'||x.trait});log(`${d.icon} ${nm(p)}'s ${n} buff${n==1?' is':'s are'} dispelled!`);pop(pi,d.icon+' '+d.name,d.color)}
 if(d.iheal){const h=Math.round(p.max*d.iheal/100);p.hp=Math.min(p.max,p.hp+h);log(`${d.icon} ${nm(p)} recovers ${h} HP!`);pop(pi,'+'+h+' HP',d.color)}
 if(d.ien&&!d.turns){p.en=Math.max(0,Math.min(E.max,p.en+d.ien));log(`${d.icon} ${nm(p)} ${d.ien<0?'loses':'gains'} ${Math.abs(d.ien)} energy!`);pop(pi,(d.ien>0?'+':'')+d.ien+' EN',d.color)}
 if(!d.turns)return;
 const e=p.fx.find(x=>x.id==id),ne=e||{id,t:d.turns,from:src};if(e){e.t=d.turns;e.from=src}else p.fx.push(ne);
 if(d.shield)ne.sh=Math.round(p.max*d.shield/100);
 log(`${d.icon} ${nm(p)} is affected by ${d.name}!`);pop(pi,d.icon+' '+d.name,d.color)}
/* damage absorbed by shields; thorns / lifesteal / reactions are handled in resolve() */
function absorb(d,di,dmg){for(const x of ef(d)){if(x.e.sh>0&&dmg>0){const a=Math.min(x.e.sh,dmg);x.e.sh-=a;dmg-=a;log(`🛡️ ${nm(d)}'s ${x.d.name} absorbs ${a} damage!`);pop(di,'-'+a+' absorbed',x.d.color);if(x.e.sh<=0){d.fx=d.fx.filter(f=>f!==x.e);log(`${x.d.icon} ${x.d.name} shatters!`)}}}return dmg}
const fxSum=(p,k)=>ef(p).reduce((t,x)=>t+(x.d[k]||0),0);
function addTrait(p,i){const t=p.c.form2&&p.c.form2.trait,d=t&&fxDef(t);if(!d)return;p.fx=p.fx.filter(e=>e.id!=t);p.fx.push({id:t,t:99,from:i});log(`${d.icon} ${nm(p)} gains ${d.name}!`);pop(i,d.icon+' '+d.name,d.color)}
function useFx(a,ai,d,di,m,landed){mfx(a.c,m).forEach(f=>{const x=fxDef(f.id);if(!x||Math.random()>=f.ch)return;if(x.target=='self')giveFx(a,ai,f.id,ai);else if(landed)giveFx(d,di,f.id,ai)})}
const nm=p=>p.form==2&&p.c.form2?p.c.form2.name:p.c.name,col=p=>p.form==2&&p.c.form2?p.c.form2.color:p.c.color;
const mv=p=>p.c.moves.map((m,i)=>{const f=p.form==2&&p.c.form2;return{...m,n:(f&&f.names&&f.names[i])||m.n,u:(f&&f.ui&&f.ui[i])||m.u,...((f&&f.mv&&f.mv[i])||{}),pa:(p.c.anim||{})['proj_'+i]}}).filter(m=>!m.off);
const log=t=>logs.push(t),show=id=>['mode','sel','vs','battle','pass','end'].forEach(x=>$('#'+x).hidden=x!=id);
const newP=c=>{const s=statsOf(c,1);return{c,form:1,s,max:maxHp(s),hp:maxHp(s),en:0,g:0,stance:null,stun:0,fx:[],mines:[],usedSk:{},it:{potion:C.items.potion.count,drink:C.items.drink.count}}};
const tys=p=>p.c.types||['normal'];
/* ---- damage ---- */
const est=(a,d,m)=>{const I=skillInfo(m),A=m.t=='p'?es(a,'atk'):es(a,'spa'),Dd=m.t=='p'?es(d,'def'):es(d,'spd'),x=m.p*I.mult*I.sum*A/(Dd+40)*C.dmgScale;return Math.min(C.maxDmg,Math.round(x*moveMult(m,tys(d))*moveStab(m,tys(a))*(m.ux?.9:1)*takeM(d)*reactMult(d,m)*fieldMult(m)))};
const cost=(a,d,m)=>{const c=skillCost(m);return c>=150&&est(a,d,m)>=d.hp?C.ult.oneShot:c};
const gain=(p,k)=>{if(p.form==1)p.g=Math.min(G.max,p.g+G[k])};
const anim=(i,c)=>{const e=$('#f'+i);if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),1100)};
/* ---- delivery visuals ---- */
const proj=(i,m,cls)=>{const im=m&&m.proj,e=document.createElement(im?'img':'div');e.className='proj v2 p'+i+(im?' pimg ':' ')+(cls||'');e.style.setProperty('--a',i?'70%':'22%');e.style.setProperty('--b',i?'22%':'70%');
 if(im){e.src=im;animImg(e,m.pa);const z=54*(m.pjs||1);e.style.width=e.style.height=z+'px';if(!cls||cls=='')e.style.bottom=(70+(m.pjy||0))+'px';e.style.transform=(((i==1)!=!!m.pf)?'scaleX(-1) ':'')+`rotate(${m.pjr||0}deg)`}
 e.style.setProperty('--c',col(P[i]));$('#ar').appendChild(e);setTimeout(()=>e.remove(),1000)};
const fxLine=(i,kind)=>{const e=document.createElement('div');e.className='beamfx '+kind+' p'+i;e.style.setProperty('--c',col(P[i]));$('#ar').appendChild(e);setTimeout(()=>e.remove(),kind=='beam'?800:450)};
const sfx=(p,k)=>{const u=p.c.sfx&&p.c.sfx[k];if(u)try{new Audio(u).play().catch(()=>{})}catch(e){}};
const setS=(i,k)=>{const p=P[i],im=$('#f'+i+' img');if(!im)return;im.src=spr(p.c,p.form,k);animImg(im,slotAnim(p.c,p.form,k));const w=im.parentNode;if(w&&w.classList.contains('cw'))w.style.cssText=cwT(p.c,p.form,k)};
const pose=(i,k)=>{const p=P[i];if(!p.c.custom)return;setS(i,k);setTimeout(()=>{if(!p.hold)setS(i,'stance')},900)};
const hold=(i,k)=>{const p=P[i];p.hold=1;if(p.c.custom)setS(i,k)};
const refig=i=>{$('#f'+i+' .mir').innerHTML=figB(P[i].c,P[i].form);const im=$('#f'+i+' img');if(im)animImg(im,slotAnim(P[i].c,P[i].form,'stance'))};
const bar=(l,v,m,c)=>`<div class="bar ${c}"><i style="width:${Math.max(0,v)/m*100}%"></i><span>${l} ${Math.max(0,Math.round(v))}/${Math.round(m)}</span></div>`;
/* ---- setup screens ---- */
/* ---- game modes, arenas (fields), parties ---- */
const MODES=[{id:'duel',ic:'⚔️',n:'Duel',d:'Classic 1 vs 1. First to fall loses.',size:1},{id:'p3',ic:'🛡️',n:'Party Battle',d:'Each player drafts 3 fighters. When one faints the next steps in. Last team standing wins.',size:3},{id:'p6',ic:'👑',n:'Grand Party',d:'Full 6 vs 6. Build a team, switch fighters mid-fight and outlast your rival.',size:6},{id:'draft',ic:'🎲',n:'Random Draft',d:'Two random teams of 3 are dealt. Pure skill, no picking.',size:3,rand:1}];
const STAGES=[{n:'Sunset Dojo',ic:'⛩️',up:['fight','fire'],down:['ghost','fairy']},{n:'Neon City',ic:'🌃',up:['electric','psychic'],down:['ground','grass']},{n:'Misty Forest',ic:'🌲',up:['grass','bug'],down:['fire','ice']},{n:'Volcano',ic:'🌋',up:['fire','ground'],down:['water','ice']},{n:'Frozen Cave',ic:'🧊',up:['ice','rock'],down:['fire','flying']},{n:'Sky Temple',ic:'☁️',up:['flying','fairy'],down:['ground','dark']},{n:'Haunted Hall',ic:'🏚️',up:['ghost','dark'],down:['fairy','normal']},{n:'Toxic Swamp',ic:'☣️',up:['poison','water'],down:['steel','electric']}];
const FUP=1.2,FDN=.85,fieldMult=m=>!FIELD||!SET.field?1:FIELD.up.includes(m.u)?FUP:FIELD.down.includes(m.u)?FDN:1;
const stageIdx=()=>SET.stage=='rot'||SET.stage=='auto'?Math.floor(Math.random()*STAGES.length):+SET.stage;
function select(){P=[];logs=[];PARTY=[[],[]];ACT=[0,0];ROUND=1;FOC=-1;drawMode()}
function drawMode(){show('mode');
 $('#mode').innerHTML=`<div class="hdr"><span>Choose a game mode</span></div><div class="modes">${MODES.map(m=>`<button class="mcard" data-m="${m.id}"><i>${m.ic}</i><b>${m.n}</b><small>${m.d}</small><em>${m.size==1?'1 fighter':m.size+' fighters each'}</em></button>`).join('')}</div>
 <div class="opts"><label>🏟️ Arena <select id="ost"><option value="rot">Random each round</option>${STAGES.map((s,i)=>`<option value="${i}">${s.ic} ${s.n}</option>`).join('')}</select></label><label><input type="checkbox" id="ofd"> ⚡ Arena element buffs</label></div>
 <small class="hint">Arena buffs: moves of a field's favoured elements deal +20% damage, its weak elements −15%.</small><a class="btn alt" href="index.html">Back</a>`;
 $('#ost').value=SET.stage=='auto'?'rot':SET.stage;$('#ofd').checked=!!SET.field;
 $('#ost').onchange=e=>{SET.stage=e.target.value;store.set('set',SET)};$('#ofd').onchange=e=>{SET.field=e.target.checked?1:0;store.set('set',SET)};
 document.querySelectorAll('.mcard').forEach(b=>b.onclick=()=>{MODE=MODES.find(m=>m.id==b.dataset.m);PARTY=[[],[]];FOC=-1;if(MODE.rand)draftRandom();else drawSel()})}
async function draftRandom(){for(let w=0;w<2;w++){const pool=ROS.slice().sort(()=>Math.random()-.5).slice(0,MODE.size);for(const c of pool){if(c.pack&&!c._full){packFull(c);await wait(10)}PARTY[w].push(newP(c))}}startFight()}
const tagOf=c=>c.tag||({red:'Fires Up!',blue:'Casts a Spell!'})[c.id]||'Joins the Battle!';
let FOC=-1;
const miniBars=c=>{const s=statsOf(c,1),hp=maxHp(s)/6;return [['HP',hp],['ATK',s.atk],['SPA',s.spa],['DEF',s.def],['SPD',s.spd],['SPE',s.spe]].map(([n,v])=>`<div class="sb"><span>${n}</span><i><u style="width:${Math.min(100,v/1.5)}%;background:${v>=100?'#4da3ff':v>=70?'#6cc04a':v>=45?'#d9c441':'#c98a4a'}"></u></i></div>`).join('')};
const mini=c=>{const q=c.custom?spr(c,1,'stance'):'';return q?`<img src="${q}" alt="">`:'<i></i>'};
const slots=w=>`<div class="slots">${Array.from({length:MODE.size},(_,k)=>{const q=PARTY[w][k];return `<span class="slot${q?' fil':''}" style="${q?'--c:'+q.c.color:''}">${q?mini(q.c):k+1}</span>`}).join('')}</div>`;
function drawSel(){show('sel');const w=PARTY[0].length<MODE.size?0:1,n=PARTY[w].length,sz=MODE.size,
 pv=i=>{const c=i==w&&FOC>=0?ROS[FOC]:PARTY[i][PARTY[i].length-1]&&PARTY[i][PARTY[i].length-1].c;if(!c)return `<div class="pv empty"><div class="q">?</div></div>`;
  return `<div class="pv" style="--c:${c.color}"><div class="pf">${fig(c,1)}</div><div class="pn"><b>${c.name}</b><small>${c.role||'Custom'}</small><div>${typeChips(c.types)}</div></div><div class="pst">${miniBars(c)}</div></div>`};
 $('#sel').innerHTML=`<div class="hdr"><span>Player ${w+1} · ${sz>1?`pick fighter ${n+1} of ${sz}`:'pick your fighter'}</span></div>
 <div class="roster">${ROS.map((c,i)=>`<button class="tile${i==FOC?' foc':''}${PARTY[w].some(p=>p.c==c)?' taken':''}" style="--c:${c.color}" data-i="${i}"><div class="tf">${fig(c,1)}</div><em>${c.name}</em>${PARTY[w].some(p=>p.c==c)?`<b class="tg t${w+1}">P${w+1}</b>`:''}${i==FOC&&!PARTY[w].some(p=>p.c==c)?`<b class="tg t${w+1}">P${w+1}</b>`:''}</button>`).join('')}</div>
 <div class="duo"><div class="side s1${w==0?' act':''}">${pv(0)}${sz>1?slots(0):''}<div class="pl"><b>Player 1</b></div></div><div class="side s2${w==1?' act':''}">${pv(1)}${sz>1?slots(1):''}<div class="pl"><b>Player 2</b></div></div></div>
 <div class="pickbar"><button class="btn" id="pk"${FOC<0?' disabled':''}>${FOC<0?'Tap a fighter':'Pick '+ROS[FOC].name}</button>${sz>1?'<button class="btn alt" id="rnd">🎲 Fill randomly</button>':''}${n?'<button class="btn alt" id="und">↩ Undo</button>':'<button class="btn alt" id="bk">Modes</button>'}</div>`;
 const take=async c=>{if(c.pack&&!c._full){$('#sel').insertAdjacentHTML('beforeend','<div class="ldg">Loading fighter…</div>');await wait(40);packFull(c)}PARTY[w].push(newP(c))};
 const after=()=>{FOC=-1;PARTY[1].length>=sz?startFight():drawSel()};
 const ok=async()=>{if(FOC<0)return;const c=ROS[FOC];if(PARTY[w].some(p=>p.c==c))return;await take(c);after()};
 document.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(i==FOC)return ok();FOC=i;drawSel()});$('#pk').onclick=ok;
 const r=$('#rnd');if(r)r.onclick=async()=>{$('#sel').insertAdjacentHTML('beforeend','<div class="ldg">Drafting…</div>');await wait(40);const pool=ROS.filter(c=>!PARTY[w].some(p=>p.c==c)).sort(()=>Math.random()-.5);while(PARTY[w].length<sz)await take(pool.pop());after()};
 const u=$('#und');if(u)u.onclick=()=>{PARTY[w].pop();FOC=-1;drawSel()};const bk=$('#bk');if(bk)bk.onclick=()=>{if(w==1&&PARTY[0].length){PARTY[0].pop();FOC=-1;drawSel()}else drawMode()};
 const tl=document.querySelector('.tile.foc');if(tl)tl.scrollIntoView({block:'nearest'})}
function startFight(){ACT=[0,0];ROUND=1;FIELD=STAGES[stageIdx()];P=[PARTY[0][0],PARTY[1][0]];versus()}
function versus(){show('vs');cur=Math.random()<.5?0:1;
 const half=i=>{const c=P[i].c;return `<div class="vh v${i+1}" style="--c:${c.color}"><div class="vfig">${fig(c,1)}</div><div class="vname"><small>Player ${i+1}${MODE.size>1?' · team of '+MODE.size:''}</small><b>${c.name}</b><span>${tagOf(c)}</span></div></div>`};
 const fl=SET.field?`<div class="vfield">${FIELD.ic} ${FIELD.n} · ${FIELD.up.map(tshort).join('/')} ▲ · ${FIELD.down.map(tshort).join('/')} ▼</div>`:'';
 $('#vs').innerHTML=`${half(0)}${half(1)}<div class="vbadge">VS</div><div class="vfoot">${fl}<div id="vmsg" class="vmsg">🪙 Flipping a coin…</div><button class="btn" id="go" hidden>Fight!</button></div>`;
 setTimeout(()=>{$('#vmsg').innerHTML=`🪙 Player ${cur+1} goes first!`;const g=$('#go');g.hidden=false;g.onclick=()=>{P[cur].en+=E.turn;log(`Player ${cur+1} starts.`);build()}},1700)}
function build(){show('battle');$('#battle').innerHTML=`<div class="top"><div id="h0"></div><div id="h1"></div></div><div class="arena st${STAGES.indexOf(FIELD)}" id="ar"><div class="fb" id="fb"></div><div class="sky"></div><div class="far"></div><div class="mid"></div><div class="floor"></div>${[0,1].map(i=>`<div class="f f${i}" id="f${i}"><div class="mir">${figB(P[i].c,P[i].form)}</div><div class="fxs"></div><div class="fxovs"></div></div>`).join('')}</div><div id="log"></div><div id="menu"></div>`;P.forEach((p,i)=>{const im=$('#f'+i+' img');if(im)animImg(im,slotAnim(p.c,p.form,'stance'))});fieldBanner();upd();main()}
function fieldBanner(){const b=$('#fb');if(!b)return;b.innerHTML=SET.field?`<b>${FIELD.ic} ${FIELD.n}</b>${MODE.size>1?`<small>Round ${ROUND}</small>`:''}<span class="up">▲ ${FIELD.up.map(tshort).join(' · ')}</span><span class="dn">▼ ${FIELD.down.map(tshort).join(' · ')}</span>`:(MODE.size>1?`<b>Round ${ROUND}</b>`:'')}
function upd(){[0,1].forEach(i=>{const p=P[i],h=$('#h'+i);h.className='hud h'+(i+1)+(cur==i?' on':'');h.style.setProperty('--c',col(p));
 const r=Math.max(0,p.hp)/p.max,from=p._r==null?r:p._r;p._r=r;const lo=r<.25?' low':r<.5?' mid':'';
 const st=ef(p).map(x=>`<em title="${x.d.name}">${x.d.icon}${x.e.sh>0?x.e.sh:x.e.t>=90?'':x.e.t}</em>`).join('');
 h.innerHTML=`<div class="pt"><img src="${p.c.custom?spr(p.c,p.form,'stance'):''}" alt=""><i>P${i+1}</i></div><div class="hi"><div class="hn"><b>${nm(p)}</b>${MODE.size>1?`<span class="pips">${PARTY[i].map(q=>q.hp<=0?'<u class="ko"></u>':q==p?'<u class="on"></u>':'<u></u>').join('')}</span>`:''}</div><div class="hc">${typeChips(tys(p))}</div>
 <div class="hpb${lo}" style="--f:${from*100}%;--t:${r*100}%"><u class="ch"></u><u class="cu"></u><span>${Math.max(0,Math.round(p.hp))} / ${Math.round(p.max)}</span></div>
 <div class="sm"><div class="b en"><i style="width:${Math.min(100,p.en/E.max*100)}%"></i><span>EN ${Math.round(p.en)}</span></div><div class="b tf"><i style="width:${Math.min(100,p.g/G.max*100)}%"></i><span>${p.g>=G.max?'FORM READY':'TF '+Math.round(p.g)}</span></div></div>
 <div class="sts">${p.stance?'<em>🛡 '+p.stance+'</em>':''}${st}${p.stun?'<em>💫</em>':''}</div></div>`;const f=$('#f'+i);f.style.setProperty('--c',col(p));f.classList.toggle('on',cur==i);const E2=ef(p);f.classList.toggle('afx',E2.length>0);if(E2.length)f.style.setProperty('--fx',E2[0].d.color);const fs=f.querySelector('.fxs');if(fs)fs.innerHTML=E2.map(x=>`<span>${x.d.icon}</span>`).join('');const ov=f.querySelector('.fxovs'),os=E2.filter(x=>x.d.spr),ids=os.map(x=>x.d.id).join(',');if(ov&&f.dataset.ov!==ids){f.dataset.ov=ids;ov.innerHTML=os.map(x=>`<img class="fxov" src="${x.d.spr}" alt="">`).join('');ov.querySelectorAll('img').forEach((im,j)=>animImg(im,os[j].d.sa))}});$('#log').innerHTML=logs.slice(-3).join('<br>')}
/* ---- menus ---- */
const KIND={attack:['btn_attack','big'],defense:['btn_defense','small'],item:['btn_item','small'],surrender:['btn_surrender','small'],back:['btn_back','cancel'],trans:['btn_transform','cancel']};
function menu(l){const m=$('#menu');m.innerHTML='';m.className=l.some(x=>x[3]=='attack')?'main'+(l.length>4?' m4':''):'grid';l.forEach(([t,f,d,u,c,x])=>{const b=document.createElement('button');b.disabled=!!d;b.onclick=f;const k=KIND[u];
 if(k){b.className='ub '+u;b.style.backgroundImage=`url("${A('bt/'+k[0])}")`;b.style.setProperty('--sel',`url("${A('bt/sel_'+k[1])}")`);b.innerHTML='<span class="lab"></span>';b.firstChild.textContent=t}
 else if(u===undefined){b.className='mb';b.textContent=t}
 else{b.className='mb mv ub'+(u?'':' blank');b.style.background=`url("${A('mv/'+(u||'blank'))}") center/100% 100% no-repeat`;b.style.setProperty('--sel',`url("${A('bt/sel_medium')}")`);b.innerHTML='<span class="mn"></span><span class="mc"></span><span class="mx2"></span>';b.firstChild.textContent=t;b.children[1].textContent=c?c+'⚡':'';b.lastChild.textContent=x||''}
 m.appendChild(b)})}
const bench=i=>PARTY[i].filter(q=>q!=P[i]&&q.hp>0);
function main(){menu([['Attack',atkMenu,0,'attack'],['Defense',defMenu,0,'defense'],['Item',itemMenu,0,'item'],...(bench(cur).length?[['Switch',switchMenu,0,'trans']]:[]),['Surrender',()=>menu([['Yes, surrender',()=>win(1-cur,1),0,'dark'],['No',main,0,'back']]),0,'surrender']])}
function atkMenu(){const p=P[cur],e=P[1-cur];
 const l=mv(p).map(m=>{const c=cost(p,e,m),I=skillInfo(m),tm=moveMult(m,tys(e)),dis=p.en<c||sealed(p,m)||(m.cond=='low'&&p.hp>p.max*C.finalHp)||(m.cond=='f2'&&p.form!=2)||(m.lim=='once'&&p.usedSk[m.k]);
  return[m.n,()=>act(m),dis,m.u||'',c,mfx(p.c,m).map(f=>{const d=fxDef(f.id);return d?d.icon:''}).join('')+(I.hits.length>1?'×'+I.hits.length:'')+(tm>1?'▲':tm<1?'▼':'')]});
 if(p.form==1&&p.g>=G.max)l.push(['Transform',transform,0,'trans']);l.push(['Back',main,0,'back']);menu(l)}
function defMenu(){const set=k=>()=>{P[cur].stance=k;pose(cur,k);log(`${nm(P[cur])} readies ${k}.`);upd();menu([]);setTimeout(fin,800)};menu([['Dodge',set('dodge'),0,'flying'],['Block',set('block'),0,'steel'],['Counter',set('counter'),0,'fight'],['Back',main,0,'back']])}
function switchMenu(){menu([...bench(cur).map(q=>[`${q.c.name} · ${Math.round(q.hp)}/${q.max} HP`,()=>{const i=cur,old=P[i];menu([]);log(`${nm(old)} withdraws! Player ${i+1} sends out ${q.c.name}.`);swapIn(i,q).then(()=>setTimeout(fin,300))}]),['Back',main,0,'back']])}
async function swapIn(i,q,forced){const old=P[i];old.stance=null;old.hold=0;P[i]=q;ACT[i]=PARTY[i].indexOf(q);q.stance=null;q.hold=0;const f=$('#f'+i);f.classList.remove('dead','winner');f.classList.add('enter');f.querySelector('.mir').innerHTML=figB(q.c,q.form);const im=f.querySelector('img');if(im)animImg(im,slotAnim(q.c,q.form,'stance'));upd();await wait(500);f.classList.remove('enter')}
function itemMenu(){const p=P[cur],I=C.items;menu([[`Potion x${p.it.potion}`,()=>{p.it.potion--;const h=Math.round(p.max*I.potion.heal);p.hp=Math.min(p.max,p.hp+h);log(`${nm(p)} healed ${h} HP.`);upd();menu([]);setTimeout(fin,800)},!p.it.potion,'grass'],[`Energy Drink x${p.it.drink}`,()=>{p.it.drink--;p.en=Math.min(E.max,p.en+I.drink.energy);log(`${nm(p)} gained ${I.drink.energy} energy.`);upd();menu([]);setTimeout(fin,800)},!p.it.drink,'electric'],['Back',main,0,'back']])}
/* ---- acting ---- */
async function act(m){const a=P[cur],d=P[1-cur],ai=cur,di=1-cur,I=skillInfo(m),c=cost(a,d,m);a.en-=c;menu([]);
 const cf=ef(a).find(x=>x.d.selfhit&&Math.random()<x.d.selfhit);if(cf){const sd=Math.min(C.maxDmg,Math.round(30*es(a,'atk')/(es(a,'def')+40)*C.dmgScale));a.hp-=sd;log(`💫 ${nm(a)} is confused and hurts itself for ${sd}!`);anim(ai,'hit');upd();await wait(1000);return fin()}
 pose(ai,m.k);sfx(a,m.k);
 let v=I.vis;if(v=='lunge'&&m.proj)v='proj';
 if(v=='lunge')anim(ai,'atk'+ai);else if(v=='flash'||v=='beam'||v=='whip')fxLine(ai,v);else proj(ai,m,v=='proj'?'':v);
 await wait(v=='beam'?800:500);
 const hp0=d.hp;resolve(a,ai,d,di,m,I);useFx(a,ai,d,di,m,d.hp<hp0);
 if(m.lim=='once')a.usedSk[m.k]=1;if(I.regen){a.en=Math.min(E.max,a.en+I.regen)}
 if(m.exh){a.stun=1;log(`${nm(a)} is exhausted!`);if(a.form==2)revert(a,ai)}
 upd();await wait(1000);fin()}
function resolve(a,ai,d,di,m,I){let dmg=est(a,d,m);const tm=moveMult(m,tys(d)),st=d.stance;d.stance=null;
 if(I.mine){d.mines.push({dmg,n:m.n});log(`${nm(a)} plants ${m.n}! It will hit next turn.`);return}
 const ev=fxSum(d,'eva');if(ev&&!I.nodge&&st!='dodge'&&Math.random()<clamp(ev*I.dodge,0,.6)){d.stance=null;anim(di,'dodge');pose(di,'dodge');sfx(d,'dodge');return log(`${nm(d)} slipped away from ${m.n}!`)}
 if(st=='dodge'){if(I.nodge)log("It can't be dodged!");else{const ch=clamp((DF.dodgeBase+(es(d,'spe')-es(a,'spe'))/400)*I.dodge,.05,.85);if(Math.random()<ch){anim(di,'dodge');pose(di,'dodge');sfx(d,'dodge');gain(d,'defend');return log(`${nm(d)} DODGED ${m.n}!`)}log(`${nm(d)} failed to dodge!`)}}
 else if(st=='block'){const r=clamp(DF.blockBase+es(d,'def')/400,.4,.85)*(1-I.pierce);dmg=Math.round(dmg*(1-r));anim(di,'block');pose(di,'block');sfx(d,'block');gain(d,'defend');log(`${nm(d)} blocked (-${Math.round(r*100)}%).`)}
 else if(st=='counter'){if(!I.counter)log("Counter can't stop this attack!");else if(d.hp>dmg){anim(di,'counter');pose(di,'counter');sfx(d,'counter');gain(d,'counter');const ct=Math.min(C.maxDmg,Math.round(dmg*DF.counterDmg));a.hp-=ct;return log(`${nm(d)} COUNTERED ${m.n}! ${ct} dmg back!`)}else log('Counter failed: not enough HP!')}
 const rx=reactOf(d,m)[0];dmg=absorb(d,di,dmg);d.hp-=dmg;anim(di,'hit');pose(di,'hit');sfx(d,'hit');a.en=Math.min(E.max,a.en+E.onHit);d.en=Math.min(E.max,d.en+E.onHurt);gain(a,'attack');gain(d,'hurt');
 log(`${nm(a)} used ${m.n}${I.hits.length>1?` (${I.hits.length} hits)`:''}: ${dmg} dmg!`);
 if(rx){log(`✨ ${rx.n}! (x${rx.m})`);pop(di,'✨ '+rx.n,'#ffd60a');if(rx.use)d.fx=d.fx.filter(e=>e.id!=rx.e);if(rx.give)giveFx(d,di,rx.give,ai)}
 const th=fxSum(d,'thorns');if(th&&m.ra=='melee'&&dmg>0){const t=Math.max(1,Math.round(dmg*th/100));a.hp-=t;log(`🌵 ${nm(a)} is hurt by thorns for ${t}!`);anim(ai,'hit')}
 const ls=fxSum(a,'steal');if(ls&&dmg>0){const h=Math.max(1,Math.round(dmg*ls/100));a.hp=Math.min(a.max,a.hp+h);log(`🩸 ${nm(a)} drains ${h} HP!`);pop(ai,'+'+h,'#ff5252')}
 if(tm>1){log(tm>=4?"It's devastatingly effective!":"It's super effective!");pop(di,'Super effective!','#ffd60a')}else if(tm<1){log(tm<=IMM?"It barely has any effect...":"It's not very effective...");pop(di,'Resisted','#9aa5b8')}}
function transform(){const p=P[cur],i=cur;menu([]);log(`${nm(p)} is transforming...`);upd();sfx(p,'transform');pose(i,'transform');
 playTransform($('#ar'),$('#f'+i),tstyle(p.c),(p.c.form2&&p.c.form2.color)||p.c.color,()=>{const r=p.hp/p.max;p.form=2;p.s=statsOf(p.c,2);addTrait(p,i);p.max=Math.round(maxHp(statsOf(p.c,1))*hpMult(p.c));p.hp=Math.max(1,Math.round(r*p.max));p.g=0;refig(i);log(`${nm(p)} TRANSFORMS!`);upd()},p.c.tvfx?{src:p.c.tvfx,a:(p.c.anim||{}).tvfx,s:p.c.tvs||1}:null).then(()=>setTimeout(fin,200))}
function revert(p,i){const r=p.hp/p.max;p.fx=p.fx.filter(e=>!(fxDef(e.id)||{}).trait);p.form=1;p.s=statsOf(p.c,1);p.max=maxHp(p.s);p.hp=Math.max(1,Math.round(r*p.max));refig(i)}
async function koCheck(){let any=false;for(const i of [0,1]){if(P[i].hp>0)continue;any=true;const l=P[i];log(`${nm(l)} is defeated!`);upd();$('#f'+i).classList.add('dead');hold(i,'death');sfx(l,'death');await wait(1300);
  const rest=bench(i);if(!rest.length){const alive=bench(1-i).length||P[1-i].hp>0;return {over:1,winner:1-i}}
  ROUND++;let q=rest[0];if(rest.length>1){q=await new Promise(res=>{log(`Player ${i+1}, choose your next fighter!`);upd();menu(rest.map(r=>[`${r.c.name} · ${Math.round(r.hp)}/${r.max} HP`,()=>res(r)]))})}
  menu([]);log(`Player ${i+1} sends out ${q.c.name}!`);await swapIn(i,q,1);if(SET.stage=='rot'&&MODE.size>1){const ix=(STAGES.indexOf(FIELD)+1+Math.floor(Math.random()*(STAGES.length-1)))%STAGES.length;FIELD=STAGES[ix];$('#ar').className='arena st'+ix;log(`The arena shifts to ${FIELD.n}!`)}fieldBanner();upd()}
 return {over:0,any}}
async function fin(){menu([]);const r=await koCheck();if(r.over)return win(r.winner);upd();next()}
async function next(){await wait(250);cur=1-cur;const p=P[cur];p.stance=null;p.en=Math.min(E.max,p.en+E.turn+Math.floor(p.s.spe/10));
 p.mines.forEach(mn=>{p.hp-=mn.dmg;anim(cur,'hit');log(`💣 ${mn.n} detonates on ${nm(p)} for ${mn.dmg}!`)});p.mines=[];
 let lost=false;for(const x of ef(p)){const d=x.d;if(d.dot){const dv=d.dot+(d.stack?d.stack*(x.e.n||0):0);x.e.n=(x.e.n||0)+1;const v=Math.round(p.max*Math.abs(dv)/100);if(d.dot>0){p.hp-=v;anim(cur,'hit');if(d.drain&&x.e.from!=null&&P[x.e.from]){const s2=P[x.e.from];s2.hp=Math.min(s2.max,s2.hp+v)}log(`${d.icon} ${nm(p)} takes ${v} from ${d.name}!`)}else{p.hp=Math.min(p.max,p.hp+v);log(`${d.icon} ${nm(p)} recovers ${v} HP (${d.name}).`)}}if(d.en){p.en=Math.max(0,Math.min(E.max,p.en+d.en));log(`${d.icon} ${nm(p)} ${d.en<0?'loses':'gains'} ${Math.abs(d.en)} energy.`)}if(d.skip&&Math.random()<d.skip)lost=true;x.e.t--}
 p.fx.filter(e=>e.t<=0).forEach(e=>{const d=fxDef(e.id);if(d){log(`${d.icon} ${d.name} wore off from ${nm(p)}.`);if(d.boom){const v=Math.round(p.max*d.boom/100);p.hp-=v;anim(cur,'hit');log(`💥 ${d.name} explodes on ${nm(p)} for ${v}!`)}}});p.fx=p.fx.filter(e=>e.t>0);
 if(p.hp<=0){upd();await wait(500);const r=await koCheck();if(r.over)return win(r.winner);return next()}
 if(lost){log(`${nm(p)} can't move!`);upd();menu([]);await wait(1100);return next()}
 if(p.stun){p.stun--;log(`${nm(p)} is stunned and loses the turn!`);upd();menu([]);await wait(1100);return next()}
 if(store.get('pass',C.passScreen)){show('pass');$('#pass').innerHTML=`<h2>Pass the phone to Player ${cur+1}</h2><p>${nm(p)}</p><button class="btn" id="rd">Ready</button>`;$('#rd').onclick=()=>{show('battle');upd();main()}}else{upd();main()}}
function win(i,sur){const l=1-i;menu([]);log(sur?`${nm(P[l])} surrendered!`:`${nm(P[l])} is defeated!`);log(`Player ${i+1} wins!`);upd();show('battle');
 if(!sur){$('#f'+l).classList.add('dead');hold(l,'death');sfx(P[l],'death')}$('#f'+i).classList.add('winner');hold(i,'win');sfx(P[i],'win');
 setTimeout(()=>{show('end');$('#end').innerHTML=`<div class="coin" style="animation:none">🏆</div><h2>Player ${i+1} wins!</h2><p>${nm(P[i])}${sur?' (opponent surrendered)':''}</p><button class="btn" id="rm">Rematch</button><a class="btn alt" href="index.html">Main menu</a>`;$('#rm').onclick=select},2600)}
allChars().then(r=>{ROS=r.map(migrateChar);select()});
document.documentElement.style.setProperty('--panel',`url("${A('bt/panel')}")`);
