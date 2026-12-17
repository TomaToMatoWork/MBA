const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let TAB=location.hash=='#gacha'?'gacha':(()=>{try{return localStorage.getItem('mba_shoptab')||'shop'}catch(e){return'shop'}})(),BI=0,CH=[];
const E=ECO,TABS=[['shop','🏪 Shop'],['gacha','🌀 Resonance'],['rew','🎁 Rewards'],['col','📚 Collection']];
const RC=r=>E.RAR[r].c;
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
function cur(){$('#cur').innerHTML=`<span>🪙 ${E.gold.toLocaleString()}</span><span>💎 ${E.gems.toLocaleString()}</span><span>🎫 ${E.ticket}</span><span>🔷 ${E.shards}</span>`}
function chr(id){return CH.find(c=>c.id==id)}
function spr(id){const c=chr(id);if(!c)return'';return(c.sprites||{}).stance||''}
function head(){$('#tabs').innerHTML=TABS.map(([k,l])=>`<button data-t="${k}" class="${TAB==k?'on':''}">${l}</button>`).join('');$('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{TAB=b.dataset.t;try{localStorage.setItem('mba_shoptab',TAB)}catch(e){}draw()})}
function draw(){cur();head();({shop,gacha,rew,col})[TAB]()}
/* ---------------- shop ---------------- */
function shop(){const deals=E.dailyDeals(),B=E.S.shop.bought;
 const card=(k,deal)=>{const it=E.ITEMS[k],left=deal?3-(B['d_'+k]||0):null;return`<div class="it">${deal?'<span class="tag">-30%</span>':''}<div class="ic">${it.i}</div><b>${it.n}</b><small>${it.d}</small><span class="own">Owned: ${E.count(k)}</span>
  <button class="b" data-buy="${k}" ${deal?'data-deal=1':''} ${deal&&left<=0?'disabled':''}>${deal?`<s>${it.p}</s>${E.price(k,1)}`:it.p} 🪙${deal?` (${left} left)`:''}</button></div>`};
 $('#main').innerHTML=`<h3 class="sec">Daily deals</h3><div class="grid">${deals.map(d=>card(d.k,1)).join('')}</div>
 <h3 class="sec">Battle items</h3><div class="grid">${['potion','elixir','drink','charm','cell'].map(k=>card(k)).join('')}</div>
 <h3 class="sec">Resonance supplies</h3><div class="grid">
  <div class="it"><div class="ic">🎫</div><b>Resonance Ticket</b><small>One free Soul Resonance pull.</small><span class="own">Have: ${E.ticket}</span><button class="b gem" id="bt" ${(B.ticket||0)>=5?'disabled':''}>600 🪙 (${5-(B.ticket||0)} left)</button></div>
  <div class="it"><div class="ic">💎</div><b>100 Soul Gems</b><small>Currency for Resonance pulls (60 💎 each).</small><span class="own">Have: ${E.gems}</span><button class="b gem" id="bg" ${(B.gems||0)>=5?'disabled':''}>1000 🪙 (${5-(B.gems||0)} left)</button></div>
  <div class="it"><div class="ic">${E.ITEMS.core.i}</div><b>${E.ITEMS.core.n}</b><small>${E.ITEMS.core.d}</small><span class="own">Owned: ${E.count('core')}</span><button class="b" data-buy="core">${E.ITEMS.core.p} 🪙</button></div></div>
 <small style="opacity:.6;text-align:center">Items you own are loaded into Clash Arena and classic fights automatically (up to 3 of each). Stock refreshes every day.</small>`;
 document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const m=E.buy(b.dataset.buy,1,!!b.dataset.deal);if(m)toast(m);else{SFX.buy();toast('Purchased!')}draw()});
 if($('#bt'))$('#bt').onclick=()=>{const m=E.buyTicket();m?toast(m):(SFX.buy(),toast('Ticket purchased!'));draw()};
 if($('#bg'))$('#bg').onclick=()=>{const m=E.buyGems();m?toast(m):(SFX.buy(),toast('+100 💎'));draw()}}
/* ---------------- gacha ---------------- */
let GT=(()=>{try{return localStorage.getItem('mba_gt')||'char'}catch(e){return'char'}})();
const BL=()=>E.BANNERS.filter(b=>b.type==GT),CB=()=>BL()[Math.min(BI,BL().length-1)];
const clsName=c=>(typeof CLS!='undefined'&&CLS[c.cls])?CLS[c.cls]:null;
function gacha(){const L=BL(),b=CB(),P=E.S.pity[b.id]||{s:0,u:0},fc=b.feat&&chr(b.feat),isC=b.type=='char';
 const t1=E.ticket>=1,pool=[['UR',b.ur],['SSR',b.ssr],['SR',b.sr]];
 const owned=id=>isC?E.has(id):E.owns(id);
 $('#main').innerHTML=`<div class="gtog"><button data-g="char" class="${isC?'on':''}">⚔️ Fighters<small>${E.BANNERS.filter(x=>x.type=='char').length} class banners</small></button><button data-g="skin" class="${isC?'':'on'}">✨ Skins<small>${E.BANNERS.filter(x=>x.type=='skin').length} banners</small></button></div>
 ${isC?`<div class="chips">${L.map((x,i)=>`<button data-b="${i}" class="${x==b?'on':''}" style="--c:${x.c}">${x.ic} ${x.cls[0].toUpperCase()+x.cls.slice(1)}</button>`).join('')}</div>`:`<div class="dots">${L.map((x,i)=>`<i data-b="${i}" class="${x==b?'on':''}"></i>`).join('')}</div>`}
 <div class="ban" style="--c:${b.c};--c2:${b.c2}"><span class="rt">${b.feat?'RATE-UP':'STANDARD'}</span>${fc?`<img class="hero" src="${spr(b.feat)}" alt="">`:`<div class="hero" style="font-size:120px;bottom:100px">🌀</div>`}
  <div class="t"><h2>${isC?b.ic+' ':''}${esc(b.name)}</h2><small>${esc(b.sub)}${fc?` · ${esc(fc.name)}`:''}</small></div></div>
 ${isC?`<div class="pool">${pool.map(([r,ids])=>ids.map(id=>{const c=chr(id);return`<div class="pc ${owned(id)?'own':''}" style="--oc:${RC(r)}"><i>${r}</i><img src="${spr(id)}" alt=""><span>${esc(c?c.name.split(' ')[0]:id)}</span>${owned(id)?'<u>✔</u>':''}</div>`}).join('')).join('')}</div><small class="note">Every fighter you do not own yet is locked. Pull this banner to unlock this class. Duplicates add ★ and 🔷 shards.</small>`:''}
 <div class="pity"><div>SSR+ guaranteed in <b>${E.PITY.ssr-P.s}</b> pulls<div class="bar"><i style="width:${P.s/E.PITY.ssr*100}%"></i></div></div><div>UR guaranteed in <b>${E.PITY.ur-P.u}</b> pulls<div class="bar"><i style="width:${P.u/E.PITY.ur*100}%"></i></div></div></div>
 ${b.feat&&!isC?`<small style="text-align:center;opacity:.75">${(P.gf||P.gu)?'Next UR pull is guaranteed to be the featured skin.':'50% chance for the featured UR skin. Lose the 50/50 and the next UR is guaranteed.'}</small>`:''}
 <div class="pulls"><button class="b gem" id="p1">Resonate ×1<small>${t1?'🎫 1 ticket':'💎 '+E.PITY.cost}</small></button><button class="b" id="p10">Resonate ×10<small>💎 ${E.PITY.ten} (1 pull free) · SR+ guaranteed</small></button></div>
 <div class="links"><button id="ex">🔷 Shard Exchange (${E.shards})</button><button id="rt">Rates</button><button id="hs">History</button></div>`;
 document.querySelectorAll('[data-g]').forEach(i=>i.onclick=()=>{GT=i.dataset.g;BI=0;try{localStorage.setItem('mba_gt',GT)}catch(e){}gacha()});
 document.querySelectorAll('[data-b]').forEach(i=>i.onclick=()=>{BI=+i.dataset.b;gacha()});
 $('#p1').onclick=()=>doPull(1,t1?'ticket':'gems');$('#p10').onclick=()=>doPull(10,E.ticket>=10?'ticket':'gems');$('#ex').onclick=exchange;
 $('#rt').onclick=rates;$('#hs').onclick=hist}
function modal(h){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div>${h}<button class="b alt" style="width:100%;margin-top:10px">Close</button></div>`;m.onclick=e=>{if(e.target==m||e.target.tagName=='BUTTON')m.remove()};document.body.appendChild(m)}
function rates(){const b=CB(),isC=b.type=='char',nm=a=>a.map(i=>chr(i)?.name).join(', '),W=isC?'fighters':'skins';modal(`<h3 style="margin:0 0 8px">${isC?esc(b.name):'Skin'} Resonance rates</h3><table><tr><td style="color:${RC('UR')}">UR</td><td>0.8% (soft pity from pull ${E.PITY.soft}, hard pity ${E.PITY.ur})</td></tr><tr><td style="color:${RC('SSR')}">SSR</td><td>4.2% (guaranteed by pull ${E.PITY.ssr})</td></tr><tr><td style="color:${RC('SR')}">SR</td><td>20%</td></tr><tr><td style="color:${RC('R')}">R</td><td>75%</td></tr></table>
 <p style="font-size:13px"><b style="color:${RC('UR')}">UR ${W}:</b> ${nm(b.ur)}<br><b style="color:${RC('SSR')}">SSR ${W}:</b> ${nm(b.ssr)}<br><b style="color:${RC('SR')}">SR ${W}:</b> ${nm(b.sr)}<br><b style="color:${RC('R')}">R:</b> Potions, Elixirs, Charms, Cells, Gems and Gold. Every R also gives +4 🔷 Skin Shards.</p>
 <p style="font-size:12px;opacity:.8">${isC?'Each class banner holds the locked fighters of that class (1 UR, 1 SSR, 1 SR). Your 5 starters (one per class) are always unlocked. ':''}Skins are alternate versions of the 20 fighters with a new element, class, trait, weapon and effects. Duplicates add a Resonance star (up to 5, +3% stats in Clash CPU battles) and give Skin Shards (SR 15, SSR 40, UR 100). Spend shards in the Shard Exchange to buy any skin you want (SR ${E.SHARD_COST.SR}, SSR ${E.SHARD_COST.SSR}, UR ${E.SHARD_COST.UR}). Every 10-pull is 1 pull free and always includes an SR+. Pity counters are kept per banner.</p>`)}
function exchange(){const RR=c=>c.gacha||E.rar(c.id),sk=CH.filter(c=>RR(c)&&(c.gacha?!E.owns(c.id):!E.has(c.id))),rows=sk.sort((a,b)=>E.SHARD_COST[RR(b)]-E.SHARD_COST[RR(a)]).map(c=>`<tr><td style="color:${RC(RR(c))};font-weight:900">${RR(c)}</td><td>${esc(c.name)}</td><td><button class="b" style="padding:4px 10px" data-x="${c.id}" ${E.shards<E.SHARD_COST[RR(c)]?'disabled':''}>🔷 ${E.SHARD_COST[RR(c)]}</button></td></tr>`).join('');
 modal(`<h3 style="margin:0 0 8px">Shard Exchange · 🔷 ${E.shards}</h3><small style="opacity:.7">Every pull earns shards. Trade them for any locked fighter or skin.</small><table>${rows||'<tr><td>You own everything!</td></tr>'}</table>`);
 document.querySelectorAll('[data-x]').forEach(b=>b.onclick=e=>{e.stopPropagation();const c=chr(b.dataset.x),m=E.exchange(c.id,c.gacha||E.rar(c.id));if(m)return toast(m);SFX.claim();toast('Unlocked '+c.name+'!');document.querySelector('.modal')?.remove();draw()})}
function hist(){const h=E.S.hist;modal(`<h3 style="margin:0 0 8px">Last pulls (${E.S.pulls} total)</h3><table>${h.map(x=>`<tr><td style="color:${RC(x.r)};font-weight:900">${x.r}</td><td>${x.t=='char'||x.id?esc(chr(x.id)?.name||x.id)+(x.t=='frag'?' (fragment)':''):x.t=='item'?E.ITEMS[x.k].i+' '+E.ITEMS[x.k].n+' ×'+x.n:x.t=='gems'?'💎 '+x.n:'🪙 '+x.n}</td></tr>`).join('')||'<tr><td>No pulls yet.</td></tr>'}</table>`)}
function label(it){if(it.t=='char'||(it.t=='frag'&&it.id)){const c=chr(it.id);return{img:spr(it.id),name:(c?c.name:it.id),sub:it.dupe?((it.conv?'Max ★ · +'+it.conv+' 💎':'Duplicate · +1 ★')+' · +'+it.sh+' 🔷'):(c&&c.skinOf?'NEW SKIN':'NEW FIGHTER'),cls:c&&clsName(c),sub2:c&&c.sub}}
 if(it.t=='item'){const i=E.ITEMS[it.k];return{em:i.i,name:i.n+' ×'+it.n,sub:'+'+it.sh+' 🔷 shards'}}if(it.t=='gems')return{em:'💎',name:it.n+' Soul Gems',sub:'+'+it.sh+' 🔷 shards'};return{em:'🪙',name:it.n+' Gold',sub:'+'+it.sh+' 🔷 shards'}}
const RK=['R','SR','SSR','UR'],STARS={R:1,SR:3,SSR:4,UR:5};
function card(it){const l=label(it),isNew=it.t=='char'&&!it.dupe,st=STARS[it.r]||1;
 return`<div class="rc3 r${it.r}" style="--oc:${RC(it.r)}"><div class="fc"><div class="bk"><i>✦</i></div><div class="fr"><span class="rr">${it.r}</span>${isNew?'<span class="nw">NEW</span>':''}<div class="art">${l.img?`<img src="${l.img}" alt="">`:`<div class="em">${l.em}</div>`}</div><div class="stz">${'★'.repeat(st)}</div><b>${esc(l.name)}</b>${l.cls?`<em class="cl" style="color:${l.cls.c}">${l.cls.i} ${esc(l.cls.n)}${l.sub2?' · '+esc(l.sub2):''}</em>`:''}<small>${esc(l.sub||'')}</small><i class="shine"></i></div></div></div>`}
/* summon canvas: particles spiral in while charging, explode on the reveal */
function mkFx(cv){const x=cv.getContext('2d');let W,H,ps=[],raf=0,col='#9fb4c8',t0=performance.now(),prog=0,on=true,charge=true;
 const rs=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};rs();
 const api={col:c=>col=c,stop(){on=false;cancelAnimationFrame(raf)},charge(v){charge=v},
  burst(c,n,pw){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(2+Math.random()*9)*(pw||1);ps.push({k:'o',x:W/2,y:H*.46,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,s:1+Math.random()*3.2,c:Math.random()<.3?'#fff':c,l:1,d:.008+Math.random()*.014})}},
  rain(c,n){for(let i=0;i<n;i++)ps.push({k:'r',x:Math.random()*W,y:-10-Math.random()*H*.3,vx:(Math.random()-.5)*.6,vy:2+Math.random()*4,s:1+Math.random()*2.4,c,l:1,d:.004})}};
 const loop=t=>{if(!on)return;prog=Math.min(1,(t-t0)/2600);x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';
  if(charge&&Math.random()<.5+prog*3)for(let i=0;i<(1+prog*3|0);i++){const r=Math.max(W,H)*(.45+Math.random()*.3);ps.push({k:'i',a:Math.random()*6.283,r,s:.6+Math.random()*1.8,c:col,l:1})}
  const cx=W/2,cy=H*.46;
  ps=ps.filter(p=>{if(p.k=='i'){p.a+=.035+prog*.12;p.r-=p.r*(.03+prog*.06)+1;if(p.r<8)return false;x.globalAlpha=Math.min(1,p.r/160+.2);x.fillStyle=p.c;x.beginPath();x.arc(cx+Math.cos(p.a)*p.r,cy+Math.sin(p.a)*p.r*.8,p.s,0,6.283);x.fill();return true}
   p.x+=p.vx;p.y+=p.vy;if(p.k=='o'){p.vy+=.12;p.vx*=.985}p.l-=p.d;if(p.l<=0||p.y>H+20)return false;x.globalAlpha=Math.max(0,p.l);x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.s,0,6.283);x.fill();return true});
  x.globalAlpha=1;x.globalCompositeOperation='source-over';raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);return api}
const SIGIL=`<svg class="sg" viewBox="-100 -100 200 200"><g class="r1"><circle r="92" fill="none" stroke="var(--oc)" stroke-width="1.4" stroke-dasharray="3 6"/><circle r="84" fill="none" stroke="var(--oc)" stroke-width=".8"/></g><g class="r2"><polygon points="0,-76 65.8,38 -65.8,38" fill="none" stroke="var(--oc)" stroke-width="1.6"/><polygon points="0,76 65.8,-38 -65.8,-38" fill="none" stroke="var(--oc)" stroke-width="1.6"/></g><g class="r3"><circle r="52" fill="none" stroke="var(--oc)" stroke-width="2" stroke-dasharray="14 8"/><circle r="30" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/></g></svg>`;
const CRACK=`<svg class="crk" viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" d="M50 0 L46 14 L55 24 L44 38 L53 50"/><path pathLength="1" d="M53 50 L40 58 L47 70 L30 84 L36 100"/><path pathLength="1" d="M53 50 L66 60 L60 74 L78 88 L72 100"/><path pathLength="1" d="M46 14 L30 20 L22 34"/><path pathLength="1" d="M60 74 L88 70"/></svg>`;
function doPull(n,pay){const bn=CB(),res=E.pull(bn.id,n,pay);if(res.err)return toast(res.err);const out=res.out,top=out.reduce((a,x)=>RK.indexOf(x.r)>RK.indexOf(a)?x.r:a,'R');
 const o=$('#gov');o.hidden=false;o.className='gv-'+top;let done=false,t,fx=null,timers=[];cur();
 const T=(f,ms)=>{const h=setTimeout(()=>{if(!done)f()},ms);timers.push(h)};
 const finish=()=>{if(done)return;done=true;timers.forEach(clearTimeout);clearTimeout(t);if(fx)fx.stop();o.hidden=true;o.innerHTML='';o.className='';o.onclick=null;draw()};
 const stages={R:['#9fb4c8'],SR:['#cfe7ff','#4fc3f7'],SSR:['#cfe7ff','#4fc3f7','#c77dff'],UR:['#cfe7ff','#4fc3f7','#c77dff',RC('UR')]}[top];stages[stages.length-1]=RC(top);
 /* reveal order: lowest rarity first so the best pull lands last; plain R items are folded into the summary */
 const order=n>1?out.map((it,i)=>({it,i})).filter(x=>x.it.r!='R').sort((a,b)=>RK.indexOf(a.it.r)-RK.indexOf(b.it.r)||a.i-b.i).map(x=>x.it):out;
 let step=-1;
 const summary=()=>{if(fx){fx.stop();fx=null}o.className='gv-sum';o.innerHTML=`<button class="skip" id="sk">Done</button><h3 class="sumh">Resonance complete</h3><div class="sum">${out.map((it,i)=>{const l=label(it);return`<div class="sc s${it.r}" style="--oc:${RC(it.r)};animation-delay:${i*90}ms">${it.t=='char'&&!it.dupe?'<u>NEW</u>':''}<i>${it.r}</i>${l.img?`<img src="${l.img}">`:`<div class="em">${l.em}</div>`}<b>${esc(l.name)}</b></div>`}).join('')}</div><button class="b again" id="ag">Resonate again</button>`;$('#sk').onclick=finish;$('#ag').onclick=()=>{finish();doPull(n,pay)}};
 const next=()=>{if(done)return;step++;if(step>=order.length){if(n>1)summary();else finish();return}
  const it=order[step],hi=it.r=='UR'||it.r=='SSR';SFX.gReveal(it.r);if(hi&&SFX.gBoom)SFX.gBoom();
  o.className='gv-'+it.r+' show';o.style.setProperty('--oc',RC(it.r));
  o.innerHTML=`<canvas id="gfx"></canvas><button class="skip" id="sk">${order.length>1?'Skip all':'Done'}</button>${hi?'<div class="flash"></div>':''}<div class="rays"></div>${card(it)}<div class="hint">Tap to continue · ${step+1}/${order.length}</div>`;
  if(fx)fx.stop();fx=mkFx($('#gfx'));fx.charge(false);fx.burst(RC(it.r),it.r=='UR'?140:it.r=='SSR'?90:it.r=='SR'?50:24,it.r=='UR'?1.4:1);if(it.r=='UR')fx.rain(RC('UR'),60);
  if(hi){o.classList.add('shake');T(()=>o.classList.remove('shake'),600)}
  $('#sk').onclick=e=>{e.stopPropagation();n>1?summary():finish()};o.onclick=e=>{if(e.target.id!='sk')next()}};
 /* ---- charge sequence ---- */
 o.style.setProperty('--oc',stages[0]);o.style.setProperty('--bc',bn.c);
 o.innerHTML=`<canvas id="gfx"></canvas><button class="skip" id="sk">Skip</button><div class="vig"></div><div class="rays"></div><div class="pillar"></div>${top=='SSR'||top=='UR'?'<div class="comet"></div>':''}${top=='UR'?CRACK:''}<div class="sgw">${SIGIL}</div><div class="rg"></div><div class="rg" style="animation-delay:.35s"></div><div class="rg" style="animation-delay:.7s"></div><div class="orb"></div><div class="cap">${bn.type=='char'?bn.ic+' '+esc(bn.name):'✨ '+esc(bn.name)}</div>`;
 SFX.unlock();SFX.gCharge();fx=mkFx($('#gfx'));fx.col(stages[0]);
 stages.forEach((c,i)=>{if(i)T(()=>{o.style.setProperty('--oc',c);fx.col(c);o.classList.add('pulse');T(()=>o.classList.remove('pulse'),300)},i*(2000/stages.length)+300)});
 T(()=>{o.classList.add('shake');SFX.gBoom&&SFX.gBoom()},2150);
 T(()=>{o.classList.remove('shake');next()},2450);
 $('#sk').onclick=()=>{timers.forEach(clearTimeout);if(fx){fx.stop();fx=null}next()}}
/* ---------------- rewards ---------------- */
function rew(){E.rollDay();const S=E.S,can=E.canClaim(),st=S.daily.streak,nx=can?(st%7):((st-1)%7);
 const dl=r=>[r.g?'🪙'+r.g:'',r.m?'💎'+r.m:'',r.t?'🎫'+r.t:'',r.sh?'🔷'+r.sh:'',r.i?E.ITEMS[r.i].i+'×'+r.n:''].filter(Boolean).join('<br>');
 $('#main').innerHTML=`<h3 class="sec">Daily login · day streak ${st}</h3><div class="days">${E.DAILY.map((r,i)=>`<div class="day ${i==nx&&can?'cur2':''} ${(can?i<nx:i<=nx)&&st>0?'done':''}">${i+1}<br>${dl(r)}</div>`).join('')}</div>
 <button class="b" id="cl" ${can?'':'disabled'}>${can?'Claim today\'s reward':'Come back tomorrow'}</button>
 <h3 class="sec">Daily quests</h3>${S.q.list.map(id=>{const q=E.qDef(id),p=S.q.prog[id]||0,d=S.q.done[id];return`<div class="q"><div><b>${q.t}</b><br><small>${p}/${q.n} · 🪙 ${q.g} 💎 ${q.m}</small><div class="pb"><i style="width:${p/q.n*100}%"></i></div></div><button class="b" data-q="${id}" ${d||p<q.n?'disabled':''}>${d?'Claimed':'Claim'}</button></div>`}).join('')}
 <h3 class="sec">Milestones</h3>${E.ACH.map(a=>{const pr=Math.min(a.n,E.achProg(a)),d=S.ach[a.id],r=a.r,rt=[r.g?'🪙 '+r.g:'',r.m?'💎 '+r.m:'',r.t?'🎫 '+r.t:'',r.sh?'🔷 '+r.sh:''].filter(Boolean).join(' ');return`<div class="q"><div><b>${a.t}</b><br><small>${pr}/${a.n} · ${rt}</small><div class="pb"><i style="width:${pr/a.n*100}%"></i></div></div><button class="b" data-a="${a.id}" ${d||pr<a.n?'disabled':''}>${d?'Claimed':'Claim'}</button></div>`}).join('')}
 <h3 class="sec">Battle rewards</h3><div class="q"><div><small>Every win earns gold. Hard and online wins also earn Soul Gems. First win of the day: +300 🪙 +50 💎. 12% chance to find a 🎫 ticket on a win.<br>Battles played: ${S.bat} · Wins: ${S.wins}</small></div></div>`;
 $('#cl').onclick=()=>{const r=E.claimDaily();if(r){SFX.claim();toast('Reward claimed!')}draw()};
 document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=E.claimAch(b.dataset.a);if(a){SFX.claim();toast('Milestone claimed!')}draw()});
 document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const q=E.claimQ(b.dataset.q);if(q){SFX.claim();toast(`+${q.g} 🪙 +${q.m} 💎 +${q.sh||0} 🔷`)}draw()})}
/* ---------------- collection ---------------- */
function col(){const ex=CH.filter(c=>c.gacha),rest=(typeof clsSort=='function'?clsSort:x=>x)(CH.filter(c=>c.pack&&!c.gacha&&!c.skinOf));
 const cell=c=>{const isSk=!!c.skinOf,own=isSk?E.owns(c.id):E.has(c.id),s=E.stars(c.id),r=isSk?c.gacha:E.rar(c.id)||'START';return`<div class="cc ${own?'':'lock'}" data-c="${c.id}"><span class="rb" style="color:${r=='START'?'#9fe6a0':RC(r)}">${r}</span><img data-sp="${c.id}" alt=""><div>${esc(isSk?(c.name.split(': ')[1]||c.name):c.name.split(' ')[0])}</div><div class="st">${own?'★'.repeat(s)+'☆'.repeat(5-s):'🔒'}</div></div>`};
 const hv=rest.filter(c=>E.has(c.id)).length;
 $('#main').innerHTML=`<h3 class="sec">Fighters (${hv}/${rest.length})</h3><small style="opacity:.7">Tap a fighter you own to spend a 🔮 Resonance Core (${E.count('core')}) for +1 ★ (+3% stats in Clash CPU battles). Tap a locked one to go to the Resonance banner.</small><div class="col">${rest.map(cell).join('')}</div><h3 class="sec">Skins (${ex.filter(c=>E.owns(c.id)).length}/${ex.length})</h3><div class="col">${ex.map(cell).join('')}</div>`;
 const ids=[...document.querySelectorAll('img[data-sp]')];let k=0,tabAt=TAB;(function fill(){if(TAB!=tabAt||k>=ids.length)return;const im=ids[k++];im.src=spr(im.dataset.sp);setTimeout(fill,0)})();
 document.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{const c=chr(e.dataset.c),own=c.skinOf?E.owns(c.id):E.has(c.id);if(!own){const bn=c.skinOf?E.BANNERS.find(x=>x.type=='skin'):E.BANNERS.find(x=>x.type=='char'&&(x.cls==c.cls));GT=c.skinOf?'skin':'char';BI=Math.max(0,BL().indexOf(bn));try{localStorage.setItem('mba_gt',GT)}catch(x){}TAB='gacha';draw();return}if(confirm(`Use 1 Resonance Core on ${c.name}?`)){const m=E.starUp(c.id);m?toast(m):(SFX.claim(),toast('Resonance increased!'));draw()}})}
allChars().then(r=>{CH=r;E.fragPool=r.filter(c=>c.pack&&!c.gacha&&!c.skinOf&&E.has(c.id)).map(c=>c.id);draw()});
document.addEventListener('pointerdown',()=>SFX.unlock(),{once:true});
