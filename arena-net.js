/* ---- Clash Arena online: WebRTC data channel (copied transport from classic online play) ---- */
const ICE_UNUSED={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]};
const mulb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gather=pc=>new Promise(res=>{if(pc.iceGatheringState=='complete')return res();const t=setTimeout(res,5000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);res()}})});
/* ---- lobby + protocol ---- */
let NET=null,PLAY='cpu',ME=0,PEER=null;
const lobby=h=>{$('#bt').hidden=true;const s=$('#sel');s.hidden=false;s.innerHTML=`<div class="hd2"><h2>🌐 Online duel</h2></div><div class="lob">${h}</div>`};
const copyTxt=async(id,btn)=>{const t=$('#'+id);t.select();try{await navigator.clipboard.writeText(t.value)}catch(e){document.execCommand('copy')}btn.textContent='✔ Copied'};
const shareCode=async(code,btn)=>{const t=`⚔️ ${getProf().name} challenges you in Multiversal Battle Arena (Clash Arena)!\n1) Open ${location.href.replace(/[^\/]*$/,'')}arena.html\n2) Competitive > Join online room\n3) Paste this code:\n${code}`;if(navigator.share){try{return await navigator.share({title:'Clash Arena',text:t})}catch(e){if(e&&e.name=='AbortError')return}}try{await navigator.clipboard.writeText(t);btn.textContent='✔ Invite copied'}catch(e){prompt('Copy this invite:',t)}};
function netBase(){Chat.attach(NET);NET.h.emo=m=>bubble(m.e,1);NET.ondead=()=>{if(!over&&T[0].length&&!$('#bt').hidden){over=1;log('The other player disconnected!');finish(1-ME,0,1)}else if($('#bt').hidden)lobby(`<p class="lbp">The connection was lost.</p><a class="btn" href="arena.html">Back</a>`)}}
const esc=escH;
async function onlineHost(chal){if(!rtcOk())return alert('Online play needs a newer browser.');PLAY='online';ME=0;
 lobby('<p class="lbp">Creating your room…</p>');let R;try{R=await Room.host('clash')}catch(e){return lobby(`<p class="lbp">${esc(e.message)}</p><a class="btn" href="arena.html">Back</a>`)}
 NET=R.net;netBase();NET.onopen=()=>netHello();
 lobby(`${Room.hostHTML(R.code,'clash')}<a class="chp" href="arena.html">Cancel</a>`);Room.wireHost(R.code,'clash');if(chal&&chal.u)Room.friendList(R.code,'clash',chal.u)}
async function onlineJoin(pre){if(!rtcOk())return alert('Online play needs a newer browser.');PLAY='online';ME=1;
 lobby(`${Room.joinHTML(Room.parse(pre))}<a class="chp" href="arena.html">Cancel</a>`);
 const go=async()=>{const code=Room.parse($('#rin').value);if(code.length!=5)return $('#lst').textContent='Room codes have 5 letters or numbers.';$('#lgo').disabled=true;$('#lst').textContent='Connecting…';
  try{NET=await Room.join('clash',code);netBase();netHello()}catch(e){$('#lst')&&($('#lst').textContent=e.message);$('#lgo')&&($('#lgo').disabled=false)}};
 $('#lgo').onclick=go;if(pre&&Room.parse(pre).length==5)go()}
async function netHello(){NET.send({t:'hello',p:{name:getProf().name,pfp:getProf().pfp,bg:getProf().bg,card:getProf().card,u:myUid()}});const h=await NET.wait('hello');if(!h)return;PEER=h.p;
 if(PEER.u&&typeof isBlocked=='function'&&isBlocked(PEER.u)){NET.send({t:'bye'});setTimeout(()=>NET.close(),300);return lobby('<p class="lbp">That player is on your block list.</p><a class="btn" href="arena.html">Back</a>')}
 if(NET.isHost){SEED=(Date.now()^0x9e3779b9)>>>0;SIZE=clamp(SIZE,1,4);NET.send({t:'setup',size:SIZE,seed:SEED});onlinePick()}
 else{lobby(`<p class="lbp">Connected to <b>${String(PEER.name).replace(/</g,'&lt;')}</b>. Waiting for the host…</p>`);const m=await NET.wait('setup');if(!m)return;SIZE=m.size;SEED=m.seed;onlinePick()}}
function onlinePick(){NET.h.rm=()=>{RM.op=1;rmCheck()};NET.h.bye=()=>lobby('<p class="lbp">The other player cannot play right now.</p><a class="btn" href="arena.html">Back</a>');PICK=[];drawSel()}
const RM={me:0,op:0};
function serChar(c){if(c.pack)return{pk:c.id};const ids=new Set();(c.moves||[]).forEach(m=>(m.fx||[]).forEach(f=>f&&ids.add(f.id)));((c.form2&&c.form2.mv)||[]).forEach(m=>m&&(m.fx||[]).forEach(f=>f&&ids.add(f.id)));if(c.form2&&c.form2.trait)ids.add(c.form2.trait);if(c.passive)ids.add(c.passive);
 const fx=[...ids].map(id=>FXLIB.some(e=>e.id==id)?null:fxDef(id)).filter(Boolean);return{full:JSON.parse(JSON.stringify(c)),fx}}
function desChar(x){if(x.pk){const c=ROS.find(r=>r.id==x.pk)||(window.ALLCH||[]).find(r=>r.id==x.pk);if(!c)throw new Error('Your friend has a fighter your version does not know. Both players should refresh the page.');return c}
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

/* ---- emotes ---- */
const EMOS=['👍','😂','😮','😡','👏','GG','🔥','💀'];
function bubble(e,foe){const f=$('#fld');if(!f)return;const b=document.createElement('div');b.className='emob'+(foe?' foe':'');b.textContent=e;f.appendChild(b);setTimeout(()=>b.remove(),2200)}
function emoPanel(){let p=$('#emop');if(p)return p.remove();p=document.createElement('div');p.id='emop';p.innerHTML=EMOS.map(e=>`<button>${e}</button>`).join('');$('#bt').appendChild(p);p.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{NET.send({t:'emo',e:EMOS[i]});bubble(EMOS[i],0);p.remove()})}
