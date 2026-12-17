/* Friends: add by short Player ID, see who is online, challenge them live, compare stats. No account or server needed. */
const $=s=>document.querySelector(s),esc=escH;let MSG='',ONL={};
const ID_RE=/^(MBA-)?[2-9A-HJ-NP-Z]{6}$/i,normId=v=>{v=String(v).trim().toUpperCase().replace(/\s+/g,'');const m=v.match(/MBA-?([2-9A-HJ-NP-Z]{6})/)||v.match(/^([2-9A-HJ-NP-Z]{6})$/);return m?'MBA-'+m[1]:null};
const favHTML=f=>(f||[]).slice(0,3).map(x=>`<div class="fav">${x.img?`<img src="${x.img}" alt="">`:`<span style="font-size:20px">⚔️</span>`}<div><b>${esc(x.n)}</b>${x.cu?' <span class="cu">CUSTOM</span>':''}<small>${x.p}× used${x.p?' · '+Math.round((x.w||0)/x.p*100)+'% wins':''}</small></div></div>`).join('')||'<small>No fights yet</small>';
function row(c,kind){const p=cardProf(c),r=pRec(p),H=h2h()[c.u],on=ONL[c.u];
 return `<div class="fr" data-u="${c.u}"><div class="frh">${pfpHTML(p,48)}<div class="frn"><b>${esc(c.n)}${kind=='f'?`<i class="dot ${on?'on':''}" data-dot="${c.u}"></i>`:''}</b><small>${r.w}W ${r.l}L · ${r.pct}%${H?` · vs you ${H.w}–${H.l}`:''}</small>${kind=='f'?`<small class="st" data-st="${c.u}">${on?'Online now':ONL[c.u]===false?'Offline':'Checking…'}</small>`:`<small>${c.u}</small>`}</div>
 ${kind=='f'?`<button class="p" data-ch="${c.u}" ${on?'':'data-off="1"'}>⚔ Challenge</button>`:kind=='q'?`<div class="qb"><button class="p" data-acc="${c.u}">✔ Accept</button><button data-dec="${c.u}">Decline</button></div>`:`<button class="p" data-ad="${c.u}">➕ Add</button>`}</div>
 <details><summary>More</summary><div class="favs">${favHTML(c.fav)}</div><div class="acts">${kind=='f'?`<button data-cmp="${c.u}">📊 Compare</button><button class="d" data-uf="${c.u}">Unfriend</button>`:''}<button class="d" data-bl="${c.u}">🚫 Block</button></div></details></div>`}
function draw(){const F=getFr(),R=store.get('recent',[]).filter(r=>!isFriend(r.u)&&!isBlocked(r.u)),B=getBl(),AM=store.get('frin',[]).filter(r=>!isFriend(r.u)&&!isBlocked(r.u)),OUT=store.get('frout',[]).filter(r=>!isFriend(r.u)&&!isBlocked(r.u)),me=getProf(),nOn=F.filter(f=>ONL[f.u]).length;
 $('#pg').innerHTML=`<h2 class="ft">👥 Friends <small>${nOn} online</small></h2>
<div class="idc"><div class="idt">${pfpHTML(me,52)}<div><b>${esc(me.name)}</b><small>YOUR PLAYER ID</small></div></div><div class="idv" id="myid">${myUid()}</div><div class="acts"><button class="p" id="cc">📋 Copy ID</button><button id="cs">📤 Share link</button></div></div>
 <div class="box"><h3>Add a friend</h3><div class="addr"><input type="text" id="ai" autocomplete="off" autocapitalize="characters" maxlength="14" placeholder="Friend ID, e.g. MBA-K7QM2X"><button class="p" id="aa">Add</button></div><div class="msg" id="msg">${esc(MSG)}</div><small>They get a request and must accept it. Ask for the ID shown on their Friends page.</small></div>
 ${AM.length?`<div class="box"><h3>Friend requests (${AM.length})</h3><div class="list">${AM.map(c=>row(c,'q')).join('')}</div></div>`:''}
 ${OUT.length?`<div class="box"><h3>Sent requests (${OUT.length})</h3>${OUT.map(o=>`<div class="hr"><div><b>${esc(o.n||'Player')}</b><small>${o.u} · ${o.got?'Delivered, waiting for them to accept':'Waiting for them to come online'}</small></div><div class="rt"><button class="chip" data-cx="${o.u}">Cancel</button></div></div>`).join('')}<small class="hint">Requests are delivered while both of you have the game open.</small></div>`:''}
 <div class="box"><h3>Friends (${F.length})</h3>${F.length?`<div class="list">${F.map(c=>row(c,'f')).join('')}</div>`:'<small>No friends yet. Share your ID or add theirs above.</small>'}<small class="hint">Challenges reach friends who have the game open.</small></div>
 ${R.length?`<div class="box"><h3>Recent opponents</h3><div class="list">${R.map(c=>row(c,'r')).join('')}</div></div>`:''}
 ${B.length?`<div class="box"><h3>Blocked (${B.length})</h3>${B.map(b=>`<div class="hr"><div><b>${esc(b.n)}</b><small>${b.u}</small></div><div class="rt"><button class="chip" data-ub="${b.u}">Unblock</button></div></div>`).join('')}</div>`:''}
 <div class="bar"><a class="btn" href="arena.html">⚔ Play</a><a class="btn alt" href="index.html">Menu</a></div>`;bind()}
const find=u=>getFr().find(f=>f.u==u)||store.get('recent',[]).find(f=>f.u==u)||store.get('frin',[]).find(f=>f.u==u);
function compare(u){const f=find(u);if(!f)return;const me=myCard(true),H=h2h()[u]||{w:0,l:0},mp=pRec({w:me.w,l:me.l}),fp=pRec({w:f.w,l:f.l});
 const row=(n,a,b,hi=1)=>{const x=parseFloat(a),y=parseFloat(b);return `<tr><td>${n}</td><td class="${hi&&x>y?'win':''}">${a}</td><td class="${hi&&y>x?'win':''}">${b}</td></tr>`};
 const fv=x=>x&&x[0]?`${x[0].img?`<img src="${x[0].img}" style="width:26px;height:26px;border-radius:6px;vertical-align:middle"> `:''}${esc(x[0].n)}${x[0].cu?' ✨':''}`:'—';
 const d=document.createElement('div');d.className='mod';d.innerHTML=`<div class="bx"><table class="cmp"><tr><th></th><th><div class="hd">${pfpHTML(getProf(),40)}You</div></th><th><div class="hd">${pfpHTML(cardProf(f),40)}${esc(f.n)}</div></th></tr>
 ${row('Wins',mp.w,fp.w)}${row('Losses',mp.l,fp.l,0)}${row('Win rate',mp.pct+'%',fp.pct+'%')}${row('Best streak',me.bs,f.bs||0)}${row('Matches',mp.t,fp.t,0)}
 <tr><td>Head to head</td><td class="${H.w>H.l?'win':''}">${H.w}</td><td class="${H.l>H.w?'win':''}">${H.l}</td></tr><tr><td>Favourite fighter</td><td>${fv(me.fav)}</td><td>${fv(f.fav)}</td></tr></table><div class="acts" style="justify-content:center;margin-top:10px"><button id="x">Close</button></div></div>`;
 document.body.appendChild(d);d.querySelector('#x').onclick=()=>d.remove();d.onclick=e=>{if(e.target==d)d.remove()}}
function chooseMode(u){const f=find(u),d=document.createElement('div');d.className='mod';d.innerHTML=`<div class="bx" style="text-align:center"><h3 style="margin:0 0 6px">Challenge ${esc(f.n)}</h3><small>Pick a mode. They get an invite instantly.</small><div class="acts" style="flex-direction:column;margin-top:12px"><button class="p" id="mc1">⚔️ Clash Arena (new combat)</button><button id="mc2">🎮 Classic modes</button><button id="mcx">Cancel</button></div></div>`;
 document.body.appendChild(d);d.querySelector('#mc1').onclick=()=>location.href='arena.html?challenge='+encodeURIComponent(u);d.querySelector('#mc2').onclick=()=>location.href='start.html?challenge='+encodeURIComponent(u);d.querySelector('#mcx').onclick=()=>d.remove()}
async function addById(raw){const id=normId(raw);if(!id)throw new Error('That does not look like a Player ID. It looks like MBA-K7QM2X.');if(id==myUid())throw new Error('That is your own ID!');if(isBlocked(id))throw new Error('You blocked this player. Unblock them first.');
 if(isFriend(id))return 'That player is already your friend.';
 const IN=store.get('frin',[]).find(x=>x.u==id);if(IN){acceptReq(id);return `✔ ${IN.n} added! They had already sent you a request.`}
 let out=store.get('frout',[]);if(!out.some(x=>x.u==id)){out.push({u:id,n:'Player '+id.slice(-4),at:Date.now()});store.set('frout',out)}
 const r=await Presence.sendTo(id,{t:'req',c:myCard(false)},6000);Presence.handleReply(id,r);
 if(r&&r.t=='acc')return `✔ ${r.c.n} is now your friend!`;if(r&&r.t=='dec')return 'They are not accepting requests from you.';
 if(r)return `📨 Request sent to ${r.c?r.c.n:id}. You become friends when they accept.`;
 return '📨 Request saved. They look offline. It is delivered when you both have the game open, and you become friends when they accept.'}
function acceptReq(u){const c=store.get('frin',[]).find(x=>x.u==u);if(!c)return;try{addFriend(c)}catch(e){}store.set('frin',store.get('frin',[]).filter(x=>x.u!=u));const m=store.get('frmsg',[]).filter(x=>x.u!=u);m.push({u,k:'acc'});store.set('frmsg',m);Presence.flush()}
function declineReq(u){store.set('frin',store.get('frin',[]).filter(x=>x.u!=u));const m=store.get('frmsg',[]).filter(x=>x.u!=u);m.push({u,k:'dec'});store.set('frmsg',m);Presence.flush()}
function bind(){const cp=async(t,btn,l)=>{try{await navigator.clipboard.writeText(t)}catch(x){prompt('Copy:',t)}btn.textContent='✔ Copied';setTimeout(()=>btn.textContent=l,1500)};
 $('#cc').onclick=e=>cp(myUid(),e.target,'📋 Copy ID');
 $('#cs').onclick=async e=>{const link=new URL('friends.html?add='+myUid(),location.href).href,t=`Add me in Multiversal Battle Arena! My ID: ${myUid()}\n${link}`;if(navigator.share){try{await navigator.share({title:'Add me',text:t})}catch(x){}}else cp(t,e.target,'📤 Share link')};
 const go=async()=>{const v=$('#ai').value;if(!v.trim())return;$('#aa').disabled=true;$('#msg').textContent='Looking for them…';try{MSG=await addById(v)}catch(e){MSG=e.message||'Something went wrong.'}draw();ping()};
 $('#aa').onclick=go;$('#ai').onkeydown=e=>{if(e.key=='Enter')go()};
 document.querySelectorAll('[data-ad]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{MSG=await addById(b.dataset.ad)}catch(e){MSG=e.message}draw();ping()});
 document.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>{const c=find(b.dataset.acc);acceptReq(b.dataset.acc);MSG='✔ '+(c?c.n:'Player')+' is now your friend.';draw();ping()});
 document.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>{declineReq(b.dataset.dec);MSG='Request declined.';draw()});
 document.querySelectorAll('[data-cx]').forEach(b=>b.onclick=()=>{store.set('frout',store.get('frout',[]).filter(x=>x.u!=b.dataset.cx));draw()});
 document.querySelectorAll('[data-uf]').forEach(b=>b.onclick=()=>{if(confirm('Remove this friend?')){unfriend(b.dataset.uf);draw()}});
 document.querySelectorAll('[data-bl]').forEach(b=>b.onclick=()=>{const c=find(b.dataset.bl);if(confirm('Block '+c.n+'? They are removed from your lists and cannot invite you or join your rooms.')){blockUser(c.u,c.n);draw()}});
 document.querySelectorAll('[data-ub]').forEach(b=>b.onclick=()=>{unblock(b.dataset.ub);draw()});
 document.querySelectorAll('[data-cmp]').forEach(b=>b.onclick=()=>compare(b.dataset.cmp));
 document.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{if(b.dataset.off&&!confirm('This friend looks offline, so they will not get the invite. Open a room anyway?'))return;chooseMode(b.dataset.ch)})}
/* online status: ping every friend, update dots in place */
let PINGING=0;async function ping(){if(PINGING)return;PINGING=1;const F=getFr();await Promise.all(F.map(async f=>{const card=await Presence.ping(f.u,5000);ONL[f.u]=!!card;if(card){card.u=f.u;card.added=f.added;const l=getFr(),i=l.findIndex(x=>x.u==f.u);if(i>=0){card.seen=Date.now();l[i]=card;setFr(l)}}
  document.querySelectorAll(`[data-dot="${f.u}"]`).forEach(e=>e.classList.toggle('on',!!card));document.querySelectorAll(`[data-st="${f.u}"]`).forEach(e=>e.textContent=card?'Online now':'Offline');
  const b=document.querySelector(`[data-ch="${f.u}"]`);if(b){if(card)b.removeAttribute('data-off');else b.dataset.off=1}}));
 const h=document.querySelector('.ft small');if(h)h.textContent=getFr().filter(f=>ONL[f.u]).length+' online';PINGING=0}
window.onFrChange=()=>{if(document.activeElement&&document.activeElement.id=='ai')return;draw()};draw();ping();setInterval(ping,30000);
try{const a=new URLSearchParams(location.search).get('add');if(a){history.replaceState(null,'',location.pathname);const id=normId(a);if(id&&id!=myUid()&&!isFriend(id)&&confirm('Send a friend request to '+id+'?')){addById(id).then(m=>{MSG=m;draw();ping()}).catch(e=>{MSG=e.message;draw()})}}}catch(e){}
