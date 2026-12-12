/* ---- Player profile: name, picture, background, record, history, match prefs ---- */
const PBG=[['Sunset','linear-gradient(135deg,#ff9a1f,#c2185b)'],['Ocean','linear-gradient(135deg,#00b4db,#0d3b8e)'],['Forest','linear-gradient(135deg,#43e97b,#0b6b3a)'],['Royal','linear-gradient(135deg,#a24bff,#2a0a6b)'],['Ember','linear-gradient(135deg,#ff5252,#5a0a0a)'],['Frost','linear-gradient(135deg,#d8f3ff,#4a90d9)'],['Gold','linear-gradient(135deg,#ffe259,#b8860b)'],['Night','linear-gradient(135deg,#232526,#0b0d17)'],['Candy','linear-gradient(135deg,#ff9de2,#7f5cff)'],['Toxic','linear-gradient(135deg,#d4fc79,#3b8d2a)'],['Storm','radial-gradient(circle at 30% 30%,#ffe94a,#2b2f6b 70%)'],['Void','radial-gradient(circle at 50% 50%,#7b2ff7,#050014 75%)']];
const PEMO=['🔥','💧','🌿','⚡','❄️','🌑','☀️','🐉','🦊','🐺','🦅','🐙','👑','⚔️','🛡️','🎯','💀','👾','🤖','🧙','🥷','🦸','🧛','🧚','🌸','🍀','⭐','🌈','🎮','🏆'];
const PBN=PBG.concat([['Aurora','linear-gradient(120deg,#00c9a7,#845ec2 60%,#ff6f91)'],['Lava','linear-gradient(120deg,#200,#a10 45%,#fa0)'],['Cosmos','radial-gradient(ellipse at 20% 30%,#5f2c82,#0b0d17 70%)'],['Steel','linear-gradient(120deg,#2c3e50,#8395a7)'],['Sakura','linear-gradient(120deg,#ffb7c5,#c06c9c)'],['Neon','linear-gradient(120deg,#0ff,#f0f)']]);
const PCARD=['#ff8c00','#e53935','#1e88e5','#43a047','#8e24aa','#00acc1','#fdd835','#ec407a','#546e7a','#ffffff'];
const PDEF=()=>({name:'Player',tag:'',pfp:{k:'emoji',v:'🔥'},bg:{k:'grad',v:0},banner:{k:'grad',v:0},card:'#ff8c00',w:0,l:0,streak:0,best:0,hist:[],prefs:{mode:'duel',stage:'rot',field:1,play:'local',lvl:'normal'}});
const getProf=()=>{const p=store.get('profile',null)||{};const d=PDEF();return{...d,...p,prefs:{...d.prefs,...(p.prefs||{})},pfp:p.pfp||d.pfp,bg:p.bg||d.bg,banner:p.banner||d.banner}};
const saveProf=p=>store.set('profile',p);
const pbgCss=b=>!b?PBG[0][1]:b.k=='grad'?(PBG[b.v]||PBG[0])[1]:b.k=='color'?b.v:b.k=='img'?`center/cover no-repeat url("${b.v}")`:PBG[0][1];
const pfpHTML=(p,px)=>{const s=px||40,a=p.pfp||{},inner=a.k=='img'?`<img src="${a.v}" alt="">`:`<i style="font-size:${Math.round(s*.58)}px">${a.v||'🙂'}</i>`;return `<span class="pfp" style="width:${s}px;height:${s}px;background:${pbgCss(p.bg)}">${inner}</span>`};
const pRec=p=>{const t=(p.w||0)+(p.l||0);return{w:p.w||0,l:p.l||0,t,pct:t?Math.round((p.w||0)/t*100):0}};
const pRecTxt=p=>{const r=pRec(p);return `${r.w}W · ${r.l}L · ${r.pct}%`};
/* record a finished match: kind = cpu | online ; res = win | loss */
function profMatch(res,info){const p=getProf();if(res=='win'){p.w++;p.streak=(p.streak||0)+1;p.best=Math.max(p.best||0,p.streak)}else{p.l++;p.streak=0}
 p.hist=[{d:Date.now(),res,...info},...(p.hist||[])].slice(0,40);saveProf(p);return p}
/* small image helper: any picture -> square jpeg data URL */
function pfpImage(file,px,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d'),s=Math.min(im.width,im.height);x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,px,px);cb(c.toDataURL('image/jpeg',.82))};im.src=r.result};r.readAsDataURL(file)}
/* what is sent to / shown for an opponent */
const pubProf=p=>({u:typeof myUid=='function'?myUid():'',fav:typeof topUse=='function'?topUse(3).map(e=>({id:e.id,n:e.n,cu:e.cu,img:e.cu?e.img:'',p:e.p,w:e.w})):[],best:p.best||0,streak:p.streak||0,name:p.name,tag:p.tag,pfp:p.pfp,bg:p.bg,banner:p.banner,card:p.card,w:p.w,l:p.l});
const plateHTML=(p,cls)=>`<div class="plr ${cls||''}" style="--pc:${p.card||'#ff8c00'}">${pfpHTML(p,30)}<span class="pln"><b>${(p.name||'Player').replace(/</g,'&lt;')}</b><small>${p.ai?(p.tag||''):pRecTxt(p)}</small></span></div>`;

const pbnCss=b=>!b?PBN[0][1]:b.k=='grad'?(PBN[b.v]||PBN[0])[1]:b.k=='color'?b.v:b.k=='img'?`center/cover no-repeat url("${b.v}")`:PBN[0][1];
function bannerImage(file,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const W=640,H=200,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),k=Math.max(W/im.width,H/im.height),w=im.width*k,h=im.height*k;x.drawImage(im,(W-w)/2,(H-h)/2,w,h);cb(c.toDataURL('image/jpeg',.8))};im.src=r.result};r.readAsDataURL(file)}
