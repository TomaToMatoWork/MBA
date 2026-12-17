/* ===== net.js: online play with short room codes + friend presence. Uses PeerJS (free public broker, no account needed).
   Change the broker by setting window.MBA_NET={host,port,path,secure} before this file loads. ===== */
const NETCFG=Object.assign({host:'0.peerjs.com',port:443,path:'/',secure:true,debug:0},window.MBA_NET||{});
const NETICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]};
const RC_A='23456789ABCDEFGHJKMNPQRSTUVWXYZ',mkRoomCode=()=>Array.from({length:5},()=>RC_A[Math.floor(Math.random()*RC_A.length)]).join('');
const PFX={clash:'mba1-k-',classic:'mba1-c-',user:'mba1-u-'};
const rtcOk=()=>typeof RTCPeerConnection!='undefined'&&typeof Peer!='undefined';
const escH=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function openPeer(id,ms){return new Promise((res,rej)=>{let p;try{p=id?new Peer(id,{...NETCFG,config:NETICE}):new Peer({...NETCFG,config:NETICE})}catch(e){return rej(e)}
 const t=setTimeout(()=>{try{p.destroy()}catch(e){}rej(Object.assign(new Error('Could not reach the matchmaking server. Check your internet and try again.'),{type:'timeout'}))},ms||12000);
 p.on('open',()=>{clearTimeout(t);res(p)});p.on('error',e=>{clearTimeout(t);rej(e)})})}
/* same interface the game code already uses (send/wait/next/h/onopen/ondead/close), now over a PeerJS connection */
function mkPeerNet(isHost){let dc=null,ch={},hb=null,peer=null;
 const net={isHost,pc:null,q:[],wq:[],got:{},wt:{},h:{},peer:null,open:false,closed:false,last:Date.now(),seed:0,
  send(o){if(!dc||!dc.open)return;const s=JSON.stringify(o);if(s.length<14000)return dc.send(s);const id=Math.random().toString(36).slice(2),n=Math.ceil(s.length/12000);for(let i=0;i<n;i++)dc.send(JSON.stringify({t:'~c',id,i,n,d:s.slice(i*12000,(i+1)*12000)}))},
  next(){return new Promise(r=>{if(net.closed)return r(null);if(net.q.length)r(net.q.shift());else net.wq.push(r)})},
  wait(t){return new Promise(r=>{if(net.closed)return r(null);const g=net.got[t];if(g&&g.length)r(g.shift());else(net.wt[t]=net.wt[t]||[]).push(r)})},
  drain(){net.wq.splice(0).forEach(r=>r(null));Object.values(net.wt).forEach(a=>a.splice(0).forEach(r=>r(null)))},
  dead(){if(net.closed)return;net.closed=true;net.open=false;clearInterval(hb);net.drain();net.ondead&&net.ondead()},
  close(){net.closed=true;clearInterval(hb);try{dc&&dc.close()}catch(e){}try{peer&&peer.destroy()}catch(e){}net.drain()},
  recv(d){net.last=Date.now();let m;try{m=JSON.parse(d)}catch(e){return}
   if(m.t=='~c'){const c=ch[m.id]=ch[m.id]||{p:[],n:0};c.p[m.i]=m.d;if(++c.n>=m.n){delete ch[m.id];return net.recv(c.p.join(''))}return}
   if(m.t=='~p')return;
   if(m.t=='a'){const a=m.a;if(net.wq.length)net.wq.shift()(a);else net.q.push(a);return}
   if(net.h[m.t])return net.h[m.t](m);
   if(net.wt[m.t]&&net.wt[m.t].length)return net.wt[m.t].shift()(m);(net.got[m.t]=net.got[m.t]||[]).push(m)},
  attach(conn,pr){dc=conn;peer=pr||peer;const opened=()=>{net.open=true;net.last=Date.now();hb=setInterval(()=>{net.send({t:'~p'});if(Date.now()-net.last>25000)net.dead()},4000);net.onopen&&net.onopen()};
   conn.on('data',d=>net.recv(typeof d=='string'?d:String(d)));conn.on('close',()=>net.dead());conn.on('error',()=>net.dead());
   if(conn.open)opened();else conn.on('open',opened)}};
 return net}
const Room={
 link(mode,code){return new URL((mode=='clash'?'arena.html':'start.html')+'?room='+code,location.href).href},
 /* host: opens a room and waits for ONE guest. Returns {code,net}. */
 async host(mode){if(!rtcOk())throw new Error('Online play needs a newer browser.');let peer=null,code;
  for(let i=0;i<5&&!peer;i++){code=mkRoomCode();try{peer=await openPeer(PFX[mode]+code)}catch(e){if(e.type!='unavailable-id')throw e}}
  if(!peer)throw new Error('Could not make a room. Try again.');
  const net=mkPeerNet(true);net.code=code;net._peer=peer;
  peer.on('connection',conn=>{if(net._conn){conn.on('open',()=>{try{conn.send(JSON.stringify({t:'bye'}))}catch(e){}setTimeout(()=>conn.close(),400)});return}net._conn=conn;net.attach(conn,peer)});
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
  return{code,net}},
 /* guest: resolves with a connected net. */
 async join(mode,code){if(!rtcOk())throw new Error('Online play needs a newer browser.');code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!=5)throw new Error('Room codes have 5 letters or numbers.');
  const peer=await openPeer();const net=mkPeerNet(false);
  return new Promise((res,rej)=>{let done=0;const fail=m=>{if(done)return;done=1;clearTimeout(t);try{peer.destroy()}catch(e){}rej(new Error(m))};
   const t=setTimeout(()=>fail('The room did not answer. Check the code and try again.'),15000);
   peer.on('error',e=>fail(e.type=='peer-unavailable'?'No open room with that code in this mode.':'Connection problem. Please try again.'));
   const conn=peer.connect(PFX[mode]+code,{serialization:'raw',reliable:true});net.attach(conn,peer);
   conn.on('open',()=>{if(done)return;done=1;clearTimeout(t);res(net)})})},
 /* pull a 5-letter code out of pasted text or a link */
 parse(raw){raw=String(raw||'');const m=raw.match(/[?&]room=([A-Za-z0-9]{5})/);if(m)return m[1].toUpperCase();const w=raw.toUpperCase().replace(/[^A-Z0-9]/g,'');return w.length==5?w:w.length>5?(w.match(/[A-HJ-NP-Z2-9]{5}/)||[''])[0]:w},
 hostHTML(code,mode){return`<div class="rmbox big"><small>ROOM CODE</small><b id="rcode">${code}</b><div class="rmact"><button class="btn alt" id="rcp">📋 Copy code</button><button class="btn alt" id="rsh">📤 Share link</button></div><small>Your friend opens the game, taps <i>Join</i> and types this code, or just opens your link.</small></div><div id="rfr"></div><p class="lbp" id="lst">⏳ Waiting for a player to join…</p>`},
 wireHost(code,mode){const link=Room.link(mode,code),txt=`⚔️ ${getProf().name} challenges you in Multiversal Battle Arena!\nRoom code: ${code}\nTap to join: ${link}`;
  const cp=async(t,b,l)=>{try{await navigator.clipboard.writeText(t)}catch(e){prompt('Copy:',t)}b.textContent='✔ Copied';setTimeout(()=>b.textContent=l,1500)};
  const c=document.getElementById('rcp'),s=document.getElementById('rsh');if(c)c.onclick=()=>cp(code,c,'📋 Copy code');
  if(s)s.onclick=async()=>{if(navigator.share){try{return await navigator.share({title:'Multiversal Battle Arena',text:txt})}catch(e){if(e&&e.name=='AbortError')return}}cp(txt,s,'📤 Share link')};
  Room.friendList(code,mode)},
 /* quick-invite online friends */
 async friendList(code,mode,pre){const box=document.getElementById('rfr');if(!box)return;const F=getFr();if(!F.length)return;
  box.innerHTML=`<div class="rfh">Invite a friend</div><div class="rfl">${F.map(f=>`<div class="rfi" data-u="${f.u}"><span>${escH(f.n)}</span><i class="dot"></i><button class="chp" disabled>…</button></div>`).join('')}</div>`;
  const st=m=>{const e=document.getElementById('lst');if(e)e.textContent=m};
  box.querySelectorAll('.rfi').forEach(async row=>{const u=row.dataset.u,b=row.querySelector('button'),on=await Presence.ping(u);row.querySelector('.dot').className='dot'+(on?' on':'');b.disabled=!on;b.textContent=on?'Invite':'Offline';
   b.onclick=()=>{b.disabled=true;b.textContent='Sent…';Presence.invite(u,code,mode,r=>{st(r=='declined'?'They declined the challenge.':r=='busy'?'They are in a match right now.':r=='offline'?'They went offline.':'They cannot join.');b.textContent='Invite';b.disabled=false});st('📨 Invite sent to '+(F.find(f=>f.u==u)||{}).n+'. Waiting…')};
   if(pre&&pre==u&&on)b.click()})},
 joinHTML(pre){return`<div class="lbstep">Type the 5-letter room code, or paste the invite link:</div><input id="rin" class="rin" type="text" maxlength="80" autocomplete="off" autocapitalize="characters" placeholder="ABCDE" value="${pre||''}"><button class="btn" id="lgo">Join room</button><p class="lbp" id="lst"></p>`}};
/* ---------- presence: lets friends see you are online and challenge you ---------- */
const Presence={peer:null,cli:null,
 id(u){return PFX.user+String(u).replace(/^MBA-/i,'').toUpperCase()},
 async start(){if(this.peer||!rtcOk()||window.MBA_NO_PRESENCE)return;try{const p=await openPeer(this.id(myUid()),9000);this.peer=p;p.on('connection',c=>this.serve(c));p.on('disconnected',()=>{try{p.reconnect()}catch(e){}});p.on('error',()=>{});setTimeout(()=>this.flush(),1500);setInterval(()=>this.flush(),45000)}catch(e){this.peer=null}},
 serve(conn){conn.on('data',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}const send=o=>{try{conn.send(JSON.stringify(o))}catch(e){}};
  if(m.t=='ping'){send({t:'pong',c:myCard(false)});if(m.c&&m.c.u&&!isBlocked(m.c.u))this.seen(m.c)}
  else if(m.t=='req'&&m.c&&m.c.u){const c=m.c;if(isBlocked(c.u))return send({t:'dec'});const out=store.get('frout',[]);
   if(isFriend(c.u)||out.some(x=>x.u==c.u)){try{addFriend(c)}catch(e){}store.set('frout',out.filter(x=>x.u!=c.u));window.onFrChange&&window.onFrChange();return send({t:'acc',c:myCard(false)})}
   const I=store.get('frin',[]);if(!I.some(x=>x.u==c.u)){I.unshift({...c,at:Date.now()});store.set('frin',I.slice(0,30));this.toast(`👥 <b>${escH(c.n)}</b> sent you a friend request.`,'friends.html');window.onFrChange&&window.onFrChange()}
   send({t:'got',c:myCard(false)})}
  else if(m.t=='acc'&&m.c&&m.c.u){const out=store.get('frout',[]);if(out.some(x=>x.u==m.c.u))this.handleReply(m.c.u,m);send({t:'ok'})}
  else if(m.t=='dec'&&m.u){this.handleReply(m.u,m);send({t:'ok'})}
  else if(m.t=='inv'&&m.c&&m.room){if(isBlocked(m.c.u))return send({t:'no',r:'blocked'});if(window.NET&&!NET.closed)return send({t:'no',r:'busy'});this.askInvite(conn,m)}})},
 seen(c){const l=getFr(),i=l.findIndex(f=>f.u==c.u);if(i>=0){c.added=l[i].added;c.seen=Date.now();l[i]=c;setFr(l)}},
 toast(html,href){const d=document.createElement('div');d.className='ptoast';d.innerHTML=html+(href?` <a href="${href}">Open</a>`:'');document.body.appendChild(d);setTimeout(()=>d.remove(),7000)},
 askInvite(conn,m){document.getElementById('pinv')?.remove();const fr=isFriend(m.c.u),d=document.createElement('div');d.id='pinv';
  d.innerHTML=`<div class="bx"><div style="font-size:46px">⚔️</div><b>${escH(m.c.n)}</b>${fr?' <small>(friend)</small>':''}<p>challenges you to a ${m.mode=='clash'?'Clash Arena':'Classic'} match!</p><div class="acts"><button class="p" id="pya">✔ Accept</button><button id="pyn">Decline</button></div></div>`;
  document.body.appendChild(d);const send=o=>{try{conn.send(JSON.stringify(o))}catch(e){}};
  document.getElementById('pya').onclick=()=>{send({t:'yes'});location.href=(m.mode=='clash'?'arena.html':'start.html')+'?room='+encodeURIComponent(m.room)};
  document.getElementById('pyn').onclick=()=>{send({t:'no',r:'declined'});d.remove()};setTimeout(()=>d.remove(),60000)},
 async client(){if(this.cli&&!this.cli.destroyed)return this.cli;this.cli=await openPeer(null,9000);this.cli.on('error',()=>{});return this.cli},
 /* is this friend online? resolves with their card or null */
 async ping(u,ms){try{const p=await this.client();return await new Promise(res=>{const t=setTimeout(()=>{try{c.close()}catch(e){}res(null)},ms||5000),c=p.connect(this.id(u),{serialization:'raw',reliable:true});
   c.on('open',()=>c.send(JSON.stringify({t:'ping',c:myCard(false)})));c.on('data',raw=>{try{const m=JSON.parse(raw);if(m.t=='pong'){clearTimeout(t);setTimeout(()=>{try{c.close()}catch(e){}},200);res(m.c)}}catch(e){}});c.on('error',()=>{clearTimeout(t);res(null)});
   const onE=e=>{if(e.type=='peer-unavailable'&&String(e.message).includes(this.id(u))){clearTimeout(t);res(null)}};p.on('error',onE)})}catch(e){return null}},
 async invite(u,room,mode,cb){try{const p=await this.client();const c=p.connect(this.id(u),{serialization:'raw',reliable:true});let got=0;
   const t=setTimeout(()=>{if(!got){cb('offline')}},6000);c.on('open',()=>{clearTimeout(t);c.send(JSON.stringify({t:'inv',room,mode,c:myCard(false)}))});
   c.on('data',raw=>{try{const m=JSON.parse(raw);if(m.t=='no'){got=1;cb(m.r||'declined')}}catch(e){}});c.on('error',()=>{if(!got)cb('offline')});
   p.on('error',e=>{if(e.type=='peer-unavailable'&&!got){got=1;clearTimeout(t);cb('offline')}})}catch(e){cb('offline')}},
 /* friend requests: saved on both devices, delivered whenever both players have the game open */
 async sendTo(u,msg,ms){try{const p=await this.client();return await new Promise(res=>{let done=0;const fin=v=>{if(done)return;done=1;clearTimeout(t);try{c.close()}catch(e){}try{p.off('error',onE)}catch(e){}res(v)};const t=setTimeout(()=>fin(null),ms||6000),c=p.connect(this.id(u),{serialization:'raw',reliable:true});c.on('open',()=>c.send(JSON.stringify(msg)));c.on('data',raw=>{try{fin(JSON.parse(raw))}catch(e){}});c.on('error',()=>fin(null));const onE=e=>{if(e.type=='peer-unavailable'&&String(e.message).includes(this.id(u)))fin(null)};p.on('error',onE)})}catch(e){return null}},
 handleReply(u,r){if(!r)return;let out=store.get('frout',[]);
  if(r.t=='acc'&&r.c){try{addFriend({...r.c,u})}catch(e){}out=out.filter(x=>x.u!=u);this.toast(`✅ <b>${escH(r.c.n)}</b> accepted your friend request!`,'friends.html')}
  else if(r.t=='dec')out=out.filter(x=>x.u!=u);
  else if(r.t=='got'){const e=out.find(x=>x.u==u);if(e){e.got=1;if(r.c){e.n=r.c.n;e.card=r.c}}}
  store.set('frout',out);window.onFrChange&&window.onFrChange()},
 async flush(){if(this._fl)return;this._fl=1;try{
  await Promise.all(store.get('frout',[]).filter(x=>!x.got).map(async x=>this.handleReply(x.u,await this.sendTo(x.u,{t:'req',c:myCard(false)}))));
  await Promise.all(store.get('frmsg',[]).map(async x=>{const r=await this.sendTo(x.u,x.k=='acc'?{t:'acc',c:myCard(false)}:{t:'dec',u:myUid()});if(r)store.set('frmsg',store.get('frmsg',[]).filter(y=>!(y.u==x.u&&y.k==x.k)))}))
 }finally{this._fl=0}}};
if(typeof document!='undefined'){const css=document.createElement('style');css.textContent=`#pinv{position:fixed;inset:0;z-index:300;background:#000b;display:grid;place-items:center;padding:16px}#pinv .bx{background:linear-gradient(#1a1f3d,#0f1226);border:2px solid #35e0ff;border-radius:18px;padding:22px;text-align:center;color:#fff;max-width:330px;box-shadow:0 0 30px #35e0ff55}#pinv b{font-size:22px}#pinv p{margin:8px 0 14px}#pinv .acts{display:flex;gap:10px;justify-content:center}#pinv button{font:inherit;font-weight:800;padding:10px 18px;border-radius:12px;border:0;cursor:pointer}#pinv .p{background:linear-gradient(#ffb347,#ff7b00);color:#201000}
.ptoast{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:250;background:#12142aee;color:#fff;border:1px solid #35e0ff;border-radius:12px;padding:10px 16px;font-size:14px;box-shadow:0 6px 20px #000a}.ptoast a{color:#ffb347;font-weight:800}`;document.head.appendChild(css);
 const go=()=>{try{myUid();Presence.start()}catch(e){}};if(document.readyState=='complete')setTimeout(go,400);else addEventListener('load',()=>setTimeout(go,400))}

/* ===== in-match chat: text, emojis, quick phrases and meme stickers (online matches only) ===== */
const Chat=(()=>{const MEMES=[['😎','EZ'],['🫡','GG'],['💀','SKILL ISSUE'],['🤡','CLOWN MOMENT'],['🗿','NO REACTION'],['😭','NOT LIKE THIS'],['🔥','COOKED'],['🧠','BIG BRAIN'],['🐸','COPIUM'],['👀','SUS'],['🥶','COLD'],['🙏','PLS MISS'],['🏳️','I SURRENDER'],['🍿','POPCORN TIME'],['💤','BORING'],['🫠','IT IS OVER'],['🦆','QUACK'],['📉','STONKS DOWN'],['📈','STONKS'],['🐐','GOAT']],
 EMOJI='😀😂🤣😎🤩😍😮😱😭😤😡🥶🤯🤔😏🙄😴🤝👏🙌💪👍👎🔥💥⚡❄️🌟💀👻🎉🏆❤️💔🍀🎯🛡️⚔️🐉'.match(/\p{Extended_Pictographic}️?/gu),
 PHRASE=['Good luck! 🍀','GG!','Nice move!','Oops 😅','Rematch?','Wow!','One more!','Thanks!','Too slow 😏','Respect 🫡'],
 BAD=/\b(fuck\w*|shit\w*|bitch\w*|nigg\w*|cunt|rape\w*|kys)\b/gi;
 let net=null,open=false,unread=0,last=0,log=[],off=false,root,tab='txt';try{off=localStorage.getItem('mba_chat_off')=='1'}catch(e){}
 const clean=s=>String(s).slice(0,90).replace(BAD,m=>'*'.repeat(m.length));
 const css=`#chb{position:fixed;right:10px;top:calc(env(safe-area-inset-top,0px) + 56px);z-index:140;width:46px;height:46px;border-radius:50%;border:2px solid #35e0ff;background:#10142cdd;color:#fff;font-size:21px;cursor:pointer;box-shadow:0 0 14px #35e0ff66}
#chb i{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#ff3b6b;font:700 11px/18px sans-serif;font-style:normal;text-align:center;display:none}
#chp{position:fixed;left:0;right:0;bottom:0;z-index:150;max-height:62vh;background:linear-gradient(#171b3a,#0d1026);border-top:2px solid #35e0ff;border-radius:18px 18px 0 0;padding:10px 12px 14px;color:#fff;display:none;flex-direction:column;gap:8px;box-shadow:0 -10px 30px #000a}
#chp.on{display:flex}#chp .hd{display:flex;justify-content:space-between;align-items:center;font-weight:800}#chp .hd button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}
#chl{flex:1;min-height:70px;max-height:20vh;overflow:auto;display:flex;flex-direction:column;gap:5px;font-size:14px}#chl .m{max-width:85%;padding:6px 10px;border-radius:12px;background:#ffffff14;align-self:flex-start;word-break:break-word}#chl .m.me{align-self:flex-end;background:#35e0ff33}#chl .m b{font-size:11px;opacity:.7;display:block}
#chl .m.st{background:none;padding:0}.stk{display:inline-flex;flex-direction:column;align-items:center;gap:2px;padding:8px 14px;border-radius:14px;background:linear-gradient(135deg,#ff5ec4,#7c5cff);border:2px solid #fff;box-shadow:0 4px 12px #0008}
.stk em{font-style:normal;font-size:44px;line-height:1}.stk strong{font:900 15px Impact,'Arial Black',sans-serif;letter-spacing:1px;text-shadow:2px 2px 0 #000,-1px -1px 0 #000;text-transform:uppercase;color:#fff;text-align:center}
#chp .tabs{display:flex;gap:6px}#chp .tabs button{flex:1;padding:8px;border-radius:10px;border:1px solid #fff3;background:#ffffff0f;color:#fff;font-weight:800;cursor:pointer}#chp .tabs .on{background:#35e0ff;color:#06101a}
#chg{display:grid;gap:6px;overflow:auto;max-height:24vh}#chg.e{grid-template-columns:repeat(8,1fr)}#chg.e button{font-size:24px;background:none;border:0;cursor:pointer;padding:4px}#chg.m{grid-template-columns:repeat(2,1fr)}#chg.m button,#chg.p button{background:none;border:0;padding:0;cursor:pointer}#chg.p{grid-template-columns:repeat(2,1fr)}#chg.p button{background:#ffffff12;border-radius:12px;padding:10px;color:#fff;font-weight:700}
#chr{display:flex;gap:6px}#chr input{flex:1;min-width:0;font-size:16px;padding:9px 12px;border-radius:12px}#chr button{padding:0 16px;border-radius:12px;border:0;background:linear-gradient(#ffb347,#ff7b00);font-weight:800;cursor:pointer}
#chpop{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 8px);z-index:160;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;width:min(92vw,380px)}
#chpop .m{background:#10142cee;border:1px solid #35e0ff;border-radius:14px;padding:7px 12px;color:#fff;font-size:15px;animation:chin .25s,chout .4s 3.6s forwards;box-shadow:0 6px 18px #000a;max-width:100%;word-break:break-word}#chpop .m b{color:#7dd8ff;font-size:12px;display:block}
@keyframes chin{from{transform:translateY(-14px) scale(.9);opacity:0}}@keyframes chout{to{opacity:0;transform:translateY(-8px)}}`;
 const stk=(e,t)=>`<div class="stk"><em>${e}</em><strong>${escH(t)}</strong></div>`;
 const body=(k,v)=>k=='meme'?(()=>{const m=MEMES[+v];return m?stk(m[0],m[1]):''})():k=='emo'?`<span style="font-size:30px">${escH(v)}</span>`:escH(clean(v));
 function show(m,me){const w=m.k=='meme'?'':'';log.push({m,me});const l=document.getElementById('chl');if(l){const d=document.createElement('div');d.className='m'+(me?' me':'')+(m.k=='meme'?' st':'');d.innerHTML=`<b>${me?'You':escH(m.n||'Opponent')}</b>${body(m.k,m.v)}`;l.appendChild(d);l.scrollTop=1e9}
  if(!me&&off)return;const pop=document.getElementById('chpop');if(pop){const d=document.createElement('div');d.className='m';d.innerHTML=`<b>${me?'You':escH(m.n||'Opponent')}</b>${body(m.k,m.v)}`;pop.appendChild(d);setTimeout(()=>d.remove(),4100);while(pop.children.length>3)pop.firstChild.remove()}
  if(!me&&!open){unread++;const b=document.querySelector('#chb i');if(b){b.textContent=unread;b.style.display='block'}}}
 function send(k,v){if(!net||net.closed||Date.now()-last<700)return;last=Date.now();const m={t:'chat',k,v:k=='txt'?clean(v):v,n:getProf().name};net.send(m);show(m,1)}
 function grid(){const g=document.getElementById('chg');g.className=tab=='emo'?'e':tab=='meme'?'m':'p';g.style.display=tab=='txt'?'none':'grid';
  g.innerHTML=tab=='emo'?EMOJI.map(e=>`<button data-v="${e}">${e}</button>`).join(''):tab=='meme'?MEMES.map((m,i)=>`<button data-v="${i}">${stk(m[0],m[1])}</button>`).join(''):PHRASE.map(p=>`<button data-v="${escH(p)}">${escH(p)}</button>`).join('');
  g.querySelectorAll('button').forEach(b=>b.onclick=()=>send(tab=='emo'?'emo':tab=='meme'?'meme':'txt',tab=='meme'?+b.dataset.v:b.dataset.v));
  document.querySelectorAll('#chp .tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t==tab))}
 function build(){if(root)return;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);root=document.createElement('div');
  root.innerHTML=`<button id="chb" aria-label="Chat">💬<i></i></button><div id="chpop"></div><div id="chp"><div class="hd"><span>💬 Match chat</span><span><button id="chm" title="Hide opponent messages">${off?'🔕':'🔔'}</button><button id="chx">✕</button></span></div><div id="chl"></div><div class="tabs"><button data-t="txt">Phrases</button><button data-t="emo">😀 Emoji</button><button data-t="meme">🗿 Memes</button></div><div id="chg"></div><div id="chr"><input id="chi" maxlength="90" placeholder="Type a message…" autocomplete="off"><button id="chs">Send</button></div></div>`;document.body.appendChild(root);
  const P=document.getElementById('chp');document.getElementById('chb').onclick=()=>{open=!open;P.classList.toggle('on',open);unread=0;const i=document.querySelector('#chb i');i.style.display='none';if(open){grid();document.getElementById('chl').scrollTop=1e9}};
  document.getElementById('chx').onclick=()=>{open=false;P.classList.remove('on')};
  document.getElementById('chm').onclick=e=>{off=!off;try{localStorage.setItem('mba_chat_off',off?'1':'0')}catch(x){}e.target.textContent=off?'🔕':'🔔'};
  const go=()=>{const i=document.getElementById('chi');if(i.value.trim()){send('txt',i.value.trim());i.value=''}};document.getElementById('chs').onclick=go;document.getElementById('chi').onkeydown=e=>{if(e.key=='Enter')go()};
  document.querySelectorAll('#chp .tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;grid()});tab='txt';grid()}
 return{attach(n){net=n;build();n.h.chat=m=>{if(!m||!['txt','emo','meme'].includes(m.k))return;if(m.k=='emo'&&String(m.v).length>8)return;if(m.k=='meme'&&!MEMES[+m.v])return;show({k:m.k,v:m.v,n:clean(m.n||'Opponent')},0)}},
  detach(){if(root){root.remove();root=null}net=null;open=false}}})();
