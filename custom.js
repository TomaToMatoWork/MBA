const $=s=>document.querySelector(s),
KEYS=['stance','s1','s2','s3','s4','s5','s6','transform','hit','death','win','dodge','block','counter'],
LAB={stance:'Stance (idle)',transform:'Transformation',hit:'Hit reaction',death:'Death',win:'Win pose',dodge:'Dodge',block:'Block',counter:'Counter'},
K2=KEYS.filter(k=>k!='transform'),ST=['hp','atk','def','spa','spd','spe'],NM={hp:'HP',atk:'Attack',def:'Defense',spa:'Sp. Atk',spd:'Sp. Def',spe:'Speed'},
TYPES=['normal','fire','water','grass','electric','ice','fight','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','fairy','sound','crystal','cosmic','unknown'],
FB=8, // second-form boost points: 1x costs 0, each +1x costs 1, going below 1x refunds 1.5 per -1x
ANIM={stance:'',s1:'atk0',s2:'atk0',s3:'atk0',s4:'atk0',s5:'atk0',s6:'atk0',transform:'xform',hit:'hit',death:'dead',win:'winner',dodge:'dodge',block:'block',counter:'counter'};
const lab=k=>/^s\d$/.test(k)?((D.moves[+k[1]-1]||{}).n||'Skill '+k[1]):LAB[k];
const fresh=()=>({name:'',color:'#ff8c00',flip:0,types:['normal','','',''],tstyle:'aura',tag:'',trait:'',tvfx:'',tvs:1,nat:{up:'',dn:''},models:{},anim:{},sprites:{},sprites2:{},sfx:{},scales:{},stats:{hp:50,atk:50,def:50,spa:50,spd:50,spe:50},mult:{hp:1,atk:2,def:2,spa:2,spd:2,spe:2},
 passive:'',moves:SKDEF.map(s=>({kind:'',tgt:'ally',heal:'20',n:s.n,u:'',ux:'',n2:s.n,u2:'',p:s.p,t:s.t,ra:s.ra,sh:s.sh,dl:s.dl,lim:'',cond:'',exh:0,off:!!s.off,pj:'',pf:0,pjs:1,pjy:0,pjr:0,fx:[null,null]}))});
let D=fresh(),editId=null,pickFor=null,PT={t:'s',f:1,k:'stance'},run=0,FXS={f:[]},PV={pause:false,i:0,view:'duel',zoom:2,bg:'arena',grid:0,onion:0,pin:0,res:0,add:0,cols:4,rows:1};
const tot=()=>ST.reduce((a,k)=>a+D.stats[k],0),msum=()=>+ST.reduce((a,k)=>a+(D.mult[k]>=1?D.mult[k]-1:-(1-D.mult[k])*1.5),0).toFixed(2),msg=t=>$('#msg').textContent=t;
const rd=f=>new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(f)});
const sprite=(f,mx=256)=>new Promise(r=>{const i=new Image();i.onload=()=>{const s=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/png'))};i.src=URL.createObjectURL(f)});
const nat=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true});
const files=(inp,mx)=>Promise.all([...inp.files].sort(nat).map(f=>sprite(f,mx)));
const sheet=(file,cols,rows,mx)=>new Promise(r=>{const i=new Image();i.onload=()=>{const fw=i.width/cols,fh=i.height/rows,out=[];for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const c=document.createElement('canvas'),s=Math.min(1,mx/Math.max(fw,fh));c.width=Math.max(1,Math.round(fw*s));c.height=Math.max(1,Math.round(fh*s));c.getContext('2d').drawImage(i,x*fw,y*fh,fw,fh,0,0,c.width,c.height);out.push(c.toDataURL('image/png'))}r(out)};i.src=URL.createObjectURL(file)});
const pts=()=>{if($('#pts'))$('#pts').textContent=`${tot()}/${CONFIG.customBudget} points`;updStats();if($('#mult'))renderMult()};
const mvb=(u,n,id)=>`<div class="mvb${u?'':' blank'}" ${id?`id="${id}"`:''} style="background:url(${A('mv/'+(u||'blank'))}) center/100% 100% no-repeat"><span>${n}</span></div>`;
/* ---------- animation slots: first frame lives in the normal field, extra frames + settings in D.anim[key] ---------- */
const slotStr=key=>key=='tvfx'?D.tvfx:key.startsWith('proj_')?D.moves[+key.slice(5)].pj:key.startsWith('f2_')?D.sprites2[key.slice(3)]:D.sprites[key];
const setFirst=(key,s)=>{if(key=='tvfx')D.tvfx=s;else if(key.startsWith('proj_'))D.moves[+key.slice(5)].pj=s;else if(key.startsWith('f2_'))D.sprites2[key.slice(3)]=s;else D.sprites[key]=s};
/* per-frame settings (parallel arrays on the animation): hold beats, size (1 = normal), X/Y offset in % of the sprite, flip */
const PFD={h:1,s:1,ox:0,oy:0,fl:0},PFK=Object.keys(PFD),MAXFR=60;
const getFr=key=>{const a=D.anim[key];if(a&&a.f&&a.f.length>1)return a;const s=slotStr(key);return s?{f:[s],fps:8}:null};
const setFr=(key,fr,keep)=>{const old=D.anim[key]||{};if(!keep)delete D.models[key];setFirst(key,fr[0]||'');
 if(fr.length>1){const o={...old,f:fr,fps:old.fps||8};PFK.forEach(k=>o[k]=fr.map((_,i)=>keep&&old[k]&&old[k][i]!=null?old[k][i]:PFD[k]));D.anim[key]=o}else delete D.anim[key]};
const mxOf=key=>PV.res||(key=='tvfx'?160:key.startsWith('proj_')?128:256);
function editFrames(key,op,i){const a=D.anim[key];if(!a)return;const f=a.f,sw=(p,q)=>{[f[p],f[q]]=[f[q],f[p]];PFK.forEach(k=>{[a[k][p],a[k][q]]=[a[k][q],a[k][p]]})};
 if(op=='L'&&i>0){sw(i-1,i);PV.i=i-1}
 if(op=='R'&&i<f.length-1){sw(i,i+1);PV.i=i+1}
 if(op=='D'){if(f.length>=MAXFR)return msg('Max '+MAXFR+' frames.');f.splice(i+1,0,f[i]);PFK.forEach(k=>a[k].splice(i+1,0,a[k][i]));PV.i=i+1}
 if(op=='V'){f.reverse();PFK.forEach(k=>a[k].reverse());PV.i=f.length-1-PV.i}
 if(op=='X'){if(f.length>2){f.splice(i,1);PFK.forEach(k=>a[k].splice(i,1));PV.i=Math.min(PV.i,f.length-1)}else{const keep=f[1-i];delete D.anim[key];setFirst(key,keep);PV.i=0;PV.pause=false;return draw()}}
 setFirst(key,f[0]);draw()}
const skey=(f,k)=>(f==2?'f2_':'')+k,sscale=(f,k)=>D.scales[skey(f,k)]??1;
const spriteSrc=(f,k)=>{const s=D.sprites,t=D.sprites2;if(k=='transform')return s.transform||spriteSrc(f,'stance');return f==2?(t[k]||t.stance||s.transform||s[k]||s.stance):(s[k]||s.stance)};
const cwSt=sc=>`transform-origin:50% 100%;transform:scale(${sc})${D.flip?' scaleX(-1)':''}`;
const fighter=(src,sc,id,m1)=>`<div class="f" id="${id}"><div class="mir${m1?' m1':''}"><div class="cw" style="${cwSt(sc)}"><img class="fig custom" src="${src}" alt=""></div></div></div>`;
const nopv=t=>`<div class="nopv">${t}</div>`;
const projEl=(i,side)=>{const m=D.moves[i],src=m.pj;if(!src)return '';const fl=(side==1)!=!!m.pf;return `<img class="pjv" src="${src}" alt="" style="width:${54*m.pjs}px;height:${54*m.pjs}px;bottom:${70+m.pjy}px;left:${side?'58%':'30%'};transform:${fl?'scaleX(-1) ':''}rotate(${m.pjr}deg)">`};
function arenaHTML(){const st=D.sprites.stance;
 if(PT.t=='fx'){const d=fxDef(PT.id);if(!d||!st)return nopv('Import a Stance sprite first');return `<div class="f afx" id="pf0" style="--fx:${d.color}"><div class="fxs"><span>${d.icon}</span></div>${d.spr?`<div class="fxovs"><img class="fxov" src="${d.spr}" alt=""></div>`:''}<div class="mir"><div class="cw" style="${cwSt(sscale(1,'stance'))}"><img class="fig custom" src="${st}" alt=""></div></div></div>`}
 if(PT.t=='v'){if(!st)return nopv('Import a Stance sprite first');if(!D.tvfx)return nopv('Import a VFX sprite below (it plays when transforming)');const z=150*D.tvs;return fighter(st,sscale(1,'stance'),'pf0',0)+fighter(st,sscale(1,'stance'),'pf1',1)+`<img class="tvp" src="${D.tvfx}" alt="" style="width:${z}px;height:${z}px">`}
 if(PT.t=='p'){const m=D.moves[PT.i];if(!st)return nopv('Import a Stance sprite first');if(!m.pj)return nopv('Import a projectile for this skill first');return fighter(st,sscale(1,'stance'),'pf0',0)+fighter(st,sscale(1,'stance'),'pf1',1)+projEl(PT.i,0)+projEl(PT.i,1)}
 const src=spriteSrc(PT.f,PT.k);if(!src)return nopv('Import a Stance sprite to see the preview');const sc=sscale(PT.f,PT.k);return solo()?fighter(src,sc,'pf0',0):fighter(src,sc,'pf0',0)+fighter(src,sc,'pf1',1)}
/* ---------- player stage ---------- */
const solo=()=>PV.view=='solo'&&PT.t=='s',stageCls=()=>`stage bg-${PV.bg}${PV.grid?' grid':''}`;
function layoutStage(){const w=$('#pvw'),p=$('#pv');if(!w||!p)return;const W=w.clientWidth||460,z=Math.max(.6,Math.min(PV.zoom,W/(solo()?200:300)));
 w.style.height=Math.round(170*z)+'px';p.style.width=(W/z)+'px';p.style.transform=`scale(${z})`;p.classList.toggle('solo',solo())}
function runAnim(im,a,edited){if(edited&&PV.pause&&a&&a.f&&a.f.length>1){clearInterval(im._t);clearTimeout(im._d);im.style.imageRendering=a.px?'pixelated':'';const n=a.f.length;showFrame(im,a,((PV.i%n)+n)%n)}else animImg(im,a)}
function pvAnim(){document.querySelectorAll('#pv img.fig').forEach(im=>runAnim(im,PT.t=='s'?slotAnim(D,PT.f,PT.k):slotAnim(D,1,'stance'),PT.t=='s'));document.querySelectorAll('#pv .pjv').forEach(im=>runAnim(im,D.anim['proj_'+PT.i],PT.t=='p'));document.querySelectorAll('#pv .tvp').forEach(im=>runAnim(im,D.anim.tvfx,PT.t=='v'));document.querySelectorAll('#pv .fxov').forEach(im=>{const d=fxDef(PT.id);animImg(im,d&&d.sa)})}
function ghost(){if(!PV.onion||!PV.pause||PT.t!='s')return;const a=slotAnim(D,PT.f,PT.k);if(!a||!a.f||a.f.length<2)return;const n=a.f.length,j=((PV.i%n)+n)%n-1;if(j<0)return;
 document.querySelectorAll('#pv .cw').forEach(cw=>{const g=document.createElement('img');g.className='fig ghost';g.alt='';showFrame(g,a,j);cw.insertBefore(g,cw.firstChild)})}
function showTarget(anim){layoutStage();$('#pv').innerHTML=arenaHTML();pvAnim();ghost();if(anim&&PT.t=='s'&&ANIM[PT.k]&&$('#pf0')){$('#pf0').classList.add(ANIM[PT.k]);const p1=$('#pf1');if(p1)p1.classList.add(ANIM[PT.k].replace('atk0','atk1'))}}
const ZS=[['S',1],['M',1.5],['L',2],['XL',3]],BGS=[['arena','Arena'],['dark','Dark'],['light','Light'],['check','Checker']];
function renderBar(){const a=PT.t=='s'?slotAnim(D,PT.f,PT.k):null,an=a&&a.f&&a.f.length>1;
 $('#stbar').innerHTML=`<div class="seg">${[['duel','⚔ Duel'],['solo','🔍 Solo']].map(([v,l])=>`<button class="chip2${PV.view==v?' on':''}" data-sv="${v}" title="${v=='solo'?'One fighter, big (poses only)':'Both fighters, like the battle'}">${l}</button>`).join('')}</div><div class="seg" title="Preview size">${ZS.map(([l,v])=>`<button class="chip2${PV.zoom==v?' on':''}" data-sz="${v}">${l}</button>`).join('')}</div><select id="sbg" title="Background">${OPT(BGS.map(b=>b[0]),PV.bg,v=>BGS.find(b=>b[0]==v)[1])}</select><button class="chip2${PV.grid?' on':''}" data-st="grid">▦ Grid</button>${an?`<button class="chip2${PV.onion?' on':''}" data-st="onion" title="Shows the previous frame faintly while paused">👻 Onion</button>`:''}<button class="chip2${PV.pin?' on':''}" data-st="pin" title="Keep the preview on screen while you scroll">📌 Pin</button>`;
 document.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>{PV.view=b.dataset.sv;renderBar();showTarget(0)});
 document.querySelectorAll('[data-sz]').forEach(b=>b.onclick=()=>{PV.zoom=+b.dataset.sz;renderBar();showTarget(0)});
 $('#sbg').onchange=e=>{PV.bg=e.target.value;$('#pvw').className=stageCls()};
 document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const k=b.dataset.st;PV[k]=PV[k]?0:1;renderBar();if(k=='pin')$('#stw').classList.toggle('pin',!!PV.pin);else if(k=='grid')$('#pvw').className=stageCls();else showTarget(0)})}
/* ---------- pose picker (grouped) ---------- */
const nfr=key=>{const a=D.anim[key];return a&&a.f?a.f.length:0},isAtk=k=>/^(stance|s\d|transform)$/.test(k);
function renderChips(){
 const L=PT.f==2?K2:KEYS,pc=k=>{const n=nfr(skey(PT.f,k));return `<button class="chip2${PT.t=='s'&&PT.k==k?' on':''}" data-pv="${k}">${lab(k)}${n>1?` <i class="fcn">🎞${n}</i>`:''}</button>`};
 $('#pose').innerHTML=`<div class="pgrp"><div class="seg"><button class="chip2${PT.f==1?' on':''}" data-form="1">Form 1</button><button class="chip2${PT.f==2?' on':''}" data-form="2">Form 2</button></div><label class="fl"><input type="checkbox" id="flp" ${D.flip?'checked':''}> Flip facing</label></div>
 <div class="pgrp"><b>Stance &amp; skills</b><div class="chips">${L.filter(isAtk).map(pc).join('')}</div></div>
 <div class="pgrp"><b>Reactions</b><div class="chips">${L.filter(k=>!isAtk(k)).map(pc).join('')}</div></div>
 <div class="pgrp"><b>Projectiles &amp; effects</b><div class="chips">${D.moves.map((m,i)=>`<button class="chip2${PT.t=='p'&&PT.i==i?' on':''}${m.pj?'':' dis'}" data-pp="${i}">🎯 ${m.n.split(' ')[0]}${nfr('proj_'+i)>1?` <i class="fcn">🎞${nfr('proj_'+i)}</i>`:''}</button>`).join('')}<button class="chip2${PT.t=='v'?' on':''}" data-vfx="1">✨ VFX sprite${nfr('tvfx')>1?` <i class="fcn">🎞${nfr('tvfx')}</i>`:''}</button></div></div>
 <div class="pgrp"><div class="chips"><button class="chip2 play" id="play">&#9654; Play all poses</button><button class="chip2 play" id="ptf">✨ Transform FX</button></div></div>`;
 document.querySelectorAll('[data-form]').forEach(b=>b.onclick=()=>{PT={t:'s',f:+b.dataset.form,k:'stance'};PV.pause=false;PV.i=0;refreshAll(1)});
 document.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{run++;PT={t:'s',f:PT.f,k:b.dataset.pv};PV.pause=false;PV.i=0;refreshAll(1)});
 document.querySelectorAll('[data-pp]').forEach(b=>b.onclick=()=>{run++;PT={t:'p',i:+b.dataset.pp,f:1};PV.pause=false;PV.i=0;refreshAll(0)});
 document.querySelectorAll('[data-vfx]').forEach(b=>b.onclick=()=>{run++;PT={t:'v',f:1};PV.pause=false;PV.i=0;refreshAll(0)});
 $('#flp').onchange=e=>{D.flip=e.target.checked?1:0;showTarget(0)};
 $('#play').onclick=async()=>{const id=++run,back={...PT};PV.pause=false;for(const k of L){if(id!=run)return;PT={t:'s',f:back.f||1,k};renderChips();renderBar();showTarget(1);await new Promise(r=>setTimeout(r,1000))}PT=back;refreshAll(0)};
 $('#ptf').onclick=()=>{if(!D.sprites.stance)return;run++;PT={t:'s',f:1,k:'stance'};refreshAll(0);const f=$('#pf0');playTransform($('#pvw'),f,D.tstyle,D.color,()=>{const im=f.querySelector('img');if(im)im.src=spriteSrc(2,'stance')},D.tvfx?{src:D.tvfx,a:D.anim.tvfx,s:D.tvs}:null).then(()=>refreshAll(0))}}
/* ---------- controls: frames / selected frame / playback / size ---------- */
const PVO=new Set(['frames','sel','play','size']),MDESC={loop:'Plays the frames over and over. "Loop from" is the frame it jumps back to.',once:'Plays through one time and stays on the last frame (good for attacks and death).',pingpong:'Plays forwards, then backwards, forever.',reverse:'Plays the frames backwards, over and over.',revonce:'Plays backwards once and stays on the first frame.',bounce:'Plays forwards and back once, ending on the first frame.',random:'Jumps to a random frame each beat (flicker, fire, glitch).'};
const thumbSt=(o,i)=>{const s=(o.s&&o.s[i])||1,x=(o.ox&&o.ox[i])||0,y=(o.oy&&o.oy[i])||0;return `transform-origin:50% 100%;scale:${o.fl&&o.fl[i]?-s:s} ${s};translate:${x}% ${-y}%`};
const fmeta=(o,i)=>Math.round(((o.s&&o.s[i])||1)*100)+'%'+((o.h&&o.h[i])>1?' · ⏱'+o.h[i]:''),
 sld=(id,l,min,max,v,suf)=>`<div class="row"><b>${l}</b><input type="range" id="${id}" min="${min}" max="${max}" value="${v}"><output id="${id}o">${v}${suf}</output></div>`,
 sec=(id,title,body,tag)=>`<details class="acc2" data-pvo="${id}"${PVO.has(id)?' open':''}><summary>${title}${tag||''}</summary><div class="accb">${body}</div></details>`;
function secFrames(fr,n,o,w){
 let h=`<div class="row"><b>${n>1?n+' frames':n?'1 frame (still)':'No frames yet'}</b><label class="up">＋ Frames<input type="file" accept="image/*" multiple id="af" hidden></label><label class="up">▦ Sheet<input type="file" accept="image/*" id="as" hidden></label>${n>1?'<button class="chip2" id="afc">Clear</button>':''}</div>
 <div class="row"><b>Sheet cols × rows</b><input type="number" id="shc" min="1" max="16" value="${PV.cols}" class="num"> × <input type="number" id="shr" min="1" max="8" value="${PV.rows}" class="num"></div>
 <div class="row"><label class="fl"><input type="checkbox" id="padd" ${PV.add?'checked':''}> Add to the end (keep current frames)</label><b style="flex:0 0 auto">Quality</b><select id="pres">${OPT([0,128,256,384,512],PV.res,v=>v?v+' px':'Auto')}</select></div>`;
 if(n>1)h+=`<div class="fgrid">${fr.f.map((s,i)=>`<div class="fc${i==w?' sel':''}" data-fsel="${i}"><span class="fn">${i+1}</span><div class="ft"><img src="${s}" alt="" style="${thumbSt(o,i)}"></div><small class="fm">${fmeta(o,i)}</small><div class="fb"><button data-fo="L${i}" title="Move earlier">◀</button><button data-fo="R${i}" title="Move later">▶</button><button data-fo="D${i}" title="Duplicate">⧉</button><button data-fo="X${i}" title="Delete">✖</button></div></div>`).join('')}</div>
 <div class="row"><button class="chip2" id="pst0">⏮</button><button class="chip2" id="ppause">${PV.pause?'▶ Play':'⏸ Pause'}</button><button class="chip2" id="pst1">⏭</button><small>frame ${w+1}/${n}</small><button class="chip2" id="prev" style="margin-left:auto">⇄ Reverse order</button></div>`;
 return h+`<small>Pick several images (sorted by file name) or one sprite sheet. Tap a frame to select it and edit it below.</small>`}
function secSel(o,n,w){const g=(k,d)=>o[k]&&o[k][w]!=null?o[k][w]:d;
 return `<div class="selhead"><div class="ft big"><img id="selimg" src="${o.f[w]}" alt="" style="${thumbSt(o,w)}"></div><div><b>Frame ${w+1} of ${n}</b><small>Size, position and hold here change only this frame.</small><div class="row2"><button class="chip2" id="fprev">◀ Prev</button><button class="chip2" id="fnext">Next ▶</button></div></div></div>`+
 sld('fs','Frame size',10,400,Math.round(g('s',1)*100),'%')+sld('fx','Left / Right',-60,60,g('ox',0),'%')+sld('fy','Down / Up',-60,60,g('oy',0),'%')+sld('fh','Hold (beats)',1,16,g('h',1),'')+
 `<label class="fl"><input type="checkbox" id="ffl" ${g('fl',0)?'checked':''}> Flip this frame</label><div class="row2"><button class="chip2" id="frst">Reset frame</button><button class="chip2" id="fall">Size → all frames</button><button class="chip2" id="fpos">Position → all</button></div>`}
function secPlay(o,n){const fps=o.fps||8,m=o.mode||'loop';
 return sld('fps','Speed (fps)',1,60,fps,'')+`<div class="row2">${[['Slow',4],['Normal',8],['Fast',14],['Rapid',24]].map(([l,v])=>`<button class="chip2${fps==v?' on':''}" data-fps="${v}">${l}</button>`).join('')}</div>
 <div class="row"><b>Mode</b><select id="amode">${OPT(ANIM_MODES.map(x=>x[0]),m,v=>ANIM_MODES.find(x=>x[0]==v)[1])}</select></div><small id="mdesc">${MDESC[m]}</small>
 <div class="row"><b>Loop from frame</b><input type="number" id="als" min="1" max="${n}" value="${o.ls||1}" class="num"><b>Stop on frame</b><input type="number" id="astop" min="0" max="${n}" value="${o.stop||0}" class="num"></div>
 <div class="row"><b>Repeat (0 = forever)</b><input type="number" id="arep" min="0" max="99" value="${o.rep||0}" class="num"><b>Start delay (ms)</b><input type="number" id="adl" min="0" max="5000" step="50" value="${o.dl||0}" class="num"></div>
 <label class="fl"><input type="checkbox" id="apx" ${o.px?'checked':''}> Crisp pixels (pixel art, no blur)</label><small id="dur"></small><div class="row2"><button class="chip2" id="prst">Reset playback</button></div>
 <small>Loop from = the frame it jumps back to. Stop on = the last frame played (0 = the end). Hold = how many beats a frame stays.</small>`}
const durTxt=o=>{const n=o.f.length,b=o.f.reduce((s,_,i)=>s+((o.h&&o.h[i])||1),0);return `One pass ≈ ${(b/(o.fps||8)).toFixed(2)} s (${b} beats)`};
function renderCtl(){const el=$('#ctl');
 if(PT.t=='fx'){const d=fxDef(PT.id)||{};el.innerHTML=`<small>${d.icon||''} ${d.name||''}: this is the aura, icon${d.spr?' and sprite':''} it shows on a fighter.</small>`;return}
 let sz,key,st;
 if(PT.t=='s'){key=skey(PT.f,PT.k);const v=Math.round(sscale(PT.f,PT.k)*100);st=`${lab(PT.k)}${PT.f==2?' (Form 2)':''}`;sz=`<div class="row"><b>Size: ${st}</b><input type="range" id="scl" min="30" max="250" value="${v}"><output id="sclo">${v}%</output></div><small>Scales the whole pose (every frame together). Use the frame size above to resize a single frame.</small>`}
 else if(PT.t=='p'){key='proj_'+PT.i;const m=D.moves[PT.i];st='Projectile';sz=`<b style="font-size:13px">Projectile: ${m.n}</b><div class="row"><b>Size</b><input type="range" id="ps" min="20" max="300" value="${Math.round(m.pjs*100)}"><output id="pso">${Math.round(m.pjs*100)}%</output></div><div class="row"><b>Up / Down</b><input type="range" id="py" min="-60" max="80" value="${m.pjy}"><output id="pyo">${m.pjy}</output></div><div class="row"><b>Rotate</b><input type="range" id="pr" min="-180" max="180" value="${m.pjr}"><output id="pro">${m.pjr}°</output></div>`}
 else{key='tvfx';const v=Math.round(D.tvs*100);st='VFX';sz=`<div class="row"><b>VFX size</b><input type="range" id="vs" min="40" max="300" value="${v}"><output id="vso">${v}%</output></div>`}
 const fr=getFr(key),n=fr?fr.f.length:0,o=D.anim[key]||{},w=n>1?((PV.i%n)+n)%n:0;
 el.innerHTML=sec('frames','🎞 Frames',secFrames(fr,n,o,w),n>1?`<em class="tag">${n}</em>`:'')+(n>1?`<div class="pair">${sec('sel','🎯 Frame '+(w+1)+' settings',secSel(o,n,w))}${sec('play','⚙ Playback',secPlay(o,n))}</div>`:`<small class="hint2">Add 2 or more frames to unlock per-frame size / position and the playback options (speed, modes, repeat, delay…).</small>`)+sec('size','📏 '+(PT.t=='s'?'Whole pose size':st+' size'),sz);
 el.querySelectorAll('details[data-pvo]').forEach(d=>d.ontoggle=()=>{d.open?PVO.add(d.dataset.pvo):PVO.delete(d.dataset.pvo)});
 if(PT.t=='s')$('#scl').oninput=e=>{D.scales[skey(PT.f,PT.k)]=e.target.value/100;$('#sclo').textContent=e.target.value+'%';showTarget(0)};
 else if(PT.t=='p'){const b=(id,k,div,suf)=>{$('#'+id).oninput=e=>{const v=+e.target.value;D.moves[PT.i][k]=v/div;$('#'+id+'o').textContent=v+suf;showTarget(0)}};b('ps','pjs',100,'%');b('py','pjy',1,'');b('pr','pjr',1,'°')}
 else $('#vs').oninput=e=>{D.tvs=e.target.value/100;$('#vso').textContent=e.target.value+'%';showTarget(0)};
 bindAnim(key,n)}
function bindAnim(key,n){const a=()=>D.anim[key],cur=()=>{const c=getFr(key);return c?c.f:[]};
 const put=fr=>{if(!fr.length)return;if(PV.add){fr=[...cur(),...fr];if(fr.length>MAXFR){fr=fr.slice(0,MAXFR);msg('Max '+MAXFR+' frames.')}setFr(key,fr,true)}else{setFr(key,fr.slice(0,MAXFR),false);PV.i=0}PV.pause=false;draw()};
 $('#af').onchange=async e=>{if(e.target.files.length)put(await files(e.target,mxOf(key)))};
 $('#as').onchange=async e=>{const f=e.target.files[0];if(f)put(await sheet(f,PV.cols,PV.rows,mxOf(key)))};
 $('#shc').onchange=e=>PV.cols=Math.max(1,Math.min(16,+e.target.value||1));$('#shr').onchange=e=>PV.rows=Math.max(1,Math.min(8,+e.target.value||1));
 $('#padd').onchange=e=>PV.add=e.target.checked?1:0;$('#pres').onchange=e=>PV.res=+e.target.value;
 if(n<2)return;
 const w=((PV.i%n)+n)%n,go=i=>{PV.i=((i%n)+n)%n;PV.pause=true;renderCtl();showTarget(0)};
 $('#afc').onclick=()=>{delete D.anim[key];PV.pause=false;PV.i=0;draw()};
 document.querySelectorAll('[data-fsel]').forEach(c=>c.onclick=ev=>{if(!ev.target.closest('button'))go(+c.dataset.fsel)});
 document.querySelectorAll('[data-fo]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();editFrames(key,b.dataset.fo[0],+b.dataset.fo.slice(1))});
 $('#ppause').onclick=()=>{PV.pause=!PV.pause;renderCtl();showTarget(0)};$('#pst0').onclick=()=>go(w-1);$('#pst1').onclick=()=>go(w+1);$('#prev').onclick=()=>editFrames(key,'V',0);
 $('#fprev').onclick=()=>go(w-1);$('#fnext').onclick=()=>go(w+1);
 /* selected frame: live edits (pauses on that frame so you can see it) */
 const upd=()=>{const o=a(),card=document.querySelector(`[data-fsel="${w}"]`);if(card){card.querySelector('img').style.cssText=thumbSt(o,w);card.querySelector('.fm').textContent=fmeta(o,w)}const si=$('#selimg');if(si)si.style.cssText=thumbSt(o,w);
  if(!PV.pause){PV.pause=true;PV.i=w;$('#ppause').textContent='▶ Play'}showTarget(0)};
 const bs=(id,k,div,suf)=>$('#'+id).oninput=e=>{const v=+e.target.value;a()[k][w]=v/div;$('#'+id+'o').textContent=v+suf;upd()};
 bs('fs','s',100,'%');bs('fx','ox',1,'%');bs('fy','oy',1,'%');bs('fh','h',1,'');
 $('#ffl').onchange=e=>{a().fl[w]=e.target.checked?1:0;upd()};
 $('#frst').onclick=()=>{PFK.forEach(k=>a()[k][w]=PFD[k]);renderCtl();showTarget(0)};
 $('#fall').onclick=()=>{a().s.fill(a().s[w]);renderCtl();showTarget(0)};
 $('#fpos').onclick=()=>{const o=a(),x=o.ox[w],y=o.oy[w];o.ox.fill(x);o.oy.fill(y);renderCtl();showTarget(0)};
 /* playback */
 const dur=()=>$('#dur').textContent=durTxt(a());dur();
 $('#fps').oninput=e=>{const v=+e.target.value;$('#fpso').textContent=v;a().fps=v;dur();showTarget(0)};
 document.querySelectorAll('[data-fps]').forEach(b=>b.onclick=()=>{a().fps=+b.dataset.fps;renderCtl();showTarget(0)});
 $('#amode').onchange=e=>{a().mode=e.target.value;$('#mdesc').textContent=MDESC[e.target.value];showTarget(0)};
 $('#als').onchange=e=>{a().ls=Math.max(1,Math.min(n,+e.target.value||1));showTarget(0)};$('#astop').onchange=e=>{a().stop=Math.max(0,Math.min(n,+e.target.value||0));showTarget(0)};
 $('#arep').onchange=e=>{a().rep=Math.max(0,Math.min(99,+e.target.value||0));showTarget(0)};$('#adl').onchange=e=>{a().dl=Math.max(0,Math.min(5000,+e.target.value||0));showTarget(0)};
 $('#apx').onchange=e=>{a().px=e.target.checked?1:0;showTarget(0)};
 $('#prst').onclick=()=>{const o=a();['mode','ls','stop','rep','dl','px'].forEach(k=>delete o[k]);o.fps=8;renderCtl();showTarget(0)}}
function refreshAll(anim){renderBar();renderChips();renderCtl();showTarget(anim)}
const previewHTML=()=>`<h3>Animation player</h3><div class="stagewrap${PV.pin?' pin':''}" id="stw"><div class="stbar" id="stbar"></div><div class="${stageCls()}" id="pvw"><div class="pvbox" id="pv"></div></div></div><div id="pose"></div><div id="ctl"></div><small>Left = Player 1, right = Player 2 (both face each other). 🎞 = animated. ⚔ Duel is the real battle look; 🔍 Solo shows one fighter big so you can check each frame.</small>`;
/* ---------- types, effects, skills ---------- */
const OPT=(vals,sel,fmt)=>vals.map(v=>`<option value="${v}"${v==sel?' selected':''}>${fmt?fmt(v):v}</option>`).join('');
const typeUI=()=>`<h3>Fighter types</h3><small>Mix up to 4 types: <b>hybrid</b> = 2 types, <b>multi-hybrid</b> = 3-4 (★). Every type adds its own weaknesses and resistances, and the own-type bonus shrinks the more you mix.</small><div class="chips">${HYBRIDS.map((h,i)=>`<button class="chip2" data-hy="${i}" title="${h.t.map(tshort).join(' + ')}">${h.n}${h.t.length>2?' ★':''}</button>`).join('')}<button class="chip2 dis" data-hy="x">Reset</button></div>${[0,1,2,3].map(n=>`<div class="row"><b>Type ${n+1}</b><select id="ty${n+1}">${n?'<option value="">— none —</option>':''}${OPT(TYPELIST,D.types[n],t=>TLABEL[t])}</select></div>`).join('')}<div id="tyinfo"></div><details class="rxbox"><summary>⚗️ Elemental reactions (${REACT.length})</summary><small>Hit a target that has the status with a matching type for bonus damage. Reactions marked ✱ consume the status.</small><ul>${REACT.map(r=>{const d=fxDef(r.e);return `<li>${d?d.icon+' '+d.name:r.e} + ${r.t.map(tshort).join('/')} → <b>${r.n}</b> ×${r.m}${r.use?' ✱':''}${r.give?' (+'+(fxDef(r.give)||{name:r.give}).name+')':''}</li>`}).join('')}</ul></details>`;
let SAVED=[],OPP={k:'red',ts:['','','']};
const mchip=(t,m)=>`<span class="tchip m${m>=4?4:m>=2?2:m<=.25?'q':'h'}" style="background:${TCOL[t]||'#777'}">${tshort(t)} ×${m}</span>`;
const oppList=()=>[...CONFIG.roster,...SAVED];
const oppTypes=()=>{if(OPP.k=='pick')return OPP.ts.filter(Boolean);const c=oppList().find(x=>x.id==OPP.k);return c?(c.types||['normal']):['normal']};
function renderTester(){const el=$('#tester');if(!el)return;const ot=oppTypes(),me=D.types.filter(Boolean);
 const rows=D.moves.filter(m=>!m.off).map(m=>{const mm=moveMult(m,ot),st=moveStab(m,me);return `<div class="tr"><span>${m.n}</span><span>${(m.u?typeChips([m.u]):'<small>typeless</small>')+(m.ux?typeChips([m.ux]):'')}</span><b class="mxv ${mm>1?'up':mm<1?'dn':''}">×${mm}${st>1?' · own +'+Math.round((st-1)*100)+'%':''}</b></div>`}).join('');
 el.innerHTML=`<h4>Matchup tester</h4><div class="row"><b>Fight against</b><select id="opp">${oppList().map(c=>`<option value="${c.id}"${OPP.k==c.id?' selected':''}>${c.name}</option>`).join('')}<option value="pick"${OPP.k=='pick'?' selected':''}>Pick types…</option></select></div>${OPP.k=='pick'?`<div class="row">${[0,1,2].map(n=>`<select data-ot="${n}"><option value="">—</option>${OPT(TYPELIST,OPP.ts[n],tshort)}</select>`).join('')}</div>`:''}<small>Opponent: ${typeChips(ot)} <b>${hybridName(ot)}</b></small>${rows||'<small>No skills enabled.</small>'}`;
 $('#opp').onchange=e=>{OPP.k=e.target.value;renderTester()};document.querySelectorAll('[data-ot]').forEach(x=>x.onchange=()=>{OPP.ts[+x.dataset.ot]=x.value;renderTester()})}
const tyInfo=()=>{const ts=D.types.filter(Boolean),w=weakness(ts);$('#tyinfo').innerHTML=`<div class="tyhead"><b>${hybridName(ts)}</b><span class="tier">${hybridTier(ts)}</span><small>own-type skills +${Math.round((stabFor(ts.length)-1)*100)}%</small></div><div class="mu"><b>Weak to</b>${w.w.map(([t,m])=>mchip(t,m)).join('')||'<small>nothing</small>'}</div><div class="mu"><b>Resists</b>${w.r.map(([t,m])=>mchip(t,m)).join('')||'<small>nothing</small>'}</div><small>A skill's type is the button you pick for it; a hybrid skill adds a second type.</small><div id="tester"></div>`;renderTester()};
const fxOpts=sel=>{const all=fxAll().filter(e=>!e.trait),cats=[...new Set(all.map(e=>e.cat))];return '<option value="">— no effect —</option>'+cats.map(c=>`<optgroup label="${c}">${all.filter(e=>e.cat==c).map(e=>`<option value="${e.id}"${e.id==sel?' selected':''}>${e.icon} ${e.name} (${e.target=='self'?'self':'enemy'})</option>`).join('')}</optgroup>`).join('')};
function fixSkill(i,g){const m=ob(i,g);m.p=Math.max(10,Math.min(250,m.p));if(i==0){const I=skillInfo(m),mx=Math.max(10,Math.floor(50/(I.sum*I.mult)));if(m.p>mx)m.p=mx}}
function skInfo(i){const m=ob(i,SKF[i]);const I=skillInfo(m);const sc=$('#sc'+i),sn=$('#sn'+i),po=$('#spo'+i),pr=document.querySelector(`[data-sp="${i}"]`);if(po){po.textContent=m.p;pr.value=m.p}
 if(sc){const k=skillCost(m),isF=m.cond=='low'||m.lim=='once',role=m.kind=='sup'?'✚ Support skill · 1 SP':isF?'☠ Final (under 35% HP)':(i==0||k<=10)?'Basic · +1 SP':k>=150?'⚡ Ultimate (full charge)':(k>=80?'Skill · 2 SP':'Skill · 1 SP');sc.innerHTML=`<span class="clr">${role}</span> ${k}⚡`+(I.hits.length>1?` · ${I.hits.length} coins`:'')}if(sn)sn.textContent=`${RANGE[m.ra].note} · ${SHAPE[m.sh].note} · ${DELIV[m.dl].note}${m.ux?' · Hybrid skill: both types apply (power -10%)':''}`}
const SKF={};
const ob=(i,g)=>+g==2&&D.moves[i].f2?D.moves[i].f2:D.moves[i];
const mkF2=m=>({p:m.p,t:m.t,ra:m.ra,sh:m.sh,dl:m.dl,ux:m.ux||'',lim:m.lim||'',cond:m.cond||'',exh:m.exh?1:0,off:!!m.off,pj:'',pf:m.pf||0,pjs:m.pjs||1,pjy:m.pjy||0,pjr:m.pjr||0,fx:[0,1].map(j=>m.fx[j]?{...m.fx[j]}:null)});
const fieldsHTML=(i,g)=>{const m=D.moves[i],o=g==2?m.f2:m,a=g==2?' data-g="2"':'';
 return `<div class="row"><b>Power</b><input type="range" min="10" max="250" value="${o.p}" data-sp="${i}"${a}><output id="spo${i}">${o.p}</output></div>
 ${g!=2?`<div class="skg"><label>Skill kind <select data-sf="${i}.kind">${OPT(['','sup'],m.kind||'',v=>v?'✚ Support (Clash Arena)':'⚔ Attack')}</select></label><label>Support target <select data-sf="${i}.tgt">${OPT(['ally','allies','self'],m.tgt||'ally',v=>({ally:'One ally',allies:'All allies',self:'Self'}[v]))}</select></label><label>Heal <select data-sf="${i}.heal">${OPT(['0','10','20','30','40','50'],String(m.heal||'0'),v=>v+'% HP')}</select></label></div><small>Support skills heal and apply their two effects to allies in Clash Arena. In Classic mode they act as normal attacks.</small>`:''}<div class="skg"><label>Damage <select data-sf="${i}.t"${a}>${OPT(['p','s'],o.t,v=>v=='p'?'Physical':'Special')}</select></label><label>Range <select data-sf="${i}.ra"${a}>${OPT(Object.keys(RANGE),o.ra,v=>RANGE[v].n)}</select></label>
 <label>Shape <select data-sf="${i}.sh"${a}>${OPT(Object.keys(SHAPE),o.sh,v=>SHAPE[v].n)}</select></label><label>Delivery <select data-sf="${i}.dl"${a}>${OPT(Object.keys(DELIV),o.dl,v=>DELIV[v].n)}</select></label><label>Hybrid type <select data-sf="${i}.ux"${a}><option value="">None</option>${OPT(TYPELIST,o.ux,t=>TLABEL[t])}</select></label>
 <label>Limit <select data-sf="${i}.lim"${a}>${OPT(['','once'],o.lim,v=>v?'Once per battle':'Unlimited')}</select></label><label>Needs <select data-sf="${i}.cond"${a}>${OPT(['','low','f2'],o.cond,v=>({'':'Nothing','low':'HP ≤ 20% (+40% power)','f2':'Form 2 only'}[v]))}</select></label>
 <label class="fl"><input type="checkbox" data-sx="${i}"${a} ${o.exh?'checked':''}> Exhausting (stun, back to Form 1)</label></div><small id="sn${i}"></small>
 <div class="two"><label class="up">${o.pj?`<img src="${o.pj}">`:'🎯 Projectile'}${g!=2&&D.anim['proj_'+i]?' 🎞':''}<input type="file" accept="image/*" ${g==2?'':'multiple '}data-pj="${i}"${a} hidden></label><small class="hint">${g==2?(o.pj?'Own Form 2 projectile.':'Empty = uses the Form 1 projectile.'):'Frames &amp; speed: preview above.'}</small></div>
 <div class="fxrow">${[0,1].map(j=>`<select data-fx="${i}-${j}"${a}>${fxOpts((o.fx[j]||{}).id)}</select><select data-fc="${i}-${j}"${a}>${[25,50,75,100].map(v=>`<option value="${v}"${Math.round(((o.fx[j]||{}).ch||.5)*100)==v?' selected':''}>${v}%</option>`).join('')}</select>`).join('')}</div><label class="fl"><input type="checkbox" data-pf="${i}"${a} ${o.pf?'checked':''}> Flip projectile</label>`};
const skillHTML=i=>{const m=D.moves[i],g=SKF[i]==2?2:1;return `<div class="mrow${m.off?' off':''}"><div class="skh"><b>Skill ${i+1}</b>${i?`<label class="fl"><input type="checkbox" data-on="${i}" ${m.off?'':'checked'}> Enabled</label>`:'<small>always on · free</small>'}<span class="sc" id="sc${i}"></span></div>
 <div class="two"><div><input class="mi" data-n="${i}" maxlength="22" value="${m.n}"><button class="pb" data-p="${i}">${mvb(m.u,m.n,'pv'+i)}</button><small>Form 1 name &amp; button</small></div><div><input class="mi" data-n2="${i}" maxlength="22" value="${m.n2}"><button class="pb" data-p2="${i}">${mvb(m.u2,m.n2,'pw'+i)}</button><small>Form 2 name &amp; button (blank = same type)</small></div></div>
 <div class="fseg"><button class="chip2${g==1?' on':''}" data-skf="${i}-1">① Form 1 skill</button><button class="chip2${g==2?' on':''}" data-skf="${i}-2">② Form 2 skill${m.f2?' ✦':''}</button></div>
 ${g==1?fieldsHTML(i,1):m.f2?`<div class="f2bar"><label class="fl"><input type="checkbox" data-on2="${i}" ${m.f2.off?'':'checked'}${i?'':' disabled'}> Enabled in Form 2${i&&m.off?' <small>(Form 2 exclusive!)</small>':''}</label><span><button class="chip2" data-f2cp="${i}">Copy Form 1</button><button class="chip2 dis" data-f2off="${i}">Same as Form 1</button></span></div>${fieldsHTML(i,2)}`:`<div class="f2off"><p>Right now Form 2 uses the <b>same skill</b> as Form 1 (only the name and button change).</p><p>Customize it separately to give Form 2 its own power, range, shape, delivery, effects and projectile.</p><button class="chip2 on" data-f2on="${i}">✨ Customize Form 2 separately</button></div>`}</div>`};
const OPENSK=new Set([0]);
const movesHTML=()=>`<h3>Skills</h3><small>Each skill is built from a range, a shape and a delivery. Energy cost is automatic from its power. Tap a skill to open it.</small>`+D.moves.map((m,i)=>`<details class="acc" data-ac="${i}"${OPENSK.has(i)?' open':''}><summary><span id="sum${i}">${m.n}</span>${m.u?typeChips([m.u]):'<span class="tchip" style="background:#666">none</span>'}${m.ux?typeChips([m.ux]):''}${m.off?' <small>(off)</small>':''}</summary>${skillHTML(i)}</details>`).join('');
const fromChar=c0=>{const c=migrateChar(JSON.parse(JSON.stringify(c0))),d=fresh(),f=c.form2||{};Object.assign(d,{name:c.name,color:c.color,flip:c.flip||0,types:[(c.types||['normal'])[0]||'normal',(c.types||[])[1]||'',(c.types||[])[2]||'',(c.types||[])[3]||''],tstyle:c.tstyle||'aura',tag:c.tag||'',passive:c.passive||'',trait:f.trait||'',tvfx:c.tvfx||'',tvs:c.tvs||1,nat:{up:'',dn:'',...(c.nature||{})},models:{...(c.models||{})},anim:c.anim||{},stats:{...c.stats},sprites:{...c.sprites},sprites2:{...(c.sprites2||{})},sfx:{...(c.sfx||{})},scales:{...(c.scales||{})},mult:{...d.mult,...(f.mult||{})}});
 d.moves=d.moves.map((m,i)=>{const s=(c.moves||[])[i];if(!s)return m;return{...m,kind:s.kind||'',tgt:s.tgt||'ally',heal:String(s.heal||0),n:s.n||m.n,u:s.u||'',ux:s.ux||'',n2:(f.names&&f.names[i])||s.n||m.n,u2:(f.ui&&f.ui[i])||'',p:s.p,t:s.t||'p',ra:s.ra||'melee',sh:s.sh||'single',dl:s.dl||'',lim:s.lim||'',cond:s.cond||'',exh:s.exh?1:0,off:!!s.off,pj:s.proj||'',pf:s.pf||0,pjs:s.pjs||1,pjy:s.pjy||0,pjr:s.pjr||0,fx:[(s.fx||[])[0]||null,(s.fx||[])[1]||null],f2:(()=>{const q=(f.mv||[])[i];if(!q||q.p==null)return null;return{p:q.p,t:q.t||'p',ra:q.ra||'melee',sh:q.sh||'single',dl:q.dl||'',ux:q.ux||'',lim:q.lim||'',cond:q.cond||'',exh:q.exh?1:0,off:!!q.off,pj:q._own?(q.proj||''):'',pf:q.pf||0,pjs:q.pjs||1,pjy:q.pjy||0,pjr:q.pjr||0,fx:[(q.fx||[])[0]||null,(q.fx||[])[1]||null]}})()}});return d};
const fxEditHTML=()=>fxMakerHTML()+`
<h3>🧬 Trait maker</h3><small>Design a passive perk that a character keeps while in Form 2, then pick it in the Stats tab. Every perk costs points: you have ${TRB} to spend, and weaknesses give points back.</small>
<div class="fxed" id="trm"><input id="trn" maxlength="16" placeholder="Trait name"><input id="tri" maxlength="4" placeholder="Icon" value="🧬" style="width:64px"><input type="color" id="trc" value="#7c4dff">
${['atk','def','spa','spd','spe'].map(k=>`<label>${NM[k]} <select data-tm="${k}">${OPT([.9,.95,1,1.05,1.1,1.15,1.2,1.25,1.3],1,v=>v==1?'normal':(v>1?'+':'')+Math.round((v-1)*100)+'%')}</select></label>`).join('')}
<label>Regen / turn <select id="trg">${OPT([0,2,4,6,8],0,v=>v?v+'% HP':'none')}</select></label>
<label>Lifesteal <select id="trl">${OPT([0,5,10,15,20,25,30],0,v=>v?v+'%':'none')}</select></label>
<label>Thorns (melee) <select id="trt">${OPT([0,10,15,20,30],0,v=>v?v+'%':'none')}</select></label>
<label>Evasion <select id="trv">${OPT([0,5,10,15,20,25],0,v=>v?v+'%':'none')}</select></label>
<label>Damage taken <select id="trk">${OPT([1.1,1.05,1,.95,.9,.85,.8,.75,.7],1,v=>v==1?'normal':(v<1?'-':'+')+Math.round(Math.abs(1-v)*100)+'%')}</select></label>
<label>Energy / turn <select id="tre">${OPT([0,5,10,15,20,25],0,v=>v?'+'+v:'none')}</select></label>
<div id="trp" class="trp"></div><button class="btn" id="tradd">Save trait</button><p id="trmsg"></p></div>`;
const TRB=12;
const trCost=()=>{let p=0;document.querySelectorAll('[data-tm]').forEach(s=>p+=(+s.value-1)/.05);p+=(+$('#trg').value)/2+(+$('#trl').value)/5+(+$('#trt').value)/5+(+$('#trv').value)/4+(1-+$('#trk').value)/.03+(+$('#tre').value)/5;return Math.round(p*10)/10};
const trBuild=()=>{const d={mods:{}};document.querySelectorAll('[data-tm]').forEach(s=>{if(+s.value!=1)d.mods[s.dataset.tm]=+s.value});if(!Object.keys(d.mods).length)delete d.mods;if(+$('#trg').value)d.dot=-+$('#trg').value;if(+$('#trl').value)d.steal=+$('#trl').value;if(+$('#trt').value)d.thorns=+$('#trt').value;if(+$('#trv').value)d.eva=+$('#trv').value/100;if(+$('#trk').value!=1)d.take=+$('#trk').value;if(+$('#tre').value)d.en=+$('#tre').value;return d};
function trLive(){const p=trCost(),d=trBuild();$('#trp').innerHTML=`<b style="color:${p>TRB?'#ff8a80':'#7dff8a'}">${p} / ${TRB} points</b><small>${traitDesc(d)||'Pick some perks.'}</small>`}
function bindTrait(){document.querySelectorAll('#trm select').forEach(s=>s.onchange=trLive);trLive();$('#tradd').onclick=()=>{const n=$('#trn').value.trim(),d=trBuild(),L=store.get('fx',[]);
 if(!n)return $('#trmsg').textContent='Name your trait.';if(!traitDesc(d))return $('#trmsg').textContent='Add at least one perk.';if(trCost()>TRB)return $('#trmsg').textContent='Over budget: remove some perks.';if(L.length>=24)return $('#trmsg').textContent='Max 40 custom effects and traits.';
 L.push({id:'xt_'+Date.now(),name:n,icon:$('#tri').value||'🧬',color:$('#trc').value,trait:1,target:'self',turns:99,...d});store.set('fx',L);draw()}}
/* ===== Effect Forge (v16): templates, live card, power meter, sliders ===== */
const FXICO=['✨','🔥','❄️','⚡','☠️','🩸','💫','🌀','🛡️','⚔️','💥','🌿','💧','🌪️','🌑','☀️','👁️','🕸️','🧿','🔮','💎','🦴','🌸','⏳'];
const FXSC={take:100,deal:100,eva:100,miss:100,skip:100,selfhit:100,heads:100,ultm:100};
const FXSL=[['Over time',[['dot','Damage / heal each turn',-15,15,1,v=>v>0?v+'% dmg':v<0?(-v)+'% heal':'off'],['stack','Damage growth per turn',0,6,1,v=>v?'+'+v+'%':'off'],['en','Energy each turn',-40,40,5,v=>v?(v>0?'+':'')+v:'off']]],
 ['Stat changes',['atk','def','spa','spd','spe'].map(k=>[k,FXSTAT[k],-50,100,5,v=>v?(v>0?'+':'')+v+'%':'off'])],
 ['Combat rules',[['take','Damage taken',50,200,5,v=>v==100?'normal':'x'+v/100],['deal','Damage dealt',50,200,5,v=>v==100?'normal':'x'+v/100],['eva','Evasion',0,60,5,v=>v?v+'%':'off'],['miss','Miss chance',0,60,5,v=>v?v+'%':'off'],['skip','Lose turn chance',0,100,5,v=>v?v+'%':'off'],['selfhit','Self-hit chance',0,60,5,v=>v?v+'%':'off'],['thorns','Thorns (melee)',0,50,5,v=>v?v+'%':'off'],['reflect','Reflect damage',0,50,5,v=>v?v+'%':'off'],['steal','Lifesteal',0,50,5,v=>v?v+'%':'off']]],
 ['Clash Arena rules',[['heads','Coin heads chance',-30,30,5,v=>v?(v>0?'+':'')+v+'%':'off'],['san','Sanity each turn',-15,15,1,v=>v?(v>0?'+':'')+v:'off'],['advg','Own attacks (adv / disadv)',-1,1,1,v=>v>0?'advantage':v<0?'disadvantage':'normal'],['advt','Attacks on it have advantage',0,1,1,v=>v?'yes':'no'],['ac','Armor class',0,4,1,v=>v?'+'+v:'off'],['ultm','Ultimate charge speed',50,200,10,v=>v==100?'normal':'x'+v/100],['adv','Act sooner (action advance)',0,60,5,v=>v?v+'%':'off'],['dly','Act later (action delay)',0,60,5,v=>v?v+'%':'off']]],
 ['Burst (on apply / on end)',[['shield','Shield (% max HP)',0,60,5,v=>v?v+'%':'off'],['idmg','Instant damage',0,30,5,v=>v?v+'%':'off'],['iheal','Instant heal',0,40,5,v=>v?v+'%':'off'],['ien','Instant energy',-60,60,10,v=>v?(v>0?'+':'')+v:'off'],['boom','Explodes when it ends',0,50,5,v=>v?v+'%':'off']]]];
const FXFL=[['taunt','📢 Taunt: foes must target it'],['drain','🧛 Dot heals the caster'],['seal','🔒 Seals big skills'],['endure','🧱 Survive one lethal hit'],['cleanse','🧼 Cleanses ailments'],['dispel','🌀 Dispels buffs']];
const FXTP=[['Burning DoT',{icon:'🔥',color:'#ff6a00',target:'foe',turns:3,dot:8,mods:{atk:.85}}],['Venom stack',{icon:'🧪',color:'#8e24aa',target:'foe',turns:5,dot:3,stack:3}],['Stun',{icon:'💫',color:'#ffd60a',target:'foe',turns:2,skip:.5}],['Blind',{icon:'🕶️',color:'#9e9e9e',target:'foe',turns:3,miss:.35}],['Curse',{icon:'👁️',color:'#6a2c91',target:'foe',turns:4,dot:3,deal:.8,take:1.15}],['Vampiric',{icon:'🧛',color:'#b71c1c',target:'foe',turns:3,dot:6,drain:1}],['Berserk',{icon:'😡',color:'#ff2020',target:'self',turns:3,mods:{atk:1.5},deal:1.1,take:1.2}],['Iron wall',{icon:'🛡️',color:'#4dd0e1',target:'self',turns:3,shield:25,take:.9}],['Mirror',{icon:'🪞',color:'#80d8ff',target:'self',turns:3,reflect:30}],['Last stand',{icon:'🧱',color:'#bcaaa4',target:'self',turns:2,endure:1}],['Second wind',{icon:'💚',color:'#69f0ae',target:'self',turns:3,dot:-8,en:10}],['Nuke',{icon:'💥',color:'#ff5722',target:'foe',idmg:18}]];
const fxBlank=()=>({name:'',icon:'✨',color:'#ff8c00',target:'foe',turns:3,v:{take:100,deal:100,ultm:100},fl:{},spr:[],fps:8,wk:[],rs:[]});
let FXD=fxBlank(),FXE=null;
function fxLoad(e){const d=fxBlank();Object.assign(d,{name:e.name||'',icon:e.icon||'✨',color:e.color||'#ff8c00',target:e.target||'foe',turns:e.turns||0});
 FXSL.forEach(([,L])=>L.forEach(([k])=>{const m=['atk','def','spa','spd','spe'].includes(k);const raw=m?(e.mods&&e.mods[k]?Math.round((e.mods[k]-1)*100):0):e[k];if(raw!=null&&raw!==0)d.v[k]=Math.round(raw*(FXSC[k]||1)*(m?1:1))}));
 FXFL.forEach(([k])=>{d.fl[k]=k=='seal'?!!e.seal:!!e[k]});d.wk=(e.wkto||[]).slice();d.rs=(e.rs||[]).slice();if(e.sa){d.spr=e.sa.f.slice();d.fps=e.sa.fps||8}else if(e.spr)d.spr=[e.spr];return d}
function fxBuild(d=FXD){const o={name:d.name.trim(),icon:d.icon||'✨',color:d.color,target:d.target,turns:+d.turns};const m={};
 FXSL.forEach(([,L])=>L.forEach(([k])=>{const v=+d.v[k]||0;if(['atk','def','spa','spd','spe'].includes(k)){if(v)m[k]=1+v/100;return}
  if(FXSC[k]){const x=v/FXSC[k];if((k=='take'||k=='deal'||k=='ultm')?(v&&v!=100):v)o[k]=x}else if(v)o[k]=v}));
 if(Object.keys(m).length)o.mods=m;if(d.fl.drain&&o.dot>0)o.drain=1;if(d.fl.taunt)o.taunt=1;if(d.wk&&d.wk.length)o.wkto=d.wk.slice();if(d.rs&&d.rs.length)o.rs=d.rs.slice();if(d.fl.seal)o.seal=['big'];['endure','cleanse','dispel'].forEach(k=>{if(d.fl[k])o[k]=1});
 if(o.turns<=0){delete o.turns}else{ }
 if(d.spr.length){o.spr=d.spr[0];if(d.spr.length>1)o.sa={f:d.spr,fps:+d.fps}}
 const p=fxPower(o);o.cost=fxAutoCost(p);if(!o.cost)delete o.cost;return o}
function fxMakerHTML(){return `<h3>✨ Effect Forge</h3><small>Build a status effect in 3 steps: <b>1</b> pick a starting template, <b>2</b> shape it with the sliders, <b>3</b> check the live card and the power meter, then save and attach it to any skill. Stronger effects automatically cost more energy on the skill.</small>
<div class="fgx" id="fgx">
 <div class="fgs"><b>1 · Template</b><div class="chips" id="fgt">${FXTP.map((t,i)=>`<button class="chip2" data-tp="${i}">${t[1].icon} ${t[0]}</button>`).join('')}<button class="chip2" data-tp="x">🗑 Blank</button></div></div>
 <div class="fgs"><b>2 · Identity</b><div class="fgid"><input id="fgn" maxlength="16" placeholder="Effect name" value="${FXD.name.replace(/"/g,'&quot;')}"><input type="color" id="fgc" value="${FXD.color}"></div>
  <div class="chips" id="fgi">${FXICO.map(i=>`<button class="chip2 ico${FXD.icon==i?' on':''}" data-ic="${i}">${i}</button>`).join('')}<input id="fgic" maxlength="4" value="${FXD.icon}" class="icin"></div>
  <div class="seg" id="fgtg"><button data-tg="foe" class="${FXD.target=='foe'?'on':''}">🎯 Hits enemy</button><button data-tg="self" class="${FXD.target=='self'?'on':''}">🧍 Affects self</button></div>
  <div class="row"><b>Lasts</b><input type="range" id="fgtu" min="0" max="6" value="${FXD.turns}"><output id="fgtuo">${FXD.turns?FXD.turns+' turns':'instant'}</output></div></div>
 ${FXSL.map(([t,L])=>`<details class="fgs" open><summary><b>${t}</b></summary>${L.map(([k,l,mn,mx,st,f])=>`<div class="row"><b>${l}</b><input type="range" data-fs="${k}" min="${mn}" max="${mx}" step="${st}" value="${FXD.v[k]||0}"><output data-fo="${k}">${f(+FXD.v[k]||0)}</output></div>`).join('')}</details>`).join('')}
 <div class="fgs"><b>Special rules</b><div class="chips">${FXFL.map(([k,l])=>`<label class="chip2 fl"><input type="checkbox" data-ff="${k}"${FXD.fl[k]?' checked':''}> ${l}</label>`).join('')}</div></div>
 <div class="fgs"><b>Elemental weakness added (foe takes +50% from)</b><div class="chips">${Object.keys(TCOL).map(t=>`<label class="chip2 fl"><input type="checkbox" data-wk="${t}"${FXD.wk.includes(t)?' checked':''}> ${t}</label>`).join('')}</div><b>Elemental resistance added (takes -40% from)</b><div class="chips">${Object.keys(TCOL).map(t=>`<label class="chip2 fl"><input type="checkbox" data-rs="${t}"${FXD.rs.includes(t)?' checked':''}> ${t}</label>`).join('')}</div></div>
 <div class="fgs"><b>Sprite (optional)</b><div class="chips"><label class="chip2 up">📁 Import frames<input type="file" accept="image/*" multiple id="fxsp" hidden></label><label>Speed <select id="fxfps">${OPT([4,8,12,16],FXD.fps,v=>v+' fps')}</select></label><small id="fxspn">${FXD.spr.length?FXD.spr.length+' frame(s)':''}</small></div></div>
 <div class="fgcard" id="fgcard"></div>
 <button class="btn" id="fxadd">${FXE?'Save changes':'Save effect'}</button><button class="chip2" id="fgreset" ${FXE?'':'hidden'}>Cancel edit</button><p id="fxmsg"></p>
</div><h3>Your effects</h3><div id="fxlist"></div>`}
function fgCard(){const o=fxBuild(),p=fxPower(o),[tn,tc]=fxTier(p),L=fxDesc(o),pct=Math.min(100,p/30*100);
 $('#fgcard').innerHTML=`<div class="fgh" style="--c:${o.color}"><span class="fgi">${o.icon}</span><div><b>${o.name||'Unnamed effect'}</b><small>${o.target=='foe'?'Enemy':'Self'} · ${o.turns?o.turns+' turn'+(o.turns>1?'s':''):'instant'}</small></div></div><ul>${L.length?L.map(x=>'<li>'+x+'</li>').join(''):'<li><small>Move a slider to add rules.</small></li>'}</ul>
 <div class="pm"><i style="width:${pct}%;background:${tc}"></i></div><small><b style="color:${tc}">${tn}</b> · power ${p} · adds ${o.cost||0} energy to the skill${p>=24?' · very strong, may be unfair online':''}</small>`}
function fgSave(){const m=$('#fxmsg'),o=fxBuild();if(!o.name)return m.textContent='Name your effect.';
 const dsc=fxDesc(o);if(!dsc.length)return m.textContent='Add at least one rule.';
 if(!o.turns){if(!(o.idmg||o.iheal||o.ien||o.cleanse||o.dispel||o.adv||o.dly))return m.textContent='Instant effects need Instant damage / heal / energy, cleanse or dispel. Or set a duration.'}
 const L=store.get('fx',[]);if(!FXE&&L.length>=40)return m.textContent='Max 40 custom effects and traits.';
 if(FXE){const i=L.findIndex(e=>e.id==FXE);if(i<0)return;L[i]={id:FXE,...o}}else L.push({id:'x_'+Date.now(),...o});
 store.set('fx',L);FXD=fxBlank();FXE=null;draw()}
const addFx=fgSave;
function renderFxList(){const L=store.get('fx',[]);
 $('#fxlist').innerHTML=L.length?L.map(e=>`<div class="sv fxit"><span class="fxn" style="color:${e.color}">${e.icon} ${e.name} <small>${e.trait?'trait: '+traitDesc(e):fxDesc({target:'foe',...e}).slice(0,3).join(' · ')}</small></span><span class="fxb">${e.trait?'':`<button data-fxe="${e.id}">Edit</button><button data-fxc="${e.id}">Copy</button><button data-fxp="${e.id}">View</button>`}<button data-fxd="${e.id}">Delete</button></span></div>`).join(''):'<small>No custom effects yet. Pick a template above.</small>';
 document.querySelectorAll('[data-fxd]').forEach(b=>b.onclick=()=>{store.set('fx',store.get('fx',[]).filter(e=>e.id!=b.dataset.fxd));if(FXE==b.dataset.fxd){FXE=null;FXD=fxBlank()}draw()});
 document.querySelectorAll('[data-fxe]').forEach(b=>b.onclick=()=>{const e=store.get('fx',[]).find(x=>x.id==b.dataset.fxe);if(!e)return;FXD=fxLoad(e);FXE=e.id;draw();$('#fgx').scrollIntoView({block:'start'})});
 document.querySelectorAll('[data-fxc]').forEach(b=>b.onclick=()=>{const e=store.get('fx',[]).find(x=>x.id==b.dataset.fxc);if(!e)return;FXD=fxLoad(e);FXD.name=(FXD.name+' 2').slice(0,16);FXE=null;draw();$('#fgx').scrollIntoView({block:'start'})});
 document.querySelectorAll('[data-fxp]').forEach(b=>b.onclick=()=>{PT={t:'fx',id:b.dataset.fxp,f:1};gotoTab('anim');refreshAll(0);$('#pvw').scrollIntoView({block:'center'})});
 const rd=()=>{FXD.name=$('#fgn').value;fgCard()};
 $('#fgn').oninput=rd;$('#fgc').oninput=e=>{FXD.color=e.target.value;fgCard()};
 document.querySelectorAll('[data-ic]').forEach(b=>b.onclick=()=>{FXD.icon=b.dataset.ic;$('#fgic').value=b.dataset.ic;document.querySelectorAll('[data-ic]').forEach(x=>x.classList.toggle('on',x==b));fgCard()});
 $('#fgic').oninput=e=>{FXD.icon=e.target.value||'✨';fgCard()};
 document.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{FXD.target=b.dataset.tg;document.querySelectorAll('[data-tg]').forEach(x=>x.classList.toggle('on',x==b));fgCard()});
 $('#fgtu').oninput=e=>{FXD.turns=+e.target.value;$('#fgtuo').textContent=FXD.turns?FXD.turns+' turns':'instant';fgCard()};
 const fm={};FXSL.forEach(([,L])=>L.forEach(x=>fm[x[0]]=x[5]));
 document.querySelectorAll('[data-fs]').forEach(r=>r.oninput=()=>{const k=r.dataset.fs;FXD.v[k]=+r.value;document.querySelector(`[data-fo="${k}"]`).textContent=fm[k](+r.value);fgCard()});
 document.querySelectorAll('[data-wk]').forEach(c=>c.onchange=()=>{const k=c.dataset.wk;FXD.wk=c.checked?[...new Set([...FXD.wk,k])]:FXD.wk.filter(x=>x!=k);fgCard()});document.querySelectorAll('[data-rs]').forEach(c=>c.onchange=()=>{const k=c.dataset.rs;FXD.rs=c.checked?[...new Set([...FXD.rs,k])]:FXD.rs.filter(x=>x!=k);fgCard()});
 document.querySelectorAll('[data-ff]').forEach(c=>c.onchange=()=>{FXD.fl[c.dataset.ff]=c.checked;fgCard()});
 document.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{if(b.dataset.tp=='x'){FXD=fxBlank()}else{const t=FXTP[+b.dataset.tp];FXD=fxLoad({...t[1],name:t[0]})}FXE=null;draw();$("#fgx").scrollIntoView({block:'start'})});
 $('#fxfps').onchange=e=>FXD.fps=+e.target.value;
 $('#fxsp').onchange=async e=>{if(e.target.files.length){FXD.spr=(await files(e.target,96)).slice(0,8);$('#fxspn').textContent=FXD.spr.length+' frame(s)';fgCard()}};
 if($('#fgreset'))$('#fgreset').onclick=()=>{FXD=fxBlank();FXE=null;draw()};
 fgCard()}
function openPick(t){pickFor=t;$('#pkg').innerHTML=['',...TYPES].map(u=>`<button data-u="${u}">${mvb(u,u?'':'None')}</button>`).join('');$('#pk').hidden=false;
 document.querySelectorAll('#pkg [data-u]').forEach(b=>b.onclick=()=>{D.moves[pickFor[0]][pickFor[1]]=b.dataset.u;$('#pk').hidden=true;draw()})}
$('#pk').onclick=e=>{if(e.target.id=='pk')$('#pk').hidden=true};
/* ---------- second form boost ---------- */
/* ---------- form ---------- */
const row=(k,s2)=>{const key=s2?'f2_'+k:k,src=(s2?D.sprites2:D.sprites)[k],n=D.anim[key]?D.anim[key].f.length:0;return `<div class="row"><b>${lab(k)}${n>1?` <small>(${n} frames)</small>`:''}</b><label class="up">${src?`<img src="${src}">`:'📁 Import'}<input type="file" accept="image/*" multiple data-${s2?'s2':'s'}="${k}" hidden></label><button class="up mkb" data-mk="${key}" title="Build this sprite from shapes and layers">${D.models[key]?'✏️ Edit':'🎨 Make'}</button>${s2?'':`<label class="up">${D.sfx[k]?'🔊 ✔':'🔊 Sound'}<input type="file" accept="audio/*" data-a="${k}" hidden></label>`}</div>`};
function makeSprite(key){const f2=key.startsWith('f2_'),k=f2?key.slice(3):key;
 openStudio({title:lab(k)+(f2?' (Form 2)':''),layers:D.models[key]||null,
  keys:()=>Object.keys(D.models).filter(x=>x!=key).map(x=>{const g=x.startsWith('f2_');return[x,lab(g?x.slice(3):x)+(g?' (Form 2)':'')]}),get:x=>D.models[x],
  onSave:(url,layers)=>{D.models[key]=layers;setFirst(key,url);const a=D.anim[key];if(a&&a.f)a.f[0]=url;draw();msg('Sprite made! Check it in the Animate tab.')}})}
let TAB='basics';
const TABS=[['basics','⚙ Basics'],['types','🧬 Types'],['sprites','🖼 Sprites'],['anim','🎞 Animate'],['skills','⚔ Skills'],['stats','📊 Stats'],['fx','✨ Effects'],['saved','💾 Saved']];
const checkHTML=()=>{const ts=D.types.filter(Boolean),on=D.moves.filter(m=>!m.off).length,its=[[!!D.name.trim(),'Name your fighter','basics'],[!!D.sprites.stance,'Stance sprite (required)','sprites'],[ts.length>0,'Types: '+hybridName(ts),'types'],[true,on+' skill(s) on','skills'],[tot()<=CONFIG.customBudget,'Stats '+tot()+'/'+CONFIG.customBudget,'stats']];return `<div class="chk">${its.map(([ok,t,tab])=>`<button class="ck ${ok?'ok':'no'}" data-tab="${tab}">${ok?'✔':'•'} ${t}</button>`).join('')}</div>`};
const gotoTab=t=>{TAB=t;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x.dataset.t==TAB));document.querySelectorAll('.tabb').forEach(x=>x.classList.toggle('on',x.dataset.tab==TAB));$('#form').classList.toggle('wide',TAB=='anim'||TAB=='stats');if(TAB=='anim')layoutStage();window.scrollTo(0,0)};
const bindTabs=()=>document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>gotoTab(b.dataset.tab));
const refreshChk=()=>{const c=$('#chkbox');if(c){c.innerHTML=checkHTML();bindTabs()}};
function draw(){const sy=window.scrollY,tb=(k,h)=>`<div class="tab${TAB==k?' on':''}" data-t="${k}">${h}</div>`;
 $('#form').innerHTML=`<div class="tabbar">${TABS.map(([k,l])=>`<button class="tabb${TAB==k?' on':''}" data-tab="${k}">${l}</button>`).join('')}</div>${editId?`<div class="editing">✏️ Editing <b>${D.name||'fighter'}</b> <button class="chip2" id="cancelEdit">Cancel</button></div>`:''}
 ${tb('basics',`<h3>Basics</h3><input id="nm" placeholder="Fighter name" maxlength="20" value="${D.name}"><input id="tg" placeholder="Intro tagline, e.g. Joins the Battle!" maxlength="30" value="${D.tag||''}"><div class="row"><b>Aura color</b><input type="color" id="cl" value="${D.color}"></div><div class="row"><b>Transformation effect</b><select id="tst">${OPT(['aura','lightning','fire','ice','sparkle'],D.tstyle)}</select></div><div class="row"><b>Clash passive</b><select id="psv"><option value="">— none —</option>${fxAll().filter(e=>e.cat=='Clash passive').map(e=>`<option value="${e.id}"${D.passive==e.id?' selected':''}>${e.icon} ${e.name}</option>`).join('')}</select></div><small id="psvd">${D.passive?traitDesc(fxDef(D.passive)):'A permanent rule for Clash Arena battles (extra armor, coin luck, ultimate charge...).'}</small><h3>Checklist</h3><div id="chkbox">${checkHTML()}</div><small>Tap an item to jump to it. Use the tabs above to move around; Save is always at the bottom.</small>`)}
 ${tb('types',typeUI())}
 ${tb('sprites',`<h3>Sprites &amp; sound effects</h3><small>For every pose: <b>📁 Import</b> your own image(s), or <b>🎨 Make</b> one yourself from shapes and layers in the Sprite Studio. Several imported images in one slot become an animation (tune it in the Animate tab).</small>${KEYS.map(k=>row(k,0)).join('')}<h3>Second form sprites <small>(optional)</small></h3><small>Used after transforming. Missing ones use the form 2 stance, then the Transformation sprite.</small>${K2.map(k=>row(k,1)).join('')}`)}
 ${tb('anim',previewHTML())}
 ${tb('skills',movesHTML())}
 ${tb('stats',statsHTML())}
 ${tb('fx',fxEditHTML())}
 ${tb('saved','<h3>Saved fighters</h3><div id="saved"></div>')}
 <div class="savebar"><span id="msg"></span><button class="btn" id="sv">${editId?'Save changes':'Save fighter'}</button></div>`;
 $('#form').classList.toggle('wide',TAB=='anim'||TAB=='stats');pts();refreshAll(0);renderFxList();tyInfo();D.moves.forEach((_,i)=>skInfo(i));$('#fxadd').onclick=addFx;bindTrait();$('#tst').onchange=e=>D.tstyle=e.target.value;if($('#cancelEdit'))$('#cancelEdit').onclick=()=>{editId=null;D=fresh();PT={t:'s',f:1,k:'stance'};draw()};
 [1,2,3,4].forEach(n=>$('#ty'+n).onchange=e=>{D.types[n-1]=e.target.value;tyInfo();refreshChk()});document.querySelectorAll('[data-hy]').forEach(b=>b.onclick=()=>{D.types=b.dataset.hy=='x'?['normal','','','']:[...HYBRIDS[+b.dataset.hy].t,'','','',''].slice(0,4);draw()});
 bindTabs();document.querySelectorAll('[data-ac]').forEach(d=>d.addEventListener('toggle',()=>{d.open?OPENSK.add(+d.dataset.ac):OPENSK.delete(+d.dataset.ac)}));
 $('#nm').oninput=e=>{D.name=e.target.value;refreshChk()};$('#tg').oninput=e=>D.tag=e.target.value;$('#cl').oninput=e=>D.color=e.target.value;$('#psv').onchange=e=>{D.passive=e.target.value;$('#psvd').textContent=D.passive?traitDesc(fxDef(D.passive)):''};
 document.querySelectorAll('[data-n]').forEach(i=>i.oninput=()=>{const k=+i.dataset.n;D.moves[k].n=i.value;$('#pv'+k+' span').textContent=i.value;if($('#sum'+k))$('#sum'+k).textContent=i.value});
 document.querySelectorAll('[data-n2]').forEach(i=>i.oninput=()=>{const k=+i.dataset.n2;D.moves[k].n2=i.value;$('#pw'+k+' span').textContent=i.value});
 document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>openPick([+b.dataset.p,'u']));document.querySelectorAll('[data-p2]').forEach(b=>b.onclick=()=>openPick([+b.dataset.p2,'u2']));
 document.querySelectorAll('[data-sp]').forEach(r=>r.oninput=()=>{const i=+r.dataset.sp,o=ob(i,r.dataset.g);o.p=+r.value;fixSkill(i,r.dataset.g);skInfo(i)});
 document.querySelectorAll('[data-sf]').forEach(s=>s.onchange=()=>{const [i,k]=s.dataset.sf.split('.');ob(+i,s.dataset.g)[k]=s.value;fixSkill(+i,s.dataset.g);skInfo(+i)});
 document.querySelectorAll('[data-sx]').forEach(c=>c.onchange=()=>{ob(+c.dataset.sx,c.dataset.g).exh=c.checked?1:0});
 document.querySelectorAll('[data-on]').forEach(c=>c.onchange=()=>{D.moves[+c.dataset.on].off=!c.checked;c.closest('.mrow').classList.toggle('off',!c.checked)});
 document.querySelectorAll('[data-pj]').forEach(i=>i.onchange=async()=>{if(i.files.length){if(i.dataset.g==2){ob(+i.dataset.pj,2).pj=(await files(i,128))[0];draw()}else{setFr('proj_'+i.dataset.pj,await files(i,128));draw()}}});
 document.querySelectorAll('[data-skf]').forEach(b=>b.onclick=()=>{const [i,g]=b.dataset.skf.split('-').map(Number);SKF[i]=g;OPENSK.add(i);draw()});
 document.querySelectorAll('[data-f2on]').forEach(b=>b.onclick=()=>{const i=+b.dataset.f2on;D.moves[i].f2=mkF2(D.moves[i]);SKF[i]=2;draw()});
 document.querySelectorAll('[data-f2cp]').forEach(b=>b.onclick=()=>{const i=+b.dataset.f2cp,j=D.moves[i].f2.pj;D.moves[i].f2=mkF2(D.moves[i]);D.moves[i].f2.pj=j;draw()});
 document.querySelectorAll('[data-f2off]').forEach(b=>b.onclick=()=>{const i=+b.dataset.f2off;D.moves[i].f2=null;SKF[i]=1;draw()});
 document.querySelectorAll('[data-on2]').forEach(c=>c.onchange=()=>{D.moves[+c.dataset.on2].f2.off=!c.checked});
 document.querySelectorAll('[data-fx]').forEach(s=>s.onchange=()=>{const [i,j]=s.dataset.fx.split('-').map(Number);ob(i,s.dataset.g).fx[j]=s.value?{id:s.value,ch:document.querySelector(`[data-fc="${i}-${j}"]${s.dataset.g?'[data-g]':':not([data-g])'}`).value/100}:null});
 document.querySelectorAll('[data-fc]').forEach(s=>s.onchange=()=>{const [i,j]=s.dataset.fc.split('-').map(Number),e=ob(i,s.dataset.g).fx[j];if(e)e.ch=s.value/100});
 document.querySelectorAll('[data-pf]').forEach(i=>i.onchange=()=>{ob(+i.dataset.pf,i.dataset.g).pf=i.checked?1:0;if(!i.dataset.g)showTarget(0)});
 document.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>makeSprite(b.dataset.mk));
 document.querySelectorAll('[data-s]').forEach(i=>i.onchange=async()=>{if(i.files.length){setFr(i.dataset.s,await files(i,256));draw()}});
 document.querySelectorAll('[data-s2]').forEach(i=>i.onchange=async()=>{if(i.files.length){setFr('f2_'+i.dataset.s2,await files(i,256));draw()}});
 document.querySelectorAll('[data-a]').forEach(i=>i.onchange=async()=>{const f=i.files[0];if(!f)return;if(f.size>1500000)return msg('Sound too big (max 1.5 MB).');D.sfx[i.dataset.a]=await rd(f);draw()});
 bindStats();
 list();window.scrollTo(0,sy);
 $('#sv').onclick=async()=>{if(!D.name.trim())return msg('Give your fighter a name.');if(!D.sprites.stance)return msg('Import at least the Stance sprite.');
  await idb.put({id:editId||'c_'+Date.now(),custom:true,v:3,types:[...new Set(D.types.filter(Boolean))],tstyle:D.tstyle,tag:(D.tag||'').trim(),tvfx:D.tvfx,tvs:D.tvs,nature:{...D.nat},models:D.models,anim:D.anim,name:D.name.trim(),role:'Custom',color:D.color,desc:'Custom fighter.',flip:D.flip,scales:D.scales,stats:D.stats,sprites:D.sprites,sprites2:D.sprites2,sfx:D.sfx,
   moves:D.moves.map((m,i)=>({...(m.kind=='sup'?{kind:'sup',tgt:m.tgt||'ally',heal:+m.heal||0}:{}),k:'s'+(i+1),n:m.n.trim()||'Skill '+(i+1),u:m.u,ux:m.ux||'',t:m.t,p:m.p,ra:m.ra,sh:m.sh,dl:m.dl,lim:m.lim,cond:m.cond,exh:m.exh,off:m.off,proj:m.pj,pf:m.pf,pjs:m.pjs,pjy:m.pjy,pjr:m.pjr,fx:m.fx.filter(Boolean)})),
   passive:D.passive||'',form2:{name:D.name.trim()+' (Form 2)',color:D.color,desc:'Custom 2nd form: stat boosts chosen in the maker.',mult:{...D.mult},trait:D.trait||'',traitDef:(D.trait&&D.trait.startsWith('xt_')&&store.get('fx',[]).find(e=>e.id==D.trait))||null,names:D.moves.map((m,i)=>m.n2.trim()||m.n.trim()||'Skill '+(i+1)),ui:D.moves.map(m=>m.u2),mv:D.moves.map(m=>{const f=m.f2;return f?{p:f.p,t:f.t,ra:f.ra,sh:f.sh,dl:f.dl,ux:f.ux||'',lim:f.lim,cond:f.cond,exh:f.exh,off:!!f.off,proj:f.pj||m.pj,pf:f.pf,pjs:f.pjs,pjy:f.pjy,pjr:f.pjr,fx:f.fx.filter(Boolean),_own:f.pj?1:0}:{}})}});
  editId=null;D=fresh();PT={t:'s',f:1,k:'stance'};TAB='saved';draw();msg('Saved! Pick it in Start.')}}
async function list(){const R=(await idb.all()).filter(x=>!x.clash);SAVED=R.map(migrateChar);if($('#tester'))renderTester();$('#saved').innerHTML=R.length?R.map(c=>`<div class="sv"><span>${c.name}</span><span><button data-e="${c.id}">Edit</button> <a href="clash-maker.html" style="color:#35e0ff">To Competitive</a> <button data-d="${c.id}">Delete</button></span></div>`).join(''):'<small>None yet.</small>';
 document.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{await idb.del(b.dataset.d);list()});
 document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{const c=R.find(x=>x.id==b.dataset.e);D=fromChar(c);editId=c.id;PT={t:'s',f:1,k:'stance'};TAB='basics';draw();window.scrollTo(0,0)})}
draw();list();

addEventListener('resize',()=>layoutStage());
