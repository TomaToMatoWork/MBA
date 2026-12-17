/* ===== Hand-built fighter models (layers on a skeleton). Designed in a 272x256 grid, shifted into a bigger window so nothing is cut off. ===== */
const OX=52,OY=88;
const _h=h=>{if(h.length==4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))};
const _t=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const dk=(c,f)=>_t(_h(c).map(v=>v*(1-f))),lt=(c,f)=>_t(_h(c).map(v=>v+(255-v)*f));
const PB2={slim:{tw:76,aw:21,lw:28,hw:62,ax:46},normal:{tw:92,aw:26,lw:34,hw:66,ax:56},bulky:{tw:124,aw:40,lw:48,hw:58,ax:82},huge:{tw:146,aw:50,lw:56,hw:50,ax:96}};
function mdl(o){const SK=window._SKIN;if(SK&&typeof skinPatch=='function')o=skinPatch(o,SK);const L=[],b=PB2[o.build||'normal'],tw=b.tw,sk=o.skin||'#f1c9a0',slv=o.sleeve||o.top,xl=128-b.ax,xr=128+b.ax;
 const add=(n,t,x,y,w,h,c,p,m)=>{m=m||{};const lum=c.length>7?0:(_h(c)[0]+_h(c)[1]+_h(c)[2])/3,flat=c.length>7||m.g===0,pv=m.pv?[m.pv[0]+OX,m.pv[1]+OY]:undefined;
  const l=mkL(t,{x:x+OX,y:y+OY,w,h,c,c2:flat?c:dk(c,lum>195?.1:.28),g:flat?0:1,s:c.length>7?'#000':dk(c,.62),sw:c.length>7?0:3,...m});if(pv)l.pv=pv;l.n=n;if(p)l.p=p;L.push(l);return l};
 const K={add,b,L,o,sk,slv,xl,xr,tw};
 if(o.pre)o.pre(K);
 /* back arm, legs */
 add('armL','capsule',xl,142,b.aw,94,slv,'torso',{pv:[xl+4,100],r:3});
 if(o.armDetail)o.armDetail(K,'L');
 add('handL','ellipse',xl,192,b.aw-2,b.aw-2,o.glove||sk,'armL');
 for(const sd of[-1,1]){const n=sd<0?'L':'R',lx=128+sd*(b.lw/2+3);
  if(o.legFn)o.legFn(K,sd,n,lx);else{add('leg'+n,'capsule',lx,206,b.lw,90,o.pants,null,{pv:[lx,168]});add('knee'+n,'ellipse',lx+sd*2,208,b.lw*.55,16,lt(o.pants,.18),'leg'+n,{g:0,sw:0,o:.6});
   add('boot'+n,'round',lx+sd*2,240,b.lw+12,24,o.boots||'#222','leg'+n);add('sole'+n,'rect',lx+sd*2,251,b.lw+12,5,dk(o.boots||'#222222',.5),'leg'+n,{sw:0,g:0})}}
 /* torso */
 if(o.dress)add('torso','trap',128,152,tw+34,132,o.top,null,{pv:[128,176]});else add('torso','round',128,138,tw,102,o.top,null,{pv:[128,176]});
 add('torsoS','capsule',128+tw*.3,140,tw*.3,92,dk(o.top,.3),'torso',{sw:0,g:0,o:.45});
 add('torsoH','capsule',128-tw*.3,128,tw*.14,56,lt(o.top,.4),'torso',{sw:0,g:0,o:.4});
 if(!o.dress&&!o.noBelt)add('belt','rect',128,184,tw,10,o.belt||'#c9a227','torso');
 if(o.torso)o.torso(K);
 add('neck','rect',128,96,22,22,dk(sk,.12),'torso',{sw:0,g:0});
 if(o.mid)o.mid(K);
 /* head */
 if(o.headBack)o.headBack(K);
 add('head','ellipse',128,66,b.hw,o.hh||72,sk,'torso',{pv:[128,102]});
 add('headS','ellipse',128+b.hw*.16,72,b.hw*.7,(o.hh||72)*.72,dk(sk,.12),'head',{sw:0,g:0,o:.45});
 if(!o.noEars)for(const sd of[-1,1])add('ear'+sd,'ellipse',128+sd*b.hw*.5,68,10,16,dk(sk,.06),'head',{g:0,sw:2});
 face(K,o.face||{});
 if(o.hd)o.hd(K);
 /* front arm + weapon */
 add('armR','capsule',xr,142,b.aw,94,slv,'torso',{pv:[xr-4,100],r:-3});
 if(o.armDetail)o.armDetail(K,'R');
 add('handR','ellipse',xr,192,b.aw-2,b.aw-2,o.glove||sk,'armR');
 if(o.weapon)o.weapon(K,xr,192);
 if(o.post)o.post(K);
 return SK&&typeof skinFin=='function'?skinFin(L,SK):L}
function face(K,f){const{add,b}=K,hw=b.hw,ec=f.eye||'#2a2a40',gl=f.glow;
 const eyes=f.eyes||'round';
 for(const sd of[-1,1]){const ex=128+sd*hw*.2,ey=70;
  if(eyes=='round'){add('eyeW'+sd,'ellipse',ex,ey,14,17,'#ffffff','head',{g:0,sw:1.5});add('eyeI'+sd,'ellipse',ex+sd*-.5,ey+1,9,12,gl||ec,'head',{g:0,sw:0});add('eyeP'+sd,'ellipse',ex,ey+1,4.5,7,'#080810','head',{g:0,sw:0});add('eyeH'+sd,'ellipse',ex-2,ey-3,3.6,3.6,'#ffffff','head',{g:0,sw:0})}
  else if(eyes=='sharp'){add('eyeW'+sd,'diamond',ex,ey,18,11,gl||'#ffffff','head',{g:0,sw:1.5,r:sd*-12});add('eyeP'+sd,'ellipse',ex,ey,5,9,gl?'#ffffff':'#101018','head',{g:0,sw:0})}
  else if(eyes=='glow'){add('eyeW'+sd,'diamond',ex,ey,18,10,gl||'#ff3030','head',{g:0,sw:1.5,r:sd*-10});add('eyeH'+sd,'ellipse',ex,ey,7,4,'#ffffff','head',{g:0,sw:0})}
  else if(eyes=='slit'){add('eyeW'+sd,'ellipse',ex,ey,15,13,gl||'#ffd600','head',{g:0,sw:1.5});add('eyeP'+sd,'rect',ex,ey,3,12,'#101018','head',{g:0,sw:0})}
  else if(eyes=='calm'){add('eyeW'+sd,'capsule',ex,ey+2,16,5,'#101018','head',{g:0,sw:0});add('eyeH'+sd,'ellipse',ex+sd*-2,ey+1,3,2,gl||'#ffffff','head',{g:0,sw:0})}
  if(f.brow!==false&&eyes!='calm')add('brow'+sd,'rect',ex,ey-14,17,4,f.browC||'#2a1a10','head',{g:0,sw:0,r:sd*(f.browR==null?-10:f.browR)})}
 if(f.nose!==false)add('nose','ellipse',128,81,6,5,dk(K.sk,.2),'head',{g:0,sw:0,o:.7});
 const mo=f.mouth||'smile';
 if(mo=='smile')add('mouth','capsule',128,90,15,4,'#7a2a30','head',{g:0,sw:0,r:0});
 else if(mo=='grim')add('mouth','rect',128,91,16,3.5,'#3a1a1a','head',{g:0,sw:0});
 else if(mo=='fang'){add('mouth','rect',128,91,18,4,'#3a1a1a','head',{g:0,sw:0});for(const sd of[-1,1])add('fang'+sd,'tri',128+sd*6,95,5,7,'#ffffff','head',{g:0,sw:0,fy:1})}
 else if(mo=='open'){add('mouth','ellipse',128,91,13,9,'#5a1a22','head',{g:0,sw:0})}
 if(f.blush)for(const sd of[-1,1])add('bl'+sd,'ellipse',128+sd*hw*.31,82,12,7,'#ff8fa0','head',{g:0,sw:0,o:.45});
 if(f.scar)add('scar','rect',128-hw*.26,70,3,26,'#b03030','head',{g:0,sw:0,r:20});
}
/* ---------- helpers for hair / back items ---------- */
const spikes=(K,n0,pts,c,p)=>pts.forEach(([x,y,w,h,r],i)=>K.add(n0+i,'tri',x,y,w,h,c,p||'head',{r}));
const flames=(K,list,c,c2,p)=>list.forEach(([x,y,w,h,r],i)=>K.add('fl'+i+'_'+x,'flame',x,y,w,h,c,p||'torso',{g:1,c2:c2||dk(c,.3),o:.8,r:r||0,sw:0}));
const MODELS={};
/* ===== Ryuken Crimson: bare-chested flame brawler ===== */
MODELS.red=f=>{const F=f==2,skin='#d9a273',hair=F?'#ff2b3d':'#c62828',acc=F?'#ff6d00':'#e53935';
 return mdl({build:'bulky',skin,top:skin,sleeve:skin,pants:'#2b1b22',boots:'#3b2a2a',belt:acc,glove:F?'#ffcdd2':'#f4f1e8',noEars:false,
  face:{eyes:F?'glow':'sharp',glow:F?'#ffffff':null,mouth:F?'fang':'grim',scar:1,browC:'#5a1010',browR:-18},
  pre:K=>{if(F){flames(K,[[60,150,90,150,-12],[196,150,90,150,12],[128,120,110,190,0],[30,190,60,100,-25],[226,190,60,100,25]],'#ff3d00','#ffd54f');K.add('aura','ellipse',128,150,250,270,'#ff1744',  'torso',{g:1,c2:'#ff174400',o:.35,sw:0})}},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;[158,172,186].forEach((y,i)=>K.add('wr'+s+i,'rect',x,y,K.b.aw+3,8,'#f4f1e8','arm'+s,{g:0,sw:2,r:i%2?3:-3}));K.add('tat'+s,'flame',x,122,14,28,F?'#ffeb3b':'#e53935','arm'+s,{g:0,sw:0,o:.9})},
  torso:K=>{K.add('pecs','capsule',128,116,100,5,dk(skin,.35),'torso',{g:0,sw:0,o:.6});[142,158,174].forEach((y,i)=>K.add('ab'+i,'capsule',128,y,34,4,dk(skin,.3),'torso',{g:0,sw:0,o:.5}));K.add('abv','capsule',128,150,4,44,dk(skin,.3),'torso',{g:0,sw:0,o:.5});
   for(const sd of[-1,1])K.add('vest'+sd,'round',128+sd*54,142,34,104,F?'#7a0f16':'#d32f2f','torso',{r:sd*-3});
   K.add('sash','rect',128,188,K.tw,14,acc,'torso',{g:0});K.add('sashT1','rect',158,206,12,36,acc,'torso',{g:0,r:8});K.add('sashT2','rect',146,208,12,30,dk(acc,.2),'torso',{g:0,r:-6});
   if(F)for(let i=0;i<5;i++)K.add('vein'+i,'capsule',128+(i%2?30:-30),128+i*14,3,22,'#ffcdd2','torso',{g:0,sw:0,o:.7,r:i%2?25:-25})},
  headBack:K=>{K.add('bandT1','capsule',166,52,14,60,'#f4f1e8','head',{pv:[128,102],r:-62,g:0});K.add('bandT2','capsule',172,70,12,50,'#d8d4c8','head',{pv:[128,102],r:-84,g:0})},
  hd:K=>{K.add('hairB','round',128,42,K.b.hw+8,34,hair,'head');spikes(K,'sp',[[96,32,26,50,-40],[112,20,26,60,-18],[130,14,28,68,0],[148,20,26,60,18],[162,32,26,50,40],[84,50,20,40,-62]],hair);
   K.add('band','rect',128,52,K.b.hw+4,11,'#f4f1e8','head',{g:0,sw:2});K.add('bandE','ellipse',128,52,13,13,acc,'head',{g:0,sw:1.5});
   for(const sd of[-1,1])K.add('side'+sd,'tri',128+sd*(K.b.hw/2+2),72,10,30,hair,'head',{r:sd*-8,fy:1,g:0})}})};
/* ===== Kaito Azure: wizard in a long robe ===== */
MODELS.blue=f=>{const F=f==2,rob=F?'#f4f8ff':'#2a74d9',trim=F?'#ffd54f':'#ffd54f',hat=F?'#ffffff':'#1f5fc2';
 return mdl({build:'normal',top:rob,sleeve:rob,pants:dk(rob,.12),boots:'#3a2a1a',belt:trim,dress:1,noBelt:1,glove:'#f1c9a0',
  face:{eyes:'round',eye:F?'#4da3ff':'#1a3a8a',mouth:'smile',blush:1,browC:'#3a2a1a'},
  legFn:(K,sd,n,lx)=>K.add('leg'+n,'trap',128+sd*17,216,78,130,dk(rob,.1),null,{pv:[128+sd*17,168]}),
  pre:K=>{K.add('cape','trap',128,168,K.tw+70,170,F?'#cfe8ff':'#173d7a','torso',{pv:[128,100],o:1});
   if(F){const oc=['#ff6d00','#29b6f6','#8d6e63','#e0f7fa'];[[28,96],[228,96],[28,176],[228,176]].forEach(([x,y],i)=>{K.add('og'+i,'ellipse',x,y,44,44,oc[i],'torso',{g:1,c2:oc[i]+'00',o:.5,sw:0});K.add('or'+i,'ellipse',x,y,22,22,oc[i],'torso',{c2:'#ffffff'})});K.add('aura','ellipse',128,150,250,270,'#cfe8ff','torso',{g:1,c2:'#cfe8ff00',o:.4,sw:0})}},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('slv'+s,'trap',x,170,K.b.aw+22,48,dk(rob,.08),'arm'+s,{fy:1});K.add('cuf'+s,'rect',x,186,K.b.aw+24,7,trim,'arm'+s,{g:0,sw:2})},
  torso:K=>{K.add('collar','trap',128,104,50,26,trim,'torso',{fy:1,g:0});K.add('sashK','rect',128,176,K.tw+30,12,trim,'torso',{g:0});K.add('gem','diamond',128,176,16,22,F?'#4da3ff':'#7fe0ff','torso',{c2:'#ffffff'});
   [-1,1].forEach(sd=>K.add('stripe'+sd,'rect',128+sd*20,214,4,70,trim,'torso',{g:0,sw:0,o:.8}));K.add('hem','rect',128,236,K.tw+44,8,trim,'torso',{g:0,sw:0,o:.9});
   K.add('book','round',58,168,26,34,'#7a3a1a','torso',{r:-14});K.add('bookP','rect',58,168,18,26,'#f4e9c8','torso',{g:0,sw:0,r:-14})},
  hd:K=>{K.add('hairF','round',128,46,K.b.hw+6,26,F?'#ffffff':'#1e4d9b','head');
   for(const sd of[-1,1])K.add('lock'+sd,'capsule',128+sd*(K.b.hw/2+4),78,12,40,F?'#ffffff':'#1e4d9b','head',{r:sd*6});
   K.add('glassL','ellipse',128-K.b.hw*.2,70,22,22,'#ffffff22','head',{s:'#c9a227',sw:3,g:0});K.add('glassR','ellipse',128+K.b.hw*.2,70,22,22,'#ffffff22','head',{s:'#c9a227',sw:3,g:0});K.add('glassB','rect',128,70,6,3,'#c9a227','head',{g:0,sw:0});
   K.add('brim','ellipse',128,38,K.b.hw+60,26,hat,'head');K.add('hatC','tri',130,-14,K.b.hw+6,96,hat,'head',{r:6});K.add('hatB','rect',128,36,K.b.hw+10,10,trim,'head',{g:0,sw:2});
   K.add('hatS','star',132,-8,22,22,F?'#4da3ff':trim,'head',{g:0});if(F)K.add('halo','ellipse',128,-44,80,20,'#ffd54f00','head',{s:'#ffd54f',sw:5,g:0})},
  weapon:(K,x,y)=>{K.add('rod','capsule',x+4,y-34,9,176,'#7a4a1a','armR');K.add('ring','ellipse',x+4,y-122,40,40,'#ffd54f00','armR',{s:'#ffd54f',sw:5,g:0});K.add('orbg','ellipse',x+4,y-122,60,60,F?'#ffffff':'#7fe0ff','armR',{g:1,c2:(F?'#ffffff':'#7fe0ff')+'00',o:.6,sw:0});K.add('orb','ellipse',x+4,y-122,24,24,F?'#ffffff':'#4da3ff','armR',{c2:'#e0f7ff'})}})};
/* ===== Sora Voltaic: lightning samurai ===== */
MODELS.p_sora=f=>{const F=f==2,hair=F?'#fffbd0':'#ffd93d',hao=F?'#fff3a0':'#1f3a8a',zig=F?'#ffffff':'#ffd60a';
 return mdl({build:'slim',top:'#f4f1e8',sleeve:hao,pants:F?'#b9c4ff':'#3a4670',boots:'#2a2a3a',belt:'#d32f2f',glove:'#2a2a3a',
  face:{eyes:F?'glow':'sharp',glow:F?'#ffffff':null,mouth:'smile',browC:'#8a6a00',browR:-14},
  pre:K=>{if(F){K.add('aura','ellipse',128,150,250,270,'#ffe45c','torso',{g:1,c2:'#ffe45c00',o:.5,sw:0});[[40,120,22,90,20],[216,110,22,90,-20],[28,200,18,70,-30],[228,196,18,70,30],[128,20,20,70,0]].forEach(([x,y,w,h,r],i)=>K.add('bolt'+i,'bolt',x,y,w,h,'#fff176','torso',{g:0,sw:0,o:.95,r}))}
   K.add('ponyT','capsule',176,36,16,80,hair,'head',{pv:[128,102],r:-35,g:1});},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('hs'+s,'trap',x,172,K.b.aw+18,52,hao,'arm'+s,{fy:1});K.add('hz'+s,'bolt',x,168,10,28,zig,'arm'+s,{g:0,sw:0});K.add('gd'+s,'rect',x,186,K.b.aw+3,16,'#3a3a4a','arm'+s,{g:0})},
  torso:K=>{K.add('under','trap',128,128,52,60,'#f4f1e8','torso',{g:0,sw:2});for(const sd of[-1,1]){K.add('lap'+sd,'trap',128+sd*32,146,28,96,hao,'torso',{r:sd*5});K.add('lz'+sd,'bolt',128+sd*34,158,14,40,zig,'torso',{g:0,sw:0})}
   K.add('obi','rect',128,184,K.tw+4,16,'#d32f2f','torso',{g:0});K.add('obiK','round',128,186,16,18,'#ffb300','torso',{g:0});K.add('saya','capsule',184,196,10,92,'#1a1a28','torso',{r:-62,pv:[128,176],g:0});K.add('sayaC','rect',150,178,12,8,'#ffd60a','torso',{g:0,sw:1,r:-62});
   K.add('hak','trap',128,224,K.tw+40,62,F?'#b9c4ff':'#3a4670','torso');},
  mid:K=>K.add('scarf','capsule',128,104,K.tw-4,15,'#d32f2f','torso'),
  hd:K=>{K.add('hairB','round',128,42,K.b.hw+10,34,hair,'head');spikes(K,'sp',[[98,30,24,54,-34],[114,18,24,62,-12],[132,14,26,66,6],[150,22,24,58,22],[164,36,22,46,40],[88,52,18,38,-58]],hair);K.add('hb','rect',128,52,K.b.hw+6,10,'#d32f2f','head',{g:0,sw:2});
   for(const sd of[-1,1])K.add('bang'+sd,'tri',128+sd*14,66,12,28,hair,'head',{r:sd*8,fy:1,g:0})},
  weapon:(K,x,y)=>{K.add('grip','rect',x+2,y+4,8,24,'#2a2a3a','armR',{g:0});K.add('guard','ellipse',x+2,y+18,32,8,'#ffd60a','armR',{g:0});K.add('blade','capsule',x+2,y+18+44,10,92,F?'#ffffff':'#e6f3ff','armR',{c2:F?'#fff59d':'#9ac8ff'});K.add('bladeG','rect',x+2,y+60,3,84,'#ffffff','armR',{g:0,sw:0,o:.8});if(F)K.add('bladeGl','capsule',x+2,y+62,26,110,'#fff176','armR',{g:1,c2:'#fff17600',o:.5,sw:0})}})};
/* ===== Mira Verdant: forest dryad ===== */
MODELS.p_mira=f=>{const F=f==2,hair=F?'#c8ff9a':'#2e9e44',dr=F?'#fff8f0':'#5fb04a',pet=F?'#ffb3e6':'#ff8fd0';
 return mdl({build:'slim',skin:F?'#e8f5d0':'#efc9a4',top:F?'#ffffff':'#7b4a2a',sleeve:'#efc9a4',pants:dr,boots:'#6b4a2a',dress:1,noBelt:1,glove:'#efc9a4',
  face:{eyes:'round',eye:F?'#ff4fa8':'#1b7a34',mouth:'smile',blush:1,browC:'#1b5e20'},
  legFn:(K,sd,n,lx)=>{K.add('leg'+n,'trap',128+sd*14,214,66,120,dr,null,{pv:[128+sd*14,168]});for(let i=0;i<3;i++)K.add('lf'+n+i,'leaf',128+sd*(10+i*12),262-i*2,20,52,i%2?lt(dr,.2):dk(dr,.1),'leg'+n,{fy:1,r:sd*(i*10-8)})},
  pre:K=>{if(F){K.add('aura','ellipse',128,150,250,270,'#b8ff9a','torso',{g:1,c2:'#b8ff9a00',o:.45,sw:0});for(let i=0;i<3;i++)for(const sd of[-1,1])K.add('pw'+sd+i,'leaf',128+sd*(70+i*22),90+i*40,34,110-i*10,i%2?pet:'#7bd957','torso',{pv:[128+sd*30,110],r:sd*(40+i*14),o:.92})}
   else for(const sd of[-1,1])K.add('lw'+sd,'leaf',128+sd*76,112,26,86,'#9ae07a','torso',{pv:[128+sd*28,110],r:sd*40,o:.7})},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;for(let i=0;i<3;i++)K.add('vn'+s+i,'capsule',x+(i%2?3:-3),130+i*22,5,34,'#3fa84a','arm'+s,{g:0,r:i%2?25:-25,sw:1.5});K.add('lf'+s,'leaf',x,112,16,30,'#7bd957','arm'+s,{g:0})},
  torso:K=>{K.add('bod','round',128,134,62,56,'#7b4a2a','torso');for(let i=0;i<5;i++)K.add('sk'+i,'leaf',128+(i-2)*20,206,30,64,i%2?lt(dr,.15):dr,'torso',{fy:1,r:(i-2)*6});K.add('sash','rect',128,176,66,8,'#ff8fd0','torso',{g:0});K.add('fl','star',128,134,18,18,pet,'torso',{g:0})},
  headBack:K=>{K.add('hairB','ellipse',128,102,K.b.hw+20,144,hair,'head',{pv:[128,102]});for(let i=0;i<3;i++)K.add('tipB'+i,'leaf',100+i*28,176,22,40,dk(hair,.1),'head',{fy:1,pv:[128,102]})},
  hd:K=>{K.add('hairF','round',128,42,K.b.hw+10,36,hair,'head');for(const sd of[-1,1])K.add('lock'+sd,'capsule',128+sd*(K.b.hw/2+3),88,13,70,hair,'head',{r:sd*4});
   for(let i=0;i<5;i++)K.add('fw'+i,'hex',90+i*19,28+(i%2?6:0),18,18,i%2?pet:'#fff3a8','head',{g:0,sw:2});K.add('crn','capsule',128,34,K.b.hw+8,7,'#4caf50','head',{g:0,sw:1})},
  weapon:(K,x,y)=>{K.add('rod','capsule',x+16,y-34,10,170,'#6b4a2a','armR');K.add('rodV','capsule',x+18,y-30,4,160,'#3fa84a','armR',{g:0,sw:0,r:2});for(let i=0;i<6;i++)K.add('pt'+i,'leaf',x+16+Math.cos(i*1.05)*26,y-118+Math.sin(i*1.05)*26,22,32,pet,'armR',{r:i*60+90,g:0});K.add('ctr','ellipse',x+16,y-118,18,18,'#ffeb3b','armR');}})};
/* ===== Zeke Umbra: shadow assassin ===== */
MODELS.p_zeke=f=>{const F=f==2,dkc=F?'#1a0830':'#2a1538',acc=F?'#ff1744':'#8e44ad';
 return mdl({build:'slim',skin:dkc,top:F?'#150a24':'#3b2057',sleeve:F?'#150a24':'#3b2057',pants:'#1c1028',boots:'#0e0814',belt:'#555',glove:'#1c1028',noEars:true,noBelt:1,
  face:{eyes:'glow',glow:F?'#ff1744':'#ff5252',mouth:'grim',nose:false,brow:false},
  pre:K=>{if(F){K.add('aura','ellipse',128,150,250,270,'#6a1b9a','torso',{g:1,c2:'#6a1b9a00',o:.55,sw:0});flames(K,[[46,170,50,110,-20],[210,170,50,110,20],[30,110,40,80,-30],[226,110,40,80,30]],'#7c1fd1','#1a0830')}
   K.add('cape','trap',128,176,K.tw+40,150,dkc,'torso',{pv:[128,100]});for(let i=0;i<2;i++)K.add('st'+i,'capsule',176+i*8,150+i*30,16,110,i?'#8e1a2a':'#b2102f','torso',{pv:[140,106],r:-28-i*12,g:1})},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('gd'+s,'round',x,168,K.b.aw+5,34,'#6a6a7a','arm'+s);[158,168,178].forEach((y,i)=>K.add('rv'+s+i,'ellipse',x,y,3,3,'#cfd8dc','arm'+s,{g:0,sw:0}))},
  torso:K=>{K.add('wrap','rect',128,150,K.tw,16,acc,'torso',{g:0,r:-8});K.add('wrap2','rect',128,176,K.tw,10,dk(acc,.3),'torso',{g:0,r:6});K.add('bandol','capsule',128,140,18,104,'#4a3a2a','torso',{r:34,g:0});for(let i=0;i<4;i++)K.add('kn'+i,'tri',104+i*14,126+i*18,7,16,'#cfd8dc','torso',{g:0,sw:1,r:34,fy:1})},
  mid:K=>K.add('mask2','round',128,104,K.tw-10,18,dkc,'torso'),
  headBack:K=>K.add('hoodB','ellipse',128,72,K.b.hw+36,104,dkc,'head',{pv:[128,102]}),
  hd:K=>{K.add('maskF','round',128,95,K.b.hw-4,26,dk(dkc,.2),'head');K.add('hoodT','round',128,40,K.b.hw+26,40,dkc,'head');K.add('hoodS','tri',128,16,50,50,dkc,'head',{r:0});
   K.add('rim','capsule',128,52,K.b.hw+6,5,acc,'head',{g:0,sw:0});if(F)for(const sd of[-1,1])K.add('hn'+sd,'tri',128+sd*28,22,16,56,'#ff1744','head',{r:sd*24})},
  weapon:(K,x,y)=>{K.add('grip','rect',x,y+6,8,22,'#222','armR',{g:0});K.add('guard','rect',x,y+18,26,6,acc,'armR',{g:0});K.add('blade','capsule',x,y+50,11,56,F?'#ff6b81':'#d1c4ff','armR',{c2:F?'#ff1744':'#7e57c2'});
   K.add('daggerL','capsule',K.xl,236,10,50,F?'#ff6b81':'#d1c4ff','armL',{c2:F?'#ff1744':'#7e57c2',fy:1})}})};
/* ===== Gorath Ironhide: living fortress ===== */
MODELS.p_gorath=f=>{const F=f==2,st=F?'#5a5f6e':'#8a94a6',gl=F?'#ff6d00':'#ffb300';
 return mdl({build:'huge',skin:st,top:st,sleeve:dk(st,.1),pants:dk(st,.25),boots:dk(st,.45),belt:gl,glove:st,hh:60,noEars:true,
  face:{eyes:'calm',brow:false,nose:false,mouth:'none'},
  legFn:(K,sd,n,lx)=>{K.add('leg'+n,'round',lx,208,K.b.lw+6,92,dk(st,.25),null,{pv:[lx,168]});K.add('greave'+n,'round',lx,232,K.b.lw+14,44,lt(st,.05),'leg'+n);K.add('kneeP'+n,'hex',lx,204,K.b.lw+8,K.b.lw+2,st,'leg'+n);K.add('boot'+n,'round',lx+sd*3,244,K.b.lw+24,26,dk(st,.5),'leg'+n)},
  pre:K=>{if(F){K.add('aura','ellipse',128,150,270,280,'#ff6d00','torso',{g:1,c2:'#ff6d0000',o:.45,sw:0});flames(K,[[40,86,40,90,-10],[216,86,40,90,10],[128,26,36,80,0]],'#ff6d00','#ffd54f')}},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('ap'+s,'round',x,150,K.b.aw+8,34,lt(st,.1),'arm'+s);K.add('ap2'+s,'round',x,184,K.b.aw+10,30,st,'arm'+s);for(let i=0;i<3;i++)K.add('rv'+s+i,'ellipse',x-8+i*8,150,4,4,dk(st,.5),'arm'+s,{g:0,sw:0})},
  torso:K=>{K.add('plate','round',128,128,K.tw-18,82,lt(st,.08),'torso');K.add('core','hex',128,134,40,40,gl,'torso',{c2:F?'#fff59d':'#fff3b0'});K.add('coreG','ellipse',128,134,70,70,gl,'torso',{g:1,c2:gl+'00',o:.5,sw:0});
   for(const sd of[-1,1]){K.add('pldr'+sd,'ellipse',128+sd*(K.tw/2+4),100,62,50,lt(st,.05),'torso');for(let i=0;i<3;i++)K.add('spk'+sd+i,'tri',128+sd*(K.tw/2+4+(i-1)*18),74-(i==1?6:0),12,24,dk(st,.2),'torso',{r:sd*(i-1)*22});}
   [[96,160],[160,150],[110,112]].forEach(([x,y],i)=>K.add('crk'+i,'capsule',x,y,3,34,F?'#ffd54f':dk(st,.5),'torso',{g:0,sw:0,r:(i-1)*30,o:F?1:.6}));for(let i=0;i<6;i++)K.add('rvt'+i,'ellipse',92+(i%3)*36,104+Math.floor(i/3)*44,5,5,dk(st,.5),'torso',{g:0,sw:0})},
  mid:K=>K.add('gorget','rect',128,98,50,28,dk(st,.2),'torso'),
  hd:K=>{K.add('helm','round',128,60,K.b.hw+16,66,lt(st,.05),'head');K.add('visor','round',128,70,K.b.hw+6,14,gl,'head',{c2:F?'#fff59d':'#ffe082'});K.add('vg','ellipse',128,70,K.b.hw+20,34,gl,'head',{g:1,c2:gl+'00',o:.5,sw:0});K.add('ridge','rect',128,40,10,44,dk(st,.2),'head',{g:0});K.add('crest','tri',128,16,26,38,F?'#ff6d00':dk(st,.3),'head');
   for(const sd of[-1,1])K.add('cheek'+sd,'round',128+sd*(K.b.hw/2+6),84,14,28,dk(st,.15),'head')},
  weapon:(K,x,y)=>{K.add('fist','round',x,y+10,K.b.aw+24,K.b.aw+22,lt(st,.05),'armR');for(let i=-1;i<=1;i++)K.add('kn'+i,'tri',x+i*14,y+34,12,16,gl,'armR',{fy:1,g:0});K.add('wristP','rect',x,y-8,K.b.aw+14,12,gl,'armR',{g:0})}})};
/* ===== Lumi Seraph: floating angel ===== */
MODELS.p_lumi=f=>{const F=f==2,gown=F?'#fff8e1':'#ffffff',gold='#ffd54f',hair=F?'#ffffff':'#ffe4f1';
 return mdl({build:'slim',skin:'#ffe1d0',top:gown,sleeve:gown,pants:gown,boots:gold,dress:1,noBelt:1,glove:'#ffe1d0',noEars:true,
  face:{eyes:'round',eye:F?'#f6a800':'#e08ab4',mouth:'smile',blush:1,browC:'#c9a0a0'},
  legFn:(K,sd,n,lx)=>{K.add('leg'+n,'trap',128+sd*13,218,64,134,gown,null,{pv:[128+sd*13,168]});K.add('rib'+n,'tri',128+sd*(18+(sd>0?0:0)),292,20,52,gold,'leg'+n,{fy:1,r:sd*6,g:0})},
  pre:K=>{const n=F?3:1,wc=['#ffffff','#ffe4f1','#ffd9a8'];for(let i=0;i<n;i++)for(const sd of[-1,1]){const base=128+sd*30,r=sd*(26+i*30)-(F?0:0);for(let j=0;j<4;j++)K.add('wf'+sd+i+j,'wing',128+sd*(60+j*10+i*14),96+j*16-i*22,70-j*4,92-j*8,j%2?wc[i%3]:lt(wc[i%3],.3),'torso',{pv:[base,108],r:r+sd*j*4,o:.95,fx:sd>0?1:0,g:1,c2:dk(wc[i%3],.08)})}
   if(F)K.add('aura','ellipse',128,150,260,280,'#ffd54f','torso',{g:1,c2:'#ffd54f00',o:.4,sw:0})},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('fs'+s,'trap',x,172,K.b.aw+16,46,gown,'arm'+s,{fy:1});K.add('cu'+s,'rect',x,188,K.b.aw+16,7,gold,'arm'+s,{g:0,sw:2})},
  torso:K=>{K.add('sash','rect',128,176,K.tw+26,12,gold,'torso',{g:0});K.add('cross','cross',128,128,24,24,gold,'torso',{g:0});K.add('collar','trap',128,104,48,22,gold,'torso',{fy:1,g:0});[-1,1].forEach(sd=>K.add('gl'+sd,'rect',128+sd*28,222,3,78,gold,'torso',{g:0,sw:0,o:.7}));K.add('hem','rect',128,246,K.tw+54,7,gold,'torso',{g:0,sw:0,o:.9})},
  headBack:K=>{K.add('hairB','ellipse',128,98,K.b.hw+22,122,hair,'head',{pv:[128,102]});for(let i=0;i<4;i++)K.add('curl'+i,'ellipse',96+i*15,150,20,20,dk(hair,.04),'head',{pv:[128,102],g:0})},
  hd:K=>{K.add('hairF','round',128,42,K.b.hw+10,34,hair,'head');K.add('part','tri',128,38,30,30,dk(hair,.1),'head',{fy:1,g:0});for(const sd of[-1,1])K.add('lock'+sd,'capsule',128+sd*(K.b.hw/2+4),92,13,80,hair,'head',{r:sd*3});
   K.add('tiara','tri',128,26,16,24,gold,'head',{g:0});K.add('tg','diamond',128,28,10,10,'#ff8fd0','head',{g:0,sw:1});K.add('halo','ellipse',128,-6,F?94:76,22,gold+'00','head',{s:gold,sw:6,g:0});if(F)K.add('halo2','ellipse',128,-6,120,30,gold+'00','head',{s:'#fff3c4',sw:3,g:0})},
  weapon:(K,x,y)=>{K.add('rod','capsule',x+14,y-34,9,176,gold,'armR');K.add('ringW','ellipse',x+14,y-124,36,36,gold+'00','armR',{s:gold,sw:6,g:0});K.add('wL','wing',x-6,y-128,34,30,'#ffffff','armR',{fx:1,g:0});K.add('wR','wing',x+34,y-128,34,30,'#ffffff','armR',{g:0});K.add('orb','ellipse',x+14,y-124,18,18,F?'#fff3c4':'#ff8fd0','armR',{c2:'#ffffff'})}})};
/* ===== Drako Emberscale: dragonborn warlord ===== */
MODELS.p_drako=f=>{const F=f==2,sc=F?'#e8590c':'#c0502a',belly=F?'#ffd180':'#e8b87a',dc='#4a0e0e';
 return mdl({build:'bulky',skin:sc,top:sc,sleeve:sc,pants:'#3a0c0c',boots:'#2a0808',belt:'#ffb300',glove:sc,noEars:true,noBelt:1,hh:66,
  face:{eyes:'slit',glow:F?'#fff176':'#ffd600',brow:true,browC:dc,mouth:'fang',nose:false,browR:-16},
  legFn:(K,sd,n,lx)=>{K.add('leg'+n,'capsule',lx,206,K.b.lw,90,sc,null,{pv:[lx,168]});K.add('boot'+n,'round',lx+sd*3,242,K.b.lw+14,22,dk(sc,.4),'leg'+n);for(let i=-1;i<=1;i++)K.add('toe'+n+i,'tri',lx+sd*3+i*13,258,9,14,'#f4e9c8','leg'+n,{fy:1,g:0})},
  pre:K=>{K.add('tail','capsule',54,224,34,150,sc,'torso',{pv:[100,184],r:58});K.add('tailS','tri',20,262,26,40,'#f4e9c8','torso',{pv:[100,184],r:100,g:0});
   if(F){K.add('aura','ellipse',128,150,260,280,'#ff6d00','torso',{g:1,c2:'#ff6d0000',o:.45,sw:0});for(const sd of[-1,1])K.add('bw'+sd,'wing',128+sd*96,70,130,150,'#7a1410','torso',{pv:[128+sd*36,108],r:sd*(-18),fx:sd>0?1:0,c2:'#ff6d00',o:.95});flames(K,[[30,120,40,90,-14],[226,120,40,90,14]],'#ff6d00','#ffd54f')}
   else for(const sd of[-1,1])K.add('bw'+sd,'wing',128+sd*60,84,70,90,'#7a1410','torso',{pv:[128+sd*30,110],r:sd*(-24),fx:sd>0?1:0,c2:'#c0502a',o:.95})},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('br'+s,'round',x,172,K.b.aw+6,26,'#6a6a78','arm'+s);for(let i=-1;i<=1;i++)K.add('cl'+s+i,'tri',x+i*12,212,8,22,'#f4e9c8','arm'+s,{fy:1,g:0});K.add('sp'+s,'tri',x,142,10,18,'#f4e9c8','arm'+s,{g:0,r:s=='L'?-90:90})},
  torso:K=>{K.add('belly','round',128,142,K.tw-52,92,belly,'torso',{g:0});for(let i=0;i<5;i++)K.add('bs'+i,'capsule',128,114+i*16,K.tw-60,3,dk(belly,.3),'torso',{g:0,sw:0,o:.6});K.add('belt','rect',128,188,K.tw,13,'#ffb300','torso',{g:0});K.add('buckle','hex',128,188,20,20,'#fff176','torso',{g:0});K.add('loin','trap',128,214,56,44,'#7a1410','torso',{fy:1,g:0});K.add('pad','ellipse',128+K.tw/2+2,100,58,40,'#6a6a78','torso');for(let i=0;i<3;i++)K.add('ps'+i,'tri',128+K.tw/2+2+(i-1)*14,80,10,22,'#cfd8dc','torso',{g:0,r:(i-1)*22});
   for(let i=0;i<6;i++)K.add('rs'+i,'tri',128,70+i*0,10,22,dk(sc,.25),'torso',{g:0,sw:0,o:0})},
  headBack:K=>{for(const sd of[-1,1])K.add('horn'+sd,'tri',128+sd*34,22,22,74,'#f4e9c8','head',{r:sd*(F?34:26),g:1,c2:'#b8a27a'})},
  hd:K=>{K.add('snout','round',128,86,K.b.hw*.62,32,dk(sc,.05),'head');for(const sd of[-1,1])K.add('nos'+sd,'ellipse',128+sd*8,80,4,5,'#2a0808','head',{g:0,sw:0});if(F)K.add('mf','ellipse',128,98,24,14,'#ffb300','head',{g:1,c2:'#ff6d0000',o:.6,sw:0});
   for(let i=0;i<4;i++)K.add('fr'+i,'tri',128+(i-1.5)*14,36+Math.abs(i-1.5)*4,12,28,'#7a1410','head',{r:(i-1.5)*12,g:0})}})};
/* ===== Yuki Frostveil: ice empress ===== */
MODELS.p_yuki=f=>{const F=f==2,gown=F?'#f4fcff':'#bfe9ff',hair=F?'#ffffff':'#e8f9ff',ice='#8fe3ff';
 return mdl({build:'slim',skin:'#e0f2ff',top:gown,sleeve:gown,pants:gown,boots:ice,dress:1,noBelt:1,glove:'#e0f2ff',noEars:true,
  face:{eyes:'round',eye:F?'#2979ff':'#4da3ff',mouth:'calm',browC:'#9ab8d8',blush:0},
  legFn:(K,sd,n,lx)=>{K.add('leg'+n,'trap',128+sd*13,218,66,134,gown,null,{pv:[128+sd*13,168]});for(let i=0;i<3;i++)K.add('ic'+n+i,'tri',128+sd*(8+i*14),292+(i==1?8:0),12,36,ice,'leg'+n,{fy:1,g:0})},
  pre:K=>{K.add('cape','trap',128,172,K.tw+66,160,F?'#bfe9ff':'#6aa7d6','torso',{pv:[128,100],o:.9});if(F){K.add('aura','ellipse',128,150,260,280,'#8fe3ff','torso',{g:1,c2:'#8fe3ff00',o:.5,sw:0});[[34,96,26,70,-20],[222,96,26,70,20],[26,170,20,56,-34],[230,170,20,56,34],[60,40,18,50,-10],[196,40,18,50,10]].forEach(([x,y,w,h,r],i)=>K.add('shd'+i,'diamond',x,y,w,h,ice,'torso',{r,o:.92,c2:'#ffffff'}))}
   else[[40,120,18,48,-16],[216,130,16,44,16]].forEach(([x,y,w,h,r],i)=>K.add('shd'+i,'diamond',x,y,w,h,ice,'torso',{r,o:.9,c2:'#ffffff'}))},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('fur'+s,'ellipse',x,186,K.b.aw+12,16,'#ffffff','arm'+s,{g:0});K.add('sl'+s,'trap',x,168,K.b.aw+14,40,gown,'arm'+s,{fy:1})},
  torso:K=>{K.add('bod','round',128,132,56,60,lt(gown,.25),'torso');K.add('snow','star',128,134,26,26,'#ffffff','torso',{g:0,sw:2,s:'#4da3ff'});K.add('sash','rect',128,176,K.tw+24,10,'#4da3ff','torso',{g:0});K.add('collar','ellipse',128,104,K.tw-4,18,'#ffffff','torso',{g:0});for(let i=0;i<5;i++)K.add('sw'+i,'diamond',128+(i-2)*22,236,12,22,'#ffffff','torso',{g:0,o:.8,sw:1})},
  headBack:K=>{K.add('hairB','ellipse',128,100,K.b.hw+20,134,hair,'head',{pv:[128,102]});for(let i=0;i<5;i++)K.add('ict'+i,'tri',96+i*16,170+(i%2)*6,12,30,ice,'head',{pv:[128,102],fy:1,g:0})},
  hd:K=>{K.add('hairF','round',128,42,K.b.hw+8,32,hair,'head');for(const sd of[-1,1])K.add('lock'+sd,'capsule',128+sd*(K.b.hw/2+3),90,12,76,hair,'head',{r:sd*3});
   const n=F?7:5;for(let i=0;i<n;i++){const t=(i-(n-1)/2);K.add('cr'+i,'diamond',128+t*13,22-Math.abs(t)*4-(F?8:0),12,(F?44:34)-Math.abs(t)*4,i%2?'#ffffff':ice,'head',{r:t*12,c2:'#ffffff'})}K.add('cb','rect',128,36,K.b.hw-4,6,'#4da3ff','head',{g:0})},
  weapon:(K,x,y)=>{K.add('rod','capsule',x+14,y-30,8,168,'#bfe9ff','armR',{c2:'#6aa7d6'});K.add('sflk','star',x+14,y-118,56,56,'#ffffff','armR',{c2:ice,s:'#4da3ff'});K.add('sg','ellipse',x+14,y-118,90,90,ice,'armR',{g:1,c2:ice+'00',o:.55,sw:0});K.add('orb','ellipse',x+14,y-118,16,16,F?'#2979ff':'#4da3ff','armR',{c2:'#ffffff'})}})};
/* ===== Nyx Toxicant: plague alchemist ===== */
MODELS.p_nyx=f=>{const F=f==2,cl=F?'#1b2a14':'#2d4a22',tox=F?'#d500f9':'#9be15d';
 return mdl({build:'slim',skin:'#b8d8a0',top:cl,sleeve:cl,pants:'#1b2a14',boots:'#111111',belt:'#6b4a2a',glove:'#111111',noEars:true,hh:68,
  face:{eyes:'glow',glow:tox,brow:false,mouth:'none',nose:false},
  pre:K=>{if(F)K.add('aura','ellipse',128,150,260,280,'#d500f9','torso',{g:1,c2:'#d500f900',o:.45,sw:0});
   for(const sd of[-1,1])for(let i=0;i<2;i++)K.add('iw'+sd+i,'wing',128+sd*(72+i*10),104+i*54,96-i*20,(F?110:90)-i*20,F?'#c6ff7a55':'#e8ffc055','torso',{pv:[128+sd*24,108],r:sd*(-30+i*40),fx:sd>0?1:0,s:tox,sw:2,o:1,g:0});
   K.add('cape','trap',128,176,K.tw+44,150,dk(cl,.15),'torso',{pv:[128,100]})},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('gl'+s,'round',x,176,K.b.aw+4,30,'#3a3a3a','arm'+s);K.add('vn'+s,'capsule',x,130,4,34,tox,'arm'+s,{g:0,sw:0,o:.7})},
  torso:K=>{K.add('arm2L','capsule',128-K.tw/2+4,176,16,60,cl,'torso',{pv:[128-K.tw/2+4,130],r:18});K.add('h2L','ellipse',128-K.tw/2-8,206,14,14,'#111','arm2L');K.add('vL','round',128-K.tw/2-10,196,12,18,tox,'arm2L',{o:.9});
   K.add('arm2R','capsule',128+K.tw/2-4,176,16,60,cl,'torso',{pv:[128+K.tw/2-4,130],r:-18});K.add('h2R','ellipse',128+K.tw/2+8,206,14,14,'#111','arm2R');K.add('vR','round',128+K.tw/2+10,196,12,18,'#c62828','arm2R',{o:.9});
   K.add('bandol','capsule',128,150,16,100,'#6b4a2a','torso',{r:-30,g:0});[tox,'#c62828','#4da3ff','#ffeb3b'].forEach((c,i)=>K.add('vial'+i,'round',104+i*14,140+i*11,11,18,c,'torso',{g:1,c2:'#ffffff',r:-30}));K.add('sashN','rect',128,184,K.tw,9,'#6b4a2a','torso',{g:0})},
  mid:K=>K.add('collar','trap',128,104,K.tw-6,22,dk(cl,.1),'torso',{fy:1}),
  headBack:K=>{for(const sd of[-1,1]){K.add('ant'+sd,'capsule',128+sd*26,2,5,66,'#3a2a4a','head',{pv:[128,60],r:sd*24,g:0});K.add('antB'+sd,'ellipse',128+sd*40,-30,13,13,tox,'head',{c2:'#ffffff'})}},
  hd:K=>{K.add('hairF','round',128,42,K.b.hw+10,32,F?'#d500f9':'#6a1b9a','head');spikes(K,'sp',[[100,28,20,44,-30],[128,16,22,52,0],[156,28,20,44,30]],F?'#d500f9':'#6a1b9a');
   for(const sd of[-1,1]){K.add('bug'+sd,'hex',128+sd*K.b.hw*.2,70,26,26,tox,'head',{c2:dk(tox,.4)});K.add('bugH'+sd,'ellipse',128+sd*K.b.hw*.2-3,64,6,6,'#ffffff','head',{g:0,sw:0,o:.8})}
   K.add('resp','round',128,92,K.b.hw-14,28,'#3a3a3a','head');for(let i=-1;i<=1;i++)K.add('rf'+i,'rect',128+i*8,92,3,18,'#9e9e9e','head',{g:0,sw:0});K.add('rstr','rect',128,76,K.b.hw+4,5,'#222','head',{g:0,sw:0})},
  weapon:(K,x,y)=>{K.add('grip','rect',x,y+4,8,18,'#4a3a2a','armR',{g:0});K.add('blade','capsule',x,y+44,11,56,F?'#ea80fc':'#c6ff7a','armR',{c2:tox});K.add('drip','drop',x,y+80,10,16,tox,'armR',{g:0,sw:0})}})};

/* ===================================================================
   v26 — weapon library + unique models for the Clash & Resonance fighters.
   Each fighter: own silhouette, own weapon, and Form 2 swaps the weapon.
   Weapons hang DOWN from the hand (idle pose); poses rotate the arm.
   =================================================================== */
const WP={
 shaft:(K,x,y,len,c,w,p)=>K.add('shaft','capsule',x+2,y+len/2,w||8,len,c,p||'armR',{g:1}),
 spear:(K,x,y,c,tip,len)=>{len=len||150;WP.shaft(K,x,y,len,'#6d4c41',8);K.add('sp_t','leaf',x+2,y+len+16,20,50,tip||c,'armR',{r:180,c2:lt(tip||c,.5)});K.add('sp_c','ellipse',x+2,y+len-6,16,10,c,'armR',{g:0})},
 hammer:(K,x,y,c,c2,big)=>{const s=big?1.25:1;WP.shaft(K,x,y,120*s,'#5d4037',9);K.add('hm_h','round',x+2,y+118*s,64*s,40*s,c,'armR',{c2:dk(c,.35)});K.add('hm_s','rect',x+2,y+118*s,64*s,8*s,c2||lt(c,.4),'armR',{g:0,sw:0,o:.7});K.add('hm_e','hex',x+2+34*s,y+118*s,14*s,34*s,dk(c,.3),'armR');K.add('hm_e2','hex',x+2-34*s,y+118*s,14*s,34*s,dk(c,.3),'armR')},
 scythe:(K,x,y,c,c2,len)=>{len=len||140;WP.shaft(K,x,y,len,'#37474f',8);K.add('sc_b','moon',x+26,y+len+4,64,64,c,'armR',{r:-100,c2:c2||lt(c,.5),g:1});K.add('sc_k','tri',x+2,y+len-4,12,16,dk(c,.4),'armR',{r:180})},
 trident:(K,x,y,c,c2)=>{WP.shaft(K,x,y,140,c2||'#b0bec5',7);K.add('td_b','rect',x+2,y+142,46,7,c,'armR');for(const d of[-18,0,18])K.add('td_p'+d,'leaf',x+2+d,y+(d?162:170),12,d?44:58,c,'armR',{r:180,c2:lt(c,.5)});K.add('td_g','ellipse',x+2,y+142,14,14,lt(c,.4),'armR',{g:0})},
 anchor:(K,x,y,c,c2)=>{WP.shaft(K,x,y,130,'#455a64',10);K.add('an_r','ellipse',x+2,y+8,22,22,'#455a64','armR',{g:0,c2:'#455a64',o:.0,sw:5});K.add('an_b','rect',x+2,y+40,50,9,c,'armR');K.add('an_a','moon',x+2,y+148,76,60,c,'armR',{r:90,c2:c2||lt(c,.5),g:1});K.add('an_t','tri',x+2,y+168,16,26,c,'armR',{r:180})},
 katana:(K,x,y,c,wrap)=>{K.add('kt_g','rect',x+2,y+8,8,34,wrap||'#212121','armR',{g:0});K.add('kt_t','ellipse',x+2,y+28,26,9,'#ffd54f','armR',{g:0});K.add('kt_b','capsule',x+2,y+28+56,8,112,c||'#eceff1','armR',{c2:lt(c||'#eceff1',.2)});K.add('kt_h','rect',x+3,y+90,2.5,100,'#ffffff','armR',{g:0,sw:0,o:.9});K.add('kt_p','tri',x+2,y+142,8,14,c||'#eceff1','armR',{r:180,sw:1})},
 odachi:(K,x,y,c,glow)=>{K.add('od_g','rect',x+2,y+6,9,44,'#1a1a28','armR',{g:0});K.add('od_t','diamond',x+2,y+34,34,12,'#b39ddb','armR',{g:0});if(glow)K.add('od_gl','capsule',x+2,y+110,30,170,glow,'armR',{g:1,c2:glow+'00',o:.5,sw:0});K.add('od_b','capsule',x+2,y+110,12,160,c,'armR',{c2:lt(c,.3)});K.add('od_h','rect',x+4,y+118,3,148,'#ffffff','armR',{g:0,sw:0,o:.9});K.add('od_p','tri',x+2,y+196,12,20,c,'armR',{r:180,sw:1})},
 great:(K,x,y,c,c2,fire)=>{K.add('gs_g','rect',x+2,y+8,10,30,'#3e2723','armR',{g:0});K.add('gs_c','round',x+2,y+32,56,12,c2||'#ffd54f','armR');K.add('gs_p','ellipse',x+2,y+2,16,16,c2||'#ffd54f','armR');if(fire)K.add('gs_f','capsule',x+2,y+100,40,150,fire,'armR',{g:1,c2:fire+'00',o:.55,sw:0});K.add('gs_b','trap',x+2,y+90,28,110,c,'armR',{fy:1,c2:lt(c,.25)});K.add('gs_t','tri',x+2,y+156,28,34,c,'armR',{r:180});K.add('gs_h','rect',x+2,y+92,5,120,'#ffffff','armR',{g:0,sw:0,o:.8})},
 broad:(K,x,y,c,c2)=>{K.add('bs_g','rect',x+2,y+6,9,28,'#4e342e','armR',{g:0});K.add('bs_c','round',x+2,y+30,46,10,c2||'#ffd54f','armR');K.add('bs_p','ellipse',x+2,y+0,14,14,c2||'#ffd54f','armR');K.add('bs_b','capsule',x+2,y+90,20,104,c,'armR',{c2:lt(c,.25)});K.add('bs_h','rect',x+2,y+92,4,96,'#ffffff','armR',{g:0,sw:0,o:.8});K.add('bs_t','tri',x+2,y+150,20,24,c,'armR',{r:180})},
 halberd:(K,x,y,c,c2)=>{WP.shaft(K,x,y,160,'#5d4037',9);K.add('hb_a','wedge',x+22,y+138,52,52,c,'armR',{r:90,c2:lt(c,.4)});K.add('hb_a2','wedge',x-18,y+138,36,36,c,'armR',{r:-90,c2:lt(c,.4)});K.add('hb_t','leaf',x+2,y+176,16,48,c2||c,'armR',{r:180,c2:lt(c2||c,.5)})},
 dagger:(K,x,y,c,hand,sc)=>{sc=sc||1;const p=hand||'armR';K.add('dg_g'+p,'rect',x,y+4,6,16,'#212121',p,{g:0});K.add('dg_c'+p,'ellipse',x,y+16,20,7,'#ffd54f',p,{g:0});K.add('dg_b'+p,'capsule',x,y+16+30*sc,10,58*sc,c,p,{c2:lt(c,.3)});K.add('dg_t'+p,'tri',x,y+50*sc+24,10,16,c,p,{r:180,sw:1})},
 fan:(K,x,y,c,c2)=>{K.add('fn_g','rect',x+2,y+8,7,28,'#6a1b3a','armR',{g:0});for(let i=-2;i<=2;i++)K.add('fn_r'+i,'wedge',x+2+i*13,y+54-Math.abs(i)*4,18,70,i%2?c:(c2||c),'armR',{r:180+i*26,pv:[x+2,y+30],c2:lt(c,.35),sw:1.5});K.add('fn_p','ellipse',x+2,y+32,10,10,'#ffd54f','armR',{g:0})},
 naginata:(K,x,y,c,c2)=>{WP.shaft(K,x,y,150,'#6a1b3a',8);K.add('ng_b','leaf',x+8,y+176,22,70,c,'armR',{r:172,c2:lt(c,.5)});K.add('ng_g','ellipse',x+2,y+142,20,8,'#ffd54f','armR',{g:0});K.add('ng_t','diamond',x+2,y+8,12,16,c2||'#ffd54f','armR',{g:0})},
 crescent:(K,x,y,c,c2)=>{WP.shaft(K,x,y,140,'#7e57c2',7);K.add('cs_m','moon',x+8,y+158,58,58,c,'armR',{r:-90,c2:c2||'#fff59d',g:1});K.add('cs_o','ellipse',x-2,y+156,16,16,c2||'#fff59d','armR',{g:1,c2:'#ffffff',sw:0})},
 bow:(K,x,y,c,c2)=>{K.add('bw_a','moon',x+12,y+50,34,120,c,'armR',{r:0,c2:c2||lt(c,.5),g:1,fx:1});K.add('bw_s','rect',x+2,y+50,2,112,'#ffffffcc','armR',{g:0,sw:0});K.add('bw_g','ellipse',x+8,y+50,12,22,'#ffd54f','armR',{g:0})},
 kusari:(K,x,y,c)=>{K.add('kk_h','rect',x,y+4,7,40,'#212121','armR',{g:0});K.add('kk_b','moon',x+16,y+50,38,38,c,'armR',{r:-90,c2:lt(c,.5),g:1});for(let i=0;i<5;i++)K.add('kk_c'+i,'ellipse',x-6-i*4,y+30+i*18,8,8,'#9e9e9e','armR',{g:0,sw:1});K.add('kk_w','hex',x-26,y+122,18,18,'#cfd8dc','armR')},
 cleaver:(K,x,y,c,c2)=>{K.add('cl_g','rect',x+2,y+8,9,34,c2||'#eceff1','armR',{g:0});K.add('cl_b','trap',x+6,y+96,44,110,c,'armR',{fy:1,c2:lt(c,.3),r:4});for(let i=0;i<3;i++)K.add('cl_z'+i,'tri',x+30,y+60+i*26,12,18,c,'armR',{r:90,sw:2});K.add('cl_e','rect',x-8,y+98,4,100,'#ff1744','armR',{g:0,sw:0,o:.8})},
 joker:(K,x,y,c)=>{WP.shaft(K,x,y,120,'#4a148c',7);K.add('jk_h','ellipse',x+2,y+130,30,30,'#ffffff','armR');K.add('jk_f1','tri',x-12,y+146,14,26,'#f06292','armR',{r:200});K.add('jk_f2','tri',x+16,y+146,14,26,c,'armR',{r:160});K.add('jk_m','diamond',x+2,y+130,12,16,'#ffd54f','armR',{g:0})}
};
const wings2=(K,c,c2,n,h,y0)=>{for(let i=0;i<(n||2);i++){const s=1-i*.28;for(const sd of[-1,1])K.add('wg'+i+sd,'wing',128+sd*(K.tw/2+34*s),(y0||104)+i*30,52*s,(h||120)*s,c,'torso',{pv:[128+sd*K.tw/2,100],r:sd*-18,fx:sd>0?1:0,c2:c2||c,g:1,o:.95})}};
const tabard=(K,c,e,ec)=>{K.add('tab','trap',128,196,K.tw*.62,92,c,'torso',{fy:1});K.add('tabE',e||'hex',128,170,24,24,ec||'#ffd54f','torso',{g:0})};

/* ---- Aegis Valen: oath knight. F1 broadsword + tower shield. F2 golden paladin with wings + halberd ---- */
MODELS.p_aegis=f=>{const F=f==2,st=F?'#fff3c4':'#b0bec5',blue=F?'#f9a825':'#1565c0',dkst=F?'#c8a038':'#546e7a';
 return mdl({build:F?'huge':'bulky',top:dkst,sleeve:st,pants:'#37474f',boots:dk(st,.3),belt:'#ffd54f',glove:st,face:{eyes:'calm'},noEars:1,
  pre:K=>{if(F){K.add('halo','ellipse',128,60,120,120,'#fff59d','torso',{g:1,c2:'#fff59d00',o:.55,sw:0});wings2(K,'#fffde7','#ffe082',2,132)}
   K.add('cape','trap',128,176,K.tw+54,150,blue,'torso',{pv:[128,100],c2:dk(blue,.4)});K.add('capeT','rect',128,242,K.tw+50,10,'#ffd54f','torso',{g:0,sw:0})},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('pd'+s,'ellipse',x,108,K.b.aw+36,44,st,'arm'+s,{});K.add('pds'+s,'tri',x,92,16,22,F?'#ffd54f':'#90a4ae','arm'+s,{});
   if(s=='L'){K.add('shield','trap',x-6,176,70,100,F?'#fff8e1':'#455a64','armL',{fy:1,c2:dk(F?'#fff8e1':'#455a64',.3)});K.add('shR','trap',x-6,176,56,86,blue,'armL',{fy:1,g:0});K.add('shC','cross',x-6,172,30,44,'#ffd54f','armL',{g:0});K.add('shB','ellipse',x-6,176,14,14,'#ffffff','armL',{g:0})}},
  torso:K=>{tabard(K,blue,'cross','#ffd54f');for(const sd of[-1,1])K.add('plt'+sd,'round',128+sd*26,130,34,40,st,'torso',{});K.add('gorg','trap',128,106,K.tw-24,22,st,'torso',{fy:1})},
  hd:K=>{K.add('helm','round',128,60,K.b.hw+10,84,st,'head',{c2:dk(st,.3)});K.add('visor','rect',128,66,K.b.hw-8,10,'#101820','head',{g:0,sw:0});K.add('vg','rect',128,66,K.b.hw-14,4,F?'#ffd54f':'#4fc3f7','head',{g:0,sw:0});K.add('ridge','rect',128,50,6,60,dk(st,.2),'head',{g:0,sw:0});
   spikes(K,'pl',[[128,6,22,40,0],[128,-6,18,42,0]],F?'#ffd54f':'#e53935');K.add('plm','capsule',128,18,12,50,F?'#ffd54f':'#e53935','head',{r:-14,g:0});
   for(let i=0;i<4;i++)K.add('vent'+i,'rect',128-9+i*6,88,2,12,'#101820','head',{g:0,sw:0})},
  weapon:(K,x,y)=>F?WP.halberd(K,x,y,'#ffd54f','#fffde7'):WP.broad(K,x,y,'#e3f2fd','#ffd54f')})};

/* ---- Sera Moonveil: moon priestess. F1 crescent staff. F2 moonlight bow + huge wings ---- */
MODELS.p_sera=f=>{const F=f==2,hair=F?'#ffffff':'#d1c4e9',rob=F?'#ede7f6':'#311b92',tr=F?'#b39ddb':'#7e57c2';
 return mdl({build:'slim',dress:1,top:rob,sleeve:tr,pants:'#4527a0',boots:'#ede7f6',noBelt:1,glove:'#ede7f6',face:{eyes:'calm',glow:'#e1bee7',blush:1,mouth:'smile'},
  headBack:K=>{K.add('hairB','capsule',128,112,K.b.hw+14,150,hair,'head',{pv:[128,102],c2:dk(hair,.2)});K.add('hairL','capsule',128-40,150,16,100,hair,'head',{r:6,pv:[128,102]});K.add('hairR','capsule',128+40,150,16,100,hair,'head',{r:-6,pv:[128,102]})},
  pre:K=>{K.add('moonBig','moon',128,60,150,150,F?'#fff59d':'#d1c4e9','torso',{g:1,c2:'#fff59d00',o:.55,sw:0,r:20});if(F)wings2(K,'#e1bee7','#ffffff',3,150,98);else wings2(K,'#b39ddb','#ede7f6',2,96,104)},
  torso:K=>{K.add('skirt','trap',128,216,K.tw+86,60,tr,'torso',{fy:1,o:.9});K.add('sash','rect',128,168,K.tw+20,12,'#fff59d','torso',{g:0});K.add('star1','star',128,134,26,26,'#fff59d','torso',{g:1,c2:'#ffffff'});for(const sd of[-1,1])K.add('slv'+sd,'trap',128+sd*(K.tw/2+22),160,36,70,tr,'torso',{fy:1,r:sd*8,o:.85})},
  hd:K=>{K.add('bangL','tri',128-14,52,14,34,hair,'head',{r:8,fy:1});K.add('bangR','tri',128+14,52,14,34,hair,'head',{r:-8,fy:1});K.add('tiara','moon',128,38,30,26,'#fff59d','head',{g:1,r:90,c2:'#ffffff',sw:1});K.add('veil','trap',128,36,K.b.hw+6,16,F?'#ffffff':'#7e57c2','head',{o:.85,sw:1});K.add('halo','ellipse',128,2,76,22,'#fff59d','head',{g:0,c2:'#fff59d',o:0,sw:4,s:'#fff59d'})},
  weapon:(K,x,y)=>F?WP.bow(K,x,y,'#fff59d','#ffffff'):WP.crescent(K,x,y,'#e1bee7','#fff59d')})};

/* ---- Marin Tidecaller: tide singer. F1 coral trident. F2 great anchor + bubble storm ---- */
MODELS.p_marin=f=>{const F=f==2,hair=F?'#00e5ff':'#0277bd',rob=F?'#e1f5fe':'#0288d1',tr=F?'#29b6f6':'#4fc3f7';
 return mdl({build:'normal',dress:1,top:rob,sleeve:tr,pants:'#01579b',boots:'#e1f5fe',noBelt:1,glove:'#b3e5fc',skin:'#f6d6c0',face:{eyes:'round',glow:'#00b0ff',blush:1,mouth:'open'},noEars:1,
  pre:K=>{[[40,100,28],[26,150,20],[222,110,24],[236,168,16],[60,60,14],[200,56,18]].forEach(([x,y,r],i)=>K.add('wo'+i,'ellipse',x,y,r,r,tr,'torso',{g:1,c2:'#ffffff',o:.8,sw:1.5,s:'#ffffffaa'}));
   K.add('shell','round',128,176,K.tw+30,40,'#fff3e0','torso',{o:0})},
  torso:K=>{for(let i=-2;i<=2;i++)K.add('fr'+i,'drop',128+i*28,236-Math.abs(i)*6,34,56,i%2?tr:rob,'torso',{fy:1,c2:'#ffffff',o:.95});K.add('scale','ellipse',128,150,K.tw-18,70,tr,'torso',{o:.5,g:0,sw:0});K.add('pearl','ellipse',128,126,22,22,'#ffffff','torso',{g:1,c2:'#b3e5fc'});K.add('shP','wing',128-K.tw/2-10,112,30,40,'#fff3e0','torso',{r:-30});K.add('shP2','wing',128+K.tw/2+10,112,30,40,'#fff3e0','torso',{r:30,fx:1})},
  headBack:K=>{for(const sd of[-1,1]){K.add('bunC'+sd,'ellipse',128+sd*54,36,40,40,hair,'head',{c2:dk(hair,.25)});K.add('bunS'+sd,'moon',128+sd*54,36,26,26,'#fff3e0','head',{r:sd*90,g:0})}K.add('tailH','capsule',128,130,K.b.hw-16,100,hair,'head',{pv:[128,102]})},
  hd:K=>{K.add('fringe','round',128,38,K.b.hw+4,30,hair,'head');for(const sd of[-1,1]){K.add('fin'+sd,'wing',128+sd*(K.b.hw/2+10),66,22,40,'#4fc3f7','head',{r:sd*-70,fx:sd>0?1:0,g:1,c2:'#ffffff',o:.9});K.add('pb'+sd,'tri',128+sd*12,56,12,30,hair,'head',{r:sd*8,fy:1,g:0})}K.add('shellC','moon',128,32,28,22,'#fff3e0','head',{r:90})},
  weapon:(K,x,y)=>F?WP.anchor(K,x,y,'#00b8d4','#b2ebf2'):WP.trident(K,x,y,'#ff8a65','#b0bec5')})};

/* ---- Jinx Harlequin: chaos jester. F1 twin daggers. F2 joker scythe ---- */
MODELS.p_jinx=f=>{const F=f==2,a=F?'#ffd54f':'#ec407a',b2=F?'#ffffff':'#4a148c';
 return mdl({build:'slim',top:b2,sleeve:a,pants:'#212121',boots:a,belt:'#ffd54f',glove:'#ffffff',skin:'#fce4ec',noEars:1,face:{eyes:'glow',glow:'#ffd54f',mouth:'fang',blush:0},
  legFn:(K,sd,n,lx)=>{const c=sd<0?a:'#212121';K.add('leg'+n,'capsule',lx,206,K.b.lw,90,c,null,{pv:[lx,168]});K.add('knee'+n,'diamond',lx,214,K.b.lw*.8,20,sd<0?'#212121':a,'leg'+n,{g:0,sw:0});K.add('boot'+n,'tri',lx+sd*2,244,K.b.lw+16,26,sd<0?'#212121':a,'leg'+n,{r:sd<0?0:0,fy:1});K.add('bell'+n,'ellipse',lx+sd*(K.b.lw/2+8),255,10,10,'#fff59d','leg'+n,{g:1,c2:'#fff',sw:1})},
  pre:K=>{[[44,108,-22],[32,152,-8],[214,116,20],[226,158,32]].forEach(([x,y,r],i)=>K.add('cd'+i,'round',x,y,28,40,i%2?'#ffcdd2':'#ffffff','torso',{r,sw:2,c2:'#ffffff'}));
   K.add('cdS','diamond',46,108,12,16,'#e53935','torso',{r:-22,g:0,sw:0});if(F)for(let i=0;i<6;i++)K.add('conf'+i,'star',30+i*34,40+(i%2)*22,10,10,['#ffd54f','#ec407a','#4fc3f7'][i%3],'torso',{g:1,o:.9,sw:0})},
  torso:K=>{for(let r=0;r<3;r++)for(let c=0;c<3;c++)K.add('dm'+r+c,'diamond',128+(c-1)*24,126+r*24,22,26,(r+c)%2?a:'#212121','torso',{g:0,sw:0});K.add('ruff','ellipse',128,104,K.tw+18,24,'#ffffff','torso',{sw:2});for(let i=-2;i<=2;i++)K.add('rfl'+i,'tri',128+i*17,114,16,18,i%2?a:'#212121','torso',{fy:1})},
  hd:K=>{K.add('mask','trap',128+K.b.hw*.2,66,K.b.hw*.52,64,'#fafafa','head',{g:0,o:.92,sw:1.5});K.add('tear','drop',128-K.b.hw*.2,88,8,16,'#ec407a','head',{g:0,sw:0});K.add('cap','round',128,40,K.b.hw+8,32,a,'head');
   for(const sd of[-1,1]){K.add('hat'+sd,'capsule',128+sd*44,14,22,86,sd<0?a:'#212121','head',{r:sd*58,pv:[128,40],g:1});K.add('hb'+sd,'ellipse',128+sd*(44+Math.sin(1)*38),-16+0,16,16,'#fff59d','head',{g:1,c2:'#ffffff',sw:1})}K.add('hatM','tri',128,12,26,44,'#212121','head',{r:0});K.add('hatB','ellipse',128,-6,14,14,'#fff59d','head',{g:1,c2:'#fff'})},
  weapon:(K,x,y)=>{if(F)WP.scythe(K,x,y,'#ec407a','#fff59d',150);else{WP.dagger(K,x,y,'#fff59d','armR',1);WP.dagger(K,K.xl,192,'#ffd54f','armL',.9)}}})};

/* ---- Rex Quake: stone siege-breaker. F1 war hammer. F2 colossal crystal maul ---- */
MODELS.p_rex=f=>{const F=f==2,rk=F?'#a1887f':'#8d6e63',cr=F?'#ff9800':'#ffb74d';
 return mdl({build:F?'huge':'bulky',top:rk,sleeve:dk(rk,.15),pants:'#4e342e',boots:'#3e2723',belt:cr,glove:'#bcaaa4',noEars:1,hh:64,face:{eyes:F?'glow':'sharp',glow:F?'#ff6d00':null,mouth:'grim',scar:1,browC:'#3e2723',browR:-18},
  pre:K=>{for(let i=0;i<5;i++)K.add('rk'+i,'tri',70+i*30,92-Math.abs(i-2)*8,28,56+(i==2?16:0),i%2?rk:dk(rk,.2),'torso',{r:(i-2)*18});if(F)for(const sd of[-1,1])K.add('cry'+sd,'diamond',128+sd*80,60,26,78,cr,'torso',{g:1,c2:'#ffffff',r:sd*24,o:.95})},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('shr'+s,'hex',x,106,K.b.aw+34,52,dk(rk,.1),'arm'+s,{});K.add('sps'+s,'tri',x,84,22,40,cr,'arm'+s,{g:1});K.add('cuf'+s,'round',x,176,K.b.aw+14,26,'#6d4c41','arm'+s,{})},
  torso:K=>{K.add('chest','hex',128,138,K.tw-16,90,rk,'torso',{c2:dk(rk,.4)});for(let i=0;i<3;i++)K.add('crk'+i,'bolt',108+i*20,128+i%2*10,10,36,cr,'torso',{g:0,sw:0,o:.9});K.add('core','hex',128,150,26,26,cr,'torso',{g:1,c2:'#ffffff'});K.add('loin','trap',128,220,K.tw-10,54,'#6d4c41','torso',{fy:1})},
  mid:K=>K.add('collar','round',128,104,K.tw+20,26,dk(rk,.2),'torso'),
  hd:K=>{K.add('jaw','rect',128,92,K.b.hw-8,16,'#6d4c41','head',{g:0,sw:0,o:.0});K.add('brow','rect',128,56,K.b.hw,12,dk(rk,.3),'head',{g:0});spikes(K,'mh',[[128,16,22,54,0],[106,22,20,44,-20],[150,22,20,44,20],[88,34,18,34,-40],[168,34,18,34,40]],'#5d4037');K.add('beard','trap',128,100,K.b.hw-14,30,'#5d4037','head',{fy:1})},
  weapon:(K,x,y)=>F?WP.hammer(K,x,y,'#a1887f','#ffb74d',1):WP.hammer(K,x,y,'#78909c','#cfd8dc',0)})};

/* ---- Raiden Mikazuki (SSR): moon-cutting swordsman. F1 katana. F2 glowing odachi ---- */
MODELS.p_raiden=f=>{const F=f==2,hair=F?'#f3e5f5':'#212121',coat=F?'#1a1030':'#212121',acc='#b39ddb';
 return mdl({build:'slim',dress:1,top:coat,sleeve:F?'#311b4d':'#37474f',pants:'#263238',boots:'#111',belt:acc,glove:'#111',noBelt:1,face:{eyes:'sharp',glow:F?'#e040fb':'#ce93d8',mouth:'grim',browC:'#111',browR:-18},
  pre:K=>{K.add('moonR','ellipse',128,60,140,140,'#ffffff','torso',{c2:'#ffffff',o:0,sw:6,s:F?'#e040fb':'#b39ddb'});K.add('moonF','ellipse',128,60,132,132,acc,'torso',{g:1,c2:acc+'00',o:.35,sw:0});if(F)for(let i=0;i<4;i++)K.add('bolt'+i,'bolt',28+i*68,150,16,70,'#e040fb','torso',{g:0,sw:0,o:.85,r:(i-1.5)*14});
   K.add('tails','trap',128,226,K.tw+40,110,coat,'torso',{pv:[128,160],fy:1,c2:dk(coat,.3)})},
  torso:K=>{K.add('lapel','tri',128,134,K.tw-20,60,'#eceff1','torso',{fy:1,o:.9,sw:1});K.add('moonC','moon',128,142,26,26,acc,'torso',{g:1,r:30,c2:'#fff'});K.add('obi','rect',128,186,K.tw+4,12,acc,'torso',{g:0});K.add('saya','capsule',176,206,9,92,'#1a1a28','torso',{r:-70,pv:[128,186]});K.add('sayaT','rect',162,190,10,9,acc,'torso',{r:-70,g:0})},
  mid:K=>{K.add('collar','trap',128,104,K.tw+12,34,coat,'torso',{fy:1});K.add('collB','tri',128-K.tw/2,96,24,40,dk(coat,.2),'torso',{r:-16});K.add('collC','tri',128+K.tw/2,96,24,40,dk(coat,.2),'torso',{r:16})},
  headBack:K=>{K.add('hairBk','capsule',128,100,K.b.hw+10,100,hair,'head',{pv:[128,102]});K.add('tailH','capsule',190,62,14,94,hair,'head',{pv:[128,102],r:-30,c2:acc})},
  hd:K=>{spikes(K,'sp',[[100,26,24,54,-30],[118,16,24,60,-10],[138,14,24,62,8],[158,22,24,54,26]],hair);K.add('hairF','round',128,42,K.b.hw+8,30,hair,'head');K.add('b1','tri',116,70,12,38,hair,'head',{r:8,fy:1,g:0});K.add('b2','tri',146,66,10,32,hair,'head',{r:-8,fy:1,g:0});K.add('ear','diamond',128-K.b.hw/2-2,72,8,22,acc,'head',{g:1,sw:1})},
  weapon:(K,x,y)=>F?WP.odachi(K,x,y,'#ede7f6','#e040fb'):WP.katana(K,x,y,'#eceff1','#311b92')})};

/* ---- Yoruka Shadowmere (SSR): shinobi. F1 twin kunai. F2 chain-sickle ---- */
MODELS.p_yoruka=f=>{const F=f==2,cl=F?'#1a1a2e':'#37474f',red='#ff5252';
 return mdl({build:'slim',top:cl,sleeve:dk(cl,.3),pants:'#1c2429',boots:'#101518',belt:red,glove:'#101518',noBelt:0,noEars:1,skin:'#d7b99a',face:{eyes:'glow',glow:F?'#ff1744':red,mouth:'grim',brow:false},
  pre:K=>{K.add('scarfT','capsule',200,120,16,120,red,'torso',{pv:[140,106],r:62,g:1});K.add('scarfT2','capsule',210,150,14,90,dk(red,.2),'torso',{pv:[140,106],r:76});for(let i=0;i<(F?6:3);i++)K.add('shd'+i,'flame',34+i*38,200-(i%3)*34,34,70,'#0d0d1a','torso',{g:1,c2:'#0d0d1a00',o:.55,sw:0,r:(i-2)*10})},
  torso:K=>{K.add('wrap','trap',128,140,K.tw-6,70,dk(cl,.25),'torso');K.add('x1','rect',128,146,K.tw+10,6,red,'torso',{r:34,g:0,sw:0});K.add('x2','rect',128,146,K.tw+10,6,red,'torso',{r:-34,g:0,sw:0});K.add('sash','rect',128,186,K.tw+4,12,red,'torso',{g:0});K.add('bt','tri',128,204,18,30,red,'torso',{fy:1,g:0});for(const sd of[-1,1])K.add('shin'+sd,'rect',128+sd*20,258,K.b.lw+10,10,'#cfd8dc','torso',{o:0})},
  mid:K=>K.add('cowl','round',128,104,K.tw+2,26,'#263238','torso'),
  hd:K=>{K.add('hood','round',128,40,K.b.hw+14,64,'#263238','head',{c2:'#101518'});K.add('hoodP','tri',128,0,28,50,'#263238','head',{r:8});K.add('mask','round',128,86,K.b.hw-2,44,'#101518','head');K.add('band','rect',128,54,K.b.hw+8,12,'#cfd8dc','head',{g:0});K.add('bandS','diamond',128,54,12,12,red,'head',{g:0,sw:0});K.add('slit','rect',128,68,K.b.hw-10,14,'#d7b99a','head',{g:0,sw:0});
   for(const sd of[-1,1]){K.add('ey'+sd,'diamond',128+sd*13,68,14,9,F?'#ff1744':red,'head',{g:1,c2:'#ffffff',sw:0});}},
  weapon:(K,x,y)=>{if(F)WP.kusari(K,x,y,'#b0bec5');else{WP.dagger(K,x,y,'#cfd8dc','armR',.9);WP.dagger(K,K.xl,192,'#cfd8dc','armL',.9)}}})};

/* ---- Kaede Hanafubuki (SSR): blossom dancer. F1 war fan. F2 petal naginata ---- */
MODELS.p_kaede=f=>{const F=f==2,hair='#f8bbd0',kim=F?'#ffffff':'#fce4ec',tr=F?'#ec407a':'#f48fb1',obi='#ad1457';
 return mdl({build:'slim',dress:1,top:kim,sleeve:tr,pants:'#ad1457',boots:'#6a1b3a',noBelt:1,glove:'#fce4ec',skin:'#fde0d0',noEars:1,face:{eyes:'round',glow:'#c2185b',blush:1,mouth:'smile',browC:'#ad1457'},
  pre:K=>{for(let i=0;i<(F?14:7);i++)K.add('pt'+i,'leaf',30+((i*53)%200),40+((i*37)%190),14,22,i%2?'#f8bbd0':'#ffffff','torso',{r:i*47,g:1,c2:'#ec407a',o:.9,sw:0});
   K.add('bowL','tri',128-34,176,50,56,obi,'torso',{r:-40,pv:[128,176]});K.add('bowR','tri',128+34,176,50,56,obi,'torso',{r:40,pv:[128,176]});K.add('bowT','capsule',128,214,16,80,'#c2185b','torso',{r:6,o:.95});K.add('bowT2','capsule',150,214,16,70,'#c2185b','torso',{r:-8,o:.95})},
  torso:K=>{K.add('hem','trap',128,236,K.tw+60,36,tr,'torso',{fy:1});for(let i=0;i<4;i++)K.add('bl'+i,'leaf',104+i*16,200+(i%2)*14,16,22,'#ec407a','torso',{r:20+i*40,g:0,sw:0,o:.8});K.add('obi','rect',128,168,K.tw+8,28,obi,'torso',{g:0});K.add('obiM','ellipse',128,168,16,16,'#ffd54f','torso',{g:1,c2:'#ffffff'});K.add('yoke','tri',128,122,K.tw-2,42,'#ffffff','torso',{fy:1,sw:1}); for(const sd of[-1,1])K.add('slvF'+sd,'trap',128+sd*(K.tw/2+18),176,42,96,tr,'torso',{fy:1,r:sd*6,o:.92,c2:'#ffffff'})},
  headBack:K=>{K.add('hairB','capsule',128,114,K.b.hw+14,156,hair,'head',{pv:[128,102],c2:dk(hair,.15)});K.add('top','ellipse',128,30,34,34,hair,'head',{c2:dk(hair,.15)})},
  hd:K=>{K.add('fringe','round',128,40,K.b.hw+6,30,hair,'head');for(const sd of[-1,1]){K.add('bg'+sd,'tri',128+sd*16,56,14,40,hair,'head',{r:sd*6,fy:1,g:0});K.add('ksz'+sd,'leaf',128+sd*34,22,14,28,'#ec407a','head',{r:sd*40,g:1,c2:'#fff'});}K.add('pin','capsule',128+30,16,5,48,'#ffd54f','head',{r:30,g:0});K.add('pinF','star',128+42,4,16,16,'#ffffff','head',{g:1,c2:'#ec407a'});K.add('mk','ellipse',128,56,10,10,'#ec407a','head',{g:0,sw:0})},
  weapon:(K,x,y)=>F?WP.naginata(K,x,y,'#ffffff','#ec407a'):WP.fan(K,x,y,'#f48fb1','#fce4ec')})};

/* ---- Ryuga Flameheart (UR): dragon lord. F1 flame greatsword. F2 dragon-fang spear + fire wings ---- */
MODELS.p_ryuga=f=>{const F=f==2,hair='#b71c1c',fl='#ff6f00';
 return mdl({build:F?'huge':'bulky',top:F?'#fafafa':'#ffffff',sleeve:'#ffffff',pants:'#37474f',boots:'#212121',belt:fl,glove:'#212121',noEars:1,skin:'#e8b890',face:{eyes:'slit',glow:'#ffab00',mouth:'fang',browC:'#7f0000',browR:-20},
  pre:K=>{K.add('tail','capsule',60,216,24,120,fl,'torso',{pv:[100,190],r:64,g:1,c2:'#ffd54f'});K.add('tailT','flame',34,262,34,52,fl,'torso',{g:1,c2:'#ffd54f',r:-90});
   flames(K,[[40,120,60,130,-24],[216,120,60,130,24],[22,186,44,96,-40],[234,184,44,96,40]],fl,'#ffd54f');
   if(F)for(const sd of[-1,1]){K.add('fw'+sd,'wing',128+sd*(K.tw/2+60),96,72,170,'#ff3d00','torso',{pv:[128+sd*K.tw/2,100],r:sd*-14,fx:sd>0?1:0,g:1,c2:'#ffd54f',o:.9})}},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('vam'+s,'rect',x,178,K.b.aw+8,24,'#212121','arm'+s,{});K.add('dr'+s,'tri',x,160,16,26,fl,'arm'+s,{fy:1,g:1});K.add('pad'+s,'wedge',x,100,K.b.aw+30,40,'#ffffff','arm'+s,{r:s=='L'?-20:20,c2:fl})},
  torso:K=>{K.add('open','trap',128,138,K.tw*.5,100,'#e8b890','torso',{fy:1,sw:1});for(let i=0;i<3;i++)K.add('ab'+i,'rect',128,132+i*18,22,3,'#c9946a','torso',{g:0,sw:0});K.add('brand','flame',128,128,22,34,fl,'torso',{g:1,c2:'#ffd54f',sw:0});K.add('trim','rect',128-K.tw*.28,150,8,100,fl,'torso',{g:0,sw:0});K.add('trim2','rect',128+K.tw*.28,150,8,100,fl,'torso',{g:0,sw:0});K.add('haori','trap',128,232,K.tw+30,70,'#ffffff','torso',{fy:1,sw:1});K.add('haoriT','rect',128,262,K.tw+24,8,fl,'torso',{g:0,sw:0});K.add('obi','rect',128,186,K.tw,12,fl,'torso',{g:0})},
  headBack:K=>{K.add('mane','capsule',128,116,K.b.hw+20,150,hair,'head',{pv:[128,102],c2:'#7f0000'})},
  hd:K=>{spikes(K,'sp',[[96,32,24,50,-30],[116,20,24,58,-10],[140,18,24,60,10],[160,30,24,50,30]],hair);K.add('fr','round',128,44,K.b.hw+6,28,hair,'head');
   for(const sd of[-1,1]){K.add('hn'+sd,'tri',128+sd*(K.b.hw/2),34,16,F?70:46,'#ffd54f','head',{r:sd*(F?-24:-16),g:1,c2:'#ff6f00'});K.add('hn2'+sd,'tri',128+sd*(K.b.hw/2+10),52,12,F?40:26,'#ff8f00','head',{r:sd*-50})}
   K.add('mk','rect',128-K.b.hw*.3,86,3,22,'#ff3d00','head',{g:0,sw:0,r:12});K.add('mk2','rect',128+K.b.hw*.3,86,3,22,'#ff3d00','head',{g:0,sw:0,r:-12})},
  weapon:(K,x,y)=>F?(WP.spear(K,x,y,'#ff6f00','#ffd54f',170),K.add('dsw','wing',x+18,y+120,30,44,'#ff3d00','armR',{r:-60,g:1,c2:'#ffd54f'})):WP.great(K,x,y,'#ffccbc','#ffd54f','#ff6f00')})};

/* ---- Vasto the Hollow King (UR): hollow tyrant. F1 bone cleaver. F2 bone scythe + crown of horns ---- */
MODELS.p_vasto=f=>{const F=f==2,bn='#eceff1',blk='#1a1a1a',rd='#ff1744';
 return mdl({build:F?'huge':'bulky',top:'#212121',sleeve:'#37474f',pants:blk,boots:bn,belt:bn,glove:bn,noEars:1,skin:bn,hh:78,face:{eyes:'glow',glow:rd,mouth:'fang',brow:false},
  pre:K=>{K.add('cloak','trap',128,184,K.tw+70,170,'#101010','torso',{pv:[128,100],c2:'#000',fy:0});for(let i=0;i<7;i++)K.add('rag'+i,'tri',50+i*26,268-(i%2)*14,28,50,'#101010','torso',{fy:1,sw:1});
   if(F){K.add('ring','ellipse',128,60,170,170,'#ffffff','torso',{c2:'#ffffff',o:0,sw:5,s:'#ff1744'});for(let i=0;i<8;i++)K.add('rib'+i,'tri',128+Math.cos(i*.785)*85,60+Math.sin(i*.785)*85,14,30,rd,'torso',{r:i*45+90,g:1,sw:0,o:.9})}},
  armDetail:(K,s)=>{const x=s=='L'?K.xl:K.xr;K.add('bonA'+s,'round',x,106,K.b.aw+30,44,bn,'arm'+s,{});for(let i=0;i<3;i++)K.add('bsp'+s+i,'tri',x+(i-1)*12,86-(i==1?6:0),12,28,bn,'arm'+s,{});for(let i=0;i<3;i++)K.add('rb'+s+i,'rect',x,150+i*10,K.b.aw+2,4,bn,'arm'+s,{g:0,sw:0})},
  torso:K=>{K.add('hole','ellipse',128,144,36,46,'#000000','torso',{g:0,c2:'#000',sw:3,s:bn});K.add('holeG','ellipse',128,144,18,24,rd,'torso',{g:1,c2:'#000000',o:.6,sw:0});for(let i=0;i<4;i++)K.add('rib'+i,'capsule',128,116+i*14,K.tw-24,6,bn,'torso',{g:0,sw:1,o:.95});K.add('spn','capsule',128,150,6,100,bn,'torso',{g:0,sw:0,o:.8});K.add('pelv','trap',128,214,K.tw,40,'#212121','torso',{fy:1})},
  mid:K=>K.add('gorget','round',128,104,K.tw-4,22,bn,'torso'),
  hd:K=>{K.add('skull','ellipse',128,62,K.b.hw+4,78,bn,'head',{c2:dk(bn,.25)});K.add('jawb','rect',128,96,K.b.hw-6,16,bn,'head',{sw:2});for(let i=-2;i<=2;i++)K.add('tth'+i,'rect',128+i*8,98,4,12,'#9e9e9e','head',{g:0,sw:0});
   for(const sd of[-1,1]){K.add('eh'+sd,'ellipse',128+sd*K.b.hw*.2,66,22,26,'#000','head',{g:0,sw:0});K.add('ey'+sd,'ellipse',128+sd*K.b.hw*.2,68,10,10,rd,'head',{g:1,c2:'#ffffff',sw:0});K.add('tr'+sd,'rect',128+sd*K.b.hw*.2,92,3,30,rd,'head',{g:0,sw:0,o:.9});
    K.add('hrn'+sd,'moon',128+sd*(K.b.hw/2+18),30,F?54:40,F?96:72,bn,'head',{r:sd*(-14),fx:sd>0?1:0,c2:dk(bn,.3)});if(F)K.add('hr2'+sd,'tri',128+sd*(K.b.hw/2+6),12,14,50,bn,'head',{r:sd*-20})}
   K.add('nose','tri',128,82,8,12,'#000','head',{fy:1,g:0,sw:0});if(F)K.add('crown','trap',128,14,K.b.hw-10,22,'#ffd54f','head',{g:1,c2:'#ff6f00',fy:1})},
  weapon:(K,x,y)=>F?WP.scythe(K,x,y,bn,rd,160):WP.cleaver(K,x,y,bn,'#9e9e9e')})};

/* ---- v27 more weapons ---- */
Object.assign(WP,{
 axe:(K,x,y,c,c2,big)=>{const s=big?1.25:1;WP.shaft(K,x,y,135*s,'#5d4037',9);K.add('ax_h','wedge',x+26*s,y+112*s,62*s,58*s,c,'armR',{r:90,c2:c2||lt(c,.4)});K.add('ax_b','tri',x-14,y+112*s,22,28,dk(c,.2),'armR',{r:-90});K.add('ax_t','tri',x+2,y+144*s,10,22,c,'armR',{r:180});K.add('ax_g','ellipse',x+2,y+100*s,16,12,c2||'#ffd54f','armR',{g:0})},
 bo:(K,x,y,c,c2)=>{WP.shaft(K,x,y-20,190,c,9);for(const d of[10,170])K.add('bo_c'+d,'round',x+2,y+d,13,24,c2||'#ffd54f','armR',{g:0});K.add('bo_w','rect',x+2,y+60,10,22,c2||'#ffd54f','armR',{g:0});K.add('bo_w2','rect',x+2,y+110,10,22,c2||'#ffd54f','armR',{g:0})},
 tome:(K,x,y,c,c2)=>{K.add('tm_g','ellipse',x+14,y+66,70,70,c2||'#fff59d','armR',{g:1,c2:(c2||'#fff59d')+'00',o:.5,sw:0});K.add('tm_b','round',x+14,y+66,50,64,c,'armR',{r:8,c2:dk(c,.35)});K.add('tm_p','rect',x+20,y+66,38,56,'#fffde7','armR',{r:8,g:0,sw:1});K.add('tm_s','star',x+14,y+66,22,22,c2||'#ffd54f','armR',{g:1,c2:'#ffffff',sw:0,r:8});K.add('tm_o','ellipse',x+14,y+22,16,16,c2||'#ffd54f','armR',{g:1,c2:'#ffffff',sw:0})},
 claws:(K,x,y,c,c2)=>{for(const[p,xx] of[['armR',x],['armL',K.xl]])for(let i=-1;i<=1;i++)K.add('cw'+p+i,'tri',xx+i*8,y+44+Math.abs(i)*-4,8,56,c,p,{r:180+i*6,c2:c2||lt(c,.5),sw:1.5})},
 rifle:(K,x,y,c,c2)=>{K.add('rf_b','capsule',x+2,y+70,14,120,dk(c,.3),'armR',{c2:c});K.add('rf_s','round',x+2,y+8,18,44,'#5d4037','armR');K.add('rf_t','rect',x+2,y+34,22,28,c,'armR');K.add('rf_m','rect',x+2,y+136,20,10,c2||'#ffd54f','armR',{g:0});K.add('rf_g','ellipse',x+2,y+144,14,14,c2||'#ffd54f','armR',{g:1,c2:'#ffffff',sw:0})},
 whip:(K,x,y,c,c2)=>{K.add('wh_g','rect',x+2,y+6,8,30,'#3e2723','armR',{g:0});for(let i=0;i<9;i++)K.add('wh_l'+i,'ellipse',x+2+Math.sin(i*.9)*16,y+34+i*16,12-i*.6,14,i%2?c:(c2||c),'armR',{g:i>6?1:0,sw:1.5});K.add('wh_t','star',x+2+Math.sin(8*.9)*16,y+34+9*16,22,22,c2||'#ffffff','armR',{g:1,c2:c,sw:0})},
 twin:(K,x,y,c)=>{WP.dagger(K,x,y,c,'armR',1);WP.dagger(K,K.xl,192,c,'armL',.9)},
 lance:(K,x,y,c,tip)=>{WP.spear(K,x,y,c,tip,180);K.add('ln_f','tri',x+22,y+150,34,50,c,'armR',{r:100,o:.9,c2:lt(c,.5),sw:1})}
});
