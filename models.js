/* ===== Hand-built fighter models (layers on a skeleton). Designed in a 272x256 grid, shifted into a bigger window so nothing is cut off. ===== */
const OX=52,OY=88;
const _h=h=>{if(h.length==4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))};
const _t=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const dk=(c,f)=>_t(_h(c).map(v=>v*(1-f))),lt=(c,f)=>_t(_h(c).map(v=>v+(255-v)*f));
const PB2={slim:{tw:76,aw:21,lw:28,hw:62,ax:46},normal:{tw:92,aw:26,lw:34,hw:66,ax:56},bulky:{tw:124,aw:40,lw:48,hw:58,ax:82},huge:{tw:146,aw:50,lw:56,hw:50,ax:96}};
function mdl(o){const L=[],b=PB2[o.build||'normal'],tw=b.tw,sk=o.skin||'#f1c9a0',slv=o.sleeve||o.top,xl=128-b.ax,xr=128+b.ax;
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
 return L}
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
