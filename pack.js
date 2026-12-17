/* ===== Fighter Pack: built-in fighters made of layered shapes, rigged and animated when the game loads =====
   Needs studio.js (drawL / mkL). packChars() gives quick stance-only fighters for menus; packFull(c) builds every pose animation. */
const PK={W:[0,0,360,420],FEET:[180,334],K:1.25};
/* ---------- skeleton: each layer has a name n, optional parent p and pivot pv ---------- */
function pkXf(L,by,D){let x=L.x,y=L.y,r=L.r,w=L.w,h=L.h,node=L;const step=(d,pv)=>{if(!d)return;
  if(d.ds&&d.ds!=1){x=pv[0]+(x-pv[0])*d.ds;y=pv[1]+(y-pv[1])*d.ds;w*=d.ds;h*=d.ds}
  if(d.dr){const a=d.dr*Math.PI/180,c=Math.cos(a),s=Math.sin(a),dx=x-pv[0],dy=y-pv[1];x=pv[0]+dx*c-dy*s;y=pv[1]+dx*s+dy*c;r+=d.dr}
  x+=d.dx||0;y+=d.dy||0};
 while(node){step(D[node.n],node.pv||[node.x,node.y]);node=node.p?by[node.p]:null}step(D.all,PK.FEET);return {...L,x,y,r,w,h}}
const pkMerge=(a,b)=>{const o={};for(const n of new Set([...Object.keys(a||{}),...Object.keys(b||{})])){const x=(a&&a[n])||{},y=(b&&b[n])||{};o[n]={dx:(x.dx||0)+(y.dx||0),dy:(x.dy||0)+(y.dy||0),dr:(x.dr||0)+(y.dr||0),ds:(x.ds||1)*(y.ds||1)}}return o};
function pkRender(model,D){const c=document.createElement('canvas');c.width=Math.round(PK.W[2]*PK.K);c.height=Math.round(PK.W[3]*PK.K);const x=c.getContext('2d');const by={};model.forEach(L=>by[L.n]=L);
 model.forEach(L=>{const T=pkXf(L,by,D);if(T.v)drawL(x,T,PK.K)});return pkShade(c)}
/* shading pass: soft light from the top-left, rim light, bottom shadow (clipped to the sprite shape) */
function pkShade(c){const w=c.width,h=c.height,o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d');x.drawImage(c,0,0);
 const m=document.createElement('canvas');m.width=w;m.height=h;const q=m.getContext('2d');
 x.globalCompositeOperation='source-atop';
 let g=x.createLinearGradient(0,0,w*.9,h);g.addColorStop(0,'rgba(255,255,255,.20)');g.addColorStop(.45,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(10,0,40,.30)');x.fillStyle=g;x.fillRect(0,0,w,h);
 const edge=(dx,dy,col,a)=>{q.clearRect(0,0,w,h);q.globalCompositeOperation='source-over';q.drawImage(c,0,0);q.globalCompositeOperation='destination-out';q.drawImage(c,dx,dy);q.globalCompositeOperation='source-in';q.fillStyle=col;q.globalAlpha=a;q.fillRect(0,0,w,h);q.globalAlpha=1;x.drawImage(m,0,0)};
 const e=Math.round(3*PK.K);edge(e,e,'#fff',.45);edge(-e,-e,'#1a0030',.28);
 /* vertical ground falloff */
 g=x.createLinearGradient(0,h*.72,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.16)');x.fillStyle=g;x.fillRect(0,0,w,h);
 return o.toDataURL('image/png')}
/* in-between frames so every move animates smoothly */
function pkLerp(a,b,t){const o={};new Set([...Object.keys(a||{}),...Object.keys(b||{})]).forEach(p=>{const A=(a&&a[p])||{},B=(b&&b[p])||{},r={};new Set([...Object.keys(A),...Object.keys(B)]).forEach(k=>{const d=k=='ds'?1:0,u=A[k]??d,v=B[k]??d;r[k]=u+(v-u)*t});o[p]=r});return o}
function pkTween(T,skip){const n=T.f.length;if(n<2||skip)return{f:T.f,h:T.h||T.f.map(()=>1),fps:T.fps};const f=[],h=[],hs=T.h||T.f.map(()=>1),loop=T.mode=='loop';
 for(let i=0;i<n;i++){f.push(T.f[i]);h.push(hs[i]);if(i<n-1||loop){f.push(pkLerp(T.f[i],T.f[(i+1)%n],.5));h.push(1)}}
 const t0=hs.reduce((a,b)=>a+b,0),t1=h.reduce((a,b)=>a+b,0);return{f,h,fps:Math.round(T.fps*t1/t0)}}
/* ---------- pose animation templates (deltas on named parts: dx dy dr(deg, negative = swing forward) ds) ---------- */
const AR={dr:-92}; // arm pointing straight forward
const AN={
 idle:{fps:6,mode:'loop',f:[{},{all:{ds:1.012},armL:{dr:2},armR:{dr:-2}},{all:{ds:1.022},torso:{dy:-1},head:{dy:-1},armL:{dr:3},armR:{dr:-3}},{all:{ds:1.012},armL:{dr:2},armR:{dr:-2}}]},
 punch:{fps:10,mode:'once',h:[2,1,2,1],f:[{torso:{dr:-8},armR:{dr:30},all:{dx:-6}},{torso:{dr:10},armR:AR,all:{dx:12},legR:{dr:-8},legL:{dr:10}},{torso:{dr:10},armR:AR,all:{dx:12}},{armR:{dr:-45},all:{dx:4}}]},
 slash:{fps:10,mode:'once',h:[2,1,1,2],f:[{armR:{dr:-170},torso:{dr:-8},all:{dx:-4}},{armR:{dr:-150},torso:{dr:-10}},{armR:{dr:-45},torso:{dr:12},all:{dx:12}},{armR:{dr:-30},torso:{dr:8},all:{dx:10}}]},
 cast:{fps:8,mode:'once',h:[1,1,3],f:[{armR:{dr:-60},armL:{dr:-50},torso:{dr:-4}},{armR:{dr:-112},armL:{dr:-100},head:{dr:-4},all:{ds:1.03}},{armR:{dr:-104},armL:{dr:-96},all:{ds:1.05}}]},
 charge:{fps:8,mode:'once',h:[1,1,1,2],f:[{all:{ds:.96},armL:{dr:20},armR:{dr:-20}},{all:{ds:.94},torso:{dr:-4},armL:{dr:35},armR:{dr:-35}},{all:{ds:1.07},armL:{dr:-140},armR:{dr:-140},head:{dr:-6}},{all:{ds:1.08,dy:-6},armL:{dr:-150},armR:{dr:-150}}]},
 kick:{fps:10,mode:'once',h:[2,1,2,1],f:[{torso:{dr:-10},legR:{dr:30},all:{dx:-6}},{torso:{dr:-14},legR:{dr:-85},all:{dx:12},armL:{dr:-30}},{legR:{dr:-85},torso:{dr:-14},all:{dx:12}},{all:{dx:4}}]},
 dash:{fps:12,mode:'once',h:[2,1,1,2],f:[{all:{dx:-8,ds:.96},armR:{dr:-30},torso:{dr:-8}},{all:{dx:16},armR:AR,torso:{dr:14},legL:{dr:16},legR:{dr:-16}},{all:{dx:16},armR:AR,torso:{dr:14}},{all:{dx:6},armR:{dr:-50}}]},
 flurry:{fps:14,mode:'once',h:[1,1,1,1,2],f:[{armR:AR,all:{dx:8}},{armL:AR,all:{dx:12},torso:{dr:-8}},{armR:AR,all:{dx:8},torso:{dr:8}},{armL:AR,all:{dx:12},torso:{dr:-8}},{armR:{dr:-60},all:{dx:4}}]},
 slam:{fps:9,mode:'once',h:[2,1,1,2,2],f:[{all:{ds:.94}},{all:{dy:-70,dx:6},armR:{dr:-160},armL:{dr:-160}},{all:{dy:-80,dx:10},armR:{dr:-170},armL:{dr:-170}},{all:{dy:0,dx:14,ds:.93},armR:{dr:-70},armL:{dr:-70}},{all:{dx:12,ds:.97},armR:{dr:-60}}]},
 shoot:{fps:10,mode:'once',h:[2,1,3],f:[{armR:AR,armL:{dr:-85}},{armR:{dr:-96},armL:{dr:-92},all:{dx:-5}},{armR:AR,armL:{dr:-88}}]},
 ult:{fps:9,mode:'once',h:[1,1,1,1,1,2,2],f:[{all:{ds:.95},armL:{dr:20},armR:{dr:-20}},{all:{ds:.93},torso:{dr:-5},armL:{dr:38},armR:{dr:-38}},{all:{ds:1.06},armL:{dr:-150},armR:{dr:-150},head:{dr:-8}},{all:{ds:1.1,dy:-10},armL:{dr:-160},armR:{dr:-160}},{all:{ds:1.1,dy:-10,dx:-3},armL:{dr:-165},armR:{dr:-165}},{all:{ds:1.12,dx:14},armR:AR,armL:AR,torso:{dr:10}},{all:{ds:1.08,dx:12},armR:AR,armL:AR}]},
 hit:{fps:12,mode:'once',h:[1,1,2],f:[{all:{dx:-8,dr:-5},head:{dr:-10}},{all:{dx:-5,dr:-3},head:{dr:-5}},{all:{dx:-2}}]},
 death:{fps:6,mode:'once',h:[1,1,1,4],f:[{all:{dx:-4,dr:-6},head:{dr:-14}},{all:{dx:-8,dr:-12,dy:4},head:{dr:-22,dy:6},armL:{dr:20},armR:{dr:18}},{all:{dx:-10,dr:-16,dy:10},head:{dr:-30,dy:10},torso:{dr:-8},armL:{dr:30},armR:{dr:26},legL:{dr:8}},{all:{dx:-12,dr:-18,dy:14},head:{dr:-34,dy:12},torso:{dr:-10},armL:{dr:40},armR:{dr:30}}]},
 win:{fps:6,mode:'loop',h:[2,1,1,1],f:[{armR:{dr:-172},armL:{dr:172},head:{dr:-3}},{armR:{dr:-176},armL:{dr:176},all:{dy:-22}},{armR:{dr:-176},armL:{dr:176},all:{dy:-26}},{armR:{dr:-172},armL:{dr:172},all:{dy:-8}}]},
 dodge:{fps:12,mode:'once',h:[1,3],f:[{all:{dx:-10,dr:-8,ds:.97},head:{dr:-8}},{all:{dx:-18,dr:-12,ds:.95},head:{dr:-10}}]},
 block:{fps:10,mode:'once',h:[1,4],f:[{armR:{dr:-80},armL:{dr:-70},all:{ds:.96},torso:{dr:3}},{armR:{dr:-86},armL:{dr:-86},all:{ds:.95}}]},
 counter:{fps:10,mode:'once',h:[2,1,2],f:[{all:{dx:-4},torso:{dr:-10},armR:{dr:30}},{all:{dx:12},torso:{dr:10},armR:AR},{all:{dx:8},armR:{dr:-60}}]},
 transform:{fps:14,mode:'loop',f:[{all:{ds:.96}},{all:{ds:1.04,dx:2}},{all:{ds:.98,dx:-2}},{all:{ds:1.08,dx:2},armL:{dr:-30},armR:{dr:-30}},{all:{ds:1.12},armL:{dr:-60},armR:{dr:-60}}]}};
/* ---------- procedural projectile / VFX sprites ---------- */
function pkArt(style,c,c2,size,n){const S=size||64,out=[];n=n||4;
 for(let i=0;i<n;i++){const cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),m=S/2,u=S/64,t=i/n;x.translate(m,m);
  const glow=(r,col)=>{const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill()};
  if(style=='orb'){glow(30*u,c);const r=(13+3*Math.sin(t*6.283))*u;const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(.5,c2||c);g.addColorStop(1,c);x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill()}
  else if(style=='bolt'){glow(26*u,c);let seed=i*7+3;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};x.lineJoin='round';x.lineCap='round';
   for(const [lw,col] of [[9*u,c],[3.5*u,'#ffffff']]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();let px=-28*u,py=0;x.moveTo(px,py);for(let k=1;k<=6;k++){px=-28*u+k*9.3*u;py=(k==6?0:(rnd()-.5)*26*u);x.lineTo(px,py)}x.stroke();seed=i*7+3}}
  else if(style=='shard'){glow(24*u,c);x.rotate(t*1.571);x.fillStyle=c2||'#e8fbff';x.strokeStyle=c;x.lineWidth=3*u;x.beginPath();x.moveTo(0,-24*u);x.lineTo(10*u,0);x.lineTo(0,24*u);x.lineTo(-10*u,0);x.closePath();x.fill();x.stroke();x.fillStyle='#ffffffaa';x.beginPath();x.moveTo(0,-20*u);x.lineTo(4*u,0);x.lineTo(0,6*u);x.closePath();x.fill()}
  else if(style=='flame'){glow(28*u,c);const w=Math.sin(t*6.283)*4*u;for(const [sc,col] of [[1,c],[.62,c2||'#ffd54f'],[.3,'#ffffff']]){x.fillStyle=col;x.beginPath();x.moveTo(-26*u*sc,0);x.bezierCurveTo(-8*u*sc,-18*u*sc+w,8*u*sc,-12*u*sc-w,26*u*sc,0);x.bezierCurveTo(8*u*sc,12*u*sc+w,-8*u*sc,18*u*sc-w,-26*u*sc,0);x.fill()}}
  else if(style=='slash'){glow(26*u,c);x.rotate(-.3+t*.2);x.fillStyle=c;x.beginPath();x.arc(0,0,26*u,-1.2,1.2);x.arc(-9*u,0,24*u,1.1,-1.1,true);x.closePath();x.fill();x.fillStyle='#ffffffcc';x.beginPath();x.arc(2*u,0,24*u,-1,1);x.arc(-4*u,0,23*u,.9,-.9,true);x.closePath();x.fill()}
  else if(style=='leaf'){glow(22*u,c);x.rotate(t*6.283);x.fillStyle=c;x.strokeStyle=c2||'#1b5e20';x.lineWidth=2.5*u;x.beginPath();x.ellipse(0,0,22*u,10*u,0,0,7);x.fill();x.stroke();x.beginPath();x.moveTo(-20*u,0);x.lineTo(20*u,0);x.stroke()}
  else if(style=='star'){glow(24*u,c);x.rotate(t*1.571);x.fillStyle=c;x.strokeStyle=c2||'#222';x.lineWidth=2.5*u;x.beginPath();for(let k=0;k<8;k++){const r=k%2?7*u:24*u,a=k*Math.PI/4;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();x.stroke()}
  else if(style=='ring'){glow(28*u,c);const r=(14+10*t)*u;x.strokeStyle=c;x.lineWidth=(7-4*t)*u;x.beginPath();x.arc(0,0,r,0,7);x.stroke();x.strokeStyle='#ffffffcc';x.lineWidth=2*u;x.beginPath();x.arc(0,0,r,0,7);x.stroke()}
  else if(style=='crescent'){glow(28*u,c);x.rotate(t*.6);x.fillStyle=c;x.beginPath();x.arc(0,0,24*u,-1.9,1.9);x.arc(-11*u,0,20*u,1.7,-1.7,true);x.closePath();x.fill();x.fillStyle=(c2||'#fff')+'cc';x.beginPath();x.arc(2*u,0,21*u,-1.5,1.5);x.arc(-7*u,0,18*u,1.4,-1.4,true);x.closePath();x.fill()}
  else if(style=='petal'){glow(22*u,c);for(let k=0;k<3;k++){x.save();x.rotate(t*6.283*(k%2?-1:1)+k*2.1);x.translate(10*u,0);x.fillStyle=k==1?(c2||c):c;x.beginPath();x.moveTo(-9*u,0);x.bezierCurveTo(-4*u,-12*u,10*u,-9*u,12*u,0);x.bezierCurveTo(10*u,9*u,-4*u,12*u,-9*u,0);x.fill();x.restore()}}
  else if(style=='card'){glow(24*u,c);x.rotate(t*6.283);x.fillStyle='#ffffff';x.strokeStyle=c;x.lineWidth=3*u;x.beginPath();x.rect(-11*u,-16*u,22*u,32*u);x.fill();x.stroke();x.fillStyle=c2||c;x.beginPath();x.moveTo(0,-9*u);x.lineTo(6*u,0);x.lineTo(0,9*u);x.lineTo(-6*u,0);x.closePath();x.fill()}
  else if(style=='skull'){glow(28*u,c);const w=Math.sin(t*6.283)*2*u;x.fillStyle=c2||'#eceff1';x.beginPath();x.ellipse(0,-3*u+w,15*u,14*u,0,0,7);x.fill();x.fillRect(-8*u,6*u+w,16*u,9*u);x.fillStyle=c;x.beginPath();x.ellipse(-6*u,-3*u+w,4*u,5*u,0,0,7);x.ellipse(6*u,-3*u+w,4*u,5*u,0,0,7);x.fill()}
  else if(style=='bubble'){glow(26*u,c);for(const [bx,by,r] of [[-6,4,13],[10,-8,8],[8,12,6]]){const rr=(r+Math.sin(t*6.283+bx)*1.5)*u;x.strokeStyle=c;x.lineWidth=2.5*u;x.fillStyle=(c2||'#fff')+'44';x.beginPath();x.arc(bx*u,by*u,rr,0,7);x.fill();x.stroke();x.fillStyle='#ffffffcc';x.beginPath();x.arc((bx-rr*.35)*u,(by-rr*.35)*u,rr*.2,0,7);x.fill()}}
  else if(style=='rune'){glow(26*u,c);x.rotate(t*1.047);x.strokeStyle=c;x.lineWidth=3*u;x.beginPath();x.arc(0,0,20*u,0,7);x.stroke();x.strokeStyle=c2||'#fff';x.lineWidth=2*u;x.beginPath();for(let k=0;k<3;k++){const a=k*2.094-1.57;x.lineTo(Math.cos(a)*20*u,Math.sin(a)*20*u)}x.closePath();x.stroke();x.fillStyle=c2||'#fff';x.beginPath();x.arc(0,0,4*u,0,7);x.fill()}
  else if(style=='burst'){ // transformation VFX: expanding rings + rays
   glow(60*u,c);for(let k=0;k<3;k++){const q=((t+k/3)%1),r=(10+48*q)*u;x.strokeStyle=c+Math.round(255*(1-q)).toString(16).padStart(2,'0').slice(-2);x.lineWidth=(6-4*q)*u;x.beginPath();x.arc(0,0,r,0,7);x.stroke()}
   x.rotate(t*.8);x.fillStyle=(c2||'#ffffff')+'cc';for(let k=0;k<8;k++){x.rotate(Math.PI/4);x.beginPath();x.moveTo(14*u,-3*u);x.lineTo(54*u,0);x.lineTo(14*u,3*u);x.closePath();x.fill()}}
  out.push(cv.toDataURL('image/png'))}
 return out}
const pkArtAnim=(style,c,c2,size,fps)=>{const f=pkArt(style,c,c2,size);return{f,fps:fps||12,mode:'loop'}};
/* ---------- humanoid factory ---------- */
const PB={slim:{tw:80,aw:22,lw:30,hw:62,ax:48},normal:{tw:92,aw:26,lw:34,hw:66,ax:56},bulky:{tw:124,aw:40,lw:48,hw:56,ax:82}};
function human(o){const b=PB[o.build||'normal'],L=[],tw=b.tw,sk=o.skin||'#f1c9a0',slv=o.sleeve||o.top,glove=o.glove||sk,xl=128-b.ax,xr=128+b.ax;
 const add=(n,t,x,y,w,h,c,p,more)=>{const l=mkL(t,{x,y,w,h,c,...(more||{})});l.n=n;if(p)l.p=p;L.push(l);return l},NS={sw:0},hairC=o.hair||'#222';
 if(o.aura)add('aura','ellipse',128,138,240,250,o.aura,'torso',{g:1,c2:o.aura+'00',o:.5,sw:0});
 if(o.wings){const w=o.wings;for(let i=0;i<(w.n||1);i++){const s=1-i*.3,y=106+i*34;for(const sd of[-1,1])add(sd<0?'wingL'+i:'wingR'+i,w.t||'ellipse',128+sd*(tw/2+36*s),y,46*s,(w.h||118)*s,w.c,'torso',{pv:[128+sd*tw/2,100],r:sd*(w.r==null?-28:w.r),g:w.c2?1:0,c2:w.c2||w.c,o:w.o||1,s:w.s||'#1a1020'})}}
 if(o.tail)add('tail','capsule',60,208,22,100,o.tail,'torso',{pv:[100,184],r:62});
 if(o.cape)add('cape','trap',128,172,tw+50,140,o.cape,'torso',{pv:[128,100]});
 if(o.back)o.back.forEach(a=>add(...a));
 add('armL','capsule',xl,142,b.aw,92,slv,'torso',{pv:[xl+4,100],r:3});add('handL','ellipse',xl,192,b.aw-2,b.aw-2,glove,'armL');
 add('legL','capsule',128-b.lw/2-3,206,b.lw,88,o.pants,null,{pv:[128-b.lw/2-3,168]});add('bootL','round',128-b.lw/2-5,240,b.lw+12,22,o.boots||'#222','legL');
 add('legR','capsule',128+b.lw/2+3,206,b.lw,88,o.pants,null,{pv:[128+b.lw/2+3,168]});add('bootR','round',128+b.lw/2+7,240,b.lw+12,22,o.boots||'#222','legR');
 if(o.dress)add('torso','trap',128,152,tw+34,132,o.top,null,{pv:[128,176]});else add('torso','round',128,138,tw,102,o.top,null,{pv:[128,176]});
 if(!o.dress)add('belt','rect',128,184,tw,10,o.belt||'#c9a227','torso');
 if(o.emblem)add('emblem',o.emblem[0],128,134,o.emblem[2]||30,o.emblem[2]||30,o.emblem[1],'torso',o.emblem[3]||{});
 if(o.pads)for(const sd of[-1,1])add('pad'+(sd<0?'L':'R'),'ellipse',128+sd*(tw/2+2),100,b.aw+26,36,o.pads,'torso');
 if(o.scarf)add('scarf','capsule',128,106,tw-6,16,o.scarf,'torso');
 if(o.hood)add('hoodB','ellipse',128,68,b.hw+34,100,o.hood,'head',{pv:[128,102]});
 if(o.hairStyle=='long'||o.hairStyle=='hoodlong')add('hairB','capsule',128,96,b.hw+16,124,hairC,'head',{pv:[128,102]});
 add('head','ellipse',128,66,b.hw,72,sk,'torso',{pv:[128,102]});
 const eye=o.eye||'#111',ep=o.eyeGlow?{sw:0,o:1}:{sw:0};
 add('eyeL','ellipse',128-b.hw*.19,70,11,15,eye,'head',ep);add('eyeR','ellipse',128+b.hw*.19,70,11,15,eye,'head',ep);
 if(o.eyeGlow)for(const sd of[-1,1])add('eg'+sd,'ellipse',128+sd*b.hw*.19,70,22,26,o.eyeGlow,'head',{g:1,c2:o.eyeGlow+'00',o:.55,sw:0});
 if(o.mask)add('mask','round',128,84,b.hw-6,24,o.mask,'head');
 const hs=o.hairStyle;
 if(hs=='spiky'){add('hairF','round',128,44,b.hw+8,30,hairC,'head');[[-22,28,-20],[0,18,0],[22,28,20]].forEach(([dx,y,r],i)=>add('sp'+i,'tri',128+dx,y,26,44,hairC,'head',{r}))}
 else if(hs=='long'||hs=='bun'){add('hairF','round',128,43,b.hw+8,30,hairC,'head');if(hs=='bun')add('bun','ellipse',128,24,30,28,hairC,'head')}
 else if(hs=='hoodlong'||hs=='hood'){add('hoodT','round',128,42,b.hw+22,36,o.hood||hairC,'head')}
 else if(hs=='helm'){add('helm','round',128,50,b.hw+10,58,o.helm,'head');add('visor','round',128,68,b.hw-8,12,o.visor||'#222','head',{sw:0});if(o.crest)add('crest','tri',128,18,22,40,o.crest,'head')}
 if(o.horns)for(const sd of[-1,1])add('horn'+sd,'tri',128+sd*24,30,18,48,o.horns,'head',{r:sd*22});
 if(o.crown){const k=o.crown;[-1,0,1].forEach(i=>add('cr'+i,k.t||'diamond',128+i*17,26-(i?0:9)+Math.abs(i)*3,14,30,k.c,'head',{r:i*14}))}
 if(o.halo)add('halo','ellipse',128,10,66,18,o.halo+'00','head',{s:o.halo,sw:5});
 add('armR','capsule',xr,142,b.aw,92,slv,'torso',{pv:[xr-4,100],r:-3});add('handR','ellipse',xr,192,b.aw-2,b.aw-2,glove,'armR');
 const W=o.weapon,hx=xr,hy=192;
 if(W=='sword'||W=='dagger'){const len=W=='sword'?70:42;add('grip','rect',hx,hy+4,8,18,'#5d3a1a','armR');add('guard','rect',hx,hy+14,30,7,o.metal||'#c9a227','armR');add('blade','capsule',hx,hy+18+len/2,13,len,o.blade||'#dfe6ee','armR',{g:1,c2:'#ffffff'})}
 else if(W=='staff'){add('rod','capsule',hx,hy-34,9,160,o.rod||'#8b5a2b','armR');add('orbg','ellipse',hx,hy-116,50,50,o.orb,'armR',{g:1,c2:o.orb+'00',o:.6,sw:0});add('orb','ellipse',hx,hy-116,26,26,o.orb,'armR',{g:1,c2:'#ffffff'})}
 else if(W=='gauntlet'){add('fist','ellipse',hx,hy+8,b.aw+16,b.aw+16,o.metal||'#8a94a6','armR');for(let i=-1;i<=1;i++)add('kn'+i,'tri',hx+i*10,hy+26,10,14,o.spike||'#ffd54f','armR',{fy:1})}
 else if(W=='claws'){for(let i=-1;i<=1;i++)add('cl'+i,'tri',hx+i*8,hy+30,9,40,o.metal||'#e0e0e0','armR',{fy:1})}
 if(o.front)o.front.forEach(a=>add(...a));
 return L}
/* ---------- the fighters ---------- */
const fxs=(...a)=>a.map(([id,ch])=>({id,ch}));
const PACKDEF=[
{id:'p_sora',tag:'Strikes Like Lightning!',name:'Sora Voltaic',role:'Storm duelist',color:'#ffd60a',types:['electric','flying'],tstyle:'lightning',
 desc:'A lightning-fast swordsman. Paralyses, outspeeds and chains lightning across the arena. Pairs well with Soaked targets (Electro-Charged).',
 stats:{hp:55,atk:70,def:40,spa:55,spd:40,spe:70},base:{armR:{dr:-26}},pose:{s1:'slash',s2:'dash',s3:'slash',s4:'cast',s5:'slam',s6:'ult'},
 look:{hairStyle:'spiky',hair:'#ffe45c',top:'#1f3a8a',sleeve:'#1f3a8a',pants:'#14213d',boots:'#ffd60a',belt:'#ffd60a',scarf:'#ffd60a',weapon:'sword',blade:'#bfe9ff',emblem:['star','#ffd60a',26]},
 look2:{hair:'#fffbd0',top:'#fff3a0',sleeve:'#fff3a0',pants:'#ffd60a',aura:'#ffe45c',eyeGlow:'#ffffff',blade:'#ffffff',back:[['bolt1','tri',70,150,22,70,'#ffe45c','torso',{r:20,o:.9,sw:0}],['bolt2','tri',188,120,22,70,'#ffe45c','torso',{r:-20,o:.9,sw:0}]]},
 moves:[
  {k:'s1',n:'Spark Slash',u:'electric',t:'p',p:45,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Thunder Dash',u:'electric',t:'p',p:70,ra:'melee',sh:'trample',dl:'',fx:fxs(['paralysis',.3])},
  {k:'s3',n:'Gale Cutter',u:'flying',t:'s',p:60,ra:'ranged',sh:'line',dl:'hitscan',fx:fxs(['spedown',.3])},
  {k:'s4',n:'Thunder Chain',u:'electric',t:'s',p:75,ra:'ranged',sh:'single',dl:'chain',fx:fxs(['paralysis',.25]),pj:['bolt','#ffd60a']},
  {k:'s5',n:'Skyfall Thunder',u:'electric',t:'p',p:185,ra:'melee',sh:'single',dl:'',fx:fxs(['haste',1])},
  {k:'s6',n:"Kirin's Wrath",u:'electric',ux:'flying',t:'s',p:210,ra:'global',sh:'gaoe',dl:'beam',cond:'low',lim:'once',exh:1,fx:fxs(['paralysis',1])}],
 form2:{name:'Sora: Raijin Mode',color:'#fff3a0',desc:'Hair turns white-gold and lightning wraps his body. Attack and speed triple, but his defense drops. Trait: Phantom Step (evasion and speed).',mult:{atk:3,def:.5,spa:2,spd:1,spe:3,hp:1},trait:'tr_haste',
  names:['Lightning Slash','Thunder Rush','Tempest Cutter','Chain Lightning','Raijin Judgement','Final: Kirin Descent'],ui:['electric','electric','flying','electric','electric','dragon']}},
{id:'p_mira',tag:'Blooms Into Battle!',name:'Mira Verdant',role:'Forest druid',color:'#5fd35f',types:['grass','fairy'],tstyle:'sparkle',
 desc:'A nature healer who plants Leech Seeds, drains life and mends herself. Fire is her nightmare: Wildfire burns her seeds for big damage.',
 stats:{hp:70,atk:25,def:45,spa:75,spd:65,spe:45},base:{armR:{dr:-8}},pose:{s1:'punch',s2:'cast',s3:'cast',s4:'cast',s5:'ult',s6:'ult'},
 look:{hairStyle:'long',hair:'#2e9e44',top:'#f5f5dc',dress:1,sleeve:'#7bd957',pants:'#7bd957',boots:'#8b5a2b',weapon:'staff',orb:'#ff8fd0',rod:'#8b5a2b',crown:{t:'ellipse',c:'#7bd957'},emblem:['heart','#ff8fd0',24]},
 look2:{hair:'#b8ff9a',top:'#ffffff',sleeve:'#caffb0',aura:'#b8ff9a',halo:'#ff8fd0',wings:{c:'#ffb3e6',c2:'#ffffff',n:2,o:.85},eyeGlow:'#ff8fd0',orb:'#ffffff'},
 moves:[
  {k:'s1',n:'Vine Lash',u:'grass',t:'s',p:45,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Leech Bloom',u:'grass',t:'s',p:55,ra:'ranged',sh:'single',dl:'straight',fx:fxs(['leech',.6]),pj:['leaf','#7bd957','#1b5e20']},
  {k:'s3',n:'Petal Storm',u:'fairy',t:'s',p:55,ra:'ranged',sh:'cone',dl:'straight',fx:fxs(['spedown',.2]),pj:['leaf','#ffb3e6','#c2185b']},
  {k:'s4',n:'Radiant Bloom',u:'fairy',t:'s',p:75,ra:'ranged',sh:'single',dl:'homing',fx:fxs(['recover',1]),pj:['orb','#ffb3e6','#ffffff']},
  {k:'s5',n:'Yggdrasil Bloom',u:'grass',t:'s',p:120,ra:'ranged',sh:'line',dl:'beam',fx:fxs(['regen',1],['leech',.5])},
  {k:'s6',n:"Gaia's Requiem",u:'fairy',t:'s',p:170,ra:'global',sh:'gaoe',dl:'',cond:'low',lim:'once',exh:1,fx:fxs(['purify',1],['aegis',1]),pj:['ring','#ffb3e6']}],
 form2:{name:'Mira: Verdant Empress',color:'#b8ff9a',desc:'Petal wings and a flower halo. Special attack and defenses rise and she regrows every turn. Trait: Regeneration.',mult:{atk:1,def:2,spa:3,spd:2.5,spe:1,hp:1.5},trait:'tr_regen',
  names:['Thorn Lash','Empress Bloom','Petal Tempest','Sacred Bloom','World Tree Bloom','Final: Gaia Requiem'],ui:['grass','grass','fairy','fairy','grass','fairy']}},
{id:'p_zeke',tag:'Slips Out of the Shadows!',name:'Zeke Umbra',role:'Shadow assassin',color:'#8e44ad',types:['dark','ghost'],tstyle:'aura',
 desc:'Marks foes with Soul Mark, slips through attacks with Mirage and drains HP. Ghost and Dark skills explode on a marked target.',
 stats:{hp:50,atk:75,def:35,spa:40,spd:45,spe:85},base:{armR:{dr:-30}},pose:{s1:'dash',s2:'slash',s3:'flurry',s4:'cast',s5:'slam',s6:'ult'},
 look:{hood:'#2a1538',hairStyle:'hood',hair:'#2a1538',top:'#3b2057',sleeve:'#3b2057',pants:'#1c1028',boots:'#111',belt:'#8e44ad',mask:'#1c1028',eye:'#ff5252',weapon:'dagger',blade:'#b9a7ff',scarf:'#b2102f',slim:1,build:'slim',cape:'#2a1538'},
 look2:{aura:'#6a1b9a',eyeGlow:'#ff1744',top:'#12061c',sleeve:'#12061c',blade:'#ff1744',horns:'#ff1744',cape:'#12061c'},
 moves:[
  {k:'s1',n:'Shadow Stab',u:'dark',t:'p',p:45,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Soul Rend',u:'ghost',t:'p',p:65,ra:'melee',sh:'single',dl:'',fx:fxs(['soulmark',.5])},
  {k:'s3',n:'Phantom Barrage',u:'dark',t:'p',p:55,ra:'melee',sh:'spray',dl:'',fx:fxs(['mirage',.4])},
  {k:'s4',n:'Umbral Chain',u:'ghost',t:'s',p:60,ra:'ranged',sh:'single',dl:'return',fx:fxs(['curse',.35]),pj:['slash','#b388ff']},
  {k:'s5',n:'Eclipse Execution',u:'dark',t:'p',p:180,ra:'melee',sh:'single',dl:'',fx:fxs(['soulmark',1],['bloodlust',1])},
  {k:'s6',n:'Abyssal Requiem',u:'ghost',t:'p',p:230,ra:'melee',sh:'pbaoe',dl:'',cond:'low',lim:'once',exh:1,fx:fxs(['curse',1],['disrupt',1])}],
 form2:{name:'Zeke: Umbra Eclipse',color:'#4a148c',desc:'Red eyes burn in the dark and horns rise. Attack and speed soar at the cost of toughness. Trait: Vampiric Aura (lifesteal).',mult:{atk:3,def:.5,spa:1,spd:1,spe:2.5,hp:.75},trait:'tr_vamp',
  names:['Eclipse Stab','Soul Devour','Nightfall Barrage','Void Chain','Total Eclipse','Final: Abyssal Requiem'],ui:['ghost','dark','dark','ghost','ghost','dragon']}},
{id:'p_gorath',tag:'Stands Like a Fortress!',name:'Gorath Ironhide',role:'Living fortress',color:'#9aa5b8',types:['steel','ground'],tstyle:'aura',
 desc:'A walking wall. Thorn Armor and Aegis shields punish melee attackers while his quakes slow the enemy. Weak to Fire, Fighting and Water.',
 stats:{hp:100,atk:60,def:80,spa:15,spd:50,spe:15},base:{},pose:{s1:'punch',s2:'slam',s3:'punch',s4:'shoot',s5:'slam',s6:'ult'},
 look:{build:'bulky',skin:'#9a8f86',helm:'#8a94a6',hairStyle:'helm',visor:'#ff8f00',top:'#6b7385',sleeve:'#59606f',pants:'#4a505e',boots:'#2d313b',belt:'#ffb300',weapon:'gauntlet',metal:'#aab3c5',pads:'#8a94a6',emblem:['hex','#ffb300',34],glove:'#8a94a6'},
 look2:{aura:'#ff6d00',visor:'#ffffff',emblem:['hex','#ff6d00',40],top:'#4b4f5c',sleeve:'#3d414c',metal:'#ff8f00',crest:'#ff6d00',front:[['crack1','capsule',110,140,5,60,'#ff9100','torso',{r:18,sw:0}],['crack2','capsule',150,150,5,48,'#ff9100','torso',{r:-22,sw:0}]]},
 moves:[
  {k:'s1',n:'Piston Punch',u:'steel',t:'p',p:45,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Quake Stomp',u:'ground',t:'p',p:70,ra:'melee',sh:'pbaoe',dl:'',fx:fxs(['spedown',.4])},
  {k:'s3',n:'Bulwark Slam',u:'steel',t:'p',p:55,ra:'melee',sh:'pb',dl:'',fx:fxs(['thornarmor',1])},
  {k:'s4',n:'Boulder Toss',u:'rock',t:'p',p:80,ra:'ranged',sh:'single',dl:'arc',fx:fxs(['defdown',.3]),pj:['star','#8d7b68','#4e4036']},
  {k:'s5',n:'Tectonic Crush',u:'ground',t:'p',p:170,ra:'melee',sh:'single',dl:'',fx:fxs(['vulnerable',.5],['aegis',1])},
  {k:'s6',n:'Last Bastion',u:'steel',t:'p',p:200,ra:'melee',sh:'pbaoe',dl:'',cond:'low',lim:'once',exh:1,fx:fxs(['timestop',1])}],
 form2:{name:'Gorath: Titan Mode',color:'#ff6d00',desc:'Molten cracks split his armor. Attack and defense triple and his body swells. Trait: Aura Armor (-15% damage taken).',mult:{atk:3,def:3,spa:1,spd:2,spe:1,hp:1.5},trait:'tr_armor',
  names:['Titan Fist','Magma Stomp','Titan Slam','Meteor Toss','Worldbreaker','Final: Titan Bastion'],ui:['steel','fire','steel','rock','ground','dragon']}},
{id:'p_lumi',tag:'Descends From Above!',name:'Lumi Seraph',role:'Light cleric',color:'#ffc2e6',types:['fairy','flying'],tstyle:'sparkle',
 desc:'A supportive angel who shields, cleanses and dispels. Her Sanctuary can turn a fight around. Weak to Steel, Poison and Electric.',
 stats:{hp:60,atk:20,def:40,spa:80,spd:70,spe:55},base:{armR:{dr:-8}},pose:{s1:'punch',s2:'cast',s3:'cast',s4:'charge',s5:'ult',s6:'ult'},
 look:{hairStyle:'bun',hair:'#fff0f8',top:'#ffffff',dress:1,sleeve:'#ffe9a8',pants:'#ffffff',boots:'#ffd54f',weapon:'staff',orb:'#ffd54f',rod:'#d4af37',halo:'#ffd54f',wings:{c:'#ffffff',c2:'#ffd9ef',n:1,o:.95},emblem:['cross','#ffd54f',26]},
 look2:{hair:'#ffffff',aura:'#ffd9ef',eyeGlow:'#ffd54f',wings:{c:'#ffffff',c2:'#ffd9ef',n:3,o:.95,h:130},crown:{t:'diamond',c:'#ffd54f'},orb:'#ffffff'},
 moves:[
  {k:'s1',n:'Halo Tap',u:'fairy',t:'s',p:45,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Starlight Ray',u:'fairy',t:'s',p:70,ra:'ranged',sh:'single',dl:'hitscan',fx:fxs(['disrupt',.4])},
  {k:'s3',n:'Feather Storm',u:'flying',t:'s',p:55,ra:'ranged',sh:'spray',dl:'straight',fx:fxs(['confusion',.2]),pj:['shard','#ffffff','#ffd9ef']},
  {k:'s4',n:'Sanctuary',u:'fairy',t:'s',p:50,ra:'ranged',sh:'single',dl:'straight',fx:fxs(['aegis',1],['purify',1]),pj:['ring','#ffd54f']},
  {k:'s5',n:'Seraphic Judgement',u:'fairy',t:'s',p:130,ra:'ranged',sh:'line',dl:'beam',fx:fxs(['recover',1])},
  {k:'s6',n:'Divine Descent',u:'fairy',t:'s',p:200,ra:'global',sh:'gaoe',dl:'',cond:'low',lim:'once',exh:1,fx:fxs(['purify',1],['recover',1],['aegis',1]),pj:['ring','#ffd54f']}],
 form2:{name:'Lumi: Seraph Ascendant',color:'#fff3c4',desc:'Six radiant wings and a crown of light. Special attack triples and she gains energy every turn. Trait: Arcane Insight.',mult:{atk:1,def:1,spa:3,spd:2,spe:2,hp:1.25},trait:'tr_sage',
  names:['Holy Tap','Nova Ray','Feather Tempest','Grand Sanctuary','Archangel Judgement','Final: Divine Ascent'],ui:['fairy','psychic','flying','fairy','fairy','dragon']}},
{id:'p_drako',tag:'Breathes Fire!',name:'Drako Emberscale',role:'Dragon warlord',color:'#e8590c',types:['dragon','fire'],tstyle:'fire',
 desc:'A fire-breathing bruiser. Bloodthirst heals him while he burns foes. Weak to Ice, Rock, Dragon and Fairy.',
 stats:{hp:75,atk:80,def:55,spa:35,spd:35,spe:40},base:{armR:{dr:-22}},pose:{s1:'punch',s2:'shoot',s3:'kick',s4:'slash',s5:'slam',s6:'ult'},
 look:{build:'bulky',skin:'#c0502a',hairStyle:'spiky',hair:'#4a0e0e',horns:'#f4d9a8',top:'#8c1c13',sleeve:'#6d1610',pants:'#4a0e0e',boots:'#2a0707',belt:'#ffb300',weapon:'claws',metal:'#f4d9a8',tail:'#c0502a',emblem:['hex','#ffb300',30],eye:'#ffd600'},
 look2:{aura:'#ff6d00',skin:'#e8590c',eyeGlow:'#ffd600',wings:{c:'#7a1410',c2:'#ff6d00',t:'tri',n:1,h:150,r:-20,o:.95},top:'#b71c1c',sleeve:'#8c1c13',metal:'#ffd54f'},
 moves:[
  {k:'s1',n:'Claw Rend',u:'dragon',t:'p',p:45,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Ember Breath',u:'fire',t:'p',p:65,ra:'ranged',sh:'cone',dl:'straight',fx:fxs(['burn',.4]),pj:['flame','#ff6d00','#ffd54f']},
  {k:'s3',n:'Wyrm Tail',u:'dragon',t:'p',p:70,ra:'melee',sh:'pb',dl:'',fx:fxs(['defdown',.3])},
  {k:'s4',n:'Dragon Fang',u:'dark',t:'p',p:60,ra:'melee',sh:'single',dl:'',fx:fxs(['bloodlust',1])},
  {k:'s5',n:'Inferno Dive',u:'fire',t:'p',p:150,ra:'melee',sh:'trample',dl:'',fx:fxs(['burn',.6],['rage',1])},
  {k:'s6',n:'Draconic Annihilation',u:'dragon',t:'p',p:220,ra:'ranged',sh:'line',dl:'beam',cond:'low',lim:'once',exh:1,fx:fxs(['curse',1])}],
 form2:{name:'Drako: Dragon Lord',color:'#ff3d00',desc:'Dragon wings unfurl and his scales blaze. Attack and special attack triple. Trait: Berserker Blood.',mult:{atk:3,def:1.5,spa:3,spd:1,spe:1.5,hp:1},trait:'tr_berserk',
  names:['Lord Claw','Hellfire Breath','Lord Tail','Lord Fang','Hellfire Dive','Final: Dragon Annihilation'],ui:['dragon','fire','dragon','dark','fire','dragon']}},
{id:'p_yuki',tag:'Freezes the Field!',name:'Yuki Frostveil',role:'Ice empress',color:'#8fe3ff',types:['ice','water'],tstyle:'ice',
 desc:'Soaks foes with water, then freezes them for Flash Freeze combos. Slows and locks down. Weak to Fire, Fighting, Rock, Steel, Electric and Grass.',
 stats:{hp:55,atk:25,def:45,spa:80,spd:55,spe:70},base:{armR:{dr:-8}},pose:{s1:'punch',s2:'shoot',s3:'cast',s4:'cast',s5:'ult',s6:'ult'},
 look:{hairStyle:'long',hair:'#d7f4ff',top:'#e8f9ff',dress:1,sleeve:'#8fe3ff',pants:'#e8f9ff',boots:'#4da3ff',weapon:'staff',orb:'#8fe3ff',rod:'#bfe9ff',crown:{t:'diamond',c:'#bfe9ff'},emblem:['star','#4da3ff',24],eye:'#1565c0'},
 look2:{aura:'#8fe3ff',hair:'#ffffff',top:'#ffffff',sleeve:'#bfe9ff',eyeGlow:'#4da3ff',orb:'#ffffff',back:[['sh1','diamond',60,120,22,70,'#bfe9ff','torso',{r:-20,o:.9}],['sh2','diamond',196,110,22,70,'#bfe9ff','torso',{r:20,o:.9}],['sh3','diamond',44,176,16,50,'#e8f9ff','torso',{r:-35,o:.85}],['sh4','diamond',212,170,16,50,'#e8f9ff','torso',{r:35,o:.85}]]},
 moves:[
  {k:'s1',n:'Frost Touch',u:'ice',t:'s',p:45,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Tidal Lash',u:'water',t:'s',p:60,ra:'ranged',sh:'single',dl:'whip',fx:fxs(['wet',.8])},
  {k:'s3',n:'Ice Needles',u:'ice',t:'s',p:50,ra:'ranged',sh:'spray',dl:'straight',fx:fxs(['spedown',.35]),pj:['shard','#8fe3ff','#ffffff']},
  {k:'s4',n:'Glacial Prison',u:'ice',t:'s',p:70,ra:'ranged',sh:'single',dl:'homing',fx:fxs(['freeze',.3]),pj:['orb','#8fe3ff','#ffffff']},
  {k:'s5',n:'Blizzard Requiem',u:'ice',t:'s',p:230,ra:'global',sh:'gaoe',dl:'',fx:fxs(['freeze',.5]),pj:['ring','#8fe3ff']},
  {k:'s6',n:'Eternal Winter',u:'ice',t:'s',p:200,ra:'global',sh:'gaoe',dl:'beam',cond:'low',lim:'once',exh:1,fx:fxs(['freeze',1],['wet',1])}],
 form2:{name:'Yuki: Blizzard Empress',color:'#e8f9ff',desc:'A crown of ice shards floats around her. Special attack triples and she gains energy every turn. Trait: Overdrive.',mult:{atk:1,def:1.5,spa:3,spd:2,spe:2,hp:1},trait:'tr_overdrive',
  names:['Empress Touch','Tsunami Lash','Blizzard Needles','Empress Prison','Absolute Zero','Final: Eternal Blizzard'],ui:['ice','water','ice','ice','ice','dragon']}},
{id:'p_nyx',tag:'Spreads the Plague!',name:'Nyx Toxicant',role:'Plague alchemist',color:'#9be15d',types:['poison','bug'],tstyle:'aura',
 desc:'Stacks Toxic that grows every turn and drains life with Leech Seed. Hard to finish if you run out of time. Weak to Fire, Psychic, Flying and Rock.',
 stats:{hp:60,atk:55,def:50,spa:60,spd:45,spe:60},base:{armR:{dr:-22}},pose:{s1:'dash',s2:'shoot',s3:'flurry',s4:'cast',s5:'ult',s6:'slam'},
 look:{hairStyle:'bun',hair:'#6a1b9a',top:'#2d4a22',sleeve:'#2d4a22',pants:'#1b2a14',boots:'#111',belt:'#9be15d',cape:'#355e28',weapon:'dagger',blade:'#c6ff7a',mask:'#1b2a14',eye:'#9be15d',scarf:'#9be15d',front:[['vial1','ellipse',112,170,14,20,'#9be15d','torso',{}],['vial2','ellipse',130,172,14,20,'#c62828','torso',{}],['vial3','ellipse',148,170,14,20,'#4da3ff','torso',{}]]},
 look2:{aura:'#9be15d',eyeGlow:'#d500f9',hair:'#d500f9',wings:{c:'#9be15d',c2:'#ffffff',n:2,o:.55,r:-35},top:'#1b2a14'},
 moves:[
  {k:'s1',n:'Fang Jab',u:'poison',t:'p',p:45,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Toxic Dart',u:'poison',t:'p',p:45,ra:'ranged',sh:'single',dl:'straight',fx:fxs(['toxic',.7]),pj:['shard','#9be15d','#f1ffd0']},
  {k:'s3',n:'Swarm Sting',u:'bug',t:'p',p:55,ra:'melee',sh:'spray',dl:'',fx:fxs(['poison',.4])},
  {k:'s4',n:'Venom Mist',u:'poison',t:'s',p:60,ra:'ranged',sh:'cone',dl:'straight',fx:fxs(['toxic',.5],['spedown',.3]),pj:['orb','#9be15d','#f1ffd0']},
  {k:'s5',n:'Pandemic Burst',u:'poison',t:'s',p:220,ra:'global',sh:'gaoe',dl:'',fx:fxs(['toxic',1],['leech',1],['curse',.5]),pj:['ring','#9be15d']},
  {k:'s6',n:'Black Death',u:'poison',t:'p',p:220,ra:'melee',sh:'pbaoe',dl:'',cond:'low',lim:'once',exh:1,fx:fxs(['toxic',1],['curse',1],['bloodlust',1])}],
 form2:{name:'Nyx: Plague Queen',color:'#d500f9',desc:'Translucent insect wings and a toxic aura. Special attack triples and she bristles with thorns. Trait: Thorn Aura.',mult:{atk:2,def:1,spa:3,spd:2,spe:2,hp:1},trait:'tr_thorn',
  names:['Queen Jab','Queen Dart','Queen Swarm','Queen Mist','Final Pandemic','Final: Black Death'],ui:['poison','poison','bug','poison','poison','dragon']}},
{id:'p_aegis',clash:1,tag:'Holds the Line!',name:'Aegis Valen',role:'Oath knight',color:'#78909c',types:['steel','fight'],tstyle:'aura',
 desc:'A sworn protector. Provokes enemies into his shield, rallies the team with Inspire and breaks guards with Judgment Blade. Weak to Fire, Fighting and Ground.',
 stats:{hp:88,atk:64,def:76,spa:25,spd:55,spe:35},base:{armR:{dr:-14}},pose:{s1:'slash',s2:'punch',s3:'cast',s4:'cast',s5:'slam',s6:'ult'},
 look:{build:'bulky',hairStyle:'helm',helm:'#b0bec5',visor:'#4fc3f7',top:'#546e7a',sleeve:'#455a64',pants:'#37474f',boots:'#263238',belt:'#ffd54f',weapon:'sword',blade:'#e3f2fd',metal:'#cfd8dc',pads:'#90a4ae',cape:'#1565c0',crest:'#e53935',aura:'#4fc3f7',emblem:['hex','#ffd54f',30],front:[['shield','round',66,178,56,78,'#455a64','armL'],['shrim','hex',66,176,40,44,'#cfd8dc','armL'],['shemb','star',66,176,22,22,'#ffd54f','armL']]},
 look2:{aura:'#ffd54f',visor:'#ffffff',helm:'#fff8e1',blade:'#fff59d',cape:'#ffb300',emblem:['hex','#ffffff',38]},
 moves:[
  {k:'s1',n:'Oath Strike',u:'fight',t:'p',p:45,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Shield Bash',u:'steel',t:'p',p:62,ra:'melee',sh:'single',dl:'',fx:fxs(['defdown',.4],['disrupt',.3])},
  {k:'s3',n:'Rally Banner',u:'fairy',t:'s',p:0,kind:'sup',tgt:'allies',heal:8,ra:'ranged',sh:'single',dl:'',fx:fxs(['inspire',1])},
  {k:'s4',n:'Shield Wall',u:'steel',t:'s',p:0,kind:'sup',tgt:'self',ra:'ranged',sh:'single',dl:'',fx:fxs(['provoke',1],['aegis',1])},
  {k:'s5',n:'Judgment Blade',u:'steel',t:'p',p:175,ra:'melee',sh:'single',dl:'',fx:fxs(['exposed',1],['vulnerable',.6])},
  {k:'s6',n:'Last Oath',u:'fight',t:'p',p:205,ra:'melee',sh:'pbaoe',dl:'',cond:'low',lim:'once',exh:1,fx:fxs(['inspire',1])}],
 form2:{name:'Aegis: Paladin Ascendant',color:'#ffd54f',desc:'Golden armor and a blazing blade. Defense and attack soar. Trait: Bulwark.',mult:{atk:2.5,def:2.5,spa:1,spd:2,spe:1,hp:1.3},trait:'tr_bulwark',
  names:['Radiant Strike','Holy Bash','Banner of Dawn','Dawn Wall','Sunblade Verdict','Final: Last Oath'],ui:['fight','steel','fairy','steel','steel','dragon']}},
{id:'p_sera',clash:1,tag:'Heals Under Moonlight!',name:'Sera Moonveil',role:'Lunar healer',color:'#b39ddb',types:['psychic','fairy'],tstyle:'sparkle',
 desc:'The team medic. Mends allies, shields the party and calms their sanity. Fragile alone, so keep her in the back. Weak to Dark, Ghost and Bug.',
 stats:{hp:62,atk:18,def:38,spa:82,spd:74,spe:58},base:{armR:{dr:-8}},pose:{s1:'cast',s2:'cast',s3:'cast',s4:'shoot',s5:'ult',s6:'ult'},
 look:{hairStyle:'long',hair:'#d1c4e9',top:'#311b92',dress:1,sleeve:'#5e35b1',pants:'#4527a0',boots:'#ede7f6',weapon:'staff',orb:'#e1bee7',rod:'#7e57c2',halo:'#fff59d',aura:'#7e57c2',wings:{c:'#b39ddb',c2:'#ede7f6',n:2,h:96},emblem:['star','#e1bee7',26],front:[['moon','ellipse',172,88,26,26,'#fff59d','armR',{g:1,c2:'#ffffff',sw:0}],['moonc','ellipse',178,86,22,22,'#311b92','armR',{sw:0}]]},
 look2:{hair:'#ffffff',aura:'#b39ddb',eyeGlow:'#ffffff',top:'#ede7f6',orb:'#ffffff',wings:{c:'#d1c4e9',c2:'#ffffff',n:2,o:.9,h:120}},
 moves:[
  {k:'s1',n:'Moon Bolt',u:'psychic',t:'s',p:45,ra:'ranged',sh:'single',dl:'homing',pj:['crescent','#e1bee7','#fff59d']},
  {k:'s2',n:'Mend',u:'fairy',t:'s',p:0,kind:'sup',tgt:'ally',heal:42,ra:'ranged',sh:'single',dl:''},
  {k:'s3',n:'Lunar Ward',u:'psychic',t:'s',p:0,kind:'sup',tgt:'allies',heal:8,ra:'ranged',sh:'single',dl:'',fx:fxs(['ironclad',1])},
  {k:'s4',n:'Mind Spike',u:'psychic',t:'s',p:68,ra:'ranged',sh:'single',dl:'hitscan',fx:fxs(['dread',.6])},
  {k:'s5',n:'Eclipse Blessing',u:'fairy',t:'s',p:0,kind:'sup',rl:'ult',tgt:'allies',heal:38,ra:'ranged',sh:'single',dl:'',fx:fxs(['serenity',1],['inspire',1],['purify',1])},
  {k:'s6',n:'Moonfall',u:'psychic',t:'s',p:195,ra:'global',sh:'gaoe',dl:'beam',cond:'low',lim:'once',exh:1,fx:fxs(['dread',1])}],
 form2:{name:'Sera: Full Moon',color:'#ffffff',desc:'A silver halo and four wings. Special stats soar. Trait: Zen.',mult:{atk:1,def:1.5,spa:3,spd:2.5,spe:1.5,hp:1.2},trait:'tr_zen',
  names:['Full Moon Bolt','Silver Mend','Silver Ward','Mind Rend','Blessing of the Full Moon','Final: Moonfall'],ui:['psychic','fairy','psychic','psychic','fairy','dragon']}},
{id:'p_marin',clash:1,tag:'Calls the Tide!',name:'Marin Tidecaller',role:'Tide controller',color:'#29b6f6',types:['water','ground'],tstyle:'aura',
 desc:'A battlefield controller. Drenches foes so lightning hits harder, slows enemy turns and soothes allies with a healing spring. Weak to Grass.',
 stats:{hp:72,atk:40,def:56,spa:72,spd:62,spe:46},base:{armR:{dr:-10}},pose:{s1:'cast',s2:'cast',s3:'shoot',s4:'cast',s5:'ult',s6:'ult'},
 look:{hairStyle:'bun',hair:'#0277bd',top:'#0288d1',dress:1,sleeve:'#4fc3f7',pants:'#01579b',boots:'#e1f5fe',weapon:'staff',orb:'#4fc3f7',rod:'#8d6e63',scarf:'#b3e5fc',pads:'#b3e5fc',aura:'#29b6f6',cape:'#0277bd',emblem:['heart','#e1f5fe',24],back:[['wo1','ellipse',44,104,22,22,'#4fc3f7','torso',{g:1,c2:'#ffffff',o:.85,sw:0}],['wo2','ellipse',32,142,16,16,'#81d4fa','torso',{g:1,c2:'#ffffff',o:.8,sw:0}],['wo3','ellipse',212,112,18,18,'#4fc3f7','torso',{g:1,c2:'#ffffff',o:.8,sw:0}]]},
 look2:{hair:'#80deea',aura:'#00e5ff',eyeGlow:'#ffffff',top:'#00acc1',orb:'#ffffff'},
 moves:[
  {k:'s1',n:'Wave Lash',u:'water',t:'s',p:45,ra:'ranged',sh:'single',dl:'arc',pj:['bubble','#4fc3f7','#e1f5fe']},
  {k:'s2',n:'Undertow',u:'water',t:'s',p:58,ra:'ranged',sh:'pbaoe',dl:'hitscan',fx:fxs(['drenched',.8],['spedown',.3])},
  {k:'s3',n:'Riptide',u:'water',t:'s',p:55,ra:'ranged',sh:'line',dl:'hitscan',fx:fxs(['hinder',1])},
  {k:'s4',n:'Healing Spring',u:'water',t:'s',p:0,kind:'sup',tgt:'allies',heal:14,ra:'ranged',sh:'single',dl:'',fx:fxs(['regen',1])},
  {k:'s5',n:'Maelstrom',u:'water',t:'s',p:170,ra:'global',sh:'gaoe',dl:'beam',fx:fxs(['drenched',1],['hinder',1])},
  {k:'s6',n:'Deluge',u:'water',ux:'ground',t:'s',p:205,ra:'global',sh:'gaoe',dl:'beam',cond:'low',lim:'once',exh:1,fx:fxs(['drenched',1])}],
 form2:{name:'Marin: Tsunami',color:'#00e5ff',desc:'Water coils around her like a living wave. Special attack and speed rise. Trait: Gale.',mult:{atk:1,def:1.5,spa:3,spd:2,spe:2.5,hp:1.2},trait:'tr_gale',
  names:['Tsunami Lash','Crushing Undertow','Tsunami Rip','Sacred Spring','Great Maelstrom','Final: Deluge'],ui:['water','water','water','water','water','dragon']}},
{id:'p_jinx',clash:1,tag:'Rolls the Dice!',name:'Jinx Harlequin',role:'Chaos trickster',color:'#f06292',types:['dark','fairy'],tstyle:'sparkle',
 desc:'A gambler who bends luck. Lucky Star gives advantage, Jinx curses enemy rolls and Dread shatters sanity. High risk, high reward. Weak to Steel, Poison and Fighting.',
 stats:{hp:54,atk:66,def:34,spa:56,spd:40,spe:82},base:{armR:{dr:-20}},pose:{s1:'dash',s2:'slash',s3:'cast',s4:'cast',s5:'slam',s6:'ult'},
 look:{build:'slim',hairStyle:'spiky',hair:'#ec407a',top:'#4a148c',sleeve:'#f06292',pants:'#212121',boots:'#f06292',belt:'#ffd54f',weapon:'dagger',blade:'#fff59d',scarf:'#ffd54f',mask:'#fce4ec',eye:'#ffd54f',horns:'#ffd54f',cape:'#7b1fa2',emblem:['star','#ffd54f',26],back:[['cd1','rect',46,108,26,38,'#ffffff','torso',{r:-22,sw:2}],['cd2','rect',34,150,26,38,'#ffcdd2','torso',{r:-8,sw:2}],['cd3','rect',212,116,26,38,'#ffffff','torso',{r:20,sw:2}]],front:[['bellL','ellipse',100,18,12,12,'#fff59d','head',{g:1,c2:'#ffffff',sw:0}],['bellR','ellipse',156,18,12,12,'#fff59d','head',{g:1,c2:'#ffffff',sw:0}]]},
 look2:{aura:'#ff4081',hair:'#ffd54f',eyeGlow:'#ffffff',top:'#880e4f',blade:'#ffffff'},
 moves:[
  {k:'s1',n:'Card Flick',u:'dark',t:'p',p:42,ra:'ranged',sh:'single',dl:'hitscan',pj:['card','#e53935','#ec407a']},
  {k:'s2',n:'Wild Card',u:'fairy',t:'p',p:62,ra:'melee',sh:'single',dl:'',fx:fxs(['jinx',.6])},
  {k:'s3',n:'Loaded Dice',u:'fairy',t:'s',p:0,kind:'sup',tgt:'self',ra:'ranged',sh:'single',dl:'',fx:fxs(['lucky',1],['quicken',1])},
  {k:'s4',n:'Hexing Trick',u:'dark',t:'s',p:55,ra:'ranged',sh:'single',dl:'hitscan',fx:fxs(['dread',.6],['exposed',.4])},
  {k:'s5',n:'Grand Finale',u:'fairy',t:'p',p:178,ra:'melee',sh:'single',dl:'',fx:fxs(['jinx',1],['exposed',1])},
  {k:'s6',n:'All In',u:'dark',t:'p',p:220,ra:'melee',sh:'pbaoe',dl:'',cond:'low',lim:'once',exh:1,fx:fxs(['dread',1])}],
 form2:{name:'Jinx: Joker Wild',color:'#ff4081',desc:'A manic grin and blazing chaos. Speed and attack surge. Trait: Predator.',mult:{atk:2.5,def:.8,spa:2,spd:1,spe:3,hp:.9},trait:'tr_predator',
  names:['Joker Flick','Joker Wild Card','Cursed Dice','Joker Hex','Joker Finale','Final: Everything On Red'],ui:['dark','fairy','fairy','dark','fairy','dragon']}},
{id:'p_rex',clash:1,tag:'Shakes the Earth!',name:'Rex Quake',role:'Siege striker',color:'#a1887f',types:['ground','rock'],tstyle:'aura',
 desc:'A heavy hitter who makes enemies Brittle, then crushes them with area quakes. Slow but deadly when his team sets up. Weak to Water, Grass and Fighting.',
 stats:{hp:82,atk:84,def:56,spa:18,spd:34,spe:34},base:{armR:{dr:-24}},pose:{s1:'punch',s2:'slam',s3:'shoot',s4:'slam',s5:'slam',s6:'ult'},
 look:{build:'bulky',hairStyle:'spiky',hair:'#5d4037',top:'#8d6e63',sleeve:'#6d4c41',pants:'#4e342e',boots:'#3e2723',belt:'#ffb74d',weapon:'gauntlet',metal:'#a1887f',glove:'#bcaaa4',emblem:['hex','#ffb74d',34],eye:'#ffcc80',eyeGlow:'#ff9800',pads:'#8d6e63',aura:'#6d4c41',back:[['rk1','tri',60,96,34,52,'#8d6e63','torso',{r:-24}],['rk2','tri',196,96,34,52,'#8d6e63','torso',{r:24}],['rk3','tri',128,70,30,46,'#6d4c41','torso']]},
 look2:{aura:'#ff9800',hair:'#ffcc80',eyeGlow:'#ffffff',metal:'#ff9800',glove:'#ffe0b2'},
 moves:[
  {k:'s1',n:'Rubble Jab',u:'rock',t:'p',p:46,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Seismic Slam',u:'ground',t:'p',p:68,ra:'melee',sh:'pbaoe',dl:'',fx:fxs(['brittle',.8])},
  {k:'s3',n:'Boulder Barrage',u:'rock',t:'p',p:52,ra:'ranged',sh:'spray',dl:'arc',pj:['star','#8d7b68','#4e4036']},
  {k:'s4',n:'Fault Line',u:'ground',t:'p',p:72,ra:'melee',sh:'line',dl:'',fx:fxs(['exposed',.5],['spedown',.4])},
  {k:'s5',n:'Mountain Fall',u:'rock',t:'p',p:190,ra:'melee',sh:'single',dl:'',fx:fxs(['vulnerable',1],['brittle',1])},
  {k:'s6',n:'Cataclysm',u:'ground',t:'p',p:225,ra:'melee',sh:'pbaoe',dl:'',cond:'low',lim:'once',exh:1,fx:fxs(['brittle',1])}],
 form2:{name:'Rex: Magma Titan',color:'#ff9800',desc:'Lava cracks open across his body. Attack and defense triple. Trait: Titan.',mult:{atk:3,def:2,spa:1,spd:1,spe:1.2,hp:1.3},trait:'tr_titan',
  names:['Magma Jab','Magma Slam','Lava Barrage','Magma Fault','Volcano Fall','Final: Cataclysm'],ui:['fire','fire','rock','ground','fire','dragon']}},
{id:'p_raiden',clash:1,tag:'Cut the moon in two!',name:'Raiden Moonblade',role:'Soul swordsman',color:'#7e57c2',types:['dark','steel'],tstyle:'aura',
 desc:'A soul swordsman whose blade drinks moonlight. Fast, sharp and dangerous at low HP. Weak to Fire, Fighting and Ground.',
 stats:{hp:62,atk:80,def:48,spa:70,spd:50,spe:90},base:{armR:{dr:-20}},pose:{s1:'slash',s2:'dash',s3:'slash',s4:'cast',s5:'slam',s6:'ult'},
 look:{build:'slim',hairStyle:'spiky',hair:'#212121',top:'#212121',sleeve:'#37474f',pants:'#263238',boots:'#111',belt:'#b39ddb',weapon:'sword',metal:'#e1bee7',glove:'#111',eye:'#ce93d8',eyeGlow:'#ba68c8',aura:'#7e57c2',cape:'#1a1a2e',emblem:['star','#b39ddb',24]},
 look2:{aura:'#ffffff',hair:'#ffffff',eyeGlow:'#ff1744',metal:'#ffffff',cape:'#d50000'},
 moves:[
  {k:'s1',n:'Moon Cut',u:'steel',t:'p',p:44,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Crescent Wave',u:'dark',t:'s',p:70,ra:'ranged',sh:'single',dl:'straight',fx:fxs(['exposed',.4]),pj:['crescent','#ce93d8','#ffffff']},
  {k:'s3',n:'Twin Eclipse',u:'dark',t:'p',p:62,ra:'melee',sh:'single',dl:'return',fx:fxs(['spedown',.35])},
  {k:'s4',n:'Spirit Pressure',u:'dark',kind:'sup',tgt:'self',heal:15,t:'s',p:0,ra:'ranged',sh:'single',dl:'',fx:fxs(['quicken',1],['inspire',1])},
  {k:'s5',n:'Black Moon Burst',u:'dark',t:'s',p:175,ra:'ranged',sh:'single',dl:'beam',fx:fxs(['vulnerable',.8]),pj:['crescent','#7e57c2','#e1bee7']},
  {k:'s6',n:'Final: Full Moon Release',u:'dark',t:'p',p:215,ra:'melee',sh:'single',dl:'chain',cond:'low',lim:'once',exh:1,fx:fxs(['brittle',1])}],
 form2:{name:'Raiden: White Moon',color:'#ffffff',desc:'His blade turns white. Speed and Sp. Atk surge. Trait: Moonlit.',mult:{atk:1.6,def:1,spa:2,spd:1.2,spe:2,hp:1.2},trait:'',
  names:['Moon Cut','White Wave','Twin Eclipse','Spirit Pressure','White Moon Burst','Final: Full Moon Release'],ui:['steel','dark','dark','dark','dark','dark']}},
{id:'p_yoruka',clash:1,tag:'You never saw me.',name:'Yoruka Shadowstep',role:'Night assassin',color:'#546e7a',types:['ghost','dark'],tstyle:'aura',
 desc:'An assassin who vanishes between strikes. Brutal on slow targets. Weak to Ghost, Dark and Fairy.',
 stats:{hp:55,atk:86,def:42,spa:40,spd:48,spe:100},base:{armR:{dr:-30}},pose:{s1:'slash',s2:'dash',s3:'slash',s4:'cast',s5:'dash',s6:'ult'},
 look:{build:'slim',hairStyle:'hoodlong',hair:'#263238',top:'#37474f',sleeve:'#263238',pants:'#1c2429',boots:'#101518',belt:'#ff5252',weapon:'dagger',metal:'#b0bec5',glove:'#101518',mask:'#263238',eye:'#ff5252',eyeGlow:'#ff1744',scarf:'#ff5252',aura:'#37474f',emblem:['diamond','#ff5252',22]},
 look2:{aura:'#ff1744',eyeGlow:'#ffffff',scarf:'#ffffff',metal:'#ff8a80'},
 moves:[
  {k:'s1',n:'Quiet Stab',u:'dark',t:'p',p:42,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Shadow Step',u:'ghost',t:'p',p:66,ra:'melee',sh:'single',dl:'',fx:fxs(['hinder',.4])},
  {k:'s3',n:'Needle Rain',u:'dark',t:'p',p:50,ra:'ranged',sh:'spray',dl:'straight',pj:['shard','#cfd8dc','#37474f']},
  {k:'s4',n:'Vanish',u:'ghost',kind:'sup',tgt:'self',heal:10,t:'s',p:0,ra:'ranged',sh:'single',dl:'',fx:fxs(['quicken',1],['lucky',1])},
  {k:'s5',n:'Thousand Cuts',u:'dark',t:'p',p:160,ra:'melee',sh:'single',dl:'chain',fx:fxs(['bleed',.8])},
  {k:'s6',n:'Final: Night Without End',u:'ghost',t:'p',p:220,ra:'melee',sh:'single',dl:'chain',cond:'low',lim:'once',exh:1,fx:fxs(['exposed',1])}],
 form2:{name:'Yoruka: Crimson Night',color:'#ff1744',desc:'Crimson eyes open. Speed and attack soar.',mult:{atk:2,def:1,spa:1,spd:1,spe:2.2,hp:1.2},trait:'',
  names:['Quiet Stab','Shadow Step','Needle Rain','Vanish','Thousand Cuts','Final: Night Without End'],ui:['dark','ghost','dark','ghost','dark','ghost']}},
{id:'p_kaede',clash:1,tag:'Bloom and fall.',name:'Kaede Hanafubuki',role:'Blossom swordswoman',color:'#f48fb1',types:['grass','ice'],tstyle:'aura',
 desc:'A blossom-blade duelist whose petals freeze and heal. Weak to Fire, Flying and Poison.',
 stats:{hp:70,atk:62,def:55,spa:82,spd:66,spe:70},base:{armR:{dr:-20}},pose:{s1:'slash',s2:'cast',s3:'cast',s4:'cast',s5:'ult',s6:'ult'},
 look:{build:'slim',hairStyle:'long',hair:'#f8bbd0',top:'#fce4ec',sleeve:'#f48fb1',pants:'#ad1457',boots:'#6a1b3a',belt:'#ffffff',weapon:'sword',metal:'#fce4ec',glove:'#f8bbd0',eye:'#c2185b',aura:'#f48fb1',cape:'#f06292',emblem:['heart','#ffffff',22],front:[['pt1','diamond',36,70,12,12,'#f8bbd0','head'],['pt2','diamond',210,96,10,10,'#ffffff','head']]},
 look2:{aura:'#b3e5fc',hair:'#e1f5fe',metal:'#b3e5fc',eye:'#0288d1',cape:'#4fc3f7'},
 moves:[
  {k:'s1',n:'Petal Cut',u:'grass',t:'p',p:40,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Blossom Gale',u:'grass',t:'s',p:60,ra:'ranged',sh:'cone',dl:'straight',fx:fxs(['leech',.4]),pj:['petal','#f8bbd0','#ec407a']},
  {k:'s3',n:'Frost Bloom',u:'ice',t:'s',p:64,ra:'ranged',sh:'single',dl:'homing',fx:fxs(['freeze',.2],['spedown',.5]),pj:['star','#e1f5fe','#4fc3f7']},
  {k:'s4',n:'Healing Petals',u:'grass',kind:'sup',tgt:'allies',heal:22,t:'s',p:0,ra:'ranged',sh:'single',dl:'',fx:fxs(['regen',1])},
  {k:'s5',n:'Thousand Petal Storm',u:'grass',t:'s',p:170,ra:'ranged',sh:'gaoe',dl:'beam',fx:fxs(['exposed',.7]),pj:['petal','#ffffff','#ec407a']},
  {k:'s6',n:'Final: Winter Cherry',u:'ice',t:'s',p:210,ra:'ranged',sh:'gaoe',dl:'beam',cond:'low',lim:'once',exh:1,fx:fxs(['freeze',.7])}],
 form2:{name:'Kaede: Frozen Bloom',color:'#4fc3f7',desc:'Her petals turn to ice. Sp. Atk and Sp. Def rise.',mult:{atk:1,def:1.2,spa:2.2,spd:1.8,spe:1.2,hp:1.2},trait:'',
  names:['Ice Cut','Frozen Gale','Frost Bloom','Healing Snow','Blizzard Storm','Final: Winter Cherry'],ui:['ice','ice','ice','ice','ice','ice']}},
{id:'p_ryuga',clash:1,tag:'Burn it all down!',name:'Ryuga Flameheart',role:'Soul Captain',color:'#ff5722',types:['fire','dragon'],tstyle:'aura',
 desc:'A legendary captain whose blazing blade melts armor. Huge power across the board. Weak to Water, Rock and Dragon.',
 stats:{hp:88,atk:92,def:64,spa:74,spd:60,spe:66},base:{armR:{dr:-24}},pose:{s1:'slash',s2:'slam',s3:'slash',s4:'cast',s5:'slam',s6:'ult'},
 look:{build:'bulky',hairStyle:'long',hair:'#b71c1c',top:'#fafafa',sleeve:'#ffffff',pants:'#37474f',boots:'#212121',belt:'#ff6f00',weapon:'sword',metal:'#ff7043',glove:'#212121',eye:'#ffab00',eyeGlow:'#ff6f00',aura:'#ff5722',cape:'#ffffff',pads:'#ff6f00',emblem:['hex','#ff6f00',30],crown:{t:'diamond',c:'#ffd54f'}},
 look2:{aura:'#ffea00',hair:'#ffea00',metal:'#ffea00',eyeGlow:'#ffffff',cape:'#ff6f00'},
 moves:[
  {k:'s1',n:'Ember Slash',u:'fire',t:'p',p:48,ra:'melee',sh:'single',dl:'',fx:fxs(['burn',.3])},
  {k:'s2',n:'Flame Wall',u:'fire',t:'p',p:72,ra:'melee',sh:'cone',dl:'',fx:fxs(['scorched',.5])},
  {k:'s3',n:'Dragon Fang',u:'dragon',t:'s',p:70,ra:'ranged',sh:'single',dl:'straight',fx:fxs(['exposed',.5]),pj:['rune','#ff6f00','#ffd54f']},
  {k:'s4',n:'Captain Roar',u:'fire',kind:'sup',tgt:'allies',heal:8,t:'s',p:0,ra:'ranged',sh:'single',dl:'',fx:fxs(['inspire',1],['atkup',1])},
  {k:'s5',n:'Inferno Dragon',u:'fire',t:'s',p:185,ra:'ranged',sh:'line',dl:'beam',fx:fxs(['burn',1],['vulnerable',.8]),pj:['flame','#ffab00','#d50000']},
  {k:'s6',n:'Final: Sunfall Blade',u:'fire',t:'p',p:240,ra:'melee',sh:'pbaoe',dl:'',cond:'low',lim:'once',exh:1,fx:fxs(['scorched',1],['brittle',1])}],
 form2:{name:'Ryuga: Solar Dragon',color:'#ffea00',desc:'Solar flames wrap his blade. Power and Sp. Atk double.',mult:{atk:2.2,def:1.3,spa:2.2,spd:1.3,spe:1.3,hp:1.3},trait:'',
  names:['Solar Slash','Solar Wall','Dragon Fang','Captain Roar','Solar Dragon','Final: Sunfall Blade'],ui:['fire','fire','dragon','fire','fire','fire']}},
{id:'p_vasto',clash:1,tag:'...',name:'Vasto the Hollow King',role:'Hollow monarch',color:'#eceff1',types:['dark','dragon'],tstyle:'aura',
 desc:'A masked monarch of the void. Giant stats, terrifying ultimates, and nothing to protect him from Fighting and Fairy.',
 stats:{hp:96,atk:80,def:60,spa:90,spd:62,spe:48},base:{armR:{dr:-24}},pose:{s1:'punch',s2:'cast',s3:'cast',s4:'cast',s5:'ult',s6:'ult'},
 look:{build:'bulky',hairStyle:'helm',hair:'#eceff1',top:'#212121',sleeve:'#37474f',pants:'#212121',boots:'#eceff1',belt:'#eceff1',weapon:'gauntlet',metal:'#eceff1',glove:'#eceff1',mask:'#fafafa',eye:'#ff1744',eyeGlow:'#ff1744',aura:'#880e4f',cape:'#1a1a1a',pads:'#eceff1',emblem:['hex','#ff1744',30],horns:'#eceff1'},
 look2:{aura:'#ff1744',eyeGlow:'#ffffff',mask:'#ffcdd2',metal:'#ff5252'},
 moves:[
  {k:'s1',n:'Void Claw',u:'dark',t:'p',p:48,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Hollow Bolt',u:'dark',t:'s',p:72,ra:'ranged',sh:'single',dl:'straight',fx:fxs(['dread',.4]),pj:['skull','#ff1744','#eceff1']},
  {k:'s3',n:'Abyss Roar',u:'dragon',t:'s',p:62,ra:'ranged',sh:'cone',dl:'straight',fx:fxs(['hinder',.4]),pj:['rune','#ff1744','#eceff1']},
  {k:'s4',n:'Void Shell',u:'dark',kind:'sup',tgt:'self',heal:18,t:'s',p:0,ra:'ranged',sh:'single',dl:'',fx:fxs(['ironclad',1],['barrier',1])},
  {k:'s5',n:'Cero Oscuras',u:'dark',t:'s',p:195,ra:'ranged',sh:'line',dl:'beam',fx:fxs(['vulnerable',1],['dread',.6]),pj:['orb','#ff1744','#000000']},
  {k:'s6',n:'Final: King of the Void',u:'dragon',t:'s',p:245,ra:'ranged',sh:'gaoe',dl:'beam',cond:'low',lim:'once',exh:1,fx:fxs(['brittle',1],['exposed',1])}],
 form2:{name:'Vasto: Unmasked',color:'#ff1744',desc:'The mask shatters. Sp. Atk triples.',mult:{atk:1.5,def:1.2,spa:3,spd:1.5,spe:1.4,hp:1.3},trait:'',
  names:['Void Claw','Hollow Bolt','Abyss Roar','Void Shell','Cero Oscuras','Final: King of the Void'],ui:['dark','dark','dragon','dark','dark','dragon']}},
];

PACKDEF.unshift(
{id:'red',tag:'Fires Up!',name:'Ryuken Crimson',role:'Brawler',color:'#ff3b30',types:['fire','fight'],tstyle:'fire',
 desc:'A hard-hitting brawler with a big health pool. Burns and breaks guards, then finishes with meteor fists. Weak to Water, Flying and Psychic.',
 stats:{hp:90,atk:78,def:62,spa:25,spd:40,spe:40},base:{armR:{dr:-22}},pose:{s1:'punch',s2:'punch',s3:'shoot',s4:'flurry',s5:'slam',s6:'ult'},
 look:{build:'bulky',hairStyle:'spiky',hair:'#c62828',top:'#e53935',sleeve:'#e53935',pants:'#3b0d0d',boots:'#1a0a0a',belt:'#ffb300',weapon:'gauntlet',metal:'#f1d3b8',glove:'#ffffff',scarf:'#ffffff',emblem:['hex','#ffd54f',32],eye:'#ffeb3b'},
 look2:{hair:'#ff1744',aura:'#ff0a0a',top:'#b71c1c',sleeve:'#b71c1c',eyeGlow:'#ffffff',emblem:['hex','#ffffff',38],metal:'#ff8a65',glove:'#ffcdd2',horns:'#ff6d00',front:[['vein1','capsule',100,150,4,38,'#ffcdd2','torso',{r:20,sw:0}],['vein2','capsule',156,152,4,38,'#ffcdd2','torso',{r:-20,sw:0}]]},
 moves:[
  {k:'s1',n:'Iron Fist',u:'fight',t:'p',p:45,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Flame Knuckle',u:'fire',t:'p',p:80,ra:'melee',sh:'pb',dl:'',fx:fxs(['burn',.4])},
  {k:'s3',n:'Shockwave Punch',u:'fight',t:'p',p:60,ra:'ranged',sh:'cone',dl:'hitscan',fx:fxs(['defdown',.3],['vulnerable',.2])},
  {k:'s4',n:'Meteor Barrage',u:'rock',t:'p',p:55,ra:'ranged',sh:'spray',dl:'arc',fx:fxs(['defdown',.2]),pj:['star','#8d6e63','#4e342e']},
  {k:'s5',n:'Crimson Meteor Fist',u:'fire',t:'p',p:180,ra:'melee',sh:'single',dl:'',fx:fxs(['bleed',.5],['rage',1],['bloodlust',1])},
  {k:'s6',n:'Last Inferno Crash',u:'dragon',t:'p',p:230,ra:'melee',sh:'pbaoe',dl:'',cond:'low',lim:'once',exh:1,fx:fxs(['curse',1],['burn',1])}],
 form2:{name:'Ryuken: Berserk Rage',color:'#ff0a0a',desc:'Red aura, glowing eyes and bulging veins. Attack and speed soar, but his body is frail. Trait: Berserker Blood (more damage, heals on hit).',mult:{atk:3.5,def:1,spa:1,spd:1,spe:3,hp:.75},trait:'tr_berserk',
  names:['Berserk Fist','Blood Knuckle','Rage Wave','Rage Barrage','Apocalypse Fist','Final: Ragnarok Crash'],ui:['dragon','dark','fight','rock','dragon','dark'],
  mv:{1:{p:100,fx:fxs(['burn',.7],['bleed',.4])},2:{fx:fxs(['defdown',.6],['vulnerable',.4])},4:{p:210,fx:fxs(['bleed',.8],['rage',1],['bloodlust',1])},5:{p:260}}}},
{id:'blue',tag:'Casts a Spell!',name:'Kaito Azure',role:'Magic caster',color:'#0a84ff',types:['water','psychic'],tstyle:'sparkle',
 desc:'A glass-cannon mage. Soaks foes with water, then zaps or freezes them for reaction damage. Weak to Grass, Electric, Bug, Ghost and Dark.',
 stats:{hp:50,atk:25,def:30,spa:95,spd:50,spe:85},base:{armR:{dr:-8}},pose:{s1:'punch',s2:'cast',s3:'cast',s4:'shoot',s5:'ult',s6:'ult'},
 look:{hairStyle:'hoodlong',hair:'#1e4d9b',top:'#2a74d9',dress:1,sleeve:'#2a74d9',pants:'#173d7a',boots:'#0d2a57',belt:'#ffd54f',weapon:'staff',orb:'#7fe0ff',rod:'#8b5a2b',crown:{t:'diamond',c:'#ffd54f'},emblem:['star','#ffd54f',24],eye:'#0d2a57'},
 look2:{hair:'#ffffff',top:'#ffffff',sleeve:'#e6f4ff',aura:'#cfe8ff',eyeGlow:'#ffffff',orb:'#ffffff',halo:'#ffd54f',back:[['o1','ellipse',34,100,22,22,'#ff6d00','torso',{o:.95}],['o2','ellipse',222,100,22,22,'#29b6f6','torso',{o:.95}],['o3','ellipse',34,170,22,22,'#8d6e63','torso',{o:.95}],['o4','ellipse',222,170,22,22,'#e0f7fa','torso',{o:.95}]]},
 moves:[
  {k:'s1',n:'Psi Staff',u:'psychic',t:'s',p:45,ra:'melee',sh:'single',dl:''},
  {k:'s2',n:'Tidal Orb',u:'water',t:'s',p:60,ra:'ranged',sh:'single',dl:'homing',fx:fxs(['wet',.8]),pj:['orb','#4da3ff','#e0f7fa']},
  {k:'s3',n:'Elemental Barrage',u:'electric',t:'s',p:65,ra:'ranged',sh:'cone',dl:'straight',fx:fxs(['spedown',.35],['paralysis',.2]),pj:['bolt','#ffd60a']},
  {k:'s4',n:'Frost Lance',u:'ice',t:'s',p:85,ra:'ranged',sh:'line',dl:'pierce',fx:fxs(['freeze',.25]),pj:['shard','#8fe3ff','#ffffff']},
  {k:'s5',n:'Cataclysm Spell',u:'water',t:'s',p:170,ra:'global',sh:'gaoe',dl:'beam',fx:fxs(['freeze',.35],['spaup',1],['wet',1])},
  {k:'s6',n:'Genesis Beam',u:'dragon',t:'s',p:220,ra:'ranged',sh:'line',dl:'beam',cond:'low',lim:'once',exh:1,fx:fxs(['seal',1],['disrupt',1])}],
 form2:{name:'Kaito: Elemental Ascension',color:'#cfe8ff',desc:'White robes and four elemental orbs circle him. Special attack and defenses triple, but he slows down. Trait: Arcane Insight (energy and special power).',mult:{atk:1,def:2,spa:3.5,spd:3,spe:.75,hp:1.25},trait:'tr_sage',
  names:['Void Strike','Nova Bolt','Elemental Storm','Absolute Zero','Cataclysm Prime','Final: Genesis Nova'],ui:['psychic','ghost','water','ice','electric','dragon'],
  mv:{1:{p:85,fx:fxs(['wet',1],['disrupt',.5])},2:{p:90,fx:fxs(['paralysis',.4],['spedown',.5])},3:{p:115,fx:fxs(['freeze',.5])},4:{p:230,fx:fxs(['freeze',.6],['spaup',1],['aegis',1])}}}}
);
/* ---------- builders ---------- */
const pkModel=(d,f)=>d.skinOf&&typeof skinModel=='function'?skinModel(d,f):typeof MODELS!='undefined'&&MODELS[d.id]?MODELS[d.id](f):human(f==2?{...d.look,...d.look2}:d.look);
const PKSLOTS=['stance','s1','s2','s3','s4','s5','s6','transform','hit','death','win','dodge','block','counter'];
const pkPose=(d,slot)=>slot=='stance'?(d.idle&&AN[d.idle]?d.idle:'idle'):d.pose[slot]||({transform:'transform',hit:'hit',death:'death',win:'win',dodge:'dodge',block:'block',counter:'counter'})[slot
];
function packBase(d){const c={id:d.id,tag:d.tag,name:d.name,role:d.role,color:d.color,desc:d.desc,types:d.types,stats:d.stats,moves:d.moves.map(m=>({...m})),form2:{...d.form2},custom:true,pack:true,clash:d.clash||0,cls:d.cls||'',sub:d.sub||'',skinOf:d.skinOf||'',gacha:d.gacha||'',v:3,
  sprites:{},sprites2:{},anim:{},scales:{},scale:d.size||1,flip:0,tstyle:d.tstyle||'aura',tvs:1.2,sfx:{},_def:d,_m:[null,pkModel(d,1),pkModel(d,2)]};
 c.sprites.stance=pkRender(c._m[1],d.base||{});c.sprites2.stance=pkRender(c._m[2],d.base||{});return c}
let _pack=null;
async function packChars(){if(!_pack)_pack=PACKDEF.map(packBase);return _pack}
function packFull(c){if(c._full)return c;const d=c._def,cache={};
 [1,2].forEach(f=>{const S=f==1?c.sprites:c.sprites2,pre=f==1?'':'f2_';
  PKSLOTS.forEach(slot=>{if(f==2&&slot=='transform')return;const name=pkPose(d,slot),T=AN[name];if(!T)return;const ck=f+name;
   const TW=pkTween(T,name=='transform'||name=='death'||name=='hit'),frames=cache[ck]||(cache[ck]=TW.f.map(D=>pkRender(c._m[f],pkMerge(d.base||{},D))));
   S[slot]=frames[0];if(frames.length>1)c.anim[pre+slot]={f:frames,fps:TW.fps,mode:T.mode,h:[...TW.h],ls:1}})});
 /* projectiles + transformation VFX */
 c.moves.forEach((m,i)=>{if(m.pj){const a=pkArtAnim(m.pj[0],m.pj[1],m.pj[2],64,14);m.proj=a.f[0];c.anim['proj_'+i]=a;m.pjs=m.pjs||1}});
 const v=pkArtAnim('burst',c.color,'#ffffff',128,10);c.tvfx=v.f[0];c.anim.tvfx=v;
 c._full=true;return c}
