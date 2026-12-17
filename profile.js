/* ---- Player profile: name, picture, background, record, history, match prefs ---- */
const PBG=[['Sunset','linear-gradient(135deg,#ff9a1f,#c2185b)'],['Ocean','linear-gradient(135deg,#00b4db,#0d3b8e)'],['Forest','linear-gradient(135deg,#43e97b,#0b6b3a)'],['Royal','linear-gradient(135deg,#a24bff,#2a0a6b)'],['Ember','linear-gradient(135deg,#ff5252,#5a0a0a)'],['Frost','linear-gradient(135deg,#d8f3ff,#4a90d9)'],['Gold','linear-gradient(135deg,#ffe259,#b8860b)'],['Night','linear-gradient(135deg,#232526,#0b0d17)'],['Candy','linear-gradient(135deg,#ff9de2,#7f5cff)'],['Toxic','linear-gradient(135deg,#d4fc79,#3b8d2a)'],['Storm','radial-gradient(circle at 30% 30%,#ffe94a,#2b2f6b 70%)'],['Void','radial-gradient(circle at 50% 50%,#7b2ff7,#050014 75%)']];
const PEMO=['🔥','💧','🌿','⚡','❄️','🌑','☀️','🐉','🦊','🐺','🦅','🐙','👑','⚔️','🛡️','🎯','💀','👾','🤖','🧙','🥷','🦸','🧛','🧚','🌸','🍀','⭐','🌈','🎮','🏆'];
const PBN=PBG.concat([['Aurora','linear-gradient(120deg,#00c9a7,#845ec2 60%,#ff6f91)'],['Lava','linear-gradient(120deg,#200,#a10 45%,#fa0)'],['Cosmos','radial-gradient(ellipse at 20% 30%,#5f2c82,#0b0d17 70%)'],['Steel','linear-gradient(120deg,#2c3e50,#8395a7)'],['Sakura','linear-gradient(120deg,#ffb7c5,#c06c9c)'],['Neon','linear-gradient(120deg,#0ff,#f0f)']]);
const PCARD=['#ff8c00','#e53935','#1e88e5','#43a047','#8e24aa','#00acc1','#fdd835','#ec407a','#546e7a','#ffffff'];
const PDEF=()=>({name:'Player',tag:'',pfp:{k:'emoji',v:'🔥'},bg:{k:'grad',v:0},banner:{k:'grad',v:0},card:'#ff8c00',w:0,l:0,streak:0,best:0,hist:[],prefs:{mode:'duel',stage:'rot',field:1,play:'local',lvl:'normal'}});
const getProf=()=>{const p=store.get('profile',null)||{};const d=PDEF();return{...d,...p,prefs:{...d.prefs,...(p.prefs||{})},pfp:p.pfp||d.pfp,bg:p.bg||d.bg,banner:p.banner||d.banner}};
const saveProf=p=>store.set('profile',p);
const pbgCss=b=>!b?PBG[0][1]:b.k=='grad'?(PBG[b.v]||PBG[0])[1]:b.k=='color'?b.v:b.k=='img'?`center/cover no-repeat url('${b.v}')`:PBG[0][1];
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

const pbnCss=b=>!b?PBN[0][1]:b.k=='grad'?(PBN[b.v]||PBN[0])[1]:b.k=='color'?b.v:b.k=='img'?`center/cover no-repeat url('${b.v}')`:PBN[0][1];
function bannerImage(file,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const W=640,H=200,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),k=Math.max(W/im.width,H/im.height),w=im.width*k,h=im.height*k;x.drawImage(im,(W-w)/2,(H-h)/2,w,h);cb(c.toDataURL('image/jpeg',.8))};im.src=r.result};r.readAsDataURL(file)}

/* ===== shared appearance editor (profile page + side-menu editor): picture, background, banner, card colour, each with Reset ===== */
const APR=(()=>{const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const css=`.apr .apv{display:flex;align-items:center;gap:14px;background:#ffffff0d;border:1px solid #ffffff1f;border-radius:16px;padding:12px}.apr .apb{display:flex;flex-direction:column;gap:7px;flex:1}.apr .abr{display:flex;gap:7px;flex-wrap:wrap}
 .apr .abt{font:inherit;font-weight:800;font-size:13px;color:#fff;background:#ffffff1a;border:1px solid #ffffff33;border-radius:11px;padding:9px 12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;flex:1;justify-content:center;white-space:nowrap}.apr .abt.rs{background:#7a102033;border-color:#ff5a6e88;color:#ffb3bd;flex:none}.apr .abt:active{transform:scale(.97)}
 .apr h5{margin:12px 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#ffd9a0}.apr .apg{display:flex;flex-wrap:wrap;gap:8px}.apr .apg button.o{border:3px solid transparent;border-radius:50%;padding:0;background:none;cursor:pointer;line-height:0}.apr .apg button.o.on,.apr .apg .sw.on{border-color:#ffd60a;box-shadow:0 0 10px #ffd60a88}
 .apr .apg .sw{width:calc(25% - 6px);height:44px;border-radius:12px;border:3px solid transparent;cursor:pointer;padding:0}.apr .apg .sw.sq{width:44px;border-radius:50%}.apr .apbn{height:84px;border-radius:14px;border:1px solid #ffffff33;background-size:cover;background-position:center}.apr small.h{display:block;opacity:.65;font-size:12px;margin:2px 0 8px}
 .apr .aps{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin-bottom:10px}.apr .aps button{flex:none;font:inherit;font-weight:800;font-size:13px;color:#fff;background:#ffffff14;border:2px solid transparent;border-radius:999px;padding:8px 14px;cursor:pointer}.apr .aps button.on{background:#ff9a1f;color:#1a0b00}`;
 if(typeof document!='undefined'&&!document.getElementById('aprcss')){const s=document.createElement('style');s.id='aprcss';s.textContent=css;document.head.appendChild(s)}
 const T=[['pic','😀 Picture'],['bg','🎨 Background'],['bn','🖼️ Banner'],['cd','🏷️ Card']];
 const sw=(list,sel,key,att)=>list.map(([n,c],i)=>`<button class="sw${sel.k=='grad'&&sel.v==i?' on':''}" data-${att}="${i}" title="${n}" style="background:${c}"></button>`).join('');
 const file=(id,label)=>`<label class="abt">${label}<input type="file" accept="image/*" id="${id}" hidden></label>`,col=(id,v,label)=>`<label class="abt">${label}<input type="color" id="${id}" value="${v}" hidden></label>`;
 const html=(PR,tab,figs)=>{let b='';
  if(tab=='pic')b=`<div class="apv">${pfpHTML(PR,72)}<div class="apb"><div class="abr">${file('ap-up','📁 Upload photo')}<button class="abt rs" data-rs="pfp">↺ Reset</button></div><small class="h" style="margin:0">Upload your own picture, or pick an icon or fighter below.</small></div></div>
   <h5>Icons</h5><div class="apg">${PEMO.map(e=>`<button class="o${PR.pfp.k=='emoji'&&PR.pfp.v==e?' on':''}" data-e="${e}">${pfpHTML({pfp:{k:'emoji',v:e},bg:PR.bg},50)}</button>`).join('')}</div>
   ${figs?`<h5>Fighters</h5><div class="apg">${figs.length?figs.map((f,i)=>`<button class="o${PR.pfp.v==f.u?' on':''}" data-f="${i}" title="${esc(f.n)}">${pfpHTML({pfp:{k:'img',v:f.u},bg:PR.bg},54)}</button>`).join(''):'<small class="h">Loading fighters…</small>'}</div>`:''}`;
  if(tab=='bg')b=`<div class="apv">${pfpHTML(PR,72)}<div class="apb"><div class="abr">${file('ap-bi','🖼️ Image')}${col('ap-bc',PR.bg.k=='color'?PR.bg.v:'#336699','🎨 Colour')}<button class="abt rs" data-rs="bg">↺ Reset</button></div><small class="h" style="margin:0">The colour or image behind your picture.</small></div></div><h5>Presets</h5><div class="apg">${sw(PBG,PR.bg,'bg','g')}</div>`;
  if(tab=='bn')b=`<div class="apbn" style="background:${pbnCss(PR.banner)};background-size:cover;background-position:center"></div><div class="abr" style="margin-top:8px">${file('ap-ni','📁 Upload banner')}${col('ap-nc',PR.banner.k=='color'?PR.banner.v:'#336699','🎨 Colour')}<button class="abt rs" data-rs="banner">↺ Reset</button></div><small class="h">Shown behind your profile card and in the side menu.</small><h5>Presets</h5><div class="apg">${sw(PBN,PR.banner,'banner','bn')}</div>`;
  if(tab=='cd')b=`<div class="abr"><button class="abt rs" data-rs="card">↺ Reset colour</button></div><small class="h">Colours your name plate in battle, your avatar ring and your side of the VS screen.</small><div class="apg">${PCARD.map(c=>`<button class="sw sq${PR.card==c?' on':''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>`;
  return b};
 const bind=(root,PR,save,redraw,figs)=>{const q=s=>root.querySelector(s),all=s=>root.querySelectorAll(s),set=(k,v)=>{PR[k]=v;save();redraw()};
  all('[data-e]').forEach(b=>b.onclick=()=>set('pfp',{k:'emoji',v:b.dataset.e}));all('[data-f]').forEach(b=>b.onclick=()=>set('pfp',{k:'img',v:figs[+b.dataset.f].u}));
  all('[data-g]').forEach(b=>b.onclick=()=>set('bg',{k:'grad',v:+b.dataset.g}));all('[data-bn]').forEach(b=>b.onclick=()=>set('banner',{k:'grad',v:+b.dataset.bn}));all('[data-c]').forEach(b=>b.onclick=()=>set('card',b.dataset.c));
  all('[data-rs]').forEach(b=>b.onclick=()=>{const D=PDEF(),k=b.dataset.rs;set(k,D[k])});
  if(q('#ap-up'))q('#ap-up').onchange=e=>{if(e.target.files[0])pfpImage(e.target.files[0],128,u=>set('pfp',{k:'img',v:u}))};
  if(q('#ap-bi'))q('#ap-bi').onchange=e=>{if(e.target.files[0])pfpImage(e.target.files[0],160,u=>set('bg',{k:'img',v:u}))};if(q('#ap-bc'))q('#ap-bc').onchange=e=>set('bg',{k:'color',v:e.target.value});
  if(q('#ap-ni'))q('#ap-ni').onchange=e=>{if(e.target.files[0])bannerImage(e.target.files[0],u=>set('banner',{k:'img',v:u}))};if(q('#ap-nc'))q('#ap-nc').onchange=e=>set('banner',{k:'color',v:e.target.value})};
 return{T,html,bind}})();
