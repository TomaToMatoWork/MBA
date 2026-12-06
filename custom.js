const $=s=>document.querySelector(s),KEYS=['stance','basic','ability','range','final','ult','transform','hit','death','win'],LAB={stance:'Stance (idle)',basic:'Basic attack',ability:'Ability move',range:'Range attack',final:'Final attack',ult:'Ultimate',transform:'Transformation',hit:'Hit reaction',death:'Death',win:'Win pose'},ST=['hp','atk','def','spa','spd','spe'],NM={hp:'HP',atk:'Attack',def:'Defense',spa:'Sp. Atk',spd:'Sp. Def',spe:'Speed'};
const TYPES=['normal','fire','water','grass','electric','ice','fight','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','unknown'],MV=[['basic','Basic Attack',45,'p'],['ability','Ability Move',80,'s'],['range','Range Attack',60,'s',1],['final','Final Attack',300,'p'],['ult','Ultimate',200,'p']];
const fresh=()=>({name:'',color:'#ff8c00',sprites:{},sfx:{},stats:{hp:50,atk:50,def:50,spa:50,spd:50,spe:50},moves:MV.map(m=>({n:m[1],u:'',n2:m[1],u2:'',pj:'',pj2:'',pf:0})),scale:1,flip:0});
let D=fresh(),pickFor=null;
const mvb=(u,n,id)=>`<div class="mvb${u?'':' blank'}" ${id?`id="${id}"`:''} style="background:url(${A('mv/'+(u||'blank'))}) center/100% 100% no-repeat"><span>${n}</span></div>`;
const ANIM={stance:'',basic:'atk0',ability:'atk0',range:'atk0',final:'atk0',ult:'xform',transform:'xform',hit:'hit',death:'dead',win:'winner'};
let PV='stance',run=0;
const cwStyle=()=>`transform-origin:50% 100%;transform:scale(${D.scale})${D.flip?' scaleX(-1)':''}`;
const prevHTML=k=>{const s=D.sprites,src=s[k]||s.stance;if(!src)return '<div class="nopv">Import a Stance sprite to see the preview</div>';const w=`<div class="cw" style="${cwStyle()}"><img class="fig custom" src="${src}" alt=""></div>`;return `<div class="f" id="pf0"><div class="mir">${w}</div></div><div class="f" id="pf1"><div class="mir m1">${w}</div></div>`};
function showPose(k){$('#pv').innerHTML=prevHTML(k);const a=ANIM[k];if(a&&$('#pf0')){$('#pf0').classList.add(a);$('#pf1').classList.add(a.replace('atk0','atk1'))}}
const previewHTML=()=>`<h3>Preview &amp; size</h3><div class="pvbox" id="pv">${prevHTML(PV)}</div><div class="row"><b>Size</b><input type="range" id="scl" min="30" max="250" value="${Math.round(D.scale*100)}"><output id="sclo">${Math.round(D.scale*100)}%</output></div><label class="fl"><input type="checkbox" id="flp" ${D.flip?'checked':''}> Flip facing (my sprite looks the wrong way)</label><div class="chips">${KEYS.map(k=>`<button class="chip2${k==PV?' on':''}" data-pv="${k}">${LAB[k]}</button>`).join('')}<button class="chip2 play" id="play">&#9654; Play all</button></div><small>Left = Player 1, right = Player 2. Both should face each other.</small>`;
const movesHTML=()=>`<h3>Moves &amp; buttons</h3><small>Tap a button to pick its look. None = blank button.</small>`+D.moves.map((m,i)=>`<div class="mrow"><b>${MV[i][1]}</b><div class="two"><div><input class="mi" data-n="${i}" maxlength="22" value="${m.n}"><button class="pb" data-p="${i}">${mvb(m.u,m.n,'pv'+i)}</button></div><div><input class="mi" data-n2="${i}" maxlength="22" value="${m.n2}"><button class="pb" data-p2="${i}">${mvb(m.u2,m.n2,'pw'+i)}</button><small>Form 2</small></div></div><div class="two"><label class="up">${m.pj?`<img src="${m.pj}">`:'🎯 Projectile'}<input type="file" accept="image/*" data-pj="${i}" hidden></label><label class="up">${m.pj2?`<img src="${m.pj2}">`:'🎯 Form 2 projectile'}<input type="file" accept="image/*" data-pj2="${i}" hidden></label></div><label class="fl"><input type="checkbox" data-pf="${i}" ${m.pf?'checked':''}> Flip projectile</label></div>`).join('');
function openPick(t){pickFor=t;$('#pkg').innerHTML=['',...TYPES].map(u=>`<button data-u="${u}">${mvb(u,u?'':'None')}</button>`).join('');$('#pk').hidden=false;
 document.querySelectorAll('#pkg [data-u]').forEach(b=>b.onclick=()=>{D.moves[pickFor[0]][pickFor[1]]=b.dataset.u;$('#pk').hidden=true;draw()})}
$('#pk').onclick=e=>{if(e.target.id=='pk')$('#pk').hidden=true};
const tot=()=>ST.reduce((a,k)=>a+D.stats[k],0),msg=t=>$('#msg').textContent=t;
const rd=f=>new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(f)});
const sprite=(f,mx=256)=>new Promise(r=>{const i=new Image();i.onload=()=>{const s=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/png'))};i.src=URL.createObjectURL(f)});
const pts=()=>$('#pts').textContent=`${tot()}/${CONFIG.customBudget} points`;
function draw(){
 $('#form').innerHTML=`<input id="nm" placeholder="Fighter name" maxlength="20" value="${D.name}"><div class="row"><b>Aura color</b><input type="color" id="cl" value="${D.color}"></div>
 <h3>Sprites &amp; sound effects</h3>${KEYS.map(k=>`<div class="row"><b>${LAB[k]}</b><label class="up">${D.sprites[k]?`<img src="${D.sprites[k]}">`:'Sprite'}<input type="file" accept="image/*" data-s="${k}" hidden></label><label class="up">${D.sfx[k]?'🔊 ✔':'🔊 Sound'}<input type="file" accept="audio/*" data-a="${k}" hidden></label></div>`).join('')}
 ${previewHTML()}${movesHTML()}<h3>Stats <small id="pts"></small></h3>${ST.map(k=>`<div class="row"><b>${NM[k]}</b><input type="range" min="5" max="150" value="${D.stats[k]}" data-k="${k}"><output id="o_${k}">${D.stats[k]}</output></div>`).join('')}
 <button class="btn" id="sv">Save fighter</button><p id="msg"></p>`;
 pts();
 $('#nm').oninput=e=>D.name=e.target.value;
 document.querySelectorAll('[data-pj]').forEach(i=>i.onchange=async()=>{if(i.files[0]){D.moves[+i.dataset.pj].pj=await sprite(i.files[0],128);draw()}});
 document.querySelectorAll('[data-pj2]').forEach(i=>i.onchange=async()=>{if(i.files[0]){D.moves[+i.dataset.pj2].pj2=await sprite(i.files[0],128);draw()}});
 document.querySelectorAll('[data-pf]').forEach(i=>i.onchange=()=>{D.moves[+i.dataset.pf].pf=i.checked?1:0});
 const sc=()=>document.querySelectorAll('.cw').forEach(e=>e.style.cssText=cwStyle());
 $('#scl').oninput=e=>{D.scale=e.target.value/100;$('#sclo').textContent=e.target.value+'%';sc()};
 $('#flp').onchange=e=>{D.flip=e.target.checked?1:0;sc()};
 document.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{run++;PV=b.dataset.pv;showPose(PV);document.querySelectorAll('[data-pv]').forEach(x=>x.classList.toggle('on',x.dataset.pv==PV))});
 $('#play').onclick=async()=>{const id=++run;for(const k of KEYS){if(id!=run)return;showPose(k);await new Promise(r=>setTimeout(r,1000))}showPose(PV)};
 document.querySelectorAll('[data-n]').forEach(i=>i.oninput=()=>{const k=+i.dataset.n;D.moves[k].n=i.value;$('#pv'+k+' span').textContent=i.value});
 document.querySelectorAll('[data-n2]').forEach(i=>i.oninput=()=>{const k=+i.dataset.n2;D.moves[k].n2=i.value;$('#pw'+k+' span').textContent=i.value});
 document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>openPick([+b.dataset.p,'u']));document.querySelectorAll('[data-p2]').forEach(b=>b.onclick=()=>openPick([+b.dataset.p2,'u2']));$('#cl').oninput=e=>D.color=e.target.value;
 document.querySelectorAll('[data-s]').forEach(i=>i.onchange=async()=>{if(i.files[0]){D.sprites[i.dataset.s]=await sprite(i.files[0]);draw()}});
 document.querySelectorAll('[data-a]').forEach(i=>i.onchange=async()=>{const f=i.files[0];if(!f)return;if(f.size>1500000)return msg('Sound too big (max 1.5 MB).');D.sfx[i.dataset.a]=await rd(f);draw()});
 document.querySelectorAll('[data-k]').forEach(r=>r.oninput=()=>{const k=r.dataset.k,v=Math.min(+r.value,CONFIG.customBudget-(tot()-D.stats[k]));D.stats[k]=v;r.value=v;$('#o_'+k).textContent=v;pts()});
 $('#sv').onclick=async()=>{if(!D.name.trim())return msg('Give your fighter a name.');if(!D.sprites.stance)return msg('Import at least the Stance sprite.');
  await idb.put({id:'c_'+Date.now(),custom:true,name:D.name.trim(),role:'Custom',color:D.color,desc:'Custom fighter.',scale:D.scale,flip:D.flip,stats:D.stats,sprites:D.sprites,sfx:D.sfx,
   moves:MV.map((m,i)=>({k:m[0],n:D.moves[i].n.trim()||m[1],p:m[2],t:m[3],...(m[4]?{range:1}:{}),u:D.moves[i].u,proj:D.moves[i].pj,pf:D.moves[i].pf})),form2:{name:D.name.trim()+' (Form 2)',color:D.color,desc:'Custom 2nd form: stats boosted by the form multipliers.',names:D.moves.map((m,i)=>m.n2.trim()||m.n.trim()||MV[i][1]),ui:D.moves.map(m=>m.u2),proj:D.moves.map(m=>m.pj2)}});
  D=fresh();draw();list();msg('Saved! Pick it in Start.')}}
async function list(){const R=await idb.all();$('#saved').innerHTML=R.length?R.map(c=>`<div class="sv"><span>${c.name}</span><button data-d="${c.id}">Delete</button></div>`).join(''):'<small>None yet.</small>';
 document.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{await idb.del(b.dataset.d);list()})}
draw();list();
