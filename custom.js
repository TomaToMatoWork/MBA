const $=s=>document.querySelector(s),
KEYS=['stance','basic','ability','range','final','ult','transform','hit','death','win','dodge','block','counter'],
LAB={stance:'Stance (idle)',basic:'Basic attack',ability:'Ability move',range:'Range attack',final:'Final attack',ult:'Ultimate',transform:'Transformation',hit:'Hit reaction',death:'Death',win:'Win pose',dodge:'Dodge',block:'Block',counter:'Counter'},
K2=KEYS.filter(k=>k!='transform'),ST=['hp','atk','def','spa','spd','spe'],NM={hp:'HP',atk:'Attack',def:'Defense',spa:'Sp. Atk',spd:'Sp. Def',spe:'Speed'},
TYPES=['normal','fire','water','grass','electric','ice','fight','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','unknown'],
MV=[['basic','Basic Attack',45,'p'],['ability','Ability Move',80,'s'],['range','Range Attack',60,'s',1],['final','Final Attack',300,'p'],['ult','Ultimate',200,'p']],
FB=14, // second-form boost points (1x-5x per stat, total limited so it stays balanced)
ANIM={stance:'',basic:'atk0',ability:'atk0',range:'atk0',final:'atk0',ult:'xform',transform:'xform',hit:'hit',death:'dead',win:'winner',dodge:'dodge',block:'block',counter:'counter'};
const fresh=()=>({name:'',color:'#ff8c00',flip:0,tstyle:'aura',tvfx:'',tvs:1,anim:{},sprites:{},sprites2:{},sfx:{},scales:{},stats:{hp:50,atk:50,def:50,spa:50,spd:50,spe:50},mult:{hp:1,atk:2,def:2,spa:2,spd:2,spe:2},moves:MV.map(m=>({n:m[1],u:'',n2:m[1],u2:'',pj:'',pf:0,pjs:1,pjy:0,pjr:0,fx:[null,null]}))});
let D=fresh(),editId=null,pickFor=null,PT={t:'s',f:1,k:'stance'},run=0,FXS={f:[]};
const tot=()=>ST.reduce((a,k)=>a+D.stats[k],0),msum=()=>ST.reduce((a,k)=>a+D.mult[k],0),msg=t=>$('#msg').textContent=t;
const rd=f=>new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(f)});
const sprite=(f,mx=256)=>new Promise(r=>{const i=new Image();i.onload=()=>{const s=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/png'))};i.src=URL.createObjectURL(f)});
const nat=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true});
const files=(inp,mx)=>Promise.all([...inp.files].sort(nat).map(f=>sprite(f,mx)));
const sheet=(file,cols,rows,mx)=>new Promise(r=>{const i=new Image();i.onload=()=>{const fw=i.width/cols,fh=i.height/rows,out=[];for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const c=document.createElement('canvas'),s=Math.min(1,mx/Math.max(fw,fh));c.width=Math.max(1,Math.round(fw*s));c.height=Math.max(1,Math.round(fh*s));c.getContext('2d').drawImage(i,x*fw,y*fh,fw,fh,0,0,c.width,c.height);out.push(c.toDataURL('image/png'))}r(out)};i.src=URL.createObjectURL(file)});
const pts=()=>{$('#pts').textContent=`${tot()}/${CONFIG.customBudget} points`;if($('#mult'))renderMult()};
const mvb=(u,n,id)=>`<div class="mvb${u?'':' blank'}" ${id?`id="${id}"`:''} style="background:url(${A('mv/'+(u||'blank'))}) center/100% 100% no-repeat"><span>${n}</span></div>`;
/* ---------- animation slots: first frame lives in the normal field, extra frames in D.anim[key] ---------- */
const slotStr=key=>key=='tvfx'?D.tvfx:key.startsWith('proj_')?D.moves[+key.slice(5)].pj:key.startsWith('f2_')?D.sprites2[key.slice(3)]:D.sprites[key];
const getFr=key=>{const a=D.anim[key];if(a&&a.f&&a.f.length>1)return a;const s=slotStr(key);return s?{f:[s],fps:(a&&a.fps)||8}:null};
const setFr=(key,fr)=>{const fps=(D.anim[key]&&D.anim[key].fps)||8,first=fr[0]||'';if(key=='tvfx')D.tvfx=first;else if(key.startsWith('proj_'))D.moves[+key.slice(5)].pj=first;else if(key.startsWith('f2_'))D.sprites2[key.slice(3)]=first;else D.sprites[key]=first;if(fr.length>1)D.anim[key]={f:fr,fps};else delete D.anim[key]};
const mxOf=key=>key=='tvfx'?160:key.startsWith('proj_')?128:256;
/* ---------- preview ---------- */
const skey=(f,k)=>(f==2?'f2_':'')+k,sscale=(f,k)=>D.scales[skey(f,k)]??1;
const spriteSrc=(f,k)=>{const s=D.sprites,t=D.sprites2;if(k=='transform')return s.transform||spriteSrc(f,'stance');return f==2?(t[k]||t.stance||s.transform||s[k]||s.stance):(s[k]||s.stance)};
const cwSt=sc=>`transform-origin:50% 100%;transform:scale(${sc})${D.flip?' scaleX(-1)':''}`;
const fighter=(src,sc,id,m1,extra)=>`<div class="f" id="${id}">${extra||''}<div class="mir${m1?' m1':''}"><div class="cw" style="${cwSt(sc)}"><img class="fig custom" src="${src}" alt=""></div></div></div>`;
const nopv=t=>`<div class="nopv">${t}</div>`;
const projEl=(i,side)=>{const m=D.moves[i],src=m.pj;if(!src)return '';const fl=(side==1)!=!!m.pf;return `<img class="pjv" src="${src}" alt="" style="width:${54*m.pjs}px;height:${54*m.pjs}px;bottom:${70+m.pjy}px;left:${side?'58%':'30%'};transform:${fl?'scaleX(-1) ':''}rotate(${m.pjr}deg)">`};
function arenaHTML(){const st=D.sprites.stance;
 if(PT.t=='fx'){const d=fxDef(PT.id);if(!d||!st)return nopv('Import a Stance sprite first');return `<div class="f afx" id="pf0" style="--fx:${d.color}"><div class="fxs"><span>${d.icon}</span></div>${d.spr?`<div class="fxovs"><img class="fxov" src="${d.spr}" alt=""></div>`:''}<div class="mir"><div class="cw" style="${cwSt(sscale(1,'stance'))}"><img class="fig custom" src="${st}" alt=""></div></div></div>`}
 if(PT.t=='v'){if(!st)return nopv('Import a Stance sprite first');if(!D.tvfx)return nopv('Import a VFX sprite below (it plays when transforming)');const z=150*D.tvs;return fighter(st,sscale(1,'stance'),'pf0',0)+fighter(st,sscale(1,'stance'),'pf1',1)+`<img class="tvp" src="${D.tvfx}" alt="" style="width:${z}px;height:${z}px">`}
 if(PT.t=='p'){const m=D.moves[PT.i];if(!st)return nopv('Import a Stance sprite first');if(!m.pj)return nopv('Import a projectile for this move first');return fighter(st,sscale(1,'stance'),'pf0',0)+fighter(st,sscale(1,'stance'),'pf1',1)+projEl(PT.i,0)+projEl(PT.i,1)}
 const src=spriteSrc(PT.f,PT.k);if(!src)return nopv('Import a Stance sprite to see the preview');const sc=sscale(PT.f,PT.k);return fighter(src,sc,'pf0',0)+fighter(src,sc,'pf1',1)}
function pvAnim(){document.querySelectorAll('#pv img.fig').forEach(im=>animImg(im,PT.t=='s'?slotAnim(D,PT.f,PT.k):slotAnim(D,1,'stance')));document.querySelectorAll('#pv .pjv').forEach(im=>animImg(im,D.anim['proj_'+PT.i]));document.querySelectorAll('#pv .tvp').forEach(im=>animImg(im,D.anim.tvfx));document.querySelectorAll('#pv .fxov').forEach(im=>{const d=fxDef(PT.id);animImg(im,d&&d.sa)})}
function showTarget(anim){$('#pv').innerHTML=arenaHTML();pvAnim();if(anim&&PT.t=='s'&&ANIM[PT.k]&&$('#pf0')){$('#pf0').classList.add(ANIM[PT.k]);$('#pf1').classList.add(ANIM[PT.k].replace('atk0','atk1'))}}
function renderChips(){
 const L=PT.f==2?K2:KEYS;
 $('#chips').innerHTML=`<button class="chip2${PT.f==1?' on':''}" data-form="1">Form 1</button><button class="chip2${PT.f==2?' on':''}" data-form="2">Form 2</button><label class="fl"><input type="checkbox" id="flp" ${D.flip?'checked':''}> Flip facing</label><div class="brk"></div>`+L.map(k=>`<button class="chip2${PT.t=='s'&&PT.k==k?' on':''}" data-pv="${k}">${LAB[k]}${D.anim[skey(PT.f,k)]?' 🎞':''}</button>`).join('')+MV.map((m,i)=>`<button class="chip2${PT.t=='p'&&PT.i==i?' on':''}${D.moves[i].pj?'':' dis'}" data-pp="${i}">🎯 ${m[1].split(' ')[0]}${D.anim['proj_'+i]?' 🎞':''}</button>`).join('')+`<button class="chip2${PT.t=='v'?' on':''}" data-vfx="1">✨ VFX sprite${D.anim.tvfx?' 🎞':''}</button><button class="chip2 play" id="play">&#9654; Play all</button><button class="chip2 play" id="ptf">✨ Transform FX</button>`;
 document.querySelectorAll('[data-form]').forEach(b=>b.onclick=()=>{PT={t:'s',f:+b.dataset.form,k:'stance'};refreshAll(1)});
 document.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{run++;PT={t:'s',f:PT.f,k:b.dataset.pv};refreshAll(1)});
 document.querySelectorAll('[data-pp]').forEach(b=>b.onclick=()=>{run++;PT={t:'p',i:+b.dataset.pp,f:1};refreshAll(0)});
 document.querySelectorAll('[data-vfx]').forEach(b=>b.onclick=()=>{run++;PT={t:'v',f:1};refreshAll(0)});
 $('#flp').onchange=e=>{D.flip=e.target.checked?1:0;showTarget(0)};
 $('#play').onclick=async()=>{const id=++run,back={...PT};for(const k of L){if(id!=run)return;PT={t:'s',f:back.f||1,k};renderChips();showTarget(1);await new Promise(r=>setTimeout(r,1000))}PT=back;refreshAll(0)};
 $('#ptf').onclick=()=>{if(!D.sprites.stance)return;run++;PT={t:'s',f:1,k:'stance'};refreshAll(0);const f=$('#pf0');playTransform($('#pv'),f,D.tstyle,D.color,()=>{const im=f.querySelector('img');if(im)im.src=spriteSrc(2,'stance')},D.tvfx?{src:D.tvfx,a:D.anim.tvfx,s:D.tvs}:null).then(()=>refreshAll(0))}}
const animCtl=key=>{const a=getFr(key),n=a?a.f.length:0,fps=(D.anim[key]&&D.anim[key].fps)||8;return `<div class="row"><b>Frames: ${n}</b><label class="up">Import frames<input type="file" accept="image/*" multiple id="af" hidden></label><label class="up">Import sheet<input type="file" accept="image/*" id="as" hidden></label>${n>1?'<button class="chip2" id="afc">Clear</button>':''}</div><div class="row"><b>Sheet cols × rows</b><input type="number" id="shc" min="1" max="16" value="4" class="num"> × <input type="number" id="shr" min="1" max="8" value="1" class="num"></div><div class="row"><b>Speed (fps)</b><input type="range" id="fps" min="1" max="30" value="${fps}"><output id="fpso">${fps}</output></div><small>Pick several images to make frames (sorted by file name), or one sprite sheet with its columns × rows. Speed only matters with 2+ frames.</small>`};
function bindAnim(key){const mx=mxOf(key);
 $('#af').onchange=async e=>{if(e.target.files.length){setFr(key,await files(e.target,mx));draw()}};
 $('#as').onchange=async e=>{const f=e.target.files[0];if(f){setFr(key,await sheet(f,+$('#shc').value||1,+$('#shr').value||1,mx));draw()}};
 $('#fps').oninput=e=>{const v=+e.target.value;$('#fpso').textContent=v;if(D.anim[key])D.anim[key].fps=v;showTarget(0)};
 if($('#afc'))$('#afc').onclick=()=>{delete D.anim[key];draw()}}
function renderCtl(){const el=$('#ctl');
 if(PT.t=='fx'){const d=fxDef(PT.id)||{};el.innerHTML=`<small>${d.icon||''} ${d.name||''}: this is the aura, icon${d.spr?' and sprite':''} it shows on a fighter.</small>`;return}
 let h,key;
 if(PT.t=='s'){key=skey(PT.f,PT.k);const v=Math.round(sscale(PT.f,PT.k)*100);h=`<div class="row"><b>Size: ${LAB[PT.k]}${PT.f==2?' (Form 2)':''}</b><input type="range" id="scl" min="30" max="250" value="${v}"><output id="sclo">${v}%</output></div><small>Only this sprite changes size.</small>`}
 else if(PT.t=='p'){key='proj_'+PT.i;const m=D.moves[PT.i];h=`<b style="font-size:13px">Projectile: ${MV[PT.i][1]}</b><div class="row"><b>Size</b><input type="range" id="ps" min="20" max="300" value="${Math.round(m.pjs*100)}"><output id="pso">${Math.round(m.pjs*100)}%</output></div><div class="row"><b>Up / Down</b><input type="range" id="py" min="-60" max="80" value="${m.pjy}"><output id="pyo">${m.pjy}</output></div><div class="row"><b>Rotate</b><input type="range" id="pr" min="-180" max="180" value="${m.pjr}"><output id="pro">${m.pjr}°</output></div>`}
 else{key='tvfx';const v=Math.round(D.tvs*100);h=`<b style="font-size:13px">Transformation VFX sprite</b><div class="row"><b>VFX size</b><input type="range" id="vs" min="40" max="300" value="${v}"><output id="vso">${v}%</output></div>`}
 el.innerHTML=h+animCtl(key);
 if(PT.t=='s')$('#scl').oninput=e=>{D.scales[skey(PT.f,PT.k)]=e.target.value/100;$('#sclo').textContent=e.target.value+'%';showTarget(0)};
 else if(PT.t=='p'){const b=(id,k,div,suf)=>{$('#'+id).oninput=e=>{const v=+e.target.value;D.moves[PT.i][k]=v/div;$('#'+id+'o').textContent=v+suf;showTarget(0)}};b('ps','pjs',100,'%');b('py','pjy',1,'');b('pr','pjr',1,'°')}
 else $('#vs').oninput=e=>{D.tvs=e.target.value/100;$('#vso').textContent=e.target.value+'%';showTarget(0)};
 bindAnim(key)}
function refreshAll(anim){renderChips();renderCtl();showTarget(anim)}
const previewHTML=()=>`<h3>Preview, size &amp; animation</h3><div class="pvbox" id="pv"></div><div class="chips" id="chips"></div><div id="ctl"></div><small>Left = Player 1, right = Player 2. Both should face each other. 🎞 = animated.</small>`;
/* ---------- effects + moves ---------- */
const OPT=(vals,sel,fmt)=>vals.map(v=>`<option value="${v}"${v==sel?' selected':''}>${fmt?fmt(v):v}</option>`).join('');
const fxOpts=sel=>{const all=fxAll(),cats=[...new Set(all.map(e=>e.cat))];return '<option value="">— no effect —</option>'+cats.map(c=>`<optgroup label="${c}">${all.filter(e=>e.cat==c).map(e=>`<option value="${e.id}"${e.id==sel?' selected':''}>${e.icon} ${e.name} (${e.target=='self'?'self':'enemy'})</option>`).join('')}</optgroup>`).join('')};
const fromChar=c=>{const d=fresh(),f=c.form2||{};Object.assign(d,{name:c.name,color:c.color,flip:c.flip||0,tstyle:c.tstyle||'aura',tvfx:c.tvfx||'',tvs:c.tvs||1,anim:JSON.parse(JSON.stringify(c.anim||{})),stats:{...c.stats},sprites:{...c.sprites},sprites2:{...(c.sprites2||{})},sfx:{...(c.sfx||{})},scales:{...(c.scales||{})},mult:{...d.mult,...(f.mult||{})}});
 d.moves=MV.map((m,i)=>{const s=(c.moves||[])[i]||{};return{n:s.n||m[1],u:s.u||'',n2:(f.names&&f.names[i])||s.n||m[1],u2:(f.ui&&f.ui[i])||'',pj:s.proj||'',pf:s.pf||0,pjs:s.pjs||1,pjy:s.pjy||0,pjr:s.pjr||0,fx:[(s.fx||[])[0]||null,(s.fx||[])[1]||null]}});return d};
const fxEditHTML=()=>`<h3>Custom status effects</h3><small>Make your own anime-style effect (with its own icon or animated sprite), then attach it to any move below.</small>
<div class="fxed"><input id="fxn" maxlength="14" placeholder="Effect name"><input id="fxi" maxlength="4" placeholder="Icon" value="✨" style="width:64px"><input type="color" id="fxc" value="#ff8c00">
<label>Hits <select id="fxt"><option value="foe">Enemy</option><option value="self">Self</option></select></label>
<label>Turns <select id="fxu">${OPT([1,2,3,4],3)}</select></label>
<label>Each turn <select id="fxd">${OPT([-10,-5,0,4,8,12],0,v=>v<0?'Heal '+(-v)+'%':v?'Damage '+v+'%':'Nothing')}</select></label>
<label>Energy/turn <select id="fxe">${OPT([-30,-15,0,15,30],0,v=>v>0?'+'+v:v)}</select></label>
<label>Skip turn <select id="fxs2">${OPT([0,.25,.5,.75],0,v=>v*100+'%')}</select></label>
<label>Damage taken <select id="fxk">${OPT([1,.5,.75,1.25,1.5],1,v=>'x'+v)}</select></label>
${['atk','def','spa','spd','spe'].map(k=>`<label>${NM[k]} <select data-fm="${k}">${OPT([1,.5,.75,1.25,1.5,2],1,v=>'x'+v)}</select></label>`).join('')}
<label><input type="checkbox" id="fxl"> Seals Ultimate &amp; Final</label><label><input type="checkbox" id="fxdr"> Drains HP to the attacker</label>
<label class="up">Effect sprite (frames)<input type="file" accept="image/*" multiple id="fxsp" hidden></label><small id="fxspn">${FXS.f.length?FXS.f.length+' frame(s)':''}</small><label>Speed <select id="fxfps">${OPT([4,8,12,16],8,v=>v+' fps')}</select></label>
<button class="btn" id="fxadd">Add effect</button><p id="fxmsg"></p></div><div id="fxlist"></div>`;
function addFx(){const n=$('#fxn').value.trim();if(!n)return $('#fxmsg').textContent='Name your effect.';const L=store.get('fx',[]);if(L.length>=12)return $('#fxmsg').textContent='Max 12 custom effects.';
 const mods={};document.querySelectorAll('[data-fm]').forEach(s=>{if(+s.value!=1)mods[s.dataset.fm]=+s.value});
 const d={id:'x_'+Date.now(),name:n,icon:$('#fxi').value||'✨',color:$('#fxc').value,target:$('#fxt').value,turns:+$('#fxu').value};
 if(+$('#fxd').value)d.dot=+$('#fxd').value;if(+$('#fxe').value)d.en=+$('#fxe').value;if(+$('#fxs2').value)d.skip=+$('#fxs2').value;if(+$('#fxk').value!=1)d.take=+$('#fxk').value;if(Object.keys(mods).length)d.mods=mods;if($('#fxl').checked)d.seal=['ult','final'];if($('#fxdr').checked&&d.dot>0)d.drain=true;
 if(FXS.f.length){d.spr=FXS.f[0];if(FXS.f.length>1)d.sa={f:FXS.f,fps:+$('#fxfps').value}}
 L.push(d);store.set('fx',L);FXS={f:[]};draw()}
function renderFxList(){const L=store.get('fx',[]);$('#fxlist').innerHTML=L.length?L.map(e=>`<div class="sv"><span class="fxn" data-fxp="${e.id}" style="color:${e.color}">${e.icon} ${e.name} <small>(tap to preview)</small></span><button data-fxd="${e.id}">Delete</button></div>`).join(''):'<small>No custom effects yet.</small>';
 document.querySelectorAll('[data-fxd]').forEach(b=>b.onclick=()=>{store.set('fx',store.get('fx',[]).filter(e=>e.id!=b.dataset.fxd));draw()});
 document.querySelectorAll('[data-fxp]').forEach(b=>b.onclick=()=>{PT={t:'fx',id:b.dataset.fxp,f:1};refreshAll(0);$('#pv').scrollIntoView({block:'center'})});
 $('#fxsp').onchange=async e=>{if(e.target.files.length){FXS.f=(await files(e.target,96)).slice(0,8);$('#fxspn').textContent=FXS.f.length+' frame(s)'}}}
const movesHTML=()=>`<h3>Moves &amp; buttons</h3><small>Tap a button to pick its look. None = blank button.</small>`+D.moves.map((m,i)=>`<div class="mrow"><b>${MV[i][1]}</b><div class="two"><div><input class="mi" data-n="${i}" maxlength="22" value="${m.n}"><button class="pb" data-p="${i}">${mvb(m.u,m.n,'pv'+i)}</button></div><div><input class="mi" data-n2="${i}" maxlength="22" value="${m.n2}"><button class="pb" data-p2="${i}">${mvb(m.u2,m.n2,'pw'+i)}</button><small>Form 2</small></div></div><div class="two"><label class="up">${m.pj?`<img src="${m.pj}">`:'🎯 Projectile'}${D.anim['proj_'+i]?' 🎞':''}<input type="file" accept="image/*" multiple data-pj="${i}" hidden></label><small class="hint">Same projectile in both forms. Set frames &amp; speed in the preview above.</small></div><div class="fxrow">${[0,1].map(j=>`<select data-fx="${i}-${j}">${fxOpts((m.fx[j]||{}).id)}</select><select data-fc="${i}-${j}">${[25,50,75,100].map(v=>`<option value="${v}"${Math.round(((m.fx[j]||{}).ch||.5)*100)==v?' selected':''}>${v}%</option>`).join('')}</select>`).join('')}</div><label class="fl"><input type="checkbox" data-pf="${i}" ${m.pf?'checked':''}> Flip projectile</label></div>`).join('');
function openPick(t){pickFor=t;$('#pkg').innerHTML=['',...TYPES].map(u=>`<button data-u="${u}">${mvb(u,u?'':'None')}</button>`).join('');$('#pk').hidden=false;
 document.querySelectorAll('#pkg [data-u]').forEach(b=>b.onclick=()=>{D.moves[pickFor[0]][pickFor[1]]=b.dataset.u;$('#pk').hidden=true;draw()})}
$('#pk').onclick=e=>{if(e.target.id=='pk')$('#pk').hidden=true};
/* ---------- second form boost ---------- */
function renderMult(){
 $('#mult').innerHTML=`<h3>Second form boost <small>${msum()}/${FB} points</small></h3><small>Pick 1x to 5x for each stat. Points are limited, so a form can't boost everything to 5x.</small>`+ST.map(k=>`<div class="row"><b>${NM[k]}</b><div class="mx">${[1,2,3,4,5].map(v=>`<button class="mxb${D.mult[k]==v?' on':''}" data-m="${k}" data-v="${v}">${v}x</button>`).join('')}</div><em class="pv2">${k=='hp'?Math.round((D.stats.hp*4+60)*D.mult.hp)+' HP':'→ '+Math.round(D.stats[k]*D.mult[k])}</em></div>`).join('');
 document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const k=b.dataset.m,o=msum()-D.mult[k];D.mult[k]=Math.max(1,Math.min(+b.dataset.v,FB-o));renderMult()})}
/* ---------- form ---------- */
const row=(k,s2)=>{const key=s2?'f2_'+k:k,src=(s2?D.sprites2:D.sprites)[k],n=D.anim[key]?D.anim[key].f.length:0;return `<div class="row"><b>${LAB[k]}${n>1?` <small>(${n} frames)</small>`:''}</b><label class="up">${src?`<img src="${src}">`:'Sprite'}<input type="file" accept="image/*" multiple data-${s2?'s2':'s'}="${k}" hidden></label>${s2?'':`<label class="up">${D.sfx[k]?'🔊 ✔':'🔊 Sound'}<input type="file" accept="audio/*" data-a="${k}" hidden></label>`}</div>`};
function draw(){
 $('#form').innerHTML=`${editId?`<div class="editing">✏️ Editing <b>${D.name||'fighter'}</b> <button class="chip2" id="cancelEdit">Cancel</button></div>`:''}<input id="nm" placeholder="Fighter name" maxlength="20" value="${D.name}"><div class="row"><b>Aura color</b><input type="color" id="cl" value="${D.color}"></div><div class="row"><b>Transformation effect</b><select id="tst">${OPT(['aura','lightning','fire','ice','sparkle'],D.tstyle)}</select></div>
 <h3>Sprites &amp; sound effects</h3><small>Select several images in one slot to make an animation.</small>${KEYS.map(k=>row(k,0)).join('')}
 <h3>Second form sprites <small>(optional)</small></h3><small>Used after transforming. Missing ones use the form 2 stance, then the Transformation sprite.</small>${K2.map(k=>row(k,1)).join('')}
 ${previewHTML()}${fxEditHTML()}${movesHTML()}<h3>Stats <small id="pts"></small></h3>${ST.map(k=>`<div class="row"><b>${NM[k]}</b><input type="range" min="5" max="150" value="${D.stats[k]}" data-k="${k}"><output id="o_${k}">${D.stats[k]}</output></div>`).join('')}<div id="mult"></div>
 <button class="btn" id="sv">${editId?'Save changes':'Save fighter'}</button><p id="msg"></p>`;
 pts();refreshAll(0);renderFxList();$('#fxadd').onclick=addFx;$('#tst').onchange=e=>D.tstyle=e.target.value;if($('#cancelEdit'))$('#cancelEdit').onclick=()=>{editId=null;D=fresh();PT={t:'s',f:1,k:'stance'};draw()};
 $('#nm').oninput=e=>D.name=e.target.value;$('#cl').oninput=e=>D.color=e.target.value;
 document.querySelectorAll('[data-n]').forEach(i=>i.oninput=()=>{const k=+i.dataset.n;D.moves[k].n=i.value;$('#pv'+k+' span').textContent=i.value});
 document.querySelectorAll('[data-n2]').forEach(i=>i.oninput=()=>{const k=+i.dataset.n2;D.moves[k].n2=i.value;$('#pw'+k+' span').textContent=i.value});
 document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>openPick([+b.dataset.p,'u']));document.querySelectorAll('[data-p2]').forEach(b=>b.onclick=()=>openPick([+b.dataset.p2,'u2']));
 document.querySelectorAll('[data-pj]').forEach(i=>i.onchange=async()=>{if(i.files.length){setFr('proj_'+i.dataset.pj,await files(i,128));draw()}});
 document.querySelectorAll('[data-fx]').forEach(s=>s.onchange=()=>{const [i,j]=s.dataset.fx.split('-').map(Number);D.moves[i].fx[j]=s.value?{id:s.value,ch:document.querySelector(`[data-fc="${i}-${j}"]`).value/100}:null});
 document.querySelectorAll('[data-fc]').forEach(s=>s.onchange=()=>{const [i,j]=s.dataset.fc.split('-').map(Number),e=D.moves[i].fx[j];if(e)e.ch=s.value/100});
 document.querySelectorAll('[data-pf]').forEach(i=>i.onchange=()=>{D.moves[+i.dataset.pf].pf=i.checked?1:0;showTarget(0)});
 document.querySelectorAll('[data-s]').forEach(i=>i.onchange=async()=>{if(i.files.length){setFr(i.dataset.s,await files(i,256));draw()}});
 document.querySelectorAll('[data-s2]').forEach(i=>i.onchange=async()=>{if(i.files.length){setFr('f2_'+i.dataset.s2,await files(i,256));draw()}});
 document.querySelectorAll('[data-a]').forEach(i=>i.onchange=async()=>{const f=i.files[0];if(!f)return;if(f.size>1500000)return msg('Sound too big (max 1.5 MB).');D.sfx[i.dataset.a]=await rd(f);draw()});
 document.querySelectorAll('[data-k]').forEach(r=>r.oninput=()=>{const k=r.dataset.k,v=Math.min(+r.value,CONFIG.customBudget-(tot()-D.stats[k]));D.stats[k]=v;r.value=v;$('#o_'+k).textContent=v;pts()});
 $('#sv').onclick=async()=>{if(!D.name.trim())return msg('Give your fighter a name.');if(!D.sprites.stance)return msg('Import at least the Stance sprite.');
  await idb.put({id:editId||'c_'+Date.now(),custom:true,tstyle:D.tstyle,tvfx:D.tvfx,tvs:D.tvs,anim:D.anim,name:D.name.trim(),role:'Custom',color:D.color,desc:'Custom fighter.',flip:D.flip,scales:D.scales,stats:D.stats,sprites:D.sprites,sprites2:D.sprites2,sfx:D.sfx,
   moves:MV.map((m,i)=>({k:m[0],n:D.moves[i].n.trim()||m[1],p:m[2],t:m[3],...(m[4]?{range:1}:{}),u:D.moves[i].u,proj:D.moves[i].pj,pf:D.moves[i].pf,pjs:D.moves[i].pjs,pjy:D.moves[i].pjy,pjr:D.moves[i].pjr,fx:D.moves[i].fx.filter(Boolean)})),
   form2:{name:D.name.trim()+' (Form 2)',color:D.color,desc:'Custom 2nd form: stat boosts chosen in the maker.',mult:{...D.mult},names:D.moves.map((m,i)=>m.n2.trim()||m.n.trim()||MV[i][1]),ui:D.moves.map(m=>m.u2)}});
  editId=null;D=fresh();PT={t:'s',f:1,k:'stance'};draw();list();msg('Saved! Pick it in Start.')}}
async function list(){const R=await idb.all();$('#saved').innerHTML=R.length?R.map(c=>`<div class="sv"><span>${c.name}</span><span><button data-e="${c.id}">Edit</button> <button data-d="${c.id}">Delete</button></span></div>`).join(''):'<small>None yet.</small>';
 document.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{await idb.del(b.dataset.d);list()});
 document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{const c=R.find(x=>x.id==b.dataset.e);D=fromChar(c);editId=c.id;PT={t:'s',f:1,k:'stance'};draw();window.scrollTo(0,0)})}
draw();list();
