/* ---- Online play: phone-to-phone (WebRTC, no server). Players swap two short codes to connect. ---- */
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]};
const mulb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const b64=buf=>{let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function packCode(o){const s=JSON.stringify(o);if(window.CompressionStream){const cs=new CompressionStream('deflate-raw'),w=cs.writable.getWriter();w.write(new TextEncoder().encode(s));w.close();return 'M2-'+b64(await new Response(cs.readable).arrayBuffer())}return 'M1-'+b64(new TextEncoder().encode(s))}
async function unpackCode(c){c=(c||'').replace(/\s+/g,'');const k=c.slice(0,3),d=c.slice(3);if(k=='M1-')return JSON.parse(new TextDecoder().decode(unb64(d)));if(k=='M2-'){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(unb64(d));w.close();return JSON.parse(await new Response(ds.readable).text())}throw 0}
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
/* ---- lobby screens ---- */
const lob=h=>{show('lobby');$('#lobby').innerHTML=h};
const copyTxt=async(id,btn)=>{const t=$('#'+id);t.select();try{await navigator.clipboard.writeText(t.value)}catch(e){document.execCommand('copy')}btn.textContent='✔ Copied'};
const shareTxt=async id=>{const v=$('#'+id).value;if(navigator.share){try{await navigator.share({title:'Multiversal Battle Arena',text:v})}catch(e){}}};
const lobbyHead=t=>`<div class="hdr"><span>${t}</span></div>`;
const rtcOk=()=>typeof RTCPeerConnection!='undefined';
function netSetup(){NET.ondead=()=>{if(!ENDED&&P.length){log('The other player disconnected!');win(ME,1)}else if($('#end').hidden){lob(`${lobbyHead('Disconnected')}<p class="lbp">The connection was lost.</p><button class="btn" id="lbx">Back</button>`);$('#lbx').onclick=drawMode}};
 NET.h.rm=()=>{RM.op=1;rmCheck()};NET.h.setup=m=>{if(NET.isHost)return;applySetup(m)}}
const RM={me:0,op:0};
async function onlineHost(){if(!rtcOk())return alert('Online play needs a newer browser.');PLAY='online';ME=0;NET=mkNet(true);netSetup();RM.me=RM.op=0;
 lob(`${lobbyHead('🌐 Create a room')}<p class="lbp">Creating your room…</p>`);
 const pc=NET.pc;await pc.setLocalDescription(await pc.createOffer());await gather(pc);const code=await packCode({t:'o',s:pc.localDescription.sdp});
 lob(`${lobbyHead('🌐 Create a room')}<div class="lbstep"><b>1</b> Send this code to your friend (message, chat, anything):</div><textarea id="lc" readonly rows="3">${code}</textarea><div class="lbbtn"><button class="btn alt" id="lcc">📋 Copy</button><button class="btn alt" id="lcs">📤 Share</button></div>
 <div class="lbstep"><b>2</b> Your friend opens the game, taps <i>Join</i>, pastes it and sends you back a reply code. Paste it here:</div><textarea id="lr" rows="3" placeholder="Paste the reply code"></textarea><button class="btn" id="lgo">Connect</button><p class="lbp" id="lst"></p><button class="btn alt" id="lbx">Cancel</button>`);
 $('#lcc').onclick=e=>copyTxt('lc',e.target);$('#lcs').onclick=()=>shareTxt('lc');$('#lbx').onclick=drawMode;
 NET.onopen=()=>hostHello();
 $('#lgo').onclick=async()=>{try{const m=await unpackCode($('#lr').value);if(m.t!='a')throw 0;$('#lst').textContent='Connecting…';await pc.setRemoteDescription({type:'answer',sdp:m.s})}catch(e){$('#lst').textContent='That code does not look right. Ask your friend to copy it again.'}}}
async function onlineJoin(){if(!rtcOk())return alert('Online play needs a newer browser.');PLAY='online';ME=1;NET=mkNet(false);netSetup();RM.me=RM.op=0;
 lob(`${lobbyHead('🔗 Join a friend')}<div class="lbstep"><b>1</b> Paste the room code your friend sent you:</div><textarea id="lr" rows="3" placeholder="Paste the room code"></textarea><button class="btn" id="lgo">Create reply code</button><p class="lbp" id="lst"></p><button class="btn alt" id="lbx">Cancel</button>`);
 $('#lbx').onclick=drawMode;const pc=NET.pc;NET.onopen=()=>guestHello();
 $('#lgo').onclick=async()=>{try{const m=await unpackCode($('#lr').value);if(m.t!='o')throw 0;$('#lst').textContent='Working…';await pc.setRemoteDescription({type:'offer',sdp:m.s});await pc.setLocalDescription(await pc.createAnswer());await gather(pc);const code=await packCode({t:'a',s:pc.localDescription.sdp});
   lob(`${lobbyHead('🔗 Join a friend')}<div class="lbstep"><b>2</b> Send this reply code back to your friend:</div><textarea id="lc" readonly rows="3">${code}</textarea><div class="lbbtn"><button class="btn alt" id="lcc">📋 Copy</button><button class="btn alt" id="lcs">📤 Share</button></div><p class="lbp">Waiting for the host to connect… keep this screen open.</p><button class="btn alt" id="lbx">Cancel</button>`);
   $('#lcc').onclick=e=>copyTxt('lc',e.target);$('#lcs').onclick=()=>shareTxt('lc');$('#lbx').onclick=drawMode}catch(e){$('#lst').textContent='That code does not look right. Ask your friend to copy it again.'}}}
async function hostHello(){NET.send({t:'hello',p:pubProf(getProf())});const h=await NET.wait('hello');if(!h)return;NET.peer=h.p;hostNew()}
async function guestHello(){NET.send({t:'hello',p:pubProf(getProf())});const h=await NET.wait('hello');if(!h)return;NET.peer=h.p;lob(`${lobbyHead('✅ Connected!')}<p class="lbp">Connected to <b>${h.p.name.replace(/</g,'&lt;')}</b>. Waiting for the host to choose the mode…</p>`);}
function hostNew(){NET.seed=Math.floor(Math.random()*2147483647);RM.me=RM.op=0;PARTY=[[],[]];FOC=-1;SET={...SET};NET.send({t:'setup',mode:MODE.id,stage:SET.stage,field:SET.field,seed:NET.seed});beginPick()}
function applySetup(m){MODE=MODES.find(x=>x.id==m.mode);SET={stage:m.stage,field:m.field};NET.seed=m.seed;RM.me=RM.op=0;PARTY=[[],[]];FOC=-1;beginPick()}
function beginPick(){PLAY='online';ENDED=1;P=[];if(MODE.rand)draftRandom();else drawSel()}
/* fighters travel as data: built-in ones by id, custom ones in full (with any custom effects they use) */
function serChar(c){if(c.pack)return{pk:c.id};const ids=new Set();(c.moves||[]).forEach(m=>(m.fx||[]).forEach(f=>f&&ids.add(f.id)));((c.form2&&c.form2.mv)||[]).forEach(m=>m&&(m.fx||[]).forEach(f=>f&&ids.add(f.id)));if(c.form2&&c.form2.trait)ids.add(c.form2.trait);
 const fx=[...ids].map(id=>FXLIB.some(e=>e.id==id)?null:fxDef(id)).filter(Boolean);return{full:JSON.parse(JSON.stringify(c)),fx}}
function desChar(x){let c;if(x.pk){c=ROS.find(r=>r.id==x.pk);if(!c)throw new Error('Your friend has a fighter your version of the game does not know. Both players should refresh the page.');if(c.pack&&!c._full)packFull(c);return newP(c)}
 (x.fx||[]).forEach(e=>{if(!fxAll().some(y=>y.id==e.id))FXEXTRA.push({cat:'Custom',...e})});c=migrateChar(x.full);const t=c.form2&&c.form2.traitDef;if(t&&!fxDef(t.id))FXEXTRA.push({cat:'Custom',...t});return newP(c)}
async function onlineReady(){NET.send({t:'party',c:PARTY[ME].map(q=>serChar(q.c))});
 lob(`${lobbyHead('⏳ Ready!')}<p class="lbp">Waiting for <b>${NET.peer.name.replace(/</g,'&lt;')}</b> to finish picking…</p>`);
 const m=await NET.wait('party');if(!m)return;try{PARTY[1-ME]=m.c.map(desChar)}catch(e){return lob(`${lobbyHead('Oops')}<p class="lbp">${e.message}</p><button class="btn" id="lbx">Back</button>`),$('#lbx').onclick=drawMode}
 PROFS[1-ME]=NET.peer;RNG=mulb(NET.seed);startFight()}
function onlineRematch(){const b=$('#rm');if(b){b.disabled=true;b.textContent='Waiting for opponent…'}RM.me=1;NET.send({t:'rm'});rmCheck()}
function rmCheck(){if(RM.me&&RM.op&&NET&&NET.isHost)hostNew()}
