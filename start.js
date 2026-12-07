const C=CONFIG,E=C.energy,G=C.gauge,DF=C.defense,$=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wait=ms=>new Promise(r=>setTimeout(r,ms));
let ROS=[],P=[],cur=0,logs=[];
const spr=(c,f,k)=>{const s=c.sprites||{},t=c.sprites2||{};if(k=='transform')return s.transform||spr(c,f,'stance');return f==2?(t[k]||t.stance||s.transform||s[k]||s.stance):(s[k]||s.stance)};
const scl=(c,f,k)=>(c.scales&&c.scales[(f==2?'f2_':'')+k])||c.scale||1;
const cwT=(c,f,k)=>`transform-origin:50% 100%;transform:scale(${scl(c,f,k)})${c.flip?' scaleX(-1)':''}`;
const figB=(c,f)=>c.custom?`<div class="cw" style="${cwT(c,f,'stance')}"><img class="fig custom${f==2?' f2':''}" src="${spr(c,f,'stance')}" alt=""></div>`:fig(c,f);
const nm=p=>p.form==2&&p.c.form2?p.c.form2.name:p.c.name,col=p=>p.form==2&&p.c.form2?p.c.form2.color:p.c.color;
const mv=p=>p.c.moves.map((m,i)=>{const f=p.form==2&&p.c.form2;return{...m,n:f&&f.names?f.names[i]:m.n,u:f&&f.ui?f.ui[i]:m.u,proj:(f&&f.proj&&f.proj[i])||m.proj}});
const log=t=>logs.push(t),show=id=>['sel','flip','battle','pass','end'].forEach(x=>$('#'+x).hidden=x!=id);
const newP=c=>{const s=statsOf(c,1);return{c,form:1,s,max:maxHp(s),hp:maxHp(s),en:0,g:0,stance:null,stun:0,used:0,it:{potion:C.items.potion.count,drink:C.items.drink.count}}};
const calc=(a,d,m)=>Math.min(C.maxDmg,Math.round(m.p*(m.t=='p'?a.s.atk:a.s.spa)/((m.t=='p'?d.s.def:d.s.spd)+40)*C.dmgScale));
const ultCost=(a,d,m)=>{const x=calc(a,d,m),U=C.ult;return x>=d.hp?U.oneShot:clamp(Math.round(U.min+(x-U.lowDmg)*(U.max-U.min)/(U.highDmg-U.lowDmg)),U.min,U.max)};
const gain=(p,k)=>{if(p.form==1)p.g=Math.min(G.max,p.g+G[k])};
const anim=(i,c)=>{const e=$('#f'+i);if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),1100)};
const proj=(i,m)=>{const im=m&&m.proj,e=document.createElement(im?'img':'div');e.className='proj p'+i+(im?' pimg':'');if(im){e.src=im;const z=54*(m.pjs||1);e.style.width=e.style.height=z+'px';e.style.bottom=(70+(m.pjy||0))+'px';e.style.transform=(((i==1)!=!!m.pf)?'scaleX(-1) ':'')+`rotate(${m.pjr||0}deg)`}e.style.setProperty('--c',col(P[i]));$('#ar').appendChild(e);setTimeout(()=>e.remove(),700)};
const sfx=(p,k)=>{const u=p.c.sfx&&p.c.sfx[k];if(u)try{new Audio(u).play().catch(()=>{})}catch(e){}};
const setS=(i,k)=>{const p=P[i],im=$('#f'+i+' img');if(!im)return;im.src=spr(p.c,p.form,k);const w=im.parentNode;if(w&&w.classList.contains('cw'))w.style.cssText=cwT(p.c,p.form,k)};
const pose=(i,k)=>{const p=P[i];if(!p.c.custom)return;setS(i,k);setTimeout(()=>{if(!p.hold)setS(i,'stance')},900)};
const hold=(i,k)=>{const p=P[i];p.hold=1;if(p.c.custom)setS(i,k)};
const refig=i=>{$('#f'+i+' .mir').innerHTML=figB(P[i].c,P[i].form)};
const bar=(l,v,m,c)=>`<div class="bar ${c}"><i style="width:${Math.max(0,v)/m*100}%"></i><span>${l} ${Math.max(0,Math.round(v))}/${Math.round(m)}</span></div>`;
function select(){P=[];logs=[];drawSel()}
function drawSel(){show('sel');$('#sel').innerHTML=`<h2>Player ${P.length+1}: choose your fighter</h2><div class="cards">${ROS.map((c,i)=>{const s=statsOf(c,1);return `<button class="card" style="--c:${c.color}" data-i="${i}"><div class="f">${fig(c,1)}</div><b>${c.name}</b><small>${c.role||'Custom'}</small><small>HP ${maxHp(s)} · ATK ${s.atk} · SPA ${s.spa} · SPE ${s.spe}</small></button>`}).join('')}</div>`;
 document.querySelectorAll('.card').forEach(b=>b.onclick=()=>{P.push(newP(ROS[b.dataset.i]));P.length<2?drawSel():flip()})}
function flip(){show('flip');$('#flip').innerHTML='<div class="coin">🪙</div><h2>Coin flip…</h2>';cur=Math.random()<.5?0:1;
 setTimeout(()=>{$('#flip').innerHTML=`<div class="coin" style="animation:none">🪙</div><h2>Player ${cur+1} goes first!</h2><button class="btn" id="go">Fight</button>`;$('#go').onclick=()=>{P[cur].en+=E.turn;log(`Player ${cur+1} starts.`);build()}},1300)}
function build(){show('battle');$('#battle').innerHTML=`<div class="top"><div id="h0"></div><div id="h1"></div></div><div class="arena" id="ar">${[0,1].map(i=>`<div class="f f${i}" id="f${i}"><div class="mir">${figB(P[i].c,P[i].form)}</div></div>`).join('')}</div><div id="log"></div><div id="menu"></div>`;upd();main()}
function upd(){[0,1].forEach(i=>{const p=P[i],h=$('#h'+i);h.className='hud'+(cur==i?' on':'');h.style.setProperty('--c',col(p));h.innerHTML=`<b>P${i+1} ${nm(p)}</b>${bar('HP',p.hp,p.max,'hp')}${bar('EN',p.en,E.max,'en')}${bar('TF',p.g,G.max,'tf')}<small>${p.stance?'🛡 '+p.stance+' ':''}${p.stun?'💫 stunned':'&nbsp;'}</small>`;const f=$('#f'+i);f.style.setProperty('--c',col(p));f.classList.toggle('on',cur==i)});$('#log').innerHTML=logs.slice(-3).join('<br>')}
const KIND={attack:['btn_attack','big'],defense:['btn_defense','small'],item:['btn_item','small'],surrender:['btn_surrender','small'],back:['btn_back','cancel'],trans:['btn_transform','cancel']};
function menu(l){const m=$('#menu');m.innerHTML='';m.className=l.some(x=>x[3]=='attack')?'main':'grid';l.forEach(([t,f,d,u,c])=>{const b=document.createElement('button');b.disabled=!!d;b.onclick=f;const k=KIND[u];
 if(k){b.className='ub '+u;b.style.backgroundImage=`url("${A('bt/'+k[0])}")`;b.style.setProperty('--sel',`url("${A('bt/sel_'+k[1])}")`);b.innerHTML='<span class="lab"></span>';b.firstChild.textContent=t}
 else if(u===undefined){b.className='mb';b.textContent=t}
 else{b.className='mb mv ub'+(u?'':' blank');b.style.background=`url("${A('mv/'+(u||'blank'))}") center/100% 100% no-repeat`;b.style.setProperty('--sel',`url("${A('bt/sel_medium')}")`);b.innerHTML='<span class="mn"></span><span class="mc"></span>';b.firstChild.textContent=t;b.lastChild.textContent=c?c+'⚡':''}
 m.appendChild(b)})}
function main(){menu([['Attack',atkMenu,0,'attack'],['Defense',defMenu,0,'defense'],['Item',itemMenu,0,'item'],['Surrender',()=>menu([['Yes, surrender',()=>win(1-cur,1),0,'dark'],['No',main,0,'back']]),0,'surrender']])}
function atkMenu(){const p=P[cur],e=P[1-cur];
 const l=mv(p).filter(m=>m.k!='final'||p.form==2).map(m=>{const c=m.k=='ability'?E.ability:m.k=='range'?E.range:m.k=='ult'?ultCost(p,e,m):0,dis=p.en<c||(m.k=='final'&&(p.used||p.hp>p.max*C.finalHp));return[m.n,()=>act(m,c),dis,m.u||'',c]});
 if(p.form==1&&p.g>=G.max)l.push(['Transform',transform,0,'trans']);l.push(['Back',main,0,'back']);menu(l)}
function defMenu(){const set=k=>()=>{P[cur].stance=k;log(`${nm(P[cur])} readies ${k}.`);upd();menu([]);setTimeout(fin,800)};menu([['Dodge',set('dodge'),0,'flying'],['Block',set('block'),0,'steel'],['Counter',set('counter'),0,'fight'],['Back',main,0,'back']])}
function itemMenu(){const p=P[cur],I=C.items;menu([[`Potion x${p.it.potion}`,()=>{p.it.potion--;const h=Math.round(p.max*I.potion.heal);p.hp=Math.min(p.max,p.hp+h);log(`${nm(p)} healed ${h} HP.`);upd();menu([]);setTimeout(fin,800)},!p.it.potion,'grass'],[`Energy Drink x${p.it.drink}`,()=>{p.it.drink--;p.en=Math.min(E.max,p.en+I.drink.energy);log(`${nm(p)} gained ${I.drink.energy} energy.`);upd();menu([]);setTimeout(fin,800)},!p.it.drink,'electric'],['Back',main,0,'back']])}
async function act(m,cost){const a=P[cur],d=P[1-cur],ai=cur,di=1-cur;a.en-=cost;menu([]);pose(ai,m.k);sfx(a,m.k);const fx=m.range||m.proj;fx?proj(ai,m):anim(ai,'atk'+ai);await wait(fx?450:350);
 resolve(a,ai,d,di,m);if(m.k=='final'){a.used=1;a.stun=1;log(`${nm(a)} is stunned and reverts to base form!`);revert(a,ai)}upd();await wait(1000);fin()}
function resolve(a,ai,d,di,m){let dmg=calc(a,d,m);const st=d.stance;d.stance=null;
 if(st=='dodge'){const ch=clamp(DF.dodgeBase+(d.s.spe-a.s.spe)/400,.1,.85);if(Math.random()<ch){anim(di,'dodge');gain(d,'defend');return log(`${nm(d)} DODGED ${m.n}!`)}log(`${nm(d)} failed to dodge!`)}
 else if(st=='block'){const r=clamp(DF.blockBase+d.s.def/400,.4,.85);dmg=Math.round(dmg*(1-r));anim(di,'block');gain(d,'defend');log(`${nm(d)} blocked (-${Math.round(r*100)}%).`)}
 else if(st=='counter'){if(m.range||m.proj)log("Counter can't stop ranged attacks!");else if(d.hp>dmg){anim(di,'counter');sfx(d,'basic');gain(d,'counter');const ct=Math.min(C.maxDmg,Math.round(dmg*DF.counterDmg));a.hp-=ct;return log(`${nm(d)} COUNTERED ${m.n}! ${ct} dmg back!`)}else log('Counter failed: not enough HP!')}
 d.hp-=dmg;anim(di,'hit');pose(di,'hit');sfx(d,'hit');a.en=Math.min(E.max,a.en+E.onHit);d.en=Math.min(E.max,d.en+E.onHurt);gain(a,'attack');gain(d,'hurt');log(`${nm(a)} used ${m.n}: ${dmg} dmg!`)}
function transform(){const p=P[cur],i=cur,r=p.hp/p.max;p.form=2;p.s=statsOf(p.c,2);p.max=Math.round(maxHp(statsOf(p.c,1))*hpMult(p.c));p.hp=Math.max(1,Math.round(r*p.max));p.g=0;
 log(`${nm(p)} TRANSFORMS!`);anim(i,'xform');sfx(p,'transform');pose(i,'transform');setTimeout(()=>refig(i),500);upd();menu([]);setTimeout(fin,1400)}
function revert(p,i){const r=p.hp/p.max;p.form=1;p.s=statsOf(p.c,1);p.max=maxHp(p.s);p.hp=Math.max(1,Math.round(r*p.max));refig(i)}
function fin(){if(P[0].hp<=0||P[1].hp<=0)return win(P[0].hp<=0?1:0);upd();next()}
async function next(){await wait(250);cur=1-cur;const p=P[cur];p.stance=null;p.en=Math.min(E.max,p.en+E.turn+Math.floor(p.s.spe/10));
 if(p.stun){p.stun--;log(`${nm(p)} is stunned and loses the turn!`);upd();menu([]);await wait(1100);return next()}
 if(store.get('pass',C.passScreen)){show('pass');$('#pass').innerHTML=`<h2>Pass the phone to Player ${cur+1}</h2><p>${nm(p)}</p><button class="btn" id="rd">Ready</button>`;$('#rd').onclick=()=>{show('battle');upd();main()}}else{upd();main()}}
function win(i,sur){const l=1-i;menu([]);log(sur?`${nm(P[l])} surrendered!`:`${nm(P[l])} is defeated!`);log(`Player ${i+1} wins!`);upd();show('battle');
 if(!sur){$('#f'+l).classList.add('dead');hold(l,'death');sfx(P[l],'death')}$('#f'+i).classList.add('winner');hold(i,'win');sfx(P[i],'win');
 setTimeout(()=>{show('end');$('#end').innerHTML=`<div class="coin" style="animation:none">🏆</div><h2>Player ${i+1} wins!</h2><p>${nm(P[i])}${sur?' (opponent surrendered)':''}</p><button class="btn" id="rm">Rematch</button><a class="btn alt" href="index.html">Main menu</a>`;$('#rm').onclick=select},2600)}
allChars().then(r=>{ROS=r;select()});
document.documentElement.style.setProperty('--panel',`url("${A('bt/panel')}")`);
