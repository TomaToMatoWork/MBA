/* Accounts (on this device): several accounts, switch, delete, password + recovery (security question + PIN).
   Each account keeps its own progress, custom fighters, profile and Player ID. Data lives only on this device. */
const aesc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const QUESTIONS=['What is your favorite color?','What is your favorite food?','What was your first pet\'s name?','What city were you born in?','Who is your favorite fighter?','What is your favorite game?'];
const AIDX={
 get(){try{return JSON.parse(localStorage.getItem('mbx_idx'))||{cur:null,list:[]}}catch(e){return{cur:null,list:[]}}},
 set(x){try{localStorage.setItem('mbx_idx',JSON.stringify(x))}catch(e){}}};
/* old single-password accounts become the first account */
(function migrate(){const x=AIDX.get();if(x.list.length)return;const a=getAcct();if(a&&a.hash){x.list.push({id:a.uid||myUid(),name:a.name||'Player',salt:a.salt,hash:a.hash,at:a.created||Date.now()});x.cur=x.list[0].id;AIDX.set(x)}})();
const acctOf=id=>AIDX.get().list.find(a=>a.id==id);
const curAcct=()=>{const x=AIDX.get();return x.list.find(a=>a.id==x.cur)||null};
function mirror(e){if(e)store.set('acct',{uid:e.id,name:e.name,salt:e.salt,hash:e.hash,created:e.at});else try{localStorage.removeItem('mba_acct')}catch(x){}}
const normA=t=>String(t||'').trim().toLowerCase().replace(/\s+/g,' ');
/* too many wrong tries -> short wait */
const Tries={get(){try{return JSON.parse(localStorage.getItem('mbx_fail'))||{n:0,until:0}}catch(e){return{n:0,until:0}}},
 left(){return Math.max(0,Math.ceil((this.get().until-Date.now())/1000))},
 bad(){const t=this.get();t.n++;if(t.n>=5){t.until=Date.now()+30000*Math.min(t.n-4,6)}try{localStorage.setItem('mbx_fail',JSON.stringify(t))}catch(e){}},
 good(){try{localStorage.removeItem('mbx_fail')}catch(e){}}};
const checkPw=async(e,pw)=>await hashPw(pw,e.salt)===e.hash;
async function guard(fn){const w=Tries.left();if(w)throw new Error(`Too many wrong tries. Wait ${w}s.`);const r=await fn();if(r)Tries.good();else Tries.bad();return r}
/* ---- per-account data vault (IndexedDB, separate from the game's own data) ---- */
const Vault={open:()=>new Promise((r,j)=>{const q=indexedDB.open('mbx_vault',1);q.onupgradeneeded=()=>q.result.createObjectStore('v',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}),
 async get(id){const d=await this.open();return new Promise(r=>{const q=d.transaction('v').objectStore('v').get(id);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})},
 async put(id,data){const d=await this.open();return new Promise((r,j)=>{const t=d.transaction('v','readwrite');t.objectStore('v').put({id,data});t.oncomplete=r;t.onerror=()=>j(t.error)})},
 async del(id){const d=await this.open();return new Promise(r=>{const t=d.transaction('v','readwrite');t.objectStore('v').delete(id);t.oncomplete=r})}};
const KEEP=['mba_remember','mba_csync','mba_in','mba_chat_off'];
async function wipeLive(){const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('mba_')&&!KEEP.includes(k))ks.push(k)}ks.forEach(k=>localStorage.removeItem(k));
 try{const d=await idb.open();await new Promise(r=>{const t=d.transaction('chars','readwrite');t.objectStore('chars').clear();t.oncomplete=r;t.onerror=r})}catch(e){}}
const flagIn=rm=>{store.set('remember',!!rm);try{sessionStorage.setItem('mba_in','1')}catch(e){}};
async function saveCurrent(){const x=AIDX.get();if(x.cur)await Vault.put(x.cur,await buildSave())}
/* make the live game data belong to account `id` */
async function switchTo(id,rm){const x=AIDX.get(),e=x.list.find(a=>a.id==id);if(!e)throw new Error('Account not found.');
 if(x.cur&&x.cur!=id)await saveCurrent();
 if(x.cur!=id){const v=await Vault.get(id);await wipeLive();if(v&&v.data)await restoreSave(v.data)}
 x.cur=id;AIDX.set(x);mirror(e);flagIn(rm);location.reload()}
async function createAccount(f){const name=f.name.trim().slice(0,14);
 if(!name)throw new Error('Choose a username.');if(f.pw.length<4)throw new Error('Password must be at least 4 characters.');if(f.pw!==f.pw2)throw new Error('The two passwords do not match.');
 if(!f.a.trim())throw new Error('Type an answer for your recovery question.');if(!/^\d{4,6}$/.test(f.pin))throw new Error('PIN must be 4 to 6 digits.');
 const x=AIDX.get();if(x.list.some(a=>a.name.toLowerCase()==name.toLowerCase()))throw new Error('That username is already used on this device.');
 if(x.cur)await saveCurrent();
 if(x.cur||x.list.length){await wipeLive()}            /* a new account starts fresh; the claimed guest data (first account) is kept */
 const id=myUid(),salt=b32()+b32(),qs=b32(),ps=b32();
 const e={id,name,salt,hash:await hashPw(f.pw,salt),q:f.q,qs,qh:await hashPw(normA(f.a),qs),ps,ph:await hashPw(f.pin,ps),at:Date.now()};
 x.list.push(e);x.cur=id;AIDX.set(x);mirror(e);const p=getProf();p.name=name;saveProf(p);flagIn(f.rm);return e}
async function removeAccount(id){const x=AIDX.get();x.list=x.list.filter(a=>a.id!=id);await Vault.del(id);
 if(x.cur==id){x.cur=null;await wipeLive();mirror(null);store.set('remember',false);try{sessionStorage.removeItem('mba_in')}catch(e){}}
 AIDX.set(x)}
async function resetPassword(id,ans,pin,npw){const x=AIDX.get(),e=x.list.find(a=>a.id==id);if(!e||!e.qh)throw new Error('This account has no recovery set up. Restore a backup instead.');
 if(npw.length<4)throw new Error('New password must be at least 4 characters.');
 const ok=await guard(async()=>(await hashPw(normA(ans),e.qs)===e.qh)&&(await hashPw(pin,e.ps)===e.ph));if(!ok)throw new Error('Answer or PIN is wrong.');
 e.salt=b32()+b32();e.hash=await hashPw(npw,e.salt);AIDX.set(x);if(x.cur==id)mirror(e);return e}
function signOut(){store.set('remember',false);try{sessionStorage.removeItem('mba_in')}catch(e){}}
const needLock=()=>{const x=AIDX.get();return x.list.length>0&&(!x.cur||!signedIn())};

/* ================= UI ================= */
const ACSS=`#amod,#alock{position:fixed;inset:0;z-index:500;background:#05070dd9;backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:14px;font-family:inherit;color:#fff}#alock{background:radial-gradient(circle at 50% 0,#1b2150,#0b0d17 70%);z-index:450}
.acx{width:min(430px,100%);max-height:94vh;overflow:auto;background:linear-gradient(#171b3a,#10132a);border:1px solid #6e7dff55;border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:11px;box-shadow:0 0 40px #4a5cff33;font-size:14px}
.acx h3{margin:0;font-size:21px;color:#ffb347}.acx small,.acx .mut{color:#ffffffa8;font-size:12.5px}.acx .er{color:#ff8a80;min-height:1.1em;font-size:13px}.acx .ok{color:#7dffb0;font-size:13px}
.acx input[type=text],.acx input[type=password],.acx input[type=tel],.acx select{font:inherit;padding:11px;border-radius:10px;border:1px solid #ffffff30;width:100%;box-sizing:border-box;background:#0b0e20;color:#fff;outline:none}.acx input:focus,.acx select:focus{border-color:#35e0ff;box-shadow:0 0 0 2px #35e0ff33}
.acx .tb{display:flex;gap:6px}.acx .tb button{flex:1;font:inherit;font-weight:800;color:#fff;background:#ffffff12;border:1px solid transparent;border-radius:11px;padding:9px 4px}.acx .tb button.on{background:linear-gradient(#ff9a1f,#e85d04);color:#000}
.acx .b{font:inherit;font-weight:800;color:#fff;background:#ffffff1a;border:1px solid #ffffff33;border-radius:12px;padding:11px;cursor:pointer}.acx .b.p{background:linear-gradient(#ff9a1f,#e85d04);border-color:#ffd60a;color:#000}.acx .b.d{background:#7a1020;border-color:#ff5a6e}.acx .b:disabled{opacity:.5}
.acx .lk{background:none;border:0;color:#8fd2ff;text-decoration:underline;font:inherit;font-size:13px;cursor:pointer;padding:2px}
.acx label.ck{display:flex;gap:8px;align-items:center;font-size:13px}.acx label.f{display:flex;flex-direction:column;gap:5px;font-weight:700;font-size:12.5px;color:#ffd9a0}
.acx .al{display:flex;flex-direction:column;gap:8px}.acx .ai{display:flex;align-items:center;gap:10px;background:#ffffff0d;border:1px solid #ffffff1f;border-radius:14px;padding:9px 10px}.acx .ai.cur{border-color:#35e0ff;background:#35e0ff14}
.acx .av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:18px;color:#000;flex:none}.acx .ai .t{flex:1;min-width:0}.acx .ai .t b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.acx .ai button{font:inherit;font-weight:800;border-radius:10px;border:1px solid #ffffff33;background:#ffffff1a;color:#fff;padding:7px 11px;cursor:pointer}.acx .ai button.x{color:#ff8a80}
.acx .big{font-size:46px;text-align:center}.acx .ctr{text-align:center}.acx hr{border:0;border-top:1px solid #ffffff1f;width:100%;margin:2px 0}.acx .warn{background:#ffb34720;border:1px solid #ffb347;border-radius:10px;padding:8px 10px;font-size:12.5px}`;
const avCol=n=>{let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%360;return`hsl(${h} 85% 62%)`};
const avHTML=e=>`<div class="av" style="background:${avCol(e.name)}">${aesc((e.name||'?')[0].toUpperCase())}</div>`;
function acctUI(host,o){ /* o.lock: full-screen lock; o.tab; view state machine */
 let view=o.view||'main',tab=o.tab||'acct',busy=0;const bx=host.querySelector('.acx');
 const close=()=>{if(o.lock)return;host.remove()},$=s=>bx.querySelector(s),val=s=>($(s)||{value:''}).value,chk=s=>!!($(s)&&$(s).checked);
 const er=(t,good)=>{const e=$('#er');if(e){e.textContent=t||'';e.className=good?'ok':'er'}};
 const run=async(btn,fn)=>{if(busy)return;busy=1;if(btn)btn.disabled=true;try{await fn()}catch(e){er(e.message||'Something went wrong.')}busy=0;if(btn&&btn.isConnected)btn.disabled=false};
 const qOpts=sel=>QUESTIONS.map(q=>`<option ${q==sel?'selected':''}>${aesc(q)}</option>`).join('');
 const form=()=>`<label class="f">Username<input type="text" id="un" maxlength="14" autocomplete="off" placeholder="Your name" value="${AIDX.get().list.length||getProf().name==='Player'?'':aesc(getProf().name)}"></label>
  <label class="f">Password (4+ characters)<input type="password" id="pw" autocomplete="new-password"></label><label class="f">Repeat password<input type="password" id="pw2" autocomplete="new-password"></label>
  <hr><small>Recovery: if you forget your password, you can set a new one with the answer <b>and</b> your PIN.</small>
  <label class="f">Recovery question<select id="qq">${qOpts()}</select></label><label class="f">Your answer<input type="text" id="qa" autocomplete="off" placeholder="e.g. blue"></label>
  <label class="f">PIN (4 to 6 digits)<input type="tel" id="pin" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="••••"></label>
  <label class="ck"><input type="checkbox" id="rm" checked> Keep me signed in on this device</label>`;
 const getForm=()=>({name:val('#un'),pw:val('#pw'),pw2:val('#pw2'),q:val('#qq'),a:val('#qa'),pin:val('#pin'),rm:chk('#rm')});
 const list=(x,mode)=>`<div class="al">${x.list.map(a=>`<div class="ai ${a.id==x.cur?'cur':''}">${avHTML(a)}<div class="t"><b>${aesc(a.name)}</b><small>${a.id}${a.id==x.cur?' · current':''}${a.qh?'':' · no recovery'}</small></div>${a.id==x.cur&&mode!='lock'?'':`<button data-sw="${a.id}">${mode=='lock'?'Sign in':'Switch'}</button>`}${mode=='lock'?'':`<button class="x" data-del="${a.id}">🗑</button>`}</div>`).join('')}</div>`;
 const draw=()=>{const x=AIDX.get(),cur=x.list.find(a=>a.id==x.cur),inn=cur&&signedIn();let h='';
  const tabs=()=>o.lock?'':`<div class="tb"><button data-t="acct" class="${tab=='acct'?'on':''}">👤 Accounts</button><button data-t="sec" class="${tab=='sec'?'on':''}">🔐 Security</button><button data-t="save" class="${tab=='save'?'on':''}">💾 Backup</button></div>`;
  const back=(to)=>`<button class="lk" data-go="${to}">← Back</button>`;
  if(view=='main'&&tab=='acct'){
   if(!x.list.length)h=`${tabs()}<h3>Create your account</h3><small>An account locks your progress with a password and gives you a Player ID. Everything you have now becomes this account. You can add more accounts later.</small>${form()}<div class="er" id="er"></div><button class="b p" id="mk">Create account</button>`;
   else h=`${tabs()}<h3>${inn?'Your accounts':'Accounts'}</h3>${inn?`<small>Signed in as <b>${aesc(cur.name)}</b>. Switching saves this account and opens the other one.</small>`:''}${cur&&!cur.qh?`<div class="warn">⚠ <b>${aesc(cur.name)}</b> has no password recovery yet. <button class="lk" data-t="sec">Set it up</button></div>`:''}${list(x,'main')}<div class="er" id="er"></div><button class="b p" data-go="new">➕ New account</button>${inn?'<button class="b" id="so">Sign out</button>':''}`}
  else if(view=='new')h=`${o.lock?'':tabs()}<h3>New account</h3><div class="warn">A new account starts with fresh progress. ${cur?`Your current progress stays saved under <b>${aesc(cur.name)}</b>.`:''}</div>${form()}<div class="er" id="er"></div><button class="b p" id="mk">Create account</button>${back(o.lock?'pick':'main')}`;
  else if(view.startsWith('sw:')){const t=acctOf(view.slice(3));h=`${o.lock?'':tabs()}<div class="big">🔐</div><h3 class="ctr">${aesc(t.name)}</h3><input type="password" id="pw" placeholder="Password" autocomplete="current-password"><label class="ck"><input type="checkbox" id="rm" checked> Keep me signed in</label><div class="er" id="er"></div><button class="b p" id="sw">${t.id==x.cur?'Sign in':'Switch to this account'}</button><div class="ctr"><button class="lk" data-go="rst:${t.id}">Forgot password?</button></div>${o.lock?`<div class="ctr"><button class="lk" data-go="pick">Other accounts / new account</button></div>`:back('main')}`}
  else if(view.startsWith('rst:')){const t=acctOf(view.slice(4));h=t.qh?`${o.lock?'':tabs()}<h3>Reset password</h3><small>Answer your recovery question and type your PIN.</small><label class="f">${aesc(t.q||QUESTIONS[0])}<input type="text" id="qa" autocomplete="off"></label><label class="f">PIN<input type="tel" id="pin" inputmode="numeric" maxlength="6" autocomplete="off"></label><label class="f">New password<input type="password" id="pw" autocomplete="new-password"></label><label class="f">Repeat new password<input type="password" id="pw2" autocomplete="new-password"></label><div class="er" id="er"></div><button class="b p" id="rs">Set new password</button>${back('sw:'+t.id)}`
    :`<h3>No recovery set</h3><p class="mut">${aesc(t.name)} was made before recovery existed, so the password cannot be reset here. Restore a backup file, or sign in with your password.</p><button class="b" data-t="save" id="tosave">💾 Restore a backup</button>${back('sw:'+t.id)}`}
  else if(view.startsWith('del:')){const t=acctOf(view.slice(4));h=`${o.lock?'':tabs()}<h3>Delete ${aesc(t.name)}?</h3><div class="warn">This permanently erases this account on this device: progress, shop items, skins, custom fighters and friends. It cannot be undone. Make a backup first if you might want it back.</div><input type="password" id="pw" placeholder="Account password" autocomplete="current-password"><input type="text" id="cf" placeholder='Type DELETE to confirm' autocomplete="off"><div class="er" id="er"></div><button class="b d" id="dl">Delete account</button>${back('main')}`}
  else if(view=='pick'){h=`<div class="big">👥</div><h3 class="ctr">Choose an account</h3>${list(x,'lock')}<button class="b p" data-go="new">➕ New account</button>`}
  else if(tab=='sec'){ if(!cur)h=`${tabs()}<h3>Security</h3><p class="mut">Create an account first.</p>`;
   else h=`${tabs()}<h3>Security for ${aesc(cur.name)}</h3><small>Enter your current password to change anything here.</small><label class="f">Current password<input type="password" id="cpw" autocomplete="current-password"></label><hr><b>Change password</b><label class="f">New password<input type="password" id="pw" autocomplete="new-password"></label><label class="f">Repeat new password<input type="password" id="pw2" autocomplete="new-password"></label><button class="b" id="cp">Change password</button><hr><b>Recovery question and PIN</b><label class="f">Question<select id="qq">${qOpts(cur.q)}</select></label><label class="f">Answer<input type="text" id="qa" autocomplete="off"></label><label class="f">PIN (4 to 6 digits)<input type="tel" id="pin" inputmode="numeric" maxlength="6" autocomplete="off"></label><button class="b" id="cr">Save recovery</button><div class="er" id="er"></div>`}
  else if(tab=='save')h=`${tabs()}<h3>Backup &amp; restore</h3><small>A save file holds the current account's profile, record, friends, custom fighters and settings.</small><button class="b p" id="sv">💾 Save backup file</button><label class="b" style="text-align:center">📂 Restore from file<input type="file" accept=".json,application/json" id="rf" hidden></label><div class="er" id="er"></div>`;
  if(o.lock&&view=='main')h='';
  bx.innerHTML=h+(o.lock?'':'<button class="b" id="cl">Close</button>');wire()};
 const wire=()=>{bx.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;view='main';draw()});bx.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{view=b.dataset.go;if(view=='main')tab='acct';draw()});
  bx.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{view='sw:'+b.dataset.sw;draw()});bx.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{view='del:'+b.dataset.del;draw()});
  const cl=$('#cl');if(cl)cl.onclick=close;const so=$('#so');if(so)so.onclick=()=>{signOut();location.reload()};
  const enter=(id,fn)=>{const e=$(id);if(e)e.onkeydown=ev=>{if(ev.key=='Enter')fn()}};
  const mk=$('#mk');if(mk)mk.onclick=()=>run(mk,async()=>{const e=await createAccount(getForm());location.reload()});
  const sw=$('#sw');if(sw){const go=()=>run(sw,async()=>{const id=view.slice(3),t=acctOf(id);const ok=await guard(()=>checkPw(t,val('#pw')));if(!ok)return er('Wrong password.');
    if(id==AIDX.get().cur){flagIn(chk('#rm'));if(o.lock){host.remove();location.reload()}else location.reload()}else await switchTo(id,chk('#rm'))});sw.onclick=go;enter('#pw',go);const p=$('#pw');if(p)setTimeout(()=>p.focus(),50)}
  const rs=$('#rs');if(rs)rs.onclick=()=>run(rs,async()=>{if(val('#pw')!==val('#pw2'))return er('The two passwords do not match.');const id=view.slice(4);await resetPassword(id,val('#qa'),val('#pin'),val('#pw'));er('✔ Password changed. Sign in with the new one.',1);setTimeout(()=>{view='sw:'+id;draw()},900)});
  const dl=$('#dl');if(dl)dl.onclick=()=>run(dl,async()=>{const id=view.slice(4),t=acctOf(id);if(val('#cf').trim()!='DELETE')return er('Type DELETE to confirm.');const ok=await guard(()=>checkPw(t,val('#pw')));if(!ok)return er('Wrong password.');await removeAccount(id);location.reload()});
  const cp=$('#cp');if(cp)cp.onclick=()=>run(cp,async()=>{const x=AIDX.get(),e=x.list.find(a=>a.id==x.cur);if(!await guard(()=>checkPw(e,val('#cpw'))))return er('Current password is wrong.');if(val('#pw').length<4)return er('New password must be at least 4 characters.');if(val('#pw')!==val('#pw2'))return er('The two new passwords do not match.');
    e.salt=b32()+b32();e.hash=await hashPw(val('#pw'),e.salt);AIDX.set(x);mirror(e);er('✔ Password changed.',1);['#pw','#pw2','#cpw'].forEach(s=>{$(s).value=''})});
  const cr=$('#cr');if(cr)cr.onclick=()=>run(cr,async()=>{const x=AIDX.get(),e=x.list.find(a=>a.id==x.cur);if(!await guard(()=>checkPw(e,val('#cpw'))))return er('Current password is wrong.');if(!val('#qa').trim())return er('Type an answer.');if(!/^\d{4,6}$/.test(val('#pin')))return er('PIN must be 4 to 6 digits.');
    e.q=val('#qq');e.qs=b32();e.qh=await hashPw(normA(val('#qa')),e.qs);e.ps=b32();e.ph=await hashPw(val('#pin'),e.ps);AIDX.set(x);er('✔ Recovery saved.',1);$('#qa').value='';$('#pin').value=''});
  const sv=$('#sv');if(sv)sv.onclick=async()=>{sv.disabled=true;const r=await saveFile();sv.disabled=false;er(r=='cancel'?'':'✔ Backup '+(r=='shared'?'shared':'saved')+'. Keep the file somewhere safe.',1)};
  const rf=$('#rf');if(rf)rf.onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());if(!confirm('Restore this save? It replaces the progress of the current account (custom fighters are merged).'))return;await restoreSave(j);location.reload()}catch(x){er(x.message||'Could not read that file.')}};
  const ts=$('#tosave');if(ts)ts.onclick=()=>acctModal('save')};
 draw()}
function mountAcct(lock,opts){const id=lock?'alock':'amod';document.getElementById(id)?.remove();const m=document.createElement('div');m.id=id;m.innerHTML=`<style>${ACSS}</style><div class="acx"></div>`;document.body.appendChild(m);
 if(!lock)m.onclick=e=>{if(e.target==m)m.remove()};acctUI(m,{lock,...opts});return m}
function acctModal(tab){mountAcct(false,{tab:tab||'acct'})}
function gate(){if(!needLock()||document.getElementById('alock'))return;const x=AIDX.get(),single=x.list.length==1;mountAcct(true,{view:x.cur&&x.list.some(a=>a.id==x.cur)?'sw:'+x.cur:(single?'sw:'+x.list[0].id:'pick')})}
if(document.body)gate();else addEventListener('DOMContentLoaded',gate);
