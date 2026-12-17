const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let TAB=location.hash=='#gacha'?'gacha':(()=>{try{return localStorage.getItem('mba_shoptab')||'shop'}catch(e){return'shop'}})(),BI=0,CH=[];
const E=ECO,TABS=[['shop','🏪 Shop'],['gacha','🌀 Resonance'],['rew','🎁 Rewards'],['col','📚 Collection']];
const RC=r=>E.RAR[r].c;
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
function cur(){$('#cur').innerHTML=`<span>🪙 ${E.gold.toLocaleString()}</span><span>💎 ${E.gems.toLocaleString()}</span><span>🎫 ${E.ticket}</span><span>🔷 ${E.shards}</span>`}
function chr(id){return CH.find(c=>c.id==id)}
function spr(id){const c=chr(id);if(!c)return'';if(c.pack&&!c._full)try{packFull(c)}catch(e){}return(c.sprites||{}).stance||''}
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
  <div class="it"><div class="ic">💎</div><b>100 Soul Gems</b><small>Currency for What-If Resonance pulls (60 💎 each).</small><span class="own">Have: ${E.gems}</span><button class="b gem" id="bg" ${(B.gems||0)>=5?'disabled':''}>1000 🪙 (${5-(B.gems||0)} left)</button></div>
  <div class="it"><div class="ic">${E.ITEMS.core.i}</div><b>${E.ITEMS.core.n}</b><small>${E.ITEMS.core.d}</small><span class="own">Owned: ${E.count('core')}</span><button class="b" data-buy="core">${E.ITEMS.core.p} 🪙</button></div></div>
 <small style="opacity:.6;text-align:center">Items you own are loaded into Clash Arena and classic fights automatically (up to 3 of each). Stock refreshes every day.</small>`;
 document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const m=E.buy(b.dataset.buy,1,!!b.dataset.deal);if(m)toast(m);else{SFX.buy();toast('Purchased!')}draw()});
 if($('#bt'))$('#bt').onclick=()=>{const m=E.buyTicket();m?toast(m):(SFX.buy(),toast('Ticket purchased!'));draw()};
 if($('#bg'))$('#bg').onclick=()=>{const m=E.buyGems();m?toast(m):(SFX.buy(),toast('+100 💎'));draw()}}
/* ---------------- gacha ---------------- */
function gacha(){const b=E.BANNERS[BI],P=E.S.pity[b.id]||{s:0,u:0},fc=b.feat&&chr(b.feat);
 const t1=E.ticket>=1;
 $('#main').innerHTML=`<div class="dots">${E.BANNERS.map((x,i)=>`<i data-b="${i}" class="${i==BI?'on':''}"></i>`).join('')}</div>
 <div class="ban" style="--c:${b.c};--c2:${b.c2}"><span class="rt">${b.feat?'RATE-UP':'STANDARD'}</span>${fc?`<img class="hero" src="${spr(b.feat)}" alt="">`:`<div class="hero" style="font-size:120px;bottom:100px">🌀</div>`}
  <div class="t"><h2>${esc(b.name)}</h2><small>${esc(b.sub)}${fc?` · ${esc(fc.name)}`:''}</small></div></div>
 <div class="pity"><div>SSR+ guaranteed in <b>${E.PITY.ssr-P.s}</b> pulls<div class="bar"><i style="width:${P.s/E.PITY.ssr*100}%"></i></div></div><div>UR guaranteed in <b>${E.PITY.ur-P.u}</b> pulls<div class="bar"><i style="width:${P.u/E.PITY.ur*100}%"></i></div></div></div>
 ${b.feat?`<small style="text-align:center;opacity:.75">${(P.gf||P.gu)?'Next UR pull is guaranteed to be the featured skin.':'50% chance for the featured UR skin. Lose the 50/50 and the next UR is guaranteed.'}</small>`:''}
 <div class="pulls"><button class="b gem" id="p1">Resonate ×1<small>${t1?'🎫 1 ticket':'💎 '+E.PITY.cost}</small></button><button class="b" id="p10">Resonate ×10<small>💎 ${E.PITY.ten} (1 pull free) · SR+ guaranteed</small></button></div>
 <div class="links"><button id="ex">🔷 Shard Exchange (${E.shards})</button><button id="rt">Rates</button><button id="hs">History</button></div>`;
 document.querySelectorAll('[data-b]').forEach(i=>i.onclick=()=>{BI=+i.dataset.b;gacha()});
 $('#p1').onclick=()=>doPull(1,t1?'ticket':'gems');$('#p10').onclick=()=>doPull(10,E.ticket>=10?'ticket':'gems');$('#ex').onclick=exchange;
 $('#rt').onclick=rates;$('#hs').onclick=hist}
function modal(h){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div>${h}<button class="b alt" style="width:100%;margin-top:10px">Close</button></div>`;m.onclick=e=>{if(e.target==m||e.target.tagName=='BUTTON')m.remove()};document.body.appendChild(m)}
function rates(){const b=E.BANNERS[BI],nm=a=>a.map(i=>chr(i)?.name).join(', ');modal(`<h3 style="margin:0 0 8px">What-If Resonance rates</h3><table><tr><td style="color:${RC('UR')}">UR</td><td>0.8% (soft pity from pull ${E.PITY.soft}, hard pity ${E.PITY.ur})</td></tr><tr><td style="color:${RC('SSR')}">SSR</td><td>4.2% (guaranteed by pull ${E.PITY.ssr})</td></tr><tr><td style="color:${RC('SR')}">SR</td><td>20%</td></tr><tr><td style="color:${RC('R')}">R</td><td>75%</td></tr></table>
 <p style="font-size:13px"><b style="color:${RC('UR')}">UR skins:</b> ${nm(b.ur)}<br><b style="color:${RC('SSR')}">SSR skins:</b> ${nm(b.ssr)}<br><b style="color:${RC('SR')}">SR skins:</b> ${nm(b.sr)}<br><b style="color:${RC('R')}">R:</b> Potions, Elixirs, Charms, Cells, Gems and Gold. Every R also gives +4 🔷 Skin Shards.</p>
 <p style="font-size:12px;opacity:.8">Skins are what-if versions of the 20 fighters with a new element, class, trait, weapon and effects. Duplicates add a Resonance star (up to 5, +3% stats in Clash CPU battles) and give Skin Shards (SR 15, SSR 40, UR 100). Spend shards in the Shard Exchange to buy any skin you want (SR ${E.SHARD_COST.SR}, SSR ${E.SHARD_COST.SSR}, UR ${E.SHARD_COST.UR}). Every 10-pull is 1 pull free and always includes an SR+. Pity counters are kept per banner.</p>`)}
function exchange(){const sk=CH.filter(c=>c.gacha&&!E.owns(c.id)),rows=sk.sort((a,b)=>E.SHARD_COST[b.gacha]-E.SHARD_COST[a.gacha]).map(c=>`<tr><td style="color:${RC(c.gacha)};font-weight:900">${c.gacha}</td><td>${esc(c.name)}</td><td><button class="b" style="padding:4px 10px" data-x="${c.id}" ${E.shards<E.SHARD_COST[c.gacha]?'disabled':''}>🔷 ${E.SHARD_COST[c.gacha]}</button></td></tr>`).join('');
 modal(`<h3 style="margin:0 0 8px">Shard Exchange · 🔷 ${E.shards}</h3><small style="opacity:.7">Every pull earns shards. Trade them for any skin you do not own yet.</small><table>${rows||'<tr><td>You own every skin!</td></tr>'}</table>`);
 document.querySelectorAll('[data-x]').forEach(b=>b.onclick=e=>{e.stopPropagation();const c=chr(b.dataset.x),m=E.exchange(c.id,c.gacha);if(m)return toast(m);SFX.claim();toast('Unlocked '+c.name+'!');document.querySelector('.modal')?.remove();draw()})}
function hist(){const h=E.S.hist;modal(`<h3 style="margin:0 0 8px">Last pulls (${E.S.pulls} total)</h3><table>${h.map(x=>`<tr><td style="color:${RC(x.r)};font-weight:900">${x.r}</td><td>${x.t=='char'||x.id?esc(chr(x.id)?.name||x.id)+(x.t=='frag'?' (fragment)':''):x.t=='item'?E.ITEMS[x.k].i+' '+E.ITEMS[x.k].n+' ×'+x.n:x.t=='gems'?'💎 '+x.n:'🪙 '+x.n}</td></tr>`).join('')||'<tr><td>No pulls yet.</td></tr>'}</table>`)}
function label(it){if(it.t=='char'||(it.t=='frag'&&it.id)){const c=chr(it.id);return{img:spr(it.id),name:(c?c.name:it.id),sub:it.dupe?((it.conv?'Max ★ · +'+it.conv+' 💎':'Duplicate · +1 ★')+' · +'+it.sh+' 🔷'):'NEW SKIN'}}
 if(it.t=='item'){const i=E.ITEMS[it.k];return{em:i.i,name:i.n+' ×'+it.n,sub:'+'+it.sh+' 🔷 shards'}}if(it.t=='gems')return{em:'💎',name:it.n+' Soul Gems',sub:'+'+it.sh+' 🔷 shards'};return{em:'🪙',name:it.n+' Gold',sub:'+'+it.sh+' 🔷 shards'}}
function card(it,i,n){const l=label(it),isNew=it.t=='char'&&!it.dupe;return`<div class="rc" style="--oc:${RC(it.r)}"><span class="rr">${it.r}</span>${isNew?'<span class="nw">NEW</span>':''}${l.img?`<img src="${l.img}" alt="">`:`<div class="em">${l.em}</div>`}<b>${esc(l.name)}</b><small>${esc(l.sub||'')}</small></div>`}
function doPull(n,pay){const res=E.pull(E.BANNERS[BI].id,n,pay);if(res.err)return toast(res.err);const out=res.out,top=out.reduce((a,x)=>['R','SR','SSR','UR'].indexOf(x.r)>['R','SR','SSR','UR'].indexOf(a)?x.r:a,'R');
 const o=$('#gov');o.hidden=false;let step=-1,done=false,t;cur();
 const finish=()=>{if(done)return;done=true;clearTimeout(t);o.hidden=true;o.innerHTML='';draw()};
 const summary=()=>{o.innerHTML=`<button class="skip" id="sk">Done</button><div class="sum">${out.map((it,i)=>{const l=label(it);return`<div class="sc" style="--oc:${RC(it.r)};animation-delay:${i*60}ms">${l.img?`<img src="${l.img}">`:`<div class="em">${l.em}</div>`}<b>${esc(l.name)}</b></div>`}).join('')}</div>`;$('#sk').onclick=finish};
 const next=()=>{if(done)return;step++;if(step>=out.length){if(n>1){summary()}else finish();return}const it=out[step];SFX.gReveal(it.r);o.innerHTML=`<button class="skip" id="sk">${n>1?'Skip all':'Done'}</button>${it.r=='UR'||it.r=='SSR'?'<div class="flash"></div>':''}${card(it,step,n)}<div class="hint">Tap to continue · ${step+1}/${out.length}</div>`;$('#sk').onclick=e=>{e.stopPropagation();n>1?summary():finish()};o.onclick=e=>{if(e.target.id!='sk')next()}};
 o.onclick=null;o.style.setProperty('--oc',RC(top));o.innerHTML=`<button class="skip" id="sk">Skip</button><div class="rg" style="--oc:${RC(top)}"></div><div class="rg" style="--oc:${RC(top)};animation-delay:.35s"></div><div class="rg" style="--oc:${RC(top)};animation-delay:.7s"></div><div class="orb" style="--oc:${RC(top)}"></div>`;
 SFX.unlock();SFX.gCharge();$('#sk').onclick=()=>{o.innerHTML='';next()};t=setTimeout(()=>{o.innerHTML='';next()},2300)}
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
function col(){const ex=CH.filter(c=>c.gacha),rest=CH.filter(c=>c.pack&&!c.gacha);
 const cell=c=>{const own=!c.gacha||E.owns(c.id),s=E.stars(c.id);return`<div class="cc ${own?'':'lock'}" data-c="${c.id}">${c.gacha?`<span class="rb" style="color:${RC(c.gacha)}">${c.gacha}</span>`:''}<img data-sp="${c.id}" alt=""><div>${esc(c.skinOf?(c.name.split(': ')[1]||c.name):c.name.split(' ')[0])}</div><div class="st">${own?'★'.repeat(s)+'☆'.repeat(5-s):'🔒'}</div></div>`};
 $('#main').innerHTML=`<h3 class="sec">What-If skins (${ex.filter(c=>E.owns(c.id)).length}/${ex.length})</h3><div class="col">${ex.map(cell).join('')}</div><h3 class="sec">Roster resonance</h3><small style="opacity:.7">Tap a fighter you own to spend a 🔮 Resonance Core (${E.count('core')}) for +1 ★ (+3% stats in Clash CPU battles).</small><div class="col">${rest.map(cell).join('')}</div>`;
 const ids=[...document.querySelectorAll('img[data-sp]')];let k=0,tabAt=TAB;(function fill(){if(TAB!=tabAt||k>=ids.length)return;const im=ids[k++];im.src=spr(im.dataset.sp);setTimeout(fill,0)})();
 document.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{const c=chr(e.dataset.c);if(c.gacha&&!E.owns(c.id))return exchange();if(confirm(`Use 1 Resonance Core on ${c.name}?`)){const m=E.starUp(c.id);m?toast(m):(SFX.claim(),toast('Resonance increased!'));draw()}})}
allChars().then(r=>{CH=r;E.fragPool=r.filter(c=>c.pack&&!c.gacha).map(c=>c.id);draw()});
document.addEventListener('pointerdown',()=>SFX.unlock(),{once:true});
