/* ---- Online play: phone-to-phone (WebRTC, no server). Players swap two short codes to connect. ---- */
const ICE_UNUSED={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]};
const mulb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gather=pc=>new Promise(res=>{if(pc.iceGatheringState=='complete')return res();const t=setTimeout(res,5000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);res()}})});
/* ---- lobby screens ---- */
const lob=h=>{show('lobby');$('#lobby').innerHTML=h};
const copyTxt=async(id,btn)=>{const t=$('#'+id);t.select();try{await navigator.clipboard.writeText(t.value)}catch(e){document.execCommand('copy')}btn.textContent='✔ Copied'};
const shareTxt=async id=>{const v=$('#'+id).value;if(navigator.share){try{await navigator.share({title:'Multiversal Battle Arena',text:v})}catch(e){}}};
const inviteText=code=>`⚔️ ${getProf().name} challenges ${CHAL?CHAL.n:'you'} in Multiversal Battle Arena!\n1) Open ${location.href.replace(/[^\/]*$/,'')}start.html\n2) Tap Join\n3) Paste this code:\n${code}`;
async function shareInvite(code){const t=inviteText(code);if(navigator.share){try{return await navigator.share({title:'Multiversal Battle Arena',text:t})}catch(e){if(e&&e.name=='AbortError')return}}try{await navigator.clipboard.writeText(t);alert('Invite message copied. Paste it to your friend.')}catch(e){prompt('Copy this invite:',t)}}
const lobbyHead=t=>`<div class="hdr"><span>${t}</span></div>`;
function netSetup(){Chat.attach(NET);NET.ondead=()=>{if(!ENDED&&P.length){log('The other player disconnected!');win(ME,1)}else if($('#end').hidden){lob(`${lobbyHead('Disconnected')}<p class="lbp">The connection was lost.</p><button class="btn" id="lbx">Back</button>`);$('#lbx').onclick=drawMode}};
 NET.h.rm=()=>{RM.op=1;rmCheck()};NET.h.bye=()=>{lob(`${lobbyHead('Declined')}<p class="lbp">The other player cannot play with you right now.</p><button class="btn" id="lbx">Back</button>`);$('#lbx').onclick=drawMode};NET.h.setup=m=>{if(NET.isHost)return;applySetup(m)}}
const RM={me:0,op:0};
async function onlineHost(){if(!rtcOk())return alert('Online play needs a newer browser.');PLAY='online';ME=0;RM.me=RM.op=0;
 lob(`${lobbyHead('🌐 Create a room')}<p class="lbp">Creating your room…</p>`);
 let R;try{R=await Room.host('classic')}catch(e){lob(`${lobbyHead('🌐 Create a room')}<p class="lbp">${escH(e.message)}</p><button class="btn" id="lbx">Back</button>`);$('#lbx').onclick=drawMode;return}
 NET=R.net;netSetup();NET.onopen=()=>hostHello();
 lob(`${lobbyHead('🌐 Create a room')}${Room.hostHTML(R.code,'classic')}<button class="btn alt" id="lbx">Cancel</button>`);
 $('#lbx').onclick=()=>{NET&&NET.close();drawMode()};Room.wireHost(R.code,'classic');
 if(CHAL&&CHAL.u)Room.friendList(R.code,'classic',CHAL.u)}
async function onlineJoin(pre){if(!rtcOk())return alert('Online play needs a newer browser.');PLAY='online';ME=1;RM.me=RM.op=0;
 lob(`${lobbyHead('🔗 Join a friend')}${Room.joinHTML(Room.parse(pre))}<button class="btn alt" id="lbx">Cancel</button>`);
 $('#lbx').onclick=drawMode;const go=async()=>{const code=Room.parse($('#rin').value);if(code.length!=5)return $('#lst').textContent='Room codes have 5 letters or numbers.';$('#lgo').disabled=true;$('#lst').textContent='Connecting…';
  try{NET=await Room.join('classic',code);netSetup();guestHello()}catch(e){$('#lst')&&($('#lst').textContent=e.message);$('#lgo')&&($('#lgo').disabled=false)}};
 $('#lgo').onclick=go;$('#rin').oninput=e=>{const c=Room.parse(e.target.value);if(c.length==5&&/[?&]room=/.test(e.target.value))e.target.value=c};if(pre&&Room.parse(pre).length==5)go()}
const metPeer=h=>{if(h.p.u&&isBlocked(h.p.u)){NET.send({t:'bye'});setTimeout(()=>{NET&&NET.close()},300);lob(`${lobbyHead('Blocked')}<p class="lbp">That player is on your block list.</p><button class="btn" id="lbx">Back</button>`);$('#lbx').onclick=drawMode;return false}if(h.p.u)seeOpponent(profCard(h.p));return true};
async function hostHello(){NET.send({t:'hello',p:pubProf(getProf())});const h=await NET.wait('hello');if(!h)return;if(!metPeer(h))return;NET.peer=h.p;hostNew()}
async function guestHello(){NET.send({t:'hello',p:pubProf(getProf())});const h=await NET.wait('hello');if(!h)return;if(!metPeer(h))return;NET.peer=h.p;lob(`${lobbyHead('✅ Connected!')}<p class="lbp">Connected to <b>${h.p.name.replace(/</g,'&lt;')}</b>. Waiting for the host to choose the mode…</p>`);}
function hostNew(){NET.seed=Math.floor(Math.random()*2147483647);RM.me=RM.op=0;PARTY=[[],[]];FOC=-1;SET={...SET};NET.send({t:'setup',mode:MODE.id,stage:SET.stage,field:SET.field,seed:NET.seed});beginPick()}
function applySetup(m){MODE=MODES.find(x=>x.id==m.mode);SET={stage:m.stage,field:m.field};NET.seed=m.seed;RM.me=RM.op=0;PARTY=[[],[]];FOC=-1;beginPick()}
function beginPick(){PLAY='online';ENDED=1;P=[];if(MODE.rand)draftRandom();else drawSel()}
/* fighters travel as data: built-in ones by id, custom ones in full (with any custom effects they use) */
function serChar(c){if(c.pack)return{pk:c.id};const ids=new Set();(c.moves||[]).forEach(m=>(m.fx||[]).forEach(f=>f&&ids.add(f.id)));((c.form2&&c.form2.mv)||[]).forEach(m=>m&&(m.fx||[]).forEach(f=>f&&ids.add(f.id)));if(c.form2&&c.form2.trait)ids.add(c.form2.trait);
 const fx=[...ids].map(id=>FXLIB.some(e=>e.id==id)?null:fxDef(id)).filter(Boolean);return{full:JSON.parse(JSON.stringify(c)),fx}}
function desChar(x){let c;if(x.pk){c=ROS.find(r=>r.id==x.pk)||(window.ALLCH||[]).find(r=>r.id==x.pk);if(!c)throw new Error('Your friend has a fighter your version of the game does not know. Both players should refresh the page.');if(c.pack&&!c._full)packFull(c);return newP(c)}
 (x.fx||[]).forEach(e=>{if(!fxAll().some(y=>y.id==e.id))FXEXTRA.push({cat:'Custom',...e})});c=migrateChar(x.full);const t=c.form2&&c.form2.traitDef;if(t&&!fxDef(t.id))FXEXTRA.push({cat:'Custom',...t});return newP(c)}
async function onlineReady(){NET.send({t:'party',c:PARTY[ME].map(q=>serChar(q.c))});
 lob(`${lobbyHead('⏳ Ready!')}<p class="lbp">Waiting for <b>${NET.peer.name.replace(/</g,'&lt;')}</b> to finish picking…</p>`);
 const m=await NET.wait('party');if(!m)return;try{PARTY[1-ME]=m.c.map(desChar)}catch(e){return lob(`${lobbyHead('Oops')}<p class="lbp">${e.message}</p><button class="btn" id="lbx">Back</button>`),$('#lbx').onclick=drawMode}
 PROFS[1-ME]=NET.peer;RNG=mulb(NET.seed);startFight()}
function onlineRematch(){const b=$('#rm');if(b){b.disabled=true;b.textContent='Waiting for opponent…'}RM.me=1;NET.send({t:'rm'});rmCheck()}
function rmCheck(){if(RM.me&&RM.op&&NET&&NET.isHost)hostNew()}

