/* ---- Clash Arena online: WebRTC data channel (copied transport from classic online play) ---- */
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]};
const mulb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gather=pc=>new Promise(res=>{if(pc.iceGatheringState=='complete')return res();const t=setTimeout(res,5000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);res()}})});
function mkNet(isHost){const pc=new RTCPeerConnection(ICE);let dc=null,ch={},hb=null;
 const net={isHost,pc,q:[],wq:[],got:{},wt:{},h:{},peer:null,open:false,closed:false,last:Date.now(),seed:0,
  send(o){if(!dc||dc.readyState!='open')return;const s=JSON.stringify(o);if(s.length<14000)return dc.send(s);const id=Math.random().toString(36).slice(2),n=Math.ceil(s.length/12000);for(let i=0;i<n;i++)dc.send(JSON.stringify({t:'~c',id,i,n,d:s.slice(i*12000,(i+1)*12000)}))},
  next(){return new Promise(r=>{if(net.closed)return r(null);if(net.q.length)r(net.q.shift());else net.wq.push(r)})},
  wait(t){return new Promise(r=>{if(net.closed)return r(null);const g=net.got[t];if(g&&g.length)r(g.shift());else(net.wt[t]=net.wt[t]||[]).push(r)})},
  dead(){if(net.closed)return;net.closed=true;net.open=false;clearInterval(hb);net.wq.splice(0).forEach(r=>r(null));Object.values(net.wt).forEach(a=>a.splice(0).forEach(r=>r(null)));net.ondead&&net.ondead()},
  close(){net.closed=true;clearInterval(hb);try{dc&&dc.close()}catch(e){}try{pc.close()}catch(e){}net.wq.splice(0).forEach(r=>r(null));Object.values(net.wt).forEach(a=>a.splice(0).forEach(r=>r(null)))},
  recv(d){net.last=Date.now();let m;try{m=JSON.parse(d)}catch(e){return}
   if(m.t=='~c'){const c=ch[m.id]=ch[m.id]||{p:[],n:0};c.p[m.i]=m.d;if(++c.n>=m.n){delete ch[m.id];return net.recv(c.p.join(''))}return}
   if(m.t=='~p')return;
   if(m.t=='a'){const a=m.a;if(net.wq.length)net.wq.shift()(a);else net.q.push(a);return}
   if(net.h[m.t])return net.h[m.t](m);
   if(net.wt[m.t]&&net.wt[m.t].length)return net.wt[m.t].shift()(m);(net.got[m.t]=net.got[m.t]||[]).push(m)}};
 const setup=c=>{dc=c;c.onopen=()=>{net.open=true;hb=setInterval(()=>{net.send({t:'~p'});if(Date.now()-net.last>25000)net.dead()},4000);net.onopen&&net.onopen()};c.onclose=()=>net.dead();c.onmessage=e=>net.recv(e.data)};
 if(isHost)setup(pc.createDataChannel('mba',{ordered:true}));else pc.ondatachannel=e=>setup(e.channel);
 pc.onconnectionstatechange=()=>{if(pc.connectionState=='failed'||pc.connectionState=='closed')net.dead()};
 return net}
/* ---- lobby + protocol ---- */
let NET=null,PLAY='cpu',ME=0,PEER=null;
const rtcOk=()=>typeof RTCPeerConnection!='undefined';
const lobby=h=>{$('#bt').hidden=true;const s=$('#sel');s.hidden=false;s.innerHTML=`<div class="hd2"><h2>🌐 Online duel</h2></div><div class="lob">${h}</div>`};
const copyTxt=async(id,btn)=>{const t=$('#'+id);t.select();try{await navigator.clipboard.writeText(t.value)}catch(e){document.execCommand('copy')}btn.textContent='✔ Copied'};
const shareCode=async(code,btn)=>{const t=`⚔️ ${getProf().name} challenges you in Multiversal Battle Arena (Clash Arena)!\n1) Open ${location.href.replace(/[^\/]*$/,'')}arena.html\n2) Competitive > Join online room\n3) Paste this code:\n${code}`;if(navigator.share){try{return await navigator.share({title:'Clash Arena',text:t})}catch(e){if(e&&e.name=='AbortError')return}}try{await navigator.clipboard.writeText(t);btn.textContent='✔ Invite copied'}catch(e){prompt('Copy this invite:',t)}};
function netBase(){NET.h.emo=m=>bubble(m.e,1);NET.ondead=()=>{if(!over&&T[0].length&&!$('#bt').hidden){over=1;log('The other player disconnected!');finish(1-ME,0,1)}else if($('#bt').hidden)lobby(`<p class="lbp">The connection was lost.</p><a class="btn" href="arena.html">Back</a>`)}}
async function onlineHost(chal){if(!rtcOk())return alert('Online play needs a newer browser.');PLAY='online';ME=0;NET=mkNet(true);netBase();
 lobby('<p class="lbp">Creating your room…</p>');const pc=NET.pc;await pc.setLocalDescription(await pc.createOffer());await gather(pc);
 const code=await packCode({t:'o',s:pc.localDescription.sdp,h:{n:getProf().name},c:1});
 lobby(`<div class="lbstep"><b>1</b> Send this code to your friend:</div><textarea id="lc" readonly rows="3">${code}</textarea><div class="row2"><button class="chp" id="lcc">📋 Copy</button><button class="chp" id="lcs">📤 Share invite</button></div>
 <div class="lbstep"><b>2</b> They open <i>Competitive → Join online room</i>, paste it, and send you a reply code. Paste it here:</div><textarea id="lr" rows="3" placeholder="Paste the reply code"></textarea><button class="btn" id="lgo">Connect</button><p class="lbp" id="lst"></p><a class="chp" href="arena.html">Cancel</a>`);
 $('#lcc').onclick=e=>copyTxt('lc',e.target);$('#lcs').onclick=e=>shareCode(code,e.target);
 NET.onopen=()=>netHello();
 const apply=async ans=>{try{const m=await unpackCode(ans);if(m.t!='a')throw 0;$('#lst').textContent='Connecting…';await pc.setRemoteDescription({type:'answer',sdp:m.s})}catch(e){}};
 if(cloudOn()){
  if(chal&&chal.cuid){document.querySelector('.lob').insertAdjacentHTML('afterbegin',`<div class="rmbox">📨 Invite sent to <b>${esc(chal.n)}</b>. Waiting for them to accept…</div>`);CA.sendInvite(chal,'clash',code,apply,()=>{$('#lst').textContent='They declined the challenge.'}).then(inv=>{window.__inv=inv})}
  else{const rc=roomCode();CLOUD.set('rooms/'+rc,{host:CA.uid(),name:getProf().name,offer:code,answer:null,at:Date.now()}).then(()=>{document.querySelector('.lob').insertAdjacentHTML('afterbegin',`<div class="rmbox">Room code<b id="rcode">${rc}</b><small>Your friend picks <i>Join online room</i> and types this code. No copy-pasting needed.</small></div>`);const un=CLOUD.listen('rooms/'+rc,d=>{if(d&&d.answer){try{un&&un()}catch(e){}apply(d.answer);CLOUD.del('rooms/'+rc).catch(()=>{})}})}).catch(()=>{})}}
 $('#lgo').onclick=async()=>{try{const m=await unpackCode($('#lr').value);if(m.t!='a')throw 0;$('#lst').textContent='Connecting…';await pc.setRemoteDescription({type:'answer',sdp:m.s})}catch(e){$('#lst').textContent='That code does not look right. Ask your friend to copy it again.'}}}
const cloudOn=()=>typeof CA!='undefined'&&CA.active&&CA.active(),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),roomCode=()=>Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*31)]).join('');
async function onlineJoin(){if(!rtcOk())return alert('Online play needs a newer browser.');PLAY='online';ME=1;NET=mkNet(false);netBase();
 lobby(`<div class="lbstep"><b>1</b> Type the 5-letter room code${cloudOn()?'':' (sign in from the menu to use short codes)'}, or paste the long code your friend sent you:</div><textarea id="lr" rows="3" placeholder="ABCDE  or  long code"></textarea><button class="btn" id="lgo">Continue</button><p class="lbp" id="lst"></p><a class="chp" href="arena.html">Cancel</a>`);
 const pc=NET.pc;NET.onopen=()=>netHello();
 $('#lgo').onclick=async()=>{try{const raw=$('#lr').value.trim();let roomId=null,offerStr=raw;if(/^[A-Za-z0-9]{5}$/.test(raw)){if(!cloudOn())return $('#lst').textContent='Short room codes need you to be signed in (open the side menu). Otherwise ask for the long code.';roomId=raw.toUpperCase();const r=await CLOUD.get('rooms/'+roomId);if(!r||r.answer)return $('#lst').textContent='No open room with that code.';offerStr=r.offer}
  const x=offerStr.match(/M[12]-[A-Za-z0-9_-]+/),m=await unpackCode(x?x[0]:offerStr);if(m.t!='o')throw 0;if(!m.c)return $('#lst').textContent='That room is for Classic mode. Use Casual > Join on the Classic page.';
  $('#lst').textContent='Working…';await pc.setRemoteDescription({type:'offer',sdp:m.s});await pc.setLocalDescription(await pc.createAnswer());await gather(pc);const code=await packCode({t:'a',s:pc.localDescription.sdp});
  if(roomId){await CLOUD.set('rooms/'+roomId,{answer:code},true);lobby('<p class="lbp">Joining the room… one moment.</p><a class="chp" href="arena.html">Cancel</a>');return}
  lobby(`<div class="lbstep"><b>2</b> Send this reply code back to your friend:</div><textarea id="lc" readonly rows="3">${code}</textarea><div class="row2"><button class="chp" id="lcc">📋 Copy</button></div><p class="lbp">Waiting for the host to connect… keep this screen open.</p><a class="chp" href="arena.html">Cancel</a>`);$('#lcc').onclick=e=>copyTxt('lc',e.target)}catch(e){$('#lst').textContent='That code does not look right. Ask your friend to copy it again.'}}}
async function netHello(){NET.send({t:'hello',p:{name:getProf().name,pfp:getProf().pfp,bg:getProf().bg,card:getProf().card,u:myUid()}});const h=await NET.wait('hello');if(!h)return;PEER=h.p;
 if(PEER.u&&typeof isBlocked=='function'&&isBlocked(PEER.u)){NET.send({t:'bye'});setTimeout(()=>NET.close(),300);return lobby('<p class="lbp">That player is on your block list.</p><a class="btn" href="arena.html">Back</a>')}
 if(NET.isHost){SEED=(Date.now()^0x9e3779b9)>>>0;SIZE=clamp(SIZE,1,4);NET.send({t:'setup',size:SIZE,seed:SEED});onlinePick()}
 else{lobby(`<p class="lbp">Connected to <b>${String(PEER.name).replace(/</g,'&lt;')}</b>. Waiting for the host…</p>`);const m=await NET.wait('setup');if(!m)return;SIZE=m.size;SEED=m.seed;onlinePick()}}
function onlinePick(){NET.h.rm=()=>{RM.op=1;rmCheck()};NET.h.bye=()=>lobby('<p class="lbp">The other player cannot play right now.</p><a class="btn" href="arena.html">Back</a>');PICK=[];drawSel()}
const RM={me:0,op:0};
function serChar(c){if(c.pack)return{pk:c.id};const ids=new Set();(c.moves||[]).forEach(m=>(m.fx||[]).forEach(f=>f&&ids.add(f.id)));((c.form2&&c.form2.mv)||[]).forEach(m=>m&&(m.fx||[]).forEach(f=>f&&ids.add(f.id)));if(c.form2&&c.form2.trait)ids.add(c.form2.trait);if(c.passive)ids.add(c.passive);
 const fx=[...ids].map(id=>FXLIB.some(e=>e.id==id)?null:fxDef(id)).filter(Boolean);return{full:JSON.parse(JSON.stringify(c)),fx}}
function desChar(x){if(x.pk){const c=ROS.find(r=>r.id==x.pk);if(!c)throw new Error('Your friend has a fighter your version does not know. Both players should refresh the page.');return c}
 (x.fx||[]).forEach(e=>{if(!fxAll().some(y=>y.id==e.id))FXEXTRA.push({cat:'Custom',...e})});const c=migrateChar(x.full);const t=c.form2&&c.form2.traitDef;if(t&&!fxDef(t.id))FXEXTRA.push({cat:'Custom',...t});return c}
async function onlineReady(){const mine=PICK.map(i=>ROS[i]);NET.send({t:'party',c:mine.map(serChar)});
 lobby(`<p class="lbp">⏳ Ready! Waiting for <b>${String(PEER.name).replace(/</g,'&lt;')}</b> to finish picking…</p>`);
 const m=await NET.wait('party');if(!m)return;let foes;try{foes=m.c.map(desChar)}catch(e){return lobby(`<p class="lbp">${e.message}</p><a class="btn" href="arena.html">Back</a>`)}
 ONL={mine,foes};launch(ME==0?[mine,foes]:[foes,mine])}
let ONL=null;
function onlineRematch(){const b=$('#rm');if(b){b.disabled=true;b.textContent='Waiting for opponent…'}RM.me=1;NET.send({t:'rm'});rmCheck()}
function rmCheck(){if(!(RM.me&&RM.op))return;RM.me=RM.op=0;if(NET.isHost){SEED=(Date.now()^0x9e3779b9)>>>0;NET.send({t:'seed',seed:SEED});document.querySelectorAll('.ov').forEach(x=>x.remove());launch(ME==0?[ONL.mine,ONL.foes]:[ONL.foes,ONL.mine])}else NET.wait('seed').then(m=>{if(!m)return;SEED=m.seed;document.querySelectorAll('.ov').forEach(x=>x.remove());launch(ME==0?[ONL.mine,ONL.foes]:[ONL.foes,ONL.mine])})}
const ser=(a,u)=>{const o={t:a.t};if(a.m){const who=a.who||u;o.mi=skills(who).findIndex(q=>q.k==a.m.k)}if(a.tg)o.tg=a.tg.id;if(a.w)o.w=a.w.id;if(a.who)o.who=a.who.id;if(a.k)o.k=a.k;return o};
const deser=(o,u)=>{const a={t:o.t};const who=o.who!=null?uById(o.who):u;if(o.mi!=null)a.m=skills(who)[o.mi];if(o.tg!=null)a.tg=uById(o.tg);if(o.w!=null)a.w=uById(o.w);if(o.who!=null)a.who=who;if(o.k)a.k=o.k;return a};
async function remoteAct(u){const m=await NET.wait('act');return m?deser(m.a,u):{t:'end'}}

/* ---- friends: accept a Clash challenge, emotes ---- */
window.acceptInvite=async function(id){try{const inv=await CLOUD.get('invites/'+id);if(!inv||inv.status!='pending')return alert('That challenge is no longer available.');PLAY='online';ME=1;if(NET)NET.close();NET=mkNet(false);netBase();NET.onopen=()=>netHello();
 lobby(`<p class="lbp">⚔️ Challenge accepted. Connecting to <b>${esc(inv.fromName)}</b>…</p><a class="chp" href="arena.html">Cancel</a>`);
 const m=await unpackCode(inv.offer),pc=NET.pc;await pc.setRemoteDescription({type:'offer',sdp:m.s});await pc.setLocalDescription(await pc.createAnswer());await gather(pc);await CA.answerInvite(id,await packCode({t:'a',s:pc.localDescription.sdp}))}catch(e){console.error(e);alert('Could not connect. Ask your friend to send the challenge again.');location.href='arena.html'}};
const EMOS=['👍','😂','😮','😡','👏','GG','🔥','💀'];
function bubble(e,foe){const f=$('#fld');if(!f)return;const b=document.createElement('div');b.className='emob'+(foe?' foe':'');b.textContent=e;f.appendChild(b);setTimeout(()=>b.remove(),2200)}
function emoPanel(){let p=$('#emop');if(p)return p.remove();p=document.createElement('div');p.id='emop';p.innerHTML=EMOS.map(e=>`<button>${e}</button>`).join('');$('#bt').appendChild(p);p.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{NET.send({t:'emo',e:EMOS[i]});bubble(EMOS[i],0);p.remove()})}
