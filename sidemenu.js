/* ---- profile button (top-left) + side menu with banner and quick edit ---- */
(()=>{const css=`#pbtn{position:fixed;top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));z-index:50;display:flex;align-items:center;gap:7px;background:#000b;border:1px solid #fff4;border-radius:999px;padding:3px 12px 3px 3px;color:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer;max-width:46vw}#pbtn .pfp{width:34px!important;height:34px!important}#pbtn span.n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body:has(#mode[hidden]):has(#sel) #pbtn{display:none}
.pfp{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;overflow:hidden;border:2px solid #fff8;flex:none;box-shadow:0 2px 6px #0008}.pfp img{width:100%;height:100%;object-fit:cover}.pfp i{font-style:normal;line-height:1}
#pdim{position:fixed;inset:0;background:#000a;z-index:90;opacity:0;pointer-events:none;transition:opacity .25s}#pdim.on{opacity:1;pointer-events:auto}
#pdr{position:fixed;top:0;bottom:0;left:0;width:min(340px,88vw);z-index:91;background:#0d0f1c;border-right:2px solid #ffffff22;transform:translateX(-102%);transition:transform .28s;overflow-y:auto;display:flex;flex-direction:column;color:#fff;box-shadow:6px 0 24px #000a}#pdr.on{transform:none}
#pdr .bn{height:116px;flex:none;position:relative}#pdr .bn .pfp{position:absolute;left:16px;bottom:-34px;width:76px!important;height:76px!important;border-width:3px}#pdr .bn .pfp i{font-size:44px!important}
#pdr .x{position:absolute;right:8px;top:8px;background:#000a;border:0;color:#fff;font-size:18px;width:34px;height:34px;border-radius:50%;cursor:pointer}
#pdr .in{padding:42px 16px 16px;display:flex;flex-direction:column;gap:10px}#pdr h3{margin:0;font-size:22px;line-height:1.1}#pdr em{font-style:normal;color:#ffe9b0;font-size:13px}
#pdr .st{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center}#pdr .st div{background:#ffffff12;border-radius:10px;padding:6px 0}#pdr .st b{display:block;font-size:18px;color:#ffd60a}#pdr .st small{font-size:10px;color:#fff9}
#pdr .nv{display:flex;flex-direction:column;gap:6px}#pdr .nv a,#pdr .nv button{font:inherit;font-weight:700;font-size:15px;color:#fff;background:#ffffff12;border:1px solid #fff2;border-radius:10px;padding:10px 12px;text-align:left;text-decoration:none;cursor:pointer}#pdr .nv a:active,#pdr .nv button:active{background:#ff9a1f55}
#pdr .qs{display:flex;flex-direction:column;gap:6px;font-size:14px;background:#ffffff0c;border-radius:10px;padding:10px}#pdr .qs small{color:#fff9}#pdr .qs label{display:flex;gap:8px;align-items:center}
#pdr .qe{display:none;flex-direction:column;gap:8px;background:#ffffff0c;border-radius:10px;padding:10px}#pdr .qe.on{display:flex}#pdr .qe input[type=text]{font:inherit;padding:8px;border-radius:8px;border:0;background:#fff;color:#111;width:100%;box-sizing:border-box}#pdr .qe small{color:#fff9;font-size:11px;margin-top:2px}
#pdr .g{display:flex;flex-wrap:wrap;gap:6px}#pdr .g button{border:2px solid transparent;border-radius:50%;padding:0;background:none;cursor:pointer;line-height:0}#pdr .g button.on{border-color:#ffd60a}#pdr .g .sw{width:44px;height:28px;border-radius:8px;border:2px solid transparent}#pdr .g .sw.on{border-color:#ffd60a}#pdr .g label{width:44px;height:28px;border-radius:8px;background:#444;font-size:10px;display:flex;align-items:center;justify-content:center;cursor:pointer;border:2px solid transparent}`;
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let PR,QE=0;const NAV=[['start.html','⚔️ Play'],['friends.html','👥 Friends'],['profile.html','👤 Full profile & history'],['characters.html','📖 Characters'],['custom.html','🎨 Custom fighters'],['settings.html','⚙️ Settings'],['faq.html','❓ How to play']];
 const btn=document.createElement('button');btn.id='pbtn';btn.setAttribute('aria-label','Profile menu');
 const dim=document.createElement('div');dim.id='pdim';const dr=document.createElement('aside');dr.id='pdr';
 document.body.append(btn,dim,dr);
 const open=v=>{dr.classList.toggle('on',v);dim.classList.toggle('on',v);if(v)render()};
 btn.onclick=()=>open(true);dim.onclick=()=>open(false);
 function top(){PR=getProf();btn.innerHTML=pfpHTML(PR,34)+`<span class="n">${esc(PR.name)}</span>`}
 function render(){PR=getProf();const ac=getAcct(),r=pRec(PR),here=location.pathname.split('/').pop()||'index.html';
  dr.innerHTML=`<div class="bn" style="background:${pbnCss(PR.banner)}"><button class="x" id="px">✕</button>${pfpHTML(PR,76)}</div><div class="in"><div><h3>${esc(PR.name)}</h3><em>${esc(PR.tag||'Ready to battle!')}</em></div>
  <div class="st"><div><b>${r.w}</b><small>Wins</small></div><div><b>${r.l}</b><small>Losses</small></div><div><b>${r.pct}%</b><small>Win rate</small></div><div><b>${PR.streak||0}</b><small>Streak</small></div></div>
  <button class="chip" id="pqe" style="align-self:flex-start;cursor:pointer">✏️ ${QE?'Close editor':'Quick edit'}</button>
  <div class="qe${QE?' on':''}"><small>Name</small><input type="text" id="qn" maxlength="14" value="${esc(PR.name)}"><small>Tagline</small><input type="text" id="qt" maxlength="28" value="${esc(PR.tag)}" placeholder="e.g. Never backs down">
   <small>Picture</small><div class="g">${PEMO.slice(0,16).map(e=>`<button data-e="${e}" class="${PR.pfp.k=='emoji'&&PR.pfp.v==e?'on':''}">${pfpHTML({pfp:{k:'emoji',v:e},bg:PR.bg},38)}</button>`).join('')}<label>📁<input type="file" accept="image/*" id="qp" hidden></label></div>
   <small>Picture background</small><div class="g">${PBG.map(([n,c],i)=>`<button class="sw${PR.bg.k=='grad'&&PR.bg.v==i?' on':''}" data-g="${i}" style="background:${c}"></button>`).join('')}</div>
   <small>Banner</small><div class="g">${PBN.map(([n,c],i)=>`<button class="sw${PR.banner.k=='grad'&&PR.banner.v==i?' on':''}" data-b="${i}" style="background:${c}"></button>`).join('')}<label>Image<input type="file" accept="image/*" id="qb" hidden></label></div></div>
  <div class="nv">${NAV.filter(n=>n[0]!=here).map(n=>`<a href="${n[0]}">${n[1]}${n[0]=='friends.html'&&getFr().length?` <small>(${getFr().length})</small>`:''}</a>`).join('')}</div>
  <div class="nv"><button id="pac">${ac&&ac.hash?'🔐 Account · '+esc(ac.name||'')+' (sign out)':'🔐 Sign in / Create account'}</button><button id="pbk">💾 Backup &amp; restore</button></div>
  <div class="qs"><small>Quick settings</small>${[['music','🎵 Music',true],['pass','📱 Pass-phone screen',CONFIG.passScreen],['glow','✨ Title animation',true]].map(([k,l,d])=>`<label><input type="checkbox" data-qs="${k}" ${store.get(k,d)?'checked':''}> ${l}</label>`).join('')}</div></div>`;
  dr.querySelector('#pac').onclick=()=>ac&&ac.hash&&signedIn()?acctModal('acct'):acctModal('acct');dr.querySelector('#pbk').onclick=()=>acctModal('save');dr.querySelectorAll('[data-qs]').forEach(c=>c.onchange=()=>store.set(c.dataset.qs,c.checked));
  const q=s=>dr.querySelector(s),sv=()=>{saveProf(PR);top()};
  q('#px').onclick=()=>open(false);q('#pqe').onclick=()=>{QE=!QE;render()};
  q('#qn').oninput=e=>{PR.name=e.target.value.trim()||'Player';sv();q('h3').textContent=PR.name};q('#qt').oninput=e=>{PR.tag=e.target.value;sv();q('em').textContent=PR.tag||'Ready to battle!'};
  dr.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{PR.pfp={k:'emoji',v:b.dataset.e};sv();render()});
  dr.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{PR.bg={k:'grad',v:+b.dataset.g};sv();render()});
  dr.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{PR.banner={k:'grad',v:+b.dataset.b};sv();render()});
  q('#qp').onchange=e=>{if(e.target.files[0])pfpImage(e.target.files[0],128,u=>{PR.pfp={k:'img',v:u};sv();render()})};
  q('#qb').onchange=e=>{if(e.target.files[0])bannerImage(e.target.files[0],u=>{PR.banner={k:'img',v:u};sv();render()})}}
 top()})();
