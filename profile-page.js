const $=s=>document.querySelector(s);let PR=getProf(),TAB='pic',FIGS=[];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MODEN={duel:'Duel',p3:'Party Battle',p6:'Grand Party',draft:'Random Draft'},LVN={easy:'Easy',normal:'Normal',hard:'Hard',adaptive:'Adaptive'};
const save=()=>saveProf(PR);
function portrait(c){const u=(c.sprites&&c.sprites.stance)||'';return new Promise(res=>{if(!u)return res('');const im=new Image();im.onload=()=>{const k=document.createElement('canvas');k.width=k.height=96;const x=k.getContext('2d');x.imageSmoothingEnabled=false;const s=Math.min(im.width,im.height*1.0),w=im.width,h=im.height;const top=Math.min(w,h*.55),sx=Math.max(0,(w-top)/2);x.drawImage(im,sx,0,top,top,0,0,96,96);res(k.toDataURL('image/png'))};im.onerror=()=>res('');im.src=u})}
function draw(){const r=pRec(PR);
 $('#pg').innerHTML=`<h2 style="text-align:center;font-size:30px">👤 My Profile</h2>
 <div class="pcard" style="--pc:${PR.card};background:linear-gradient(#0000,#000a),${pbnCss(PR.banner)}">${pfpHTML(PR,76)}<div class="pn"><b>${esc(PR.name)}</b><em>${esc(PR.tag||'Ready to battle!')}</em></div><div class="rec"><b>${r.pct}%</b><small>${r.w}W · ${r.l}L</small></div></div>
 <div class="box"><h3>Name</h3><div class="row2"><label>Display name<input type="text" id="nm" maxlength="14" value="${esc(PR.name)}"></label><label>Tagline (shown on the VS screen)<input type="text" id="tg" maxlength="28" value="${esc(PR.tag)}" placeholder="e.g. Never backs down"></label></div></div>
 <div class="box apr"><h3>Look &amp; style</h3><small>Your picture, background, banner and card colour. Every part has a Reset button.</small><div class="aps" style="margin-top:8px">${APR.T.map(([k,l])=>`<button data-at="${k}" class="${TAB==k?'on':''}">${l}</button>`).join('')}</div><div id="apb">${APR.html(PR,TAB,FIGS)}</div></div>
 <div class="box"><h3>My matches</h3><small>Defaults used the next time you press Start.</small><div class="row2"><label>Opponent<select id="mp">${[['local','👥 Local (2 players)'],['cpu','🤖 vs CPU'],['online','🌐 Online']].map(([v,l])=>`<option value="${v}"${PR.prefs.play==v?' selected':''}>${l}</option>`).join('')}</select></label><label>CPU level<select id="ml">${Object.entries(LVN).map(([v,l])=>`<option value="${v}"${PR.prefs.lvl==v?' selected':''}>${l}</option>`).join('')}</select></label>
 <label>Game mode<select id="mm">${Object.entries(MODEN).map(([v,l])=>`<option value="${v}"${PR.prefs.mode==v?' selected':''}>${l}</option>`).join('')}</select></label><label>Arena<select id="ms"><option value="rot">Random each round</option>${STAGES.map((s,i)=>`<option value="${i}"${PR.prefs.stage==i?' selected':''}>${s.ic} ${s.n}</option>`).join('')}</select></label></div>
 <label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="mf" ${PR.prefs.field?'checked':''}> ⚡ Arena element buffs</label></div>
 <div class="box"><h3>Record</h3><div class="stats"><div><b>${r.w}</b><small>Wins</small></div><div><b>${r.l}</b><small>Losses</small></div><div><b>${r.pct}%</b><small>Win rate</small></div><div><b>${PR.best||0}</b><small>Best streak</small></div></div><small>Current win streak: ${PR.streak||0} · Matches vs CPU and Online count. Local 2-player games do not.</small></div>
 <div class="box"><h3>Favourite fighters</h3>${topUse(5).length?`<div class="hist">${topUse(5).map(e=>`<div class="hr">${e.img?`<img src="${e.img}" style="width:34px;height:34px;border-radius:8px;object-fit:cover">`:'<span style="font-size:24px;width:34px;text-align:center">⚔️</span>'}<div><b>${esc(e.n)}</b>${e.cu?' <small style="display:inline;color:#ffd60a">CUSTOM</small>':''}<small>${e.p} fights</small></div><div class="rt"><b>${e.p?Math.round((e.w||0)/e.p*100):0}%</b><small>win rate</small></div></div>`).join('')}</div>`:'<small>Fight a few matches and your most-used fighters show up here (custom ones too).</small>'}</div>
 <div class="box" id="skb"><h3>Collection</h3><small>Loading…</small></div>
 <div class="box"><h3>Account &amp; save</h3><small>Player ID: <b>${myUid()}</b></small><div class="bar"><button class="btn alt" id="pa">🔐 Account</button><button class="btn alt" id="pb">💾 Backup</button></div></div>
 <div class="box"><h3>Match history</h3><div class="hist">${(PR.hist||[]).length?PR.hist.map(h=>`<div class="hr"><span class="res ${h.res}">${h.res=='win'?'WIN':'LOSS'}</span>${h.opp?pfpHTML(h.opp,30):''}<div><b>vs ${esc((h.opp&&h.opp.name)||'?')}</b><small>${h.kind=='cpu'?'CPU · '+(LVN[h.lvl]||''):'Online'} · ${MODEN[h.mode]||''}</small></div><div class="rt"><small>${esc(h.me||'')}${h.foe?' vs '+esc(h.foe):''}</small><small>${new Date(h.d).toLocaleDateString()}</small></div></div>`).join(''):'<small>No matches yet. Play vs CPU or Online to build your record!</small>'}</div></div>
 <div class="bar"><button class="btn alt" id="clr">Reset record</button><a class="btn" href="start.html">⚔ Play</a><a class="btn alt" href="index.html">Menu</a></div>`;
 bind();skinBox()}
function bind(){const q=s=>document.querySelector(s);
 q('#nm').oninput=e=>{PR.name=e.target.value.trim()||'Player';save();q('.pcard .pn b').textContent=PR.name};q('#tg').oninput=e=>{PR.tag=e.target.value;save();q('.pcard .pn em').textContent=PR.tag||'Ready to battle!'};
 document.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>{TAB=b.dataset.at;draw()});APR.bind(document.getElementById('apb'),PR,save,draw,FIGS);
 [['#mp','play'],['#ml','lvl'],['#mm','mode'],['#ms','stage']].forEach(([s,k])=>q(s).onchange=e=>{PR.prefs[k]=e.target.value;save()});q('#mf').onchange=e=>{PR.prefs.field=e.target.checked?1:0;save()};
 q('#pa').onclick=()=>acctModal('acct');q('#pb').onclick=()=>acctModal('save');
 q('#clr').onclick=()=>{if(confirm('Reset wins, losses and history?')){PR.w=PR.l=PR.streak=PR.best=0;PR.hist=[];save();draw()}}}
draw();
allChars().then(async r=>{const L=[];for(const c of r){const u=await portrait(c);if(u)L.push({n:c.name,u})}FIGS=L;if(TAB=='pic')draw()});

/* ---- collection + skin showcase (tap owned skins to show up to 3 on your card) ---- */
async function skinBox(){const el=$('#skb');if(!el||typeof allChars!='function')return;
 const all=await allChars(),base=all.filter(c=>c.pack&&!c.skinOf),sk=all.filter(c=>c.skinOf),own=sk.filter(c=>ECO.owns(c.id));
 PR.show=(PR.show||[]).filter(id=>own.some(c=>c.id==id));
 const RC={UR:'#ff5ec4',SSR:'#ffc233',SR:'#b06bff'},img=c=>{packFull(c);return(c.sprites&&c.sprites.stance)||''};
 el.innerHTML=`<h3>Collection</h3><div class="stats"><div><b>${base.filter(c=>ECO.has(c.id)).length}/${base.length}</b><small>Fighters</small></div><div><b>${own.length}/${sk.length}</b><small>Skins</small></div><div><b>${own.filter(c=>c.gacha=='UR').length}</b><small>UR skins</small></div><div><b>${own.filter(c=>c.gacha=='SSR').length}</b><small>SSR skins</small></div></div>
 <small>Tap a skin to show it on your profile card (up to 3).</small>
 <div class="skg">${own.length?own.map(c=>`<button class="skc${PR.show.includes(c.id)?' on':''}" data-s="${c.id}" style="--rc:${RC[c.gacha]}"><img src="${img(c)}" alt=""><b>${esc(c.name.split(': ')[1]||c.name)}</b><small>${c.gacha} · ${esc(c.name.split(':')[0])}</small></button>`).join(''):'<p>No skins yet. Get them from Resonance in the Shop.</p>'}</div>`;
 el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const id=b.dataset.s,i=PR.show.indexOf(id);if(i>=0)PR.show.splice(i,1);else{if(PR.show.length>=3)PR.show.shift();PR.show.push(id)}save();el.querySelectorAll('.skc').forEach(x=>x.classList.toggle('on',PR.show.includes(x.dataset.s)));showcase(own)});
 showcase(own)}
function showcase(own){const pc=$('.pcard');if(!pc)return;let w=pc.querySelector('.shw');if(!w){w=document.createElement('div');w.className='shw';pc.appendChild(w)}
 w.innerHTML=(PR.show||[]).map(id=>own.find(c=>c.id==id)).filter(Boolean).map(c=>`<img src="${(c.sprites&&c.sprites.stance)||''}" title="${esc(c.name)}" alt="">`).join('')}
