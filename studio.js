/* ===== Sprite Studio: build a fighter sprite from layered shapes (layer limit keeps it light) =====
   openStudio({title, layers, keys:()=>[[key,label]], get:key=>layers, onSave:(pngDataUrl, layers)=>{}}) */
const STU={MAXL:24,S:256,E:384,HIST:50};
const SHAPES=[['rect','▭','Rectangle'],['round','▢','Rounded box'],['capsule','⬬','Capsule'],['ellipse','⬭','Ellipse'],['tri','△','Triangle'],['trap','⏢','Trapezoid'],['diamond','◇','Diamond'],['star','☆','Star'],['hex','⬡','Hexagon'],['heart','♡','Heart'],['cross','✚','Cross'],['wedge','◢','Wedge'],['leaf','🍃','Leaf'],['drop','💧','Drop'],['flame','🔥','Flame'],['bolt','⚡','Bolt'],['moon','🌙','Moon'],['wing','🪽','Wing']];
const SHN=Object.fromEntries(SHAPES.map(s=>[s[0],s])),PAL=['#ff8c00','#3d5afe','#e53935','#43a047','#fdd835','#8e24aa','#00acc1','#f4a460'];
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function shapePath(c,t,w,h){const a=-w/2,b=-h/2,P=p=>{c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);c.closePath()};c.beginPath();
 if(t=='rect')c.rect(a,b,w,h);else if(t=='round')rr(c,a,b,w,h,Math.min(w,h)*.28);else if(t=='capsule')rr(c,a,b,w,h,Math.min(w,h)/2);else if(t=='ellipse')c.ellipse(0,0,w/2,h/2,0,0,Math.PI*2);
 else if(t=='tri')P([[0,b],[w/2,h/2],[a,h/2]]);else if(t=='trap')P([[-w*.3,b],[w*.3,b],[w/2,h/2],[a,h/2]]);else if(t=='diamond')P([[0,b],[w/2,0],[0,h/2],[a,0]]);else if(t=='wedge')P([[a,b],[w/2,h/2],[a,h/2]]);
 else if(t=='star'){const p=[];for(let i=0;i<10;i++){const r=i%2?.45:1,g=-Math.PI/2+i*Math.PI/5;p.push([Math.cos(g)*r*w/2,Math.sin(g)*r*h/2])}P(p)}
 else if(t=='hex'){const p=[];for(let i=0;i<6;i++){const g=i*Math.PI/3;p.push([Math.cos(g)*w/2,Math.sin(g)*h/2])}P(p)}
 else if(t=='cross'){const x=w/6,y=h/6;P([[-x,b],[x,b],[x,-y],[w/2,-y],[w/2,y],[x,y],[x,h/2],[-x,h/2],[-x,y],[a,y],[a,-y],[-x,-y]])}
 else if(t=='leaf'){c.moveTo(0,b);c.bezierCurveTo(w*.75,b+h*.25,w*.6,h*.3,0,h/2);c.bezierCurveTo(-w*.6,h*.3,-w*.75,b+h*.25,0,b);c.closePath()}
 else if(t=='drop'){c.moveTo(0,b);c.bezierCurveTo(w*.55,-h*.05,w*.5,h*.5,0,h*.5);c.bezierCurveTo(-w*.5,h*.5,-w*.55,-h*.05,0,b);c.closePath()}
 else if(t=='flame'){c.moveTo(0,h/2);c.bezierCurveTo(w*.6,h*.4,w*.6,0,w*.2,-h*.15);c.bezierCurveTo(w*.3,-h*.3,w*.1,-h*.4,0,b);c.bezierCurveTo(-w*.1,-h*.3,-w*.45,-h*.2,-w*.25,h*.05);c.bezierCurveTo(-w*.6,h*.1,-w*.55,h*.4,0,h/2);c.closePath()}
 else if(t=='bolt')P([[w*.1,b],[-w*.5,h*.1],[-w*.05,h*.1],[-w*.2,h/2],[w*.5,-h*.1],[w*.05,-h*.1]]);
 else if(t=='moon'){c.moveTo(0,b);c.bezierCurveTo(w*.65,b+h*.1,w*.65,h*.4,0,h/2);c.bezierCurveTo(w*.25,h*.25,w*.25,-h*.25,0,b);c.closePath()}
 else if(t=='wing')P([[a,b+h*.25],[-w*.1,b],[w*.5,b+h*.12],[w*.34,h*.02],[w*.46,h*.5],[w*.08,h*.12],[-w*.08,h*.42],[a+w*.1,h*.05]]);
 else if(t=='heart'){c.moveTo(0,h/2);c.bezierCurveTo(-w*.62,h*.1,-w*.5,-h*.5,0,-h*.18);c.bezierCurveTo(w*.5,-h*.5,w*.62,h*.1,0,h/2);c.closePath()}}
function drawL(ctx,L,k){ctx.save();ctx.globalAlpha=L.o;ctx.translate(L.x*k,L.y*k);ctx.rotate(L.r*Math.PI/180);ctx.scale(L.fx?-1:1,L.fy?-1:1);shapePath(ctx,L.t,L.w*k,L.h*k);
 if(L.g){const g=ctx.createLinearGradient(0,-L.h*k/2,0,L.h*k/2);g.addColorStop(0,L.c);g.addColorStop(1,L.c2);ctx.fillStyle=g}else ctx.fillStyle=L.c;ctx.fill();
 if(L.sw>0){ctx.lineWidth=L.sw*k;ctx.strokeStyle=L.s;ctx.lineJoin='round';ctx.stroke()}ctx.restore()}
const mkL=(t,o)=>({id:0,t,x:128,y:128,w:70,h:70,r:0,c:'#ff8c00',c2:'#ffd166',g:0,o:1,s:'#111111',sw:2,fx:0,fy:0,v:1,l:0,...o});
const uclone=a=>JSON.parse(JSON.stringify(a));
/* starter models (all well under the layer limit) */
const TPL={
 Humanoid:()=>[{t:'round',x:108,y:200,w:34,h:84,c:'#2b3a67'},{t:'round',x:148,y:200,w:34,h:84,c:'#2b3a67'},{t:'round',x:104,y:240,w:44,h:18,c:'#222222'},{t:'round',x:152,y:240,w:44,h:18,c:'#222222'},
  {t:'trap',fy:1,x:128,y:138,w:98,h:100,c:'#3d5afe'},{t:'rect',x:128,y:182,w:72,h:10,c:'#ffd166'},{t:'capsule',x:74,y:142,w:26,h:90,c:'#ffcc99',r:10},{t:'capsule',x:182,y:142,w:26,h:90,c:'#ffcc99',r:-10},
  {t:'ellipse',x:128,y:66,w:66,h:72,c:'#ffcc99'},{t:'round',x:128,y:42,w:72,h:30,c:'#2a2018'},{t:'ellipse',x:112,y:70,w:10,h:14,c:'#111111',sw:0},{t:'ellipse',x:144,y:70,w:10,h:14,c:'#111111',sw:0}],
 Beast:()=>[{t:'capsule',x:52,y:140,w:22,h:80,c:'#a5683a',r:55},{t:'capsule',x:84,y:204,w:24,h:70,c:'#8a5430'},{t:'capsule',x:176,y:204,w:24,h:70,c:'#8a5430'},{t:'ellipse',x:128,y:150,w:144,h:84,c:'#a5683a'},
  {t:'capsule',x:114,y:208,w:24,h:66,c:'#a5683a'},{t:'capsule',x:150,y:208,w:24,h:66,c:'#a5683a'},{t:'ellipse',x:192,y:108,w:64,h:58,c:'#a5683a'},{t:'tri',x:178,y:72,w:24,h:34,c:'#8a5430',r:-10},{t:'tri',x:208,y:72,w:24,h:34,c:'#8a5430',r:10},
  {t:'ellipse',x:224,y:122,w:32,h:24,c:'#f1d1a8'},{t:'ellipse',x:236,y:116,w:9,h:7,c:'#111111',sw:0},{t:'ellipse',x:200,y:100,w:10,h:12,c:'#111111',sw:0}],
 Robot:()=>[{t:'round',x:106,y:214,w:36,h:62,c:'#6f7a8c'},{t:'round',x:150,y:214,w:36,h:62,c:'#6f7a8c'},{t:'round',x:128,y:138,w:98,h:92,c:'#9aa5b8'},{t:'hex',x:128,y:138,w:40,h:40,c:'#ff8c00',g:1,c2:'#ffd166'},
  {t:'round',x:70,y:142,w:28,h:92,c:'#7e899c'},{t:'round',x:186,y:142,w:28,h:92,c:'#7e899c'},{t:'ellipse',x:70,y:196,w:30,h:30,c:'#ffd166'},{t:'ellipse',x:186,y:196,w:30,h:30,c:'#ffd166'},
  {t:'round',x:128,y:62,w:68,h:56,c:'#b8c2d4'},{t:'round',x:128,y:64,w:52,h:18,c:'#00e5ff',g:1,c2:'#0077ff'},{t:'capsule',x:128,y:28,w:6,h:22,c:'#6f7a8c'},{t:'ellipse',x:128,y:18,w:14,h:14,c:'#e53935'}],
 Slime:()=>[{t:'ellipse',x:128,y:178,w:190,h:118,c:'#4cd964',g:1,c2:'#2e9e44'},{t:'ellipse',x:128,y:130,w:124,h:112,c:'#4cd964',g:1,c2:'#3bb653'},{t:'ellipse',x:98,y:112,w:30,h:20,c:'#ffffff',o:.6,sw:0,r:-25},
  {t:'ellipse',x:106,y:158,w:32,h:38,c:'#ffffff'},{t:'ellipse',x:152,y:158,w:32,h:38,c:'#ffffff'},{t:'ellipse',x:108,y:162,w:14,h:18,c:'#111111',sw:0},{t:'ellipse',x:150,y:162,w:14,h:18,c:'#111111',sw:0},{t:'capsule',x:128,y:200,w:44,h:12,c:'#1b5e20',sw:0}]};
let U=null;
const stuCur=()=>U&&U.layers.find(l=>l.id==U.sel),stuSay=t=>{const m=document.getElementById('stuMsg');if(m)m.textContent=t||''};
const stuCan=()=>{if(U.layers.length>=STU.MAXL){stuSay(`Layer limit reached (${STU.MAXL}). Delete a layer to add more — this keeps the game fast.`);return false}stuSay('');return true};
function stuCommit(){U.hist.length=U.hi+1;U.hist.push(uclone(U.layers));if(U.hist.length>STU.HIST)U.hist.shift();U.hi=U.hist.length-1;stuCount()}
function stuLoad(s){U.layers=uclone(s);if(!stuCur())U.sel=null;stuAll()}
function stuCount(){const c=document.getElementById('stuCnt');if(c){c.textContent=`${U.layers.length}/${STU.MAXL} layers`;c.classList.toggle('full',U.layers.length>=STU.MAXL)}document.getElementById('stuUn').disabled=U.hi<=0;document.getElementById('stuRe').disabled=U.hi>=U.hist.length-1}
function stuAll(){stuPaint();stuLayers();stuProps();stuCount()}
const RH=22;
function stuPaint(){const c=document.getElementById('stuC');if(!c)return;const x=c.getContext('2d'),k=c.width/STU.S;x.clearRect(0,0,c.width,c.height);
 if(U.grid){x.save();x.strokeStyle='#0000002a';x.lineWidth=1;x.beginPath();for(let i=0;i<=STU.S;i+=16){x.moveTo(i*k,0);x.lineTo(i*k,c.height);x.moveTo(0,i*k);x.lineTo(c.width,i*k)}x.stroke();x.strokeStyle='#ff3b3099';x.lineWidth=2;x.beginPath();x.moveTo(c.width/2,0);x.lineTo(c.width/2,c.height);x.stroke();x.restore()}
 U.layers.forEach(L=>{if(L.v)drawL(x,L,k)});
 const L=stuCur();if(!L||!L.v)return;x.save();x.translate(L.x*k,L.y*k);x.rotate(L.r*Math.PI/180);x.strokeStyle='#00e5ff';x.fillStyle='#fff';x.lineWidth=2;x.setLineDash([8,5]);x.strokeRect(-L.w*k/2,-L.h*k/2,L.w*k,L.h*k);x.setLineDash([]);
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{x.beginPath();x.rect(a*L.w*k/2-7,b*L.h*k/2-7,14,14);x.fill();x.stroke()});
 x.beginPath();x.moveTo(0,-L.h*k/2);x.lineTo(0,-L.h*k/2-RH*k);x.stroke();x.beginPath();x.arc(0,-L.h*k/2-RH*k,8,0,7);x.fill();x.stroke();x.restore()}
function stuLayers(){const el=document.getElementById('stuLayers');if(!el)return;
 el.innerHTML=U.layers.length?[...U.layers].reverse().map(L=>`<div class="lr${L.id==U.sel?' on':''}${L.v?'':' hid'}" data-lid="${L.id}"><span class="lic" style="background:${L.c}">${SHN[L.t][1]}</span><span class="ln">${SHN[L.t][2]}</span><button data-lv="${L.id}" title="Show / hide">${L.v?'👁':'🚫'}</button><button data-ll="${L.id}" title="Lock">${L.l?'🔒':'🔓'}</button><button data-lu="${L.id}" title="Bring forward">▲</button><button data-ld="${L.id}" title="Send back">▼</button></div>`).join(''):'<small>No layers yet. Add a shape or pick a template.</small>';
 el.querySelectorAll('[data-lid]').forEach(r=>r.onclick=()=>{U.sel=+r.dataset.lid;stuAll()});
 const byId=i=>U.layers.find(l=>l.id==+i),mv=(id,d)=>{const i=U.layers.findIndex(l=>l.id==+id),j=i+d;if(j<0||j>=U.layers.length)return;[U.layers[i],U.layers[j]]=[U.layers[j],U.layers[i]];stuAll();stuCommit()};
 el.querySelectorAll('[data-lv]').forEach(b=>b.onclick=e=>{e.stopPropagation();const l=byId(b.dataset.lv);l.v=l.v?0:1;stuAll();stuCommit()});
 el.querySelectorAll('[data-ll]').forEach(b=>b.onclick=e=>{e.stopPropagation();const l=byId(b.dataset.ll);l.l=l.l?0:1;stuAll();stuCommit()});
 el.querySelectorAll('[data-lu]').forEach(b=>b.onclick=e=>{e.stopPropagation();mv(b.dataset.lu,1)});el.querySelectorAll('[data-ld]').forEach(b=>b.onclick=e=>{e.stopPropagation();mv(b.dataset.ld,-1)})}
const PM={o:{k:'o',f:v=>v/100,g:v=>Math.round(v*100),s:'%'},w:{k:'w',s:''},h:{k:'h',s:''},r:{k:'r',s:'°'},x:{k:'x',s:''},y:{k:'y',s:''},sw:{k:'sw',s:''}};
function stuSync(){const L=stuCur();if(!L)return;const set=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v};
 for(const id in PM){const m=PM[id],v=m.g?m.g(L[m.k]):Math.round(L[m.k]);set('p_'+id,v);const o=document.getElementById('o_'+id);if(o)o.textContent=v+m.s}
 set('p_t',L.t);set('p_c',L.c);set('p_c2',L.c2);set('p_s',L.s);const g=document.getElementById('p_g');if(g)g.checked=!!L.g}
function stuProps(){const L=stuCur(),el=document.getElementById('stuProps');if(!el)return;
 if(!L){el.innerHTML='<small>Tap a shape on the canvas or in the list to edit it, or add a new one.</small>';return}
 const sl=(id,l,min,max)=>`<div class="row"><b>${l}</b><input type="range" id="p_${id}" min="${min}" max="${max}"><output id="o_${id}"></output></div>`;
 el.innerHTML=`<div class="row"><b>Shape</b><select id="p_t">${SHAPES.map(s=>`<option value="${s[0]}">${s[1]} ${s[2]}</option>`).join('')}</select></div>
 <div class="row"><b>Fill</b><input type="color" id="p_c"><label class="fl"><input type="checkbox" id="p_g"> Gradient</label><input type="color" id="p_c2"></div>
 <div class="row"><b>Outline</b><input type="color" id="p_s"><input type="range" id="p_sw" min="0" max="12"><output id="o_sw"></output></div>`
 +sl('o','Opacity',5,100)+sl('w','Width',4,256)+sl('h','Height',4,256)+sl('r','Rotate',-180,180)+sl('x','Left / Right',0,256)+sl('y','Up / Down',0,256)+
 `<div class="row2"><button class="chip2" data-a="fx">↔ Flip</button><button class="chip2" data-a="fy">↕ Flip</button><button class="chip2" data-a="dup">⧉ Duplicate</button><button class="chip2" data-a="mir">⇋ Mirror copy</button><button class="chip2" data-a="front">⤒ Front</button><button class="chip2" data-a="back">⤓ Back</button><button class="chip2 danger" data-a="del">🗑 Delete</button></div>`;
 stuSync();
 for(const id in PM){const m=PM[id],e=document.getElementById('p_'+id);e.oninput=()=>{L[m.k]=m.f?m.f(+e.value):+e.value;document.getElementById('o_'+id).textContent=e.value+m.s;stuPaint()};e.onchange=stuCommit}
 const bind=(id,k,isCheck)=>{const e=document.getElementById(id);e.oninput=()=>{L[k]=isCheck?(e.checked?1:0):e.value;stuPaint();if(k=='t')stuLayers()};e.onchange=stuCommit};
 bind('p_t','t');bind('p_c','c');bind('p_c2','c2');bind('p_s','s');bind('p_g','g',1);
 el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a,i=U.layers.indexOf(L);
  if(a=='fx'||a=='fy')L[a]=L[a]?0:1;
  else if(a=='dup'||a=='mir'){if(!stuCan())return;const n=uclone(L);n.id=++U.n;if(a=='dup'){n.x=Math.min(256,n.x+12);n.y=Math.min(256,n.y+12)}else{n.x=256-n.x;n.r=-n.r;n.fx=n.fx?0:1}U.layers.splice(i+1,0,n);U.sel=n.id}
  else if(a=='front'){U.layers.splice(i,1);U.layers.push(L)}else if(a=='back'){U.layers.splice(i,1);U.layers.unshift(L)}
  else if(a=='del'){U.layers.splice(i,1);U.sel=null}
  stuAll();stuCommit()})}
function stuExport(){const k=STU.E/STU.S,c=document.createElement('canvas');c.width=c.height=STU.E;const x=c.getContext('2d');U.layers.forEach(L=>{if(L.v)drawL(x,L,k)});
 const d=x.getImageData(0,0,c.width,c.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++)if(d[(y*c.width+xx)*4+3]>8){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0)return null;if(!U.crop)return c.toDataURL('image/png');
 x0=Math.max(0,x0-4);y0=Math.max(0,y0-4);x1=Math.min(c.width-1,x1+4);y1=Math.min(c.height-1,y1+4);const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o.toDataURL('image/png')}
function closeStudio(){const s=document.getElementById('stu');if(s){s.hidden=true;s.innerHTML=''}document.body.style.overflow='';document.removeEventListener('keydown',stuKey);U=null}
function stuKey(e){if(!U||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;const L=stuCur(),z=e.ctrlKey||e.metaKey;
 if(z&&e.key=='z'){e.preventDefault();document.getElementById('stuUn').click()}else if(z&&(e.key=='y'||(e.shiftKey&&e.key=='Z'))){e.preventDefault();document.getElementById('stuRe').click()}
 else if(L&&(e.key=='Delete'||e.key=='Backspace')){e.preventDefault();U.layers.splice(U.layers.indexOf(L),1);U.sel=null;stuAll();stuCommit()}
 else if(L&&!L.l&&e.key.startsWith('Arrow')){e.preventDefault();const d=e.shiftKey?8:1;if(e.key=='ArrowLeft')L.x-=d;if(e.key=='ArrowRight')L.x+=d;if(e.key=='ArrowUp')L.y-=d;if(e.key=='ArrowDown')L.y+=d;stuSync();stuPaint();clearTimeout(U.nt);U.nt=setTimeout(stuCommit,400)}
 else if(e.key=='Escape')document.getElementById('stuX').click()}
function openStudio(opt){
 let host=document.getElementById('stu');if(!host){host=document.createElement('div');host.id='stu';document.body.appendChild(host)}
 U={opt,layers:(opt.layers||[]).slice(0,STU.MAXL).map(l=>mkL(l.t,l)),sel:null,hist:[],hi:-1,grid:1,snap:1,crop:1,drag:null,n:0};U.layers.forEach(l=>l.id=++U.n);
 const keys=(opt.keys?opt.keys():[]);
 host.hidden=false;document.body.style.overflow='hidden';
 host.innerHTML=`<div class="stu"><div class="stu-top"><b>🎨 Sprite Studio · ${opt.title}</b><span class="lim" id="stuCnt"></span><button class="chip2" id="stuUn" title="Undo (Ctrl+Z)">↶</button><button class="chip2" id="stuRe" title="Redo (Ctrl+Y)">↷</button><button class="chip2" id="stuX">Cancel</button><button class="btn sbtn" id="stuOK">✔ Use sprite</button></div><small id="stuMsg" class="stumsg"></small>
 <div class="stu-main"><div class="stu-left"><canvas id="stuC" width="512" height="512" class="stu-bgc"></canvas>
 <div class="stu-tools"><select id="stuBg"><option value="c">Checker</option><option value="a">Arena</option><option value="d">Dark</option><option value="l">Light</option></select><label class="fl"><input type="checkbox" id="stuGrid" checked> Grid</label><label class="fl"><input type="checkbox" id="stuSnap" checked> Snap</label><label class="fl" title="Trims empty space so the sprite fills its frame. Turn off to keep several poses perfectly aligned."><input type="checkbox" id="stuCrop" checked> Auto-crop</label></div>
 <div class="stu-pal" id="stuPal">${SHAPES.map(s=>`<button class="chip2 shp" data-add="${s[0]}" title="${s[2]}"><span>${s[1]}</span><small>${s[2]}</small></button>`).join('')}</div>
 <div class="stu-tools"><select id="stuTpl"><option value="">Start from a template…</option>${Object.keys(TPL).map(n=>`<option>${n}</option>`).join('')}</select><select id="stuCopy"><option value="">Copy another pose…</option>${keys.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><button class="chip2" id="stuFlipAll">⇋ Flip all</button><button class="chip2 danger" id="stuClr">🗑 Clear</button></div>
 <small>Drag a shape to move it · corner squares resize · round handle rotates · arrow keys nudge. Up to ${STU.MAXL} layers keeps the game smooth.</small></div>
 <div class="stu-right"><div class="stuh">Layers <small>(top = in front)</small></div><div id="stuLayers"></div><div class="stuh">Selected layer</div><div id="stuProps"></div></div></div></div>`;
 const $$=id=>document.getElementById(id),cv=$$('stuC');
 stuCommit();stuAll();
 const apply=ls=>{U.layers=ls.slice(0,STU.MAXL);U.layers.forEach(l=>l.id=++U.n);U.sel=null;stuAll();stuCommit()};
 $$('stuBg').onchange=e=>cv.className='stu-bg'+e.target.value;
 $$('stuGrid').onchange=e=>{U.grid=e.target.checked;stuPaint()};$$('stuSnap').onchange=e=>U.snap=e.target.checked;$$('stuCrop').onchange=e=>U.crop=e.target.checked;
 document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{if(!stuCan())return;const L=mkL(b.dataset.add,{id:++U.n,c:PAL[U.n%PAL.length],w:b.dataset.add=='capsule'?30:70,h:b.dataset.add=='capsule'?80:70});U.layers.push(L);U.sel=L.id;stuAll();stuCommit()});
 $$('stuTpl').onchange=e=>{const n=e.target.value;e.target.value='';if(!n)return;if(U.layers.length&&!confirm('Replace the current layers with the '+n+' template?'))return;apply(TPL[n]().map(o=>mkL(o.t,o)))};
 $$('stuCopy').onchange=e=>{const k=e.target.value;e.target.value='';if(!k)return;const src=opt.get(k);if(!src)return;if(U.layers.length&&!confirm('Replace the current layers with that pose?'))return;apply(uclone(src).map(o=>mkL(o.t,o)))};
 $$('stuFlipAll').onclick=()=>{U.layers.forEach(l=>{l.x=256-l.x;l.r=-l.r;l.fx=l.fx?0:1});stuAll();stuCommit()};
 $$('stuClr').onclick=()=>{if(U.layers.length&&confirm('Delete all layers?')){U.layers=[];U.sel=null;stuAll();stuCommit()}};
 $$('stuUn').onclick=()=>{if(U.hi>0){U.hi--;stuLoad(U.hist[U.hi])}};$$('stuRe').onclick=()=>{if(U.hi<U.hist.length-1){U.hi++;stuLoad(U.hist[U.hi])}};
 $$('stuX').onclick=()=>{if(U.hi>0&&!confirm('Discard your changes?'))return;closeStudio()};
 $$('stuOK').onclick=()=>{const url=stuExport();if(!url)return stuSay('Add at least one visible shape first.');const ls=uclone(U.layers),cb=U.opt.onSave;closeStudio();cb(url,ls)};
 /* canvas: select, move, resize, rotate */
 const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*STU.S,(e.clientY-r.top)/r.height*STU.S]},dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),
  A=L=>L.r*Math.PI/180,loc=(L,p)=>{const a=A(L),dx=p[0]-L.x,dy=p[1]-L.y;return[dx*Math.cos(a)+dy*Math.sin(a),-dx*Math.sin(a)+dy*Math.cos(a)]},
  wor=(L,lx,ly)=>{const a=A(L);return[L.x+lx*Math.cos(a)-ly*Math.sin(a),L.y+lx*Math.sin(a)+ly*Math.cos(a)]},sn=(v,s)=>U.snap?Math.round(v/s)*s:Math.round(v);
 cv.onpointerdown=e=>{const p=pt(e);let L=stuCur();U.drag=null;
  if(L&&!L.l&&L.v){if(dist(p,wor(L,0,-L.h/2-RH))<13)U.drag={m:'rot'};else for(const sx of[-1,1])for(const sy of[-1,1])if(!U.drag&&dist(p,wor(L,sx*L.w/2,sy*L.h/2))<13)U.drag={m:'size'}}
  if(!U.drag){let hit=null;for(let i=U.layers.length-1;i>=0;i--){const l=U.layers[i];if(!l.v||l.l)continue;const q=loc(l,p);if(Math.abs(q[0])<=l.w/2&&Math.abs(q[1])<=l.h/2){hit=l;break}}
   if(hit){U.sel=hit.id;U.drag={m:'move',dx:p[0]-hit.x,dy:p[1]-hit.y}}else U.sel=null;stuLayers();stuProps()}
  if(U.drag){U.drag.moved=false;cv.setPointerCapture(e.pointerId)}stuPaint()};
 cv.onpointermove=e=>{const d=U.drag,L=stuCur();if(!d||!L)return;const p=pt(e);d.moved=true;
  if(d.m=='move'){L.x=Math.max(0,Math.min(256,sn(p[0]-d.dx,4)));L.y=Math.max(0,Math.min(256,sn(p[1]-d.dy,4)))}
  else if(d.m=='size'){const q=loc(L,p);L.w=Math.max(4,Math.min(256,sn(Math.abs(q[0])*2,4)));L.h=Math.max(4,Math.min(256,sn(Math.abs(q[1])*2,4)))}
  else{let r=Math.atan2(p[1]-L.y,p[0]-L.x)*180/Math.PI+90;if(r>180)r-=360;L.r=Math.round(U.snap?Math.round(r/5)*5:r)}
  stuSync();stuPaint()};
 cv.onpointerup=cv.onpointercancel=()=>{if(U.drag&&U.drag.moved)stuCommit();U.drag=null};
 document.addEventListener('keydown',stuKey)}
