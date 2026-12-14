const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let MYCODE='',MSG='';
const favHTML=f=>(f||[]).slice(0,3).map(x=>`<div class="fav">${x.img?`<img src="${x.img}" alt="">`:`<span style="font-size:20px">⚔️</span>`}<div><b>${esc(x.n)}</b>${x.cu?' <span class="cu">CUSTOM</span>':''}<small>${x.p}× used${x.p?' · '+Math.round((x.w||0)/x.p*100)+'% wins':''}</small></div></div>`).join('')||'<small>No fights yet</small>';
function card(c,kind){const p=cardProf(c),r=pRec(p),H=h2h()[c.u],on=c.seen&&Date.now()-c.seen<150000&&c.cloud;
 return `<div class="fr"><div class="frh">${pfpHTML(p,44)}<div class="frn"><b>${esc(c.n)}${c.cloud?`<i class="dot ${on?'on':''}"></i>`:''}</b><small>${r.w}W ${r.l}L · ${r.pct}%${H?` · vs you ${H.w}–${H.l}`:''}</small></div>
 ${kind=='f'?`<button class="p" data-cc="${c.u}">⚔ Duel</button>`:`<button class="p" data-ad="${c.u}">➕ Add</button>`}</div>
 <details><summary>More</summary><div class="favs">${favHTML(c.fav)}</div><div class="acts">${kind=='f'?`<button data-ch="${c.u}">Classic duel</button><button data-cmp="${c.u}">📊 Compare</button><button class="d" data-uf="${c.u}">Unfriend</button>`:''}<button class="d" data-bl="${c.u}">🚫 Block</button></div></details></div>`}
const CL=()=>typeof CA!='undefined'&&CA.active();
function draw(){const F=getFr(),R=store.get('recent',[]).filter(r=>!isFriend(r.u)&&!isBlocked(r.u)),B=getBl();
 $('#pg').innerHTML=`<h2 style="text-align:center;font-size:30px">👥 Friends</h2>
<div class="idc"><small>YOUR PLAYER ID</small><b id="myid">${myUid()}</b><div class="acts"><button class="p" id="cc">📋 Copy ID</button><button id="cs">📤 Share</button></div></div>
 <div class="box"><h3>Add a friend</h3><div class="addr"><input type="text" id="ai" autocomplete="off" autocapitalize="characters" placeholder="Friend ID  (MBA-XXXXXX)"><button class="p" id="aa">Add</button></div>${CL()?'':'<small>☁️ <a href="#" id="si">Sign in</a> to add by ID and get live challenges. Without it, use the offline code below.</small>'}<div class="msg" id="msg">${esc(MSG)}</div>
 <details class="off"><summary>Offline code (no sign-in)</summary><small>Send this to a friend. They can paste it in the box above.</small><textarea class="code" id="mc" rows="2" readonly>${MYCODE||'Making your code…'}</textarea><div class="acts"><button id="cc2">📋 Copy code</button></div></details></div>
 ${CL()&&CA.incoming.length?`<div class="box"><h3>Friend requests (${CA.incoming.length})</h3>${CA.incoming.map(r=>`<div class="hr"><div><b>${esc((r.fromCard||{}).n||'Player')}</b><small>${esc((r.fromCard||{}).code||'')}</small></div><div class="rt"><button class="chip" data-ra="${r.id}">Accept</button> <button class="chip" data-rd="${r.id}">Decline</button></div></div>`).join('')}</div>`:''}
 <div class="box"><h3>Friends (${F.length})</h3>${F.length?`<div class="list">${F.map(c=>card(c,'f')).join('')}</div>`:'<small>No friends yet. Share your ID or add theirs above.</small>'}</div>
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
const cp=async(t,btn)=>{try{await navigator.clipboard.writeText(t)}catch(x){prompt('Copy:',t)}btn.textContent='✔ Copied'};
 $('#cc').onclick=e=>cp(myUid(),e.target);$('#cc2').onclick=e=>cp(MYCODE,e.target);
 $('#cs').onclick=async()=>{const t=`Add me in Multiversal Battle Arena! My ID: ${myUid()}\n${location.href.replace(/[^\/]*$/,'')}friends.html`;if(navigator.share){try{await navigator.share({title:'Add me',text:t})}catch(e){}}else cp(t,$('#cs'))};
 if($('#si'))$('#si').onclick=e=>{e.preventDefault();const b=document.querySelector('#pbtn');b&&b.click()};
 $('#aa').onclick=async()=>{const v=$('#ai').value.trim();if(!v)return;try{if(/^(MBA-)?[A-Z0-9]{6}$/i.test(v)&&!/^F1-/.test(v)){if(!CL())throw new Error('Sign in to add by ID, or paste an offline code.');const id=/^MBA-/i.test(v)?v:'MBA-'+v,t=await CA.request(id.toUpperCase());MSG='✔ Request sent to '+(t.n||t.name)+'.'}else{const c=await readCard(v.match(/F1-[A-Za-z0-9_-]+/)?.[0]||v);const n=addFriend(c);MSG=n?`✔ ${c.n} added!`:`✔ ${c.n} updated.`}}catch(e){MSG=e.message||'That does not look right.'}draw()};
 document.querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>{const c=find(b.dataset.ad);try{addFriend(c);MSG='✔ Friend added!'}catch(e){MSG=e.message}draw()});
 document.querySelectorAll('[data-uf]').forEach(b=>b.onclick=async()=>{const c=find(b.dataset.uf);if(confirm('Remove this friend?')){if(c.cuid&&CL())await CA.unfriend(c.cuid);else unfriend(c.u);draw()}});
 document.querySelectorAll('[data-bl]').forEach(b=>b.onclick=async()=>{const c=find(b.dataset.bl);if(confirm('Block '+c.n+'? They are removed from your lists and cannot invite you or join your rooms.')){if(CL())await CA.block(c.u,c.cuid,c.n);else blockUser(c.u,c.n);draw()}});
 document.querySelectorAll('[data-ub]').forEach(b=>b.onclick=async()=>{const x=getBl().find(y=>y.u==b.dataset.ub);if(x&&x.cuid&&CL())await CA.unblock(x.cuid);else unblock(b.dataset.ub);draw()});
 document.querySelectorAll('[data-ra]').forEach(b=>b.onclick=async()=>{await CA.accept(CA.incoming.find(r=>r.id==b.dataset.ra));draw()});document.querySelectorAll('[data-rd]').forEach(b=>b.onclick=async()=>{await CA.decline(CA.incoming.find(r=>r.id==b.dataset.rd));draw()});
 document.querySelectorAll('[data-cmp]').forEach(b=>b.onclick=()=>compare(b.dataset.cmp));
 document.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{location.href='arena.html?challenge='+encodeURIComponent(b.dataset.cc)});document.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{location.href='start.html?challenge='+encodeURIComponent(b.dataset.ch)})}
draw();cardCode().then(c=>{MYCODE=c;const t=$('#mc');if(t)t.value=c});

if(typeof CA!='undefined'){CA.on('friends',draw);CA.on('requests',draw);CA.on('auth',draw)}
if(typeof CLOUD!='undefined')CLOUD.init().then(()=>setTimeout(draw,50));
