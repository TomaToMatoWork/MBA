const b64=buf=>{let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function packCode(o){const s=JSON.stringify(o);if(window.CompressionStream){const cs=new CompressionStream('deflate-raw'),w=cs.writable.getWriter();w.write(new TextEncoder().encode(s));w.close();return 'M2-'+b64(await new Response(cs.readable).arrayBuffer())}return 'M1-'+b64(new TextEncoder().encode(s))}
async function unpackCode(c){c=(c||'').replace(/\s+/g,'');const k=c.slice(0,3),d=c.slice(3);if(k=='M1-')return JSON.parse(new TextDecoder().decode(unb64(d)));if(k=='M2-'){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(unb64(d));w.close();return JSON.parse(await new Response(ds.readable).text())}throw 0}

/* ---- Account (local), backup file, friends, favourites, head-to-head ---- */
const b32=()=>{const A='23456789ABCDEFGHJKMNPQRSTUVWXYZ';let s='';const r=crypto.getRandomValues(new Uint8Array(6));r.forEach(v=>s+=A[v%A.length]);return s};
const myUid=()=>{let u=store.get('uid',null);if(!u){u='MBA-'+b32();store.set('uid',u)}return u};
const getAcct=()=>store.get('acct',null);
async function hashPw(pw,salt){const enc=new TextEncoder().encode(salt+':'+pw);if(window.crypto&&crypto.subtle){const k=await crypto.subtle.importKey('raw',enc,'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:60000},k,256);return[...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,'0')).join('')}let h=5381,g=52711;for(const c of salt+':'+pw){h=(h*33^c.charCodeAt(0))>>>0;g=(g*31+c.charCodeAt(0)*7)>>>0}return 'f'+h.toString(16)+g.toString(16)}
const signedIn=()=>{if(window.MBA_FIREBASE||window.MBA_CLOUD_IMPL)return true;const a=getAcct();if(!a||!a.hash)return true;try{return !!store.get('remember',false)||sessionStorage.getItem('mba_in')=='1'}catch(e){return false}};
async function signIn(pw,remember){const a=getAcct();if(!a)return false;if(await hashPw(pw,a.salt)!==a.hash)return false;store.set('remember',!!remember);try{sessionStorage.setItem('mba_in','1')}catch(e){}return true}
function signOut(){store.set('remember',false);try{sessionStorage.removeItem('mba_in')}catch(e){}}
/* ---- backup / restore: everything this game saves on the device ---- */
async function buildSave(){const ls={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('mba_')&&!['mba_remember','mba_csync','mba_in'].includes(k))ls[k]=localStorage.getItem(k)}return{app:'MBA',v:1,at:Date.now(),ls,chars:await idb.all()}}
async function restoreSave(o){if(!o||o.app!='MBA'||!o.ls)throw new Error('This is not a Multiversal Battle Arena save file.');Object.entries(o.ls).forEach(([k,v])=>localStorage.setItem(k,v));for(const c of o.chars||[])await idb.put(c);try{sessionStorage.setItem('mba_in','1')}catch(e){}}
async function saveFile(){const o=await buildSave(),txt=JSON.stringify(o),name=`MBA_save_${(getProf().name||'player').replace(/[^\w]/g,'')}.json`;const blob=new Blob([txt],{type:'application/json'});
 try{if(navigator.canShare&&navigator.canShare({files:[new File([blob],name,{type:'application/json'})]})){await navigator.share({files:[new File([blob],name,{type:'application/json'})],title:'MBA save'});return'shared'}}catch(e){if(e&&e.name=='AbortError')return'cancel'}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return'downloaded'}
/* ---- favourite fighters ---- */
const useAll=()=>store.get('use',{});
function thumbOf(c){return new Promise(res=>{const u=c.sprites&&c.sprites.stance;if(!u)return res('');const im=new Image();im.onload=()=>{const k=document.createElement('canvas');k.width=k.height=56;const x=k.getContext('2d'),w=im.width,h=im.height,s=Math.min(w,h*.6);x.drawImage(im,Math.max(0,(w-s)/2),0,s,s,0,0,56,56);res(k.toDataURL('image/png'))};im.onerror=()=>res('');im.src=u})}
async function trackUse(chars,won){const U=useAll();for(const c of chars){const e=U[c.id]||{n:c.name,cu:c.pack||!c.custom?0:1,p:0,w:0};e.n=c.name;e.p++;if(won)e.w++;if(e.cu&&!e.img)e.img=await thumbOf(c);U[c.id]=e}store.set('use',U)}
const topUse=(n=5,U=useAll())=>Object.entries(U).map(([id,e])=>({id,...e})).sort((a,b)=>b.p-a.p||b.w-a.w).slice(0,n);
/* ---- friends ---- */
const getFr=()=>store.get('friends',[]),setFr=l=>store.set('friends',l),getBl=()=>store.get('blocked',[]),setBl=l=>store.set('blocked',l);
const h2h=()=>store.get('h2h',{}),isBlocked=u=>getBl().some(b=>b.u==u),isFriend=u=>getFr().some(f=>f.u==u);
function myCard(full){const p=getProf(),r=pRec(p),fav=topUse(3).map(e=>({id:e.id,n:e.n,cu:e.cu,img:e.cu?e.img:'',p:e.p,w:e.w}));
 const small=x=>x&&x.k=='img'&&x.v.length>7000?null:x;
 return{u:myUid(),n:p.name,t:p.tag,p:full?p.pfp:(small(p.pfp)||{k:'emoji',v:'🔥'}),b:p.bg,bn:full?p.banner:(p.banner&&p.banner.k=='img'?{k:'grad',v:0}:p.banner),c:p.card,w:r.w,l:r.l,bs:p.best||0,st:p.streak||0,fav}}
const cardProf=c=>({u:c.u,name:c.n,tag:c.t,pfp:c.p,bg:c.b,banner:c.bn,card:c.c,w:c.w,l:c.l,best:c.bs,streak:c.st,fav:c.fav||[]});
async function cardCode(){return 'F1-'+(await packCode(myCard(false))).slice(3)}
async function readCard(code){code=(code||'').replace(/\s+/g,'');if(!code.startsWith('F1-'))throw new Error('That is not a friend code.');const o=await unpackCode('M2-'+code.slice(3));if(!o||!o.u||!o.n)throw new Error('That friend code is damaged.');return o}
function addFriend(card){if(card.u==myUid())throw new Error('That is your own code!');if(isBlocked(card.u))throw new Error('You blocked this player. Unblock them first.');const l=getFr(),i=l.findIndex(f=>f.u==card.u);card.added=i>=0?l[i].added:Date.now();card.seen=Date.now();if(i>=0)l[i]=card;else l.push(card);setFr(l);return i<0}
function seeOpponent(card){/* update friend snapshot / recent list after meeting online */const l=getFr(),i=l.findIndex(f=>f.u==card.u);if(i>=0){card.added=l[i].added;card.seen=Date.now();l[i]=card;setFr(l)}else{const r=store.get('recent',[]).filter(x=>x.u!=card.u);r.unshift({...card,seen:Date.now()});store.set('recent',r.slice(0,10))}}
function h2hRec(u,won){const H=h2h(),e=H[u]||{w:0,l:0};won?e.w++:e.l++;H[u]=e;store.set('h2h',H)}
const unfriend=u=>setFr(getFr().filter(f=>f.u!=u));
function blockUser(u,name){setFr(getFr().filter(f=>f.u!=u));store.set('frin',store.get('frin',[]).filter(x=>x.u!=u));store.set('frout',store.get('frout',[]).filter(x=>x.u!=u));store.set('recent',store.get('recent',[]).filter(x=>x.u!=u));if(!isBlocked(u))setBl([...getBl(),{u,n:name||u,at:Date.now()}])}
const unblock=u=>setBl(getBl().filter(b=>b.u!=u));
/* ---- recent teams ---- */
function rememberTeam(chars){if(chars.length<2)return;const ids=chars.map(c=>c.id),k=ids.join(),l=store.get('teams',[]).filter(t=>t.ids.join()!=k);l.unshift({ids,names:chars.map(c=>c.name),at:Date.now()});store.set('teams',l.slice(0,6))}

const profCard=p=>({u:p.u,n:p.name,t:p.tag,p:p.pfp,b:p.bg,bn:p.banner,c:p.card,w:p.w,l:p.l,bs:p.best||0,st:p.streak||0,fav:p.fav||[]});
