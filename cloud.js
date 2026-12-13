/* ---- Cloud adapter: Firebase (Auth + Firestore). Everything else talks to window.CLOUD only. ---- */
const CLOUD={on:false,impl:null,user:null,cbs:[],err:'',
 onChange(f){CLOUD.cbs.push(f);f(CLOUD.user)},_fire(){CLOUD.cbs.forEach(f=>{try{f(CLOUD.user)}catch(e){console.error(e)}})},
 async init(){if(CLOUD._p)return CLOUD._p;return CLOUD._p=(async()=>{try{
   if(window.MBA_CLOUD_IMPL)CLOUD.impl=window.MBA_CLOUD_IMPL;
   else if(window.MBA_FIREBASE&&window.MBA_FIREBASE.apiKey)CLOUD.impl=await fbImpl(window.MBA_FIREBASE);
   if(!CLOUD.impl)return;CLOUD.on=true;
   await new Promise(res=>{let first=1;CLOUD.impl.onAuth(u=>{CLOUD.user=u;if(first){first=0;res()}CLOUD._fire()})})}catch(e){CLOUD.err=String(e.message||e);CLOUD.on=false;console.error('cloud init',e)}})()},
 /* thin wrappers */
 signUp:(e,p,n)=>CLOUD.impl.signUp(e,p,n),signIn:(e,p)=>CLOUD.impl.signIn(e,p),signOut:()=>CLOUD.impl.signOut(),reset:e=>CLOUD.impl.reset(e),
 get:p=>CLOUD.impl.get(p),set:(p,d,m)=>CLOUD.impl.set(p,JSON.parse(JSON.stringify(d)),!!m),del:p=>CLOUD.impl.del(p),
 list:p=>CLOUD.impl.list(p),query:(p,w)=>CLOUD.impl.query(p,w),listen:(p,cb)=>CLOUD.impl.listen(p,cb),listenQuery:(p,w,cb)=>CLOUD.impl.listenQuery(p,w,cb)};
async function fbImpl(cfg){const B='https://www.gstatic.com/firebasejs/10.12.2/';
 const [A,Au,F]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
 const app=A.initializeApp(cfg),au=Au.getAuth(app),db=F.initializeFirestore(app,{experimentalAutoDetectLongPolling:true});
 const R=p=>F.doc(db,...p.split('/')),Cl=p=>F.collection(db,...p.split('/')),W=w=>(w||[]).map(([f,o,v])=>F.where(f,o,v)),snapDocs=s=>s.docs.map(d=>({id:d.id,...d.data()}));
 const nice=e=>{const m={'auth/email-already-in-use':'That email already has an account. Try signing in.','auth/invalid-email':'That email address does not look right.','auth/weak-password':'Choose a stronger password (6+ characters).','auth/invalid-credential':'Wrong email or password.','auth/wrong-password':'Wrong email or password.','auth/user-not-found':'Wrong email or password.','auth/too-many-requests':'Too many tries. Wait a minute and try again.','auth/network-request-failed':'No internet connection.','auth/unauthorized-domain':'This website is not allowed in your Firebase project yet (Authentication → Settings → Authorized domains).'};const x=new Error(m[e.code]||e.message||'Something went wrong.');x.code=e.code;return x};
 const wrap=async f=>{try{return await f()}catch(e){throw nice(e)}};
 return{onAuth:cb=>Au.onAuthStateChanged(au,u=>cb(u?{uid:u.uid,email:u.email,name:u.displayName||''}:null)),
  signUp:(e,p,n)=>wrap(async()=>{const c=await Au.createUserWithEmailAndPassword(au,e,p);if(n)await Au.updateProfile(c.user,{displayName:n})}),
  signIn:(e,p)=>wrap(()=>Au.signInWithEmailAndPassword(au,e,p)),signOut:()=>Au.signOut(au),reset:e=>wrap(()=>Au.sendPasswordResetEmail(au,e)),
  async get(p){const s=await F.getDoc(R(p));return s.exists()?s.data():null},set:(p,d,m)=>F.setDoc(R(p),d,m?{merge:true}:undefined),del:p=>F.deleteDoc(R(p)),
  async list(p){return snapDocs(await F.getDocs(Cl(p)))},async query(p,w){return snapDocs(await F.getDocs(F.query(Cl(p),...W(w))))},
  listen:(p,cb)=>F.onSnapshot(R(p),s=>cb(s.exists()?s.data():null),()=>{}),
  listenQuery:(p,w,cb)=>F.onSnapshot(F.query(Cl(p),...W(w)),s=>cb(snapDocs(s)),()=>{})}}
