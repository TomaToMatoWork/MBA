/* ---- Cloud features: account, save sync, friends, requests, invites, presence ---- */
const CA={incoming:[],invites:[],subs:[],ev:{},tm:null,syncing:false,status:'',
 on(k,f){(CA.ev[k]=CA.ev[k]||[]).push(f)},emit(k,v){(CA.ev[k]||[]).forEach(f=>{try{f(v)}catch(e){console.error(e)}})},
 uid:()=>CLOUD.user?CLOUD.user.uid:null,active:()=>CLOUD.on&&!!CLOUD.user,configured:()=>!!(window.MBA_FIREBASE||window.MBA_CLOUD_IMPL)};
const NOSYNC=new Set(['mba_remember','mba_csync','mba_in','mba_friends','mba_blocked','mba_recent']);
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)+s.length};
async function zip(str){const cs=new CompressionStream('deflate-raw'),w=cs.writable.getWriter();w.write(new TextEncoder().encode(str));w.close();return b64(await new Response(cs.readable).arrayBuffer())}
async function unzip(s){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(unb64(s));w.close();return new Response(ds.readable).text()}
const SVP=()=>'users/'+CA.uid()+'/saves/';
async function putBlob(key,obj){const s=await zip(JSON.stringify(obj)),n=Math.ceil(s.length/700000)||1;for(let i=0;i<n;i++)await CLOUD.set(SVP()+key+'~'+i,{d:s.slice(i*700000,(i+1)*700000)});await CLOUD.set(SVP()+key,{n});return n}
async function getBlob(key){const m=await CLOUD.get(SVP()+key);if(!m)return null;let s='';for(let i=0;i<m.n;i++){const p=await CLOUD.get(SVP()+key+'~'+i);s+=p?p.d:''}return JSON.parse(await unzip(s))}
async function delBlob(key){const m=await CLOUD.get(SVP()+key);if(m){for(let i=0;i<m.n;i++)await CLOUD.del(SVP()+key+'~'+i);await CLOUD.del(SVP()+key)}}
const lsSnap=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('mba_')&&!NOSYNC.has(k))o[k]=localStorage.getItem(k)}return o};
const csync=()=>store.get('csync',{uid:'',at:0,h:{ls:'',c:{}}});
/* ---- save sync ---- */
CA.syncUp=async function(){if(!CA.active()||CA.syncing)return;CA.syncing=true;CA.status='Syncing…';CA.emit('status');try{const cs=csync(),H=cs.uid==CA.uid()?cs.h:{ls:'',c:{}},ls=lsSnap(),lh=hash(JSON.stringify(ls));let changed=0;
  if(lh!=H.ls){await putBlob('ls',ls);H.ls=lh;changed=1}
  const chars=await idb.all(),ids=[];H.c=H.c||{};
  for(const c of chars){ids.push(c.id);const h=hash(JSON.stringify(c));if(H.c[c.id]!=h){await putBlob('c_'+c.id,c);H.c[c.id]=h;changed=1}}
  const main=await CLOUD.get(SVP()+'main');for(const id of(main&&main.chars)||[])if(!ids.includes(id)){await delBlob('c_'+id);delete H.c[id];changed=1}
  const at=changed||!main?Date.now():main.at;if(changed||!main)await CLOUD.set(SVP()+'main',{at,chars:ids});
  store.set('csync',{uid:CA.uid(),at,h:H});CA.status='Synced '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}catch(e){console.error(e);CA.status='Sync failed — will retry'}CA.syncing=false;CA.emit('status')};
CA.syncDown=async function(){const main=await CLOUD.get(SVP()+'main');if(!main)return false;const ls=await getBlob('ls');if(ls)Object.entries(ls).forEach(([k,v])=>localStorage.setItem(k,v));
  const have=new Set();for(const id of main.chars||[]){const c=await getBlob('c_'+id);if(c){await idb.put(c);have.add(id)}}
  for(const c of await idb.all())if(!have.has(c.id))await idb.del(c.id);
  const H={ls:hash(JSON.stringify(lsSnap())),c:{}};for(const c of await idb.all())H.c[c.id]=hash(JSON.stringify(c));store.set('csync',{uid:CA.uid(),at:main.at,h:H});return true};
CA.dirty=function(k){if(!CA.active()||(k&&NOSYNC.has('mba_'+k)))return;clearTimeout(CA.tm);CA.tm=setTimeout(()=>{CA.syncUp();CA.pushCard()},4000)};
(()=>{const s=store.set;store.set=(k,v)=>{s(k,v);try{CA.dirty(k)}catch(e){}};const p=idb.put.bind(idb),d=idb.del.bind(idb);idb.put=async o=>{const r=await p(o);CA.dirty();return r};idb.del=async i=>{const r=await d(i);CA.dirty();return r}})();
/* ---- public card + presence ---- */
CA.card=()=>({...myCard(true),uid:CA.uid(),code:myUid(),seen:Date.now()});
CA.pushCard=async function(){if(!CA.active())return;try{await CLOUD.set('users/'+CA.uid(),CA.card(),true)}catch(e){console.error(e)}};
/* ---- friends mirrored into the local lists ---- */
CA.refreshFriends=async function(){if(!CA.active())return;try{const me=CA.uid(),fr=await CLOUD.list('users/'+me+'/friends'),bl=await CLOUD.list('users/'+me+'/blocked');
  const cards=(await Promise.all(fr.map(f=>CLOUD.get('users/'+f.id).then(c=>c&&{...c,u:c.code||c.u,cuid:f.id,cloud:1,added:f.at||Date.now()})))).filter(Boolean);
  setFr([...getFr().filter(f=>!f.cloud),...cards]);setBl([...getBl().filter(b=>!b.cloud),...bl.map(b=>({u:b.u,n:b.n,cuid:b.id,cloud:1,at:b.at}))]);CA.emit('friends')}catch(e){console.error(e)}};
CA.findByCode=async function(code){code=(code||'').trim().toUpperCase();if(!/^MBA-[A-Z0-9]{6}$/.test(code))throw new Error('A Player ID looks like MBA-K7QD2M.');const r=await CLOUD.query('users',[['code','==',code]]);if(!r.length)throw new Error('No player with that ID.');return r[0]};
CA.request=async function(code){const t=await CA.findByCode(code),me=CA.uid();if(t.id==me)throw new Error('That is your own ID!');if(getFr().some(f=>f.cuid==t.id))throw new Error('You are already friends.');
  await CLOUD.set('requests/'+me+'_'+t.id,{from:me,to:t.id,status:'pending',at:Date.now(),fromCard:{n:getProf().name,code:myUid()}});return t};
CA.accept=async function(r){const me=CA.uid();await CLOUD.set('users/'+me+'/friends/'+r.from,{at:Date.now()});await CLOUD.set('requests/'+r.id,{status:'accepted'},true);await CA.refreshFriends()};
CA.decline=async r=>{await CLOUD.del('requests/'+r.id)};
CA.unfriend=async function(cuid){const me=CA.uid();await CLOUD.del('users/'+me+'/friends/'+cuid);try{await CLOUD.del('users/'+cuid+'/friends/'+me)}catch(e){}await CA.refreshFriends()};
CA.block=async function(code,cuid,name){if(!cuid)return blockUser(code,name);const me=CA.uid();await CLOUD.set('users/'+me+'/blocked/'+cuid,{u:code,n:name,at:Date.now()});await CA.unfriend(cuid);try{await CLOUD.del('requests/'+cuid+'_'+me)}catch(e){}await CA.refreshFriends()};
CA.unblock=async function(cuid){await CLOUD.del('users/'+CA.uid()+'/blocked/'+cuid);await CA.refreshFriends()};
/* ---- invites ---- */
CA.sendInvite=async function(friend,mode,offer,onAnswer,onDeclined){const me=CA.uid(),id=me+'_'+friend.cuid;await CLOUD.set('invites/'+id,{from:me,to:friend.cuid,fromName:getProf().name,fromCode:myUid(),mode,offer,answer:null,status:'pending',at:Date.now()});
  let done=0;const un=CLOUD.listen('invites/'+id,d=>{if(done||!d)return;if(d.answer){done=1;onAnswer(d.answer)}else if(d.status=='declined'){done=1;onDeclined&&onDeclined()}});
  return{id,cancel:async()=>{done=1;try{un&&un()}catch(e){}try{await CLOUD.del('invites/'+id)}catch(e){}}}};
CA.answerInvite=async(id,answer)=>CLOUD.set('invites/'+id,{answer,status:'accepted'},true);
CA.declineInvite=async id=>{try{await CLOUD.set('invites/'+id,{status:'declined'},true)}catch(e){}};
/* ---- toasts ---- */
function toast(html,btns){let box=document.getElementById('ctoast');if(!box){box=document.createElement('div');box.id='ctoast';box.style.cssText='position:fixed;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:250;display:flex;flex-direction:column;gap:8px;width:min(380px,94vw)';document.body.appendChild(box)}
 const t=document.createElement('div');t.style.cssText='background:linear-gradient(135deg,#2a1450,#14172e);border:2px solid #ffd60a;border-radius:14px;padding:12px;color:#fff;box-shadow:0 8px 24px #000a;font-size:14px;animation:tin .25s';t.innerHTML=`<div>${html}</div><div style="display:flex;gap:8px;margin-top:8px"></div>`;
 btns.forEach(([l,f,p])=>{const b=document.createElement('button');b.textContent=l;b.style.cssText=`flex:1;font:inherit;font-weight:800;padding:9px;border-radius:9px;border:1px solid #fff4;background:${p?'linear-gradient(#ff9a1f,#e85d04)':'#ffffff1a'};color:${p?'#000':'#fff'};cursor:pointer`;b.onclick=()=>{t.remove();f()};t.lastChild.appendChild(b)});box.appendChild(t);
 if(!document.getElementById('tinS')){const s=document.createElement('style');s.id='tinS';s.textContent='@keyframes tin{from{transform:translateY(-20px);opacity:0}}';document.head.appendChild(s)}return t}
const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shownInv=new Set();
function listenAll(){const me=CA.uid();CA.subs.forEach(u=>{try{u()}catch(e){}});CA.subs=[];
 CA.subs.push(CLOUD.listenQuery('requests',[['to','==',me]],docs=>{CA.incoming=docs.filter(d=>d.status=='pending');CA.emit('requests');CA.incoming.forEach(r=>{if(shownInv.has(r.id))return;shownInv.add(r.id);if(location.pathname.endsWith('friends.html'))return;toast(`👥 <b>${esc2((r.fromCard||{}).n||'Someone')}</b> wants to be your friend!`,[['Accept',()=>CA.accept(r)],['Later',()=>{},0]])})}));
 CA.subs.push(CLOUD.listenQuery('requests',[['from','==',me]],async docs=>{for(const r of docs)if(r.status=='accepted'){try{await CLOUD.set('users/'+me+'/friends/'+r.to,{at:Date.now()});await CLOUD.del('requests/'+r.id)}catch(e){}await CA.refreshFriends()}}));
 CA.subs.push(CLOUD.listenQuery('invites',[['to','==',me]],docs=>{CA.invites=docs.filter(d=>d.status=='pending'&&Date.now()-d.at<300000);CA.emit('invites');CA.invites.forEach(inv=>{if(shownInv.has('i'+inv.id+inv.at))return;shownInv.add('i'+inv.id+inv.at);if(isBlocked(inv.fromCode))return CA.declineInvite(inv.id);
   toast(`⚔️ <b>${esc2(inv.fromName)}</b> challenges you to a match!`,[['Accept',()=>{if(inv.mode=='clash'&&!location.pathname.endsWith('arena.html'))location.href='arena.html?accept='+encodeURIComponent(inv.id);else if(window.acceptInvite)window.acceptInvite(inv.id);else location.href='start.html?accept='+encodeURIComponent(inv.id)},1],['Decline',()=>CA.declineInvite(inv.id)]])})}))}
/* ---- after sign-in ---- */
let started=0;
async function afterAuth(){const me=CA.uid();if(!me){CA.subs.forEach(u=>{try{u()}catch(e){}});CA.subs=[];clearInterval(CA.hb);started=0;return}
 if(started)return;started=1;
 try{let doc=await CLOUD.get('users/'+me);
  if(doc&&doc.code&&doc.code!=myUid())store.set('uid',doc.code);
  else if(!doc){let code=myUid();for(let i=0;i<5;i++){const r=await CLOUD.query('users',[['code','==',code]]);if(!r.length)break;code='MBA-'+b32()}store.set('uid',code)}
  const p=getProf();if(p.name==='Player'&&CLOUD.user.name){p.name=CLOUD.user.name;saveProf(p)}
  await CA.pushCard();
  const main=await CLOUD.get(SVP()+'main'),cs=csync(),pr=getProf(),hasLocal=(pr.w+pr.l)>0||(await idb.all()).length>0;
  if(!main)await CA.syncUp();
  else if(cs.uid!=me){if(!hasLocal||confirm('Load your saved game from the cloud? This replaces the profile and fighters on this device.\n\nOK = load cloud save\nCancel = keep this device and overwrite the cloud')){await CA.syncDown();return location.reload()}else{store.set('csync',{uid:me,at:0,h:{ls:'',c:{}}});await CA.syncUp()}}
  else if(main.at>cs.at){await CA.syncDown();return location.reload()}
  else await CA.syncUp();
  await CA.refreshFriends();listenAll();CA.hb=setInterval(()=>{CLOUD.set('users/'+me,{seen:Date.now()},true).catch(()=>{});CA.refreshFriends()},60000)}catch(e){console.error('afterAuth',e);CA.status='Could not reach the cloud'}
 CA.emit('status')}
CLOUD.init().then(()=>{if(CLOUD.on)CLOUD.onChange(u=>{if(!u){started=0;CA.subs.forEach(x=>{try{x()}catch(e){}});CA.subs=[]}afterAuth();CA.emit('auth')})});
/* ---- sign in / create account window ---- */
function cloudModal(tab){tab=tab||'acct';document.getElementById('amod')?.remove();let mode='in';const m=document.createElement('div');m.id='amod';
 m.innerHTML=`<style>#amod{position:fixed;inset:0;z-index:200;background:#000c;display:flex;align-items:center;justify-content:center;padding:14px}#amod .bx{background:#12142a;border:2px solid #ffffff2a;border-radius:18px;width:min(420px,100%);max-height:92vh;overflow:auto;padding:18px;display:flex;flex-direction:column;gap:10px;color:#fff;font-size:14px}#amod h3{margin:0;font-size:21px;color:#ffb347}#amod input[type=text],#amod input[type=password],#amod input[type=email]{font:inherit;padding:11px;border-radius:10px;border:0;width:100%;box-sizing:border-box;background:#fff;color:#111}#amod .tb{display:flex;gap:6px}#amod .tb button{flex:1;font:inherit;font-weight:800;color:#fff;background:#ffffff14;border:2px solid transparent;border-radius:10px;padding:9px}#amod .tb button.on{background:#ff9a1f;color:#000}#amod .b{font:inherit;font-weight:800;color:#fff;background:#ffffff1a;border:1px solid #fff3;border-radius:10px;padding:11px;cursor:pointer}#amod .b.p{background:linear-gradient(#ff9a1f,#e85d04);border-color:#ffd60a;color:#000}#amod small{color:#ffffffaa}#amod .er{color:#ff8a80;min-height:1.1em}#amod a{color:#9ad;cursor:pointer;text-decoration:underline}</style><div class="bx" id="abx"></div>`;document.body.appendChild(m);
 const bx=m.querySelector('#abx'),close=()=>m.remove();m.onclick=e=>{if(e.target==m)close()};
 const draw=()=>{const u=CLOUD.user;const tabs=`<div class="tb"><button data-t="acct" class="${tab=='acct'?'on':''}">☁️ Account</button><button data-t="save" class="${tab=='save'?'on':''}">💾 Backup file</button></div>`;let body='';
  if(tab=='save')body=`<h3>Backup file</h3><small>Your game also saves to the cloud when you are signed in. A file is an extra copy you keep yourself.</small><button class="b p" id="sv">💾 Save backup file</button><label class="b" style="text-align:center">📂 Restore from file<input type="file" accept=".json,application/json" id="rf" hidden></label><div class="er" id="er"></div>`;
  else if(u)body=`<h3>Signed in</h3><div style="display:flex;align-items:center;gap:12px">${pfpHTML(getProf(),54)}<div><b style="font-size:17px">${esc2(getProf().name)}</b><br><small>${esc2(u.email||'')}</small><br><small>Player ID: <b style="color:#ffd60a">${myUid()}</b></small></div></div><small id="ss">☁️ ${esc2(CA.status||'Connected')}</small><button class="b p" id="sn">🔄 Sync now</button><button class="b" id="so">Sign out</button><small>Your profile, record, friends and custom fighters save to your account automatically and load on any device you sign in on.</small>`;
  else body=`<h3>${mode=='up'?'Create account':'Sign in'}</h3><input type="email" id="em" placeholder="Email" autocomplete="email">${mode=='up'?'<input type="text" id="un" maxlength="14" placeholder="Username (shown to friends)">':''}<input type="password" id="pw" placeholder="Password (6+ characters)" autocomplete="${mode=='up'?'new-password':'current-password'}"><div class="er" id="er"></div><button class="b p" id="go">${mode=='up'?'Create account':'Sign in'}</button><small>${mode=='up'?'Already have an account?':'New here?'} <a id="sw">${mode=='up'?'Sign in':'Create an account'}</a>${mode=='in'?' · <a id="fg">Forgot password?</a>':''}</small>`;
  bx.innerHTML=tabs+body+'<button class="b" id="cl">Close</button>';bx.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});bx.querySelector('#cl').onclick=close;
  const er=t=>{const e=bx.querySelector('#er');if(e)e.textContent=t},q=s=>bx.querySelector(s);
  if(q('#sw'))q('#sw').onclick=()=>{mode=mode=='up'?'in':'up';draw()};
  if(q('#fg'))q('#fg').onclick=async()=>{const e=q('#em').value.trim();if(!e)return er('Type your email first.');try{await CLOUD.reset(e);er('✔ Password reset email sent.')}catch(x){er(x.message)}};
  if(q('#go'))q('#go').onclick=async()=>{const b=q('#go');b.disabled=true;try{const e=q('#em').value.trim(),p=q('#pw').value;if(mode=='up'){const n=q('#un').value.trim();if(!n)throw new Error('Choose a username.');await CLOUD.signUp(e,p,n);const pr=getProf();pr.name=n;saveProf(pr)}else await CLOUD.signIn(e,p);close()}catch(x){er(x.message);b.disabled=false}};
  if(q('#so'))q('#so').onclick=async()=>{await CA.syncUp();await CLOUD.signOut();store.set('csync',{uid:'',at:0,h:{ls:'',c:{}}});close()};
  if(q('#sn'))q('#sn').onclick=async()=>{q('#sn').disabled=true;await CA.syncUp();await CA.pushCard();await CA.refreshFriends();draw()};
  if(q('#sv'))q('#sv').onclick=async()=>{const r=await saveFile();er(r=='cancel'?'':'✔ Backup '+(r=='shared'?'shared':'saved')+'.')};
  if(q('#rf'))q('#rf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(!confirm('Restore this save? It replaces the profile and settings on this device.'))return;await restoreSave(o);location.reload()}catch(x){er(x.message||'Could not read that file.')}}};
 draw();CA.on('status',()=>{const s=m.querySelector('#ss');if(s)s.textContent='☁️ '+CA.status});CA.on('auth',()=>{if(document.body.contains(m))draw()})}
