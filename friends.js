const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let MYCODE='',MSG='';
const favHTML=f=>(f||[]).slice(0,3).map(x=>`<div class="fav">${x.img?`<img src="${x.img}" alt="">`:`<span style="font-size:20px">⚔️</span>`}<div><b>${esc(x.n)}</b>${x.cu?' <span class="cu">CUSTOM</span>':''}<small>${x.p}× used${x.p?' · '+Math.round((x.w||0)/x.p*100)+'% wins':''}</small></div></div>`).join('')||'<small>No fights yet</small>';
function card(c,kind){const p=cardProf(c),r=pRec(p),H=h2h()[c.u],on=c.seen&&Date.now()-c.seen<150000&&c.cloud;
 return `<div class="fc"><div class="fb" style="background:${pbnCss(c.bn)}">${pfpHTML(p,60)}</div><div class="fi"><h4>${esc(c.n)}${c.cloud?`<span class="dot ${on?'on':''}" title="${on?'Online':'Offline'}"></span>`:''}</h4><em>${esc(c.t||'')}</em>
 <div class="chips"><span><b>${r.w}</b>W</span><span><b>${r.l}</b>L</span><span><b>${r.pct}%</b></span><span>Best streak <b>${c.bs||0}</b></span>${H?`<span>You vs them <b>${H.w}–${H.l}</b></span>`:''}</div>
 <div class="favs">${favHTML(c.fav)}</div>
 <div class="acts">${kind=='f'?`<button class="p" data-ch="${c.u}">⚔ Classic${c.cloud?' live':''}</button><button class="p" data-cc="${c.u}">🏆 Clash duel</button><button data-cmp="${c.u}">📊 Compare</button><button class="d" data-uf="${c.u}">Unfriend</button><button class="d" data-bl="${c.u}">🚫 Block</button>`:`<button class="p" data-ad="${c.u}">➕ Add friend</button><button class="d" data-bl="${c.u}">🚫 Block</button>`}</div></div></div>`}
const CL=()=>typeof CA!='undefined'&&CA.active();
function draw(){const F=getFr(),R=store.get('recent',[]).filter(r=>!isFriend(r.u)&&!isBlocked(r.u)),B=getBl();
 $('#pg').innerHTML=`<h2 style="text-align:center;font-size:30px">👥 Friends</h2>
 <div class="box"><h3>My friend code</h3><small>Your Player ID: <b style="color:#ffd60a;font-size:16px">${myUid()}</b>. Send the code below to a friend. They paste it under “Add friend”.</small><textarea class="code" id="mc" rows="3" readonly>${MYCODE||'Making your code…'}</textarea><div class="acts"><button id="cc">📋 Copy</button><button id="cs">📤 Share</button></div></div>
 ${CL()?`<div class="box"><h3>Add by Player ID</h3><small>Ask your friend for the ID shown on their Friends page.</small><div style="display:flex;gap:8px"><input type="text" id="pid" class="code" style="flex:1;font:15px monospace;text-transform:uppercase" maxlength="10" placeholder="MBA-XXXXXX"><button class="p btn" id="pidb" style="width:auto;padding:0 16px">Send</button></div></div>`:`<div class="box"><small>☁️ Sign in from the profile menu to add friends by Player ID, get live requests and challenge friends instantly.</small></div>`}
 ${CL()&&CA.incoming.length?`<div class="box"><h3>Friend requests (${CA.incoming.length})</h3>${CA.incoming.map(r=>`<div class="hr"><div><b>${esc((r.fromCard||{}).n||'Player')}</b><small>${esc((r.fromCard||{}).code||'')}</small></div><div class="rt"><button class="chip" data-ra="${r.id}">Accept</button> <button class="chip" data-rd="${r.id}">Decline</button></div></div>`).join('')}</div>`:''}
 <div class="box"><h3>Add with a friend code</h3><textarea class="code" id="ac" rows="2" placeholder="Paste your friend's code here"></textarea><div class="acts"><button class="p" id="aa">➕ Add</button></div><div class="msg" id="msg">${esc(MSG)}</div></div>
 <div class="box"><h3>Friends (${F.length})</h3>${F.length?`<div class="list">${F.map(c=>card(c,'f')).join('')}</div>`:'<small>No friends yet. Swap codes with someone, or play an online match and add them from “Recent opponents”.</small>'}<small>Challenge sends an invite message you can share. Your friend taps Join and pastes it. Playing online together also refreshes their card.</small></div>
 ${R.length?`<div class="box"><h3>Recent opponents</h3><div class="list">${R.map(c=>card(c,'r')).join('')}</div></div>`:''}
 ${B.length?`<div class="box"><h3>Blocked (${B.length})</h3>${B.map(b=>`<div class="hr"><div><b>${esc(b.n)}</b><small>${b.u}</small></div><div class="rt"><button class="chip" data-ub="${b.u}">Unblock</button></div></div>`).join('')}</div>`:''}
 <div class="bar"><a class="btn" href="start.html">⚔ Play</a><a class="btn alt" href="index.html">Menu</a></div>`;bind()}
const find=u=>getFr().find(f=>f.u==u)||store.get('recent',[]).find(f=>f.u==u);
function compare(u){const f=find(u);if(!f)return;const me=myCard(true),H=h2h()[u]||{w:0,l:0},mp=pRec({w:me.w,l:me.l}),fp=pRec({w:f.w,l:f.l});
 const row=(n,a,b,hi=1)=>{const x=parseFloat(a),y=parseFloat(b);return `<tr><td>${n}</td><td class="${hi&&x>y?'win':''}">${a}</td><td class="${hi&&y>x?'win':''}">${b}</td></tr>`};
 const fv=x=>x&&x[0]?`${x[0].img?`<img src="${x[0].img}" style="width:26px;height:26px;border-radius:6px;vertical-align:middle"> `:''}${esc(x[0].n)}${x[0].cu?' ✨':''}`:'—';
 const cust=x=>(x||[]).filter(y=>y.cu).map(y=>esc(y.n)).join(', ')||'—';
 const d=document.createElement('div');d.className='mod';d.innerHTML=`<div class="bx"><table class="cmp"><tr><th></th><th><div class="hd">${pfpHTML(getProf(),40)}You</div></th><th><div class="hd">${pfpHTML(cardProf(f),40)}${esc(f.n)}</div></th></tr>
 ${row('Wins',mp.w,fp.w)}${row('Losses',mp.l,fp.l,0)}${row('Win rate',mp.pct+'%',fp.pct+'%')}${row('Best streak',me.bs,f.bs||0)}${row('Matches',mp.t,fp.t,0)}
 <tr><td>Head to head</td><td class="${H.w>H.l?'win':''}">${H.w}</td><td class="${H.l>H.w?'win':''}">${H.l}</td></tr>
 <tr><td>Favourite fighter</td><td>${fv(me.fav)}</td><td>${fv(f.fav)}</td></tr><tr><td>Favourite custom</td><td>${cust(me.fav)}</td><td>${cust(f.fav)}</td></tr></table><div class="acts" style="justify-content:center;margin-top:10px"><button id="x">Close</button></div></div>`;
 document.body.appendChild(d);d.querySelector('#x').onclick=()=>d.remove();d.onclick=e=>{if(e.target==d)d.remove()}}
function bind(){
 $('#cc').onclick=async e=>{try{await navigator.clipboard.writeText(MYCODE)}catch(x){$('#mc').select();document.execCommand('copy')}e.target.textContent='✔ Copied'};
 $('#cs').onclick=async()=>{const t=`Add me in Multiversal Battle Arena!\nOpen ${location.href.replace(/[^\/]*$/,'')}friends.html and paste my code under “Add a friend”:\n${MYCODE}`;if(navigator.share){try{await navigator.share({title:'Add me',text:t})}catch(e){}}else{try{await navigator.clipboard.writeText(t);alert('Message copied!')}catch(e){prompt('Copy:',t)}}};
 $('#aa').onclick=async()=>{try{const c=await readCard($('#ac').value.match(/F1-[A-Za-z0-9_-]+/)?.[0]||$('#ac').value);const n=addFriend(c);MSG=n?`✔ ${c.n} added!`:`✔ ${c.n} updated.`}catch(e){MSG=e.message||'That code does not look right.'}draw()};
 document.querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>{const c=find(b.dataset.ad);try{addFriend(c);MSG='✔ Friend added!'}catch(e){MSG=e.message}draw()});
 document.querySelectorAll('[data-uf]').forEach(b=>b.onclick=async()=>{const c=find(b.dataset.uf);if(confirm('Remove this friend?')){if(c.cuid&&CL())await CA.unfriend(c.cuid);else unfriend(c.u);draw()}});
 document.querySelectorAll('[data-bl]').forEach(b=>b.onclick=async()=>{const c=find(b.dataset.bl);if(confirm('Block '+c.n+'? They are removed from your lists and cannot invite you or join your rooms.')){if(CL())await CA.block(c.u,c.cuid,c.n);else blockUser(c.u,c.n);draw()}});
 document.querySelectorAll('[data-ub]').forEach(b=>b.onclick=async()=>{const x=getBl().find(y=>y.u==b.dataset.ub);if(x&&x.cuid&&CL())await CA.unblock(x.cuid);else unblock(b.dataset.ub);draw()});
 document.querySelectorAll('[data-ra]').forEach(b=>b.onclick=async()=>{await CA.accept(CA.incoming.find(r=>r.id==b.dataset.ra));draw()});document.querySelectorAll('[data-rd]').forEach(b=>b.onclick=async()=>{await CA.decline(CA.incoming.find(r=>r.id==b.dataset.rd));draw()});
 const pb=$('#pidb');if(pb)pb.onclick=async()=>{try{const t=await CA.request($('#pid').value);MSG='✔ Request sent to '+(t.n||t.name)+'.'}catch(e){MSG=e.message}draw()};
 document.querySelectorAll('[data-cmp]').forEach(b=>b.onclick=()=>compare(b.dataset.cmp));
 document.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{location.href='arena.html?challenge='+encodeURIComponent(b.dataset.cc)});document.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{location.href='start.html?challenge='+encodeURIComponent(b.dataset.ch)})}
draw();cardCode().then(c=>{MYCODE=c;const t=$('#mc');if(t)t.value=c});

if(typeof CA!='undefined'){CA.on('friends',draw);CA.on('requests',draw);CA.on('auth',draw)}
if(typeof CLOUD!='undefined')CLOUD.init().then(()=>setTimeout(draw,50));
