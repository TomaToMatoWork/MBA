/* ===== v27: classes, sub-classes, class idles and the 20 gacha "what-if" skins. Load right after pack.js ===== */
const CLS={
 fighter:{n:'Fighter',i:'⚔️',c:'#ff6b57',d:'Frontline bruisers with big HP and damage.'},
 caster:{n:'Caster',i:'🔮',c:'#7c8cff',d:'Spell users with huge special attack.'},
 assassin:{n:'Assassin',i:'🗡️',c:'#b06bff',d:'Fast, fragile and deadly strikers.'},
 summoner:{n:'Summoner',i:'🌀',c:'#35e0b5',d:'Call on allies, nature and spirits. Tough and supportive.'},
 ranger:{n:'Ranger',i:'🏹',c:'#ffc233',d:'Mobile ranged attackers who control the field.'}};
const CLS_ORDER=['fighter','caster','assassin','summoner','ranger'];
/* base roster: class, sub-class */
const BASECLS={red:['fighter','Brawler'],p_aegis:['fighter','Guardian'],p_gorath:['fighter','Juggernaut'],p_rex:['fighter','Siegebreaker'],
 blue:['caster','Elementalist'],p_yuki:['caster','Cryomancer'],p_lumi:['caster','Healer'],p_sera:['caster','Mystic'],
 p_yoruka:['assassin','Shinobi'],p_raiden:['assassin','Blademaster'],p_jinx:['assassin','Trickster'],p_nyx:['assassin','Venomancer'],
 p_marin:['summoner','Tidecaller'],p_mira:['summoner','Druid'],p_zeke:['summoner','Necromancer'],p_vasto:['summoner','Hollow Lord'],
 p_sora:['ranger','Skirmisher'],p_kaede:['ranger','Dancer'],p_drako:['ranger','Wyrmrider'],p_ryuga:['ranger','Dragoon']};
/* class idle animations (each class moves differently when standing) */
Object.assign(AN,{
 idleFighter:{fps:6,mode:'loop',f:[{},{all:{dy:-2},armL:{dr:-6},armR:{dr:5}},{all:{dy:-4},armL:{dr:-10},armR:{dr:8},torso:{dr:-1}},{all:{dy:-2},armL:{dr:-6},armR:{dr:5}}]},
 idleCaster:{fps:6,mode:'loop',f:[{armR:{dr:-14}},{all:{dy:-5},armR:{dr:-20},head:{dr:2}},{all:{dy:-9},armR:{dr:-26},armL:{dr:10}},{all:{dy:-5},armR:{dr:-20},head:{dr:-2}}]},
 idleAssassin:{fps:7,mode:'loop',f:[{all:{dy:5,dx:-3},armR:{dr:-26},head:{dr:-3}},{all:{dy:6},armR:{dr:-30}},{all:{dy:5,dx:3},armR:{dr:-26},head:{dr:3}},{all:{dy:6},armR:{dr:-30}}]},
 idleRanger:{fps:9,mode:'loop',f:[{armL:{dr:6},armR:{dr:-6}},{all:{dy:-6},armL:{dr:-8},armR:{dr:8}},{armL:{dr:6},armR:{dr:-6}},{all:{dy:-3},armL:{dr:10},armR:{dr:-10}}]},
 idleSummoner:{fps:5,mode:'loop',f:[{armL:{dr:16},armR:{dr:-16}},{all:{dy:-3,ds:1.015},armL:{dr:24},armR:{dr:-24}},{all:{dy:-6,ds:1.025},armL:{dr:30},armR:{dr:-30},head:{dr:2}},{all:{dy:-3,ds:1.015},armL:{dr:24},armR:{dr:-24}}]}});
const CLS_IDLE={fighter:'idleFighter',caster:'idleCaster',assassin:'idleAssassin',summoner:'idleSummoner',ranger:'idleRanger'};
const CLS_POSE={fighter:{s1:'punch',s2:'kick',s3:'slam',s4:'charge',s5:'flurry',s6:'ult'},caster:{s1:'cast',s2:'shoot',s3:'cast',s4:'charge',s5:'ult',s6:'ult'},
 assassin:{s1:'slash',s2:'dash',s3:'flurry',s4:'charge',s5:'dash',s6:'ult'},summoner:{s1:'cast',s2:'charge',s3:'shoot',s4:'cast',s5:'ult',s6:'ult'},ranger:{s1:'shoot',s2:'dash',s3:'shoot',s4:'charge',s5:'shoot',s6:'ult'}};
/* class stat shaping */
const CLS_ST={fighter:{hp:1.12,atk:1.08,def:1.1,spa:.85,spd:1,spe:.92},caster:{hp:.92,atk:.8,def:.92,spa:1.2,spd:1.08,spe:1},assassin:{hp:.94,atk:1.12,def:.9,spa:.95,spd:.95,spe:1.18},
 summoner:{hp:1.05,atk:.9,def:1,spa:1.08,spd:1.12,spe:.98},ranger:{hp:.98,atk:1.06,def:.95,spa:1.06,spd:.98,spe:1.08}};

/* elements: colours, hue, move names, signature status effects, projectile art, transform style */
const EL={
 fire:{c:['#ff6d00','#ffd54f'],h:14,n:['Ember Strike','Blaze Arc','Inferno Rush','Heat Veil','Phoenix Cataclysm','Final: Sunfall'],fx:['burn','scorched'],pj:'flame',ts:'fire'},
 water:{c:['#29b6f6','#e1f5fe'],h:205,n:['Tide Strike','Wave Lash','Riptide Rush','Mist Veil','Tsunami Crash','Final: Abyssal Flood'],fx:['spedown','hinder'],pj:'bubble',ts:'aura'},
 ice:{c:['#80deea','#ffffff'],h:188,s:.85,l:.05,n:['Frost Strike','Glacier Arc','Icicle Rush','Snow Veil','Absolute Blizzard','Final: Permafrost'],fx:['freeze','brittle'],pj:'shard',ts:'ice'},
 grass:{c:['#66bb6a','#c8e6c9'],h:125,n:['Thorn Strike','Vine Lash','Bramble Rush','Bloom Veil','Verdant Tempest','Final: World Tree'],fx:['leech','hinder'],pj:'petal',ts:'aura'},
 electric:{c:['#ffd600','#fff9c4'],h:52,n:['Spark Strike','Chain Bolt','Volt Rush','Static Veil','Thunder Judgment','Final: Raijin Descent'],fx:['paralysis','exposed'],pj:'bolt',ts:'lightning'},
 dark:{c:['#7b1fa2','#ce93d8'],h:280,s:.9,l:-.08,n:['Shade Strike','Night Arc','Umbral Rush','Dusk Veil','Eclipse Burst','Final: Black Sun'],fx:['curse','dread'],pj:'skull',ts:'aura'},
 ghost:{c:['#9fa8da','#e8eaf6'],h:245,s:.7,n:['Wraith Strike','Soul Arc','Phantom Rush','Spirit Veil','Haunting Wail','Final: Ghost Parade'],fx:['dread','jinx'],pj:'rune',ts:'aura'},
 psychic:{c:['#ec407a','#f8bbd0'],h:320,n:['Mind Strike','Psy Arc','Warp Rush','Focus Veil','Astral Nova','Final: Mindbreak'],fx:['jinx','exposed'],pj:'crescent',ts:'sparkle'},
 fairy:{c:['#f48fb1','#ffffff'],h:335,l:.05,n:['Charm Strike','Glimmer Arc','Sparkle Rush','Dream Veil','Starlight Burst','Final: Aurora Wish'],fx:['sleep','atkdown'],pj:'star',ts:'sparkle'},
 poison:{c:['#ab47bc','#b2ff59'],h:290,n:['Toxic Strike','Venom Arc','Plague Rush','Miasma Veil','Blight Storm','Final: Pandemic'],fx:['poison','vulnerable'],pj:'bubble',ts:'aura'},
 rock:{c:['#a1887f','#d7ccc8'],h:28,s:.6,n:['Boulder Strike','Shard Arc','Quake Rush','Stone Veil','Meteor Crash','Final: Mountainfall'],fx:['brittle','spedown'],pj:'star',ts:'aura'},
 ground:{c:['#c0873f','#ffe0b2'],h:38,s:.8,n:['Dust Strike','Sand Arc','Tremor Rush','Dune Veil','Earthshatter','Final: Tectonic Ruin'],fx:['spedown','exposed'],pj:'ring',ts:'aura'},
 steel:{c:['#90a4ae','#eceff1'],h:210,s:.35,n:['Steel Strike','Blade Arc','Iron Rush','Alloy Veil','Titan Edge','Final: Forged Doom'],fx:['brittle','exposed'],pj:'slash',ts:'aura'},
 dragon:{c:['#ff5252','#ffd180'],h:355,n:['Fang Strike','Wyrm Arc','Draconic Rush','Scale Veil','Dragon Roar','Final: Ancient Wrath'],fx:['scorched','vulnerable'],pj:'rune',ts:'fire'},
 fight:{c:['#ff7043','#ffffff'],h:8,n:['Power Strike','Shock Arc','Combo Rush','Focus Stance','Burst Barrage','Final: Hundred Fists'],fx:['exposed','atkdown'],pj:'ring',ts:'aura'},
 flying:{c:['#4dd0e1','#e0f7fa'],h:190,n:['Gale Strike','Wind Arc','Dive Rush','Tail Wind','Cyclone Descent','Final: Sky Rend'],fx:['hinder','spedown'],pj:'crescent',ts:'aura'},
 bug:{c:['#9ccc65','#f0f4c3'],h:90,n:['Sting Strike','Silk Arc','Swarm Rush','Chitin Veil','Hive Storm','Final: Swarm Sovereign'],fx:['poison','hinder'],pj:'leaf',ts:'aura'}};
const EL_OF=e=>EL[e]||EL.fire;

/* ---------- colour re-mapping for skins ---------- */
const _hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!=mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx==r?(g-b)/d+(g<b?6:0):mx==g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]};
const _rgb=(h,s,l)=>{h/=360;const f=(p,q,t)=>{t<0&&(t+=1);t>1&&(t-=1);return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};if(!s){const v=Math.round(l*255);return[v,v,v]}const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return[f(p,q,h+1/3),f(p,q,h),f(p,q,h-1/3)].map(v=>Math.round(v*255))};
function skinRe(SK){const tg=SK.pal.h,sm=SK.pal.s==null?1:SK.pal.s,dl=SK.pal.l||0,src=SK.srcH||0;
 return c=>{if(!c||c[0]!='#'||c.length<7)return c;const a=c.slice(7),r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16),[h,s,l]=_hsl(r,g,b);
  if(s<.12){if(dl<0&&l>.15&&l<.9)return c;return c}
  let dh=((h-src+540)%360)-180,nh=(tg+dh*.3+360)%360,ns=Math.min(1,s*sm),nl=Math.max(0,Math.min(.97,l+dl*(l>.2&&l<.92?1:0)));
  const o=_rgb(nh,ns,nl);return '#'+o.map(v=>v.toString(16).padStart(2,'0')).join('')+a}}
const _KEEP=/^(head|headS|neck|ear|hand|nose|brow|mouth|bl\d|bl-|fang|scar|eyeP|eyeH)/;
function skinFin(L,SK){const re=skinRe(SK);L.forEach(l=>{if(l._x||_KEEP.test(l.n||''))return;l.c=re(l.c);l.c2=re(l.c2);l.s=re(l.s)});return L}
/* element aura behind the fighter */
const ELX={
 fire:(K,c,d)=>flames(K,[[34,130,56,120,-22],[222,130,56,120,22],[20,200,40,90,-38],[236,196,40,90,38],[128,36,50,80,0]],c,d),
 water:(K,c,d)=>[[40,100,26],[24,150,18],[220,108,22],[234,160,16],[64,52,14],[196,50,16]].forEach(([x,y,r],i)=>K.add('xo'+i,'ellipse',x,y,r,r,c,'torso',{g:1,c2:d,o:.8,sw:1.5,s:'#ffffffaa'})),
 ice:(K,c,d)=>[[36,110,22,76,-18],[220,110,22,76,18],[22,172,16,54,-30],[234,172,16,54,30],[128,20,20,60,0]].forEach(([x,y,w,h,r],i)=>K.add('xi'+i,'diamond',x,y,w,h,c,'torso',{g:1,c2:d,r,o:.92})),
 grass:(K,c,d)=>{for(let i=0;i<9;i++){const a=i*.7;K.add('xl'+i,'leaf',128+Math.cos(a)*104,130+Math.sin(a)*92,18,34,i%2?c:d,'torso',{r:i*40,g:1,c2:d,sw:0,o:.92})}},
 electric:(K,c,d)=>{[[36,110,16,80,-14],[220,110,16,80,14],[26,196,14,64,-26],[230,196,14,64,26]].forEach(([x,y,w,h,r],i)=>K.add('xb'+i,'bolt',x,y,w,h,c,'torso',{g:1,c2:d,r,sw:0,o:.95}));K.add('xg','ellipse',128,150,230,260,c,'torso',{g:1,c2:c+'00',o:.25,sw:0})},
 dark:(K,c,d)=>flames(K,[[30,140,58,130,-20],[226,140,58,130,20],[18,206,40,100,-36],[238,206,40,100,36],[128,30,46,84,0]],'#26103a','#9c27b0'),
 ghost:(K,c,d)=>flames(K,[[34,120,50,120,-16],[222,120,50,120,16],[20,196,40,100,-30],[236,196,40,100,30]],'#c5cae9','#ffffff'),
 psychic:(K,c,d)=>{K.add('xr1','ellipse',128,150,236,66,'#ffffff','torso',{o:0,sw:3,s:c,r:18});K.add('xr2','ellipse',128,150,236,66,'#ffffff','torso',{o:0,sw:3,s:d,r:-18});[[30,110],[226,96],[40,200],[220,196]].forEach(([x,y],i)=>K.add('xs'+i,'star',x,y,22,22,c,'torso',{g:1,c2:'#ffffff',sw:0}))},
 fairy:(K,c,d)=>{for(let i=0;i<9;i++){const a=i*.7+.3;K.add('xf'+i,i%3?'star':'heart',128+Math.cos(a)*108,130+Math.sin(a)*96,i%3?16:18,i%3?16:18,i%2?c:'#fff59d','torso',{g:1,c2:'#ffffff',sw:0,o:.95})}},
 poison:(K,c,d)=>{[[40,100,30],[24,160,20],[222,112,26],[234,170,18],[70,50,16],[190,46,18]].forEach(([x,y,r],i)=>K.add('xp'+i,'ellipse',x,y,r,r,i%2?c:d,'torso',{g:1,c2:'#ffffff',o:.75,sw:1.5,s:'#ffffff88'}))},
 rock:(K,c,d)=>[[40,104,36],[26,170,26],[220,110,34],[234,176,24],[128,22,30]].forEach(([x,y,r],i)=>K.add('xk'+i,'hex',x,y,r,r,i%2?c:d,'torso',{r:i*20})),
 ground:(K,c,d)=>[[40,236,34,80,-14],[84,246,30,60,-6],[172,246,30,60,6],[216,236,34,80,14]].forEach(([x,y,w,h,r],i)=>K.add('xg'+i,'tri',x,y,w,h,i%2?c:d,'torso',{r})),
 steel:(K,c,d)=>[[36,104,14,86,-16],[220,104,14,86,16],[26,180,12,70,-28],[230,180,12,70,28]].forEach(([x,y,w,h,r],i)=>K.add('xs'+i,'diamond',x,y,w,h,c,'torso',{r,c2:d,g:1})),
 dragon:(K,c,d)=>{for(const sd of[-1,1])K.add('xw'+sd,'wing',128+sd*(K.tw/2+64),100,76,160,c,'torso',{pv:[128+sd*K.tw/2,100],r:sd*-14,fx:sd>0?1:0,g:1,c2:d,o:.88})},
 fight:(K,c,d)=>{K.add('xr1','ellipse',128,150,240,250,'#ffffff','torso',{o:0,sw:5,s:c});K.add('xr2','ellipse',128,150,210,220,'#ffffff','torso',{o:0,sw:3,s:d});[[30,70,-30],[226,70,30],[20,230,-50],[236,230,50]].forEach(([x,y,r],i)=>K.add('xb'+i,'star',x,y,30,30,c,'torso',{g:1,c2:d,sw:0,r}))},
 flying:(K,c,d)=>{for(let i=0;i<3;i++)for(const sd of[-1,1])K.add('xf'+i+sd,'wing',128+sd*(K.tw/2+40+i*10),90+i*32,50-i*6,110-i*14,i%2?c:d,'torso',{pv:[128+sd*K.tw/2,100],r:sd*(-26+i*10),fx:sd>0?1:0,g:1,c2:'#ffffff',o:.92})},
 bug:(K,c,d)=>{for(const sd of[-1,1]){K.add('xw'+sd,'wing',128+sd*(K.tw/2+44),100,56,112,c,'torso',{pv:[128+sd*K.tw/2,100],r:sd*-30,fx:sd>0?1:0,g:1,c2:d,o:.7});K.add('xw2'+sd,'wing',128+sd*(K.tw/2+34),150,40,76,d,'torso',{pv:[128+sd*K.tw/2,110],r:sd*-52,fx:sd>0?1:0,o:.6})}}};
/* accessories: [back] drawn behind, [front] drawn on top */
const ACCB={
 wings:(K,c,d)=>wings2(K,c,d||c,2,118,104),
 tail:(K,c)=>{K.add('xtail','capsule',60,214,22,110,c,'torso',{pv:[100,184],r:62,g:1,c2:lt(c,.4)});K.add('xtailT','flame',34,262,28,44,lt(c,.3),'torso',{g:1,c2:c,r:-90})},
 cape:(K,c)=>K.add('xcape','trap',128,176,K.tw+56,150,c,'torso',{pv:[128,100],c2:dk(c,.4)})};
const ACCF={
 halo:(K,c)=>K.add('xhalo','ellipse',128,4,82,24,'#ffffff','head',{o:0,sw:5,s:c}),
 horns:(K,c)=>{for(const sd of[-1,1])K.add('xhorn'+sd,'moon',128+sd*(K.b.hw/2+10),26,36,70,c,'head',{r:sd*-12,fx:sd>0?1:0,g:1,c2:lt(c,.4)})},
 crown:(K,c)=>{K.add('xcr','trap',128,16,K.b.hw-8,20,c,'head',{fy:1,g:1,c2:lt(c,.5)});for(let i=-1;i<=1;i++)K.add('xcp'+i,'tri',128+i*16,0-Math.abs(i)*0,12,22,c,'head',{g:1,c2:lt(c,.5)})},
 spikes:(K,c)=>{for(const sd of[-1,1]){K.add('xsp'+sd,'tri',128+sd*(K.tw/2+14),88,22,42,c,'torso',{r:sd*28,g:1});K.add('xsp2'+sd,'tri',128+sd*(K.tw/2+24),100,16,30,c,'torso',{r:sd*58})}},
 headband:(K,c)=>{K.add('xhb','rect',128,50,K.b.hw+6,9,c,'head',{g:0});K.add('xhbt','capsule',128+K.b.hw/2+14,56,12,52,c,'head',{r:-52,g:0})},
 mask:(K,c)=>K.add('xmk','trap',128,84,K.b.hw-8,30,c,'head',{g:0,o:.95,sw:1.5})};
function skinPatch(o,SK){const pre0=o.pre,post0=o.post,wp=SK.f==2&&SK.wp2?SK.wp2:SK.wp,el=EL_OF(SK.el[0]),c=el.c;
 const mark=(K,fn)=>{const n0=K.L.length;fn();for(let i=n0;i<K.L.length;i++)K.L[i]._x=1};
 return{...o,
  pre:K=>{mark(K,()=>{(ELX[SK.el[0]]||ELX.fire)(K,SK.f==2?c[1]:c[0],SK.f==2?c[0]:c[1]);(SK.acc||[]).forEach(a=>{const[n,c1,c2]=a.split(':');if(ACCB[n])ACCB[n](K,c1,c2)})});if(pre0)pre0(K)},
  weapon:wp&&WP[wp[0]]?(K,x,y)=>mark(K,()=>WP[wp[0]](K,x,y,...wp.slice(1))):o.weapon,
  post:K=>{if(post0)post0(K);mark(K,()=>{(SK.acc||[]).forEach(a=>{const[n,c1,c2]=a.split(':');if(ACCF[n])ACCF[n](K,c1,c2)});if(SK.f==2)K.add('xeye','star',128,66,10,10,c[1],'head',{g:1,c2:'#ffffff',sw:0,o:0})})}}}
function skinModel(d,f){window._SKIN={...d.skin,f};try{return MODELS[d.skinOf](f)}finally{window._SKIN=null}}

/* ---------- the 20 what-if skins (gacha only) ---------- */
const SKINS=[
 {b:'red',n:'Ryuken: Thunder Monk',tag:'Lightning in my fists!',el:['electric','fight'],cls:['assassin','Striker'],tr:'tr_haste',r:'SR',wp:['bo','#ffd60a','#fff59d'],wp2:['claws','#fff59d','#ffd60a'],acc:['headband:#ffd60a'],f2:'Raijin Fist'},
 {b:'blue',n:'Kaito: Inferno Sage',tag:'Burn bright, burn true.',el:['fire','psychic'],cls:['caster','Pyromancer'],tr:'tr_sage',r:'SSR',wp:['tome','#b71c1c','#ffd54f'],wp2:['tome','#ffffff','#ff3d00'],acc:['crown:#ffd54f'],f2:'Phoenix Archmage'},
 {b:'p_sora',n:'Sora: Verdant Gale',tag:'The wind never misses.',el:['grass','flying'],cls:['ranger','Archer'],tr:'tr_focus',r:'SR',wp:['bow','#66bb6a','#c8e6c9'],wp2:['bow','#fff59d','#ffffff'],acc:['wings:#a5d6a7:#f1f8e9'],f2:'Skyfall Hunter'},
 {b:'p_mira',n:'Mira: Hive Queen',tag:'The swarm obeys.',el:['poison','bug'],cls:['summoner','Swarmcaller'],tr:'tr_thorn',r:'SR',wp:['whip','#ab47bc','#b2ff59'],wp2:['whip','#76ff03','#ffffff'],acc:['horns:#b2ff59'],f2:'Swarm Empress'},
 {b:'p_zeke',n:'Zeke: Dawn Knight',tag:'Even night bows to the sun.',el:['fairy','steel'],cls:['fighter','Paladin'],tr:'tr_bulwark',r:'SSR',wp:['great','#fff3e0','#ffd54f'],wp2:['halberd','#ffd54f','#ffffff'],acc:['halo:#ffd54f','cape:#f8bbd0'],f2:'Aurora Paladin'},
 {b:'p_gorath',n:'Gorath: Storm Colossus',tag:'Charging... fire!',el:['electric','steel'],cls:['ranger','Artillery'],tr:'tr_overdrive',r:'SR',wp:['rifle','#78909c','#ffd600'],wp2:['rifle','#eceff1','#00e5ff'],acc:['spikes:#ffd600'],f2:'Thunder Titan'},
 {b:'p_lumi',n:'Lumi: Dusk Seraph',tag:'Every light casts a shadow.',el:['dark','ghost'],cls:['caster','Hexer'],tr:'tr_vamp',r:'SSR',wp:['scythe','#7e57c2','#ce93d8',130],wp2:['scythe','#ede7f6','#ba68c8',150],acc:['halo:#ce93d8'],f2:'Twilight Reaper'},
 {b:'p_drako',n:'Drako: Tide Dragoon',tag:'Dive into the deep!',el:['water','dragon'],cls:['summoner','Wyrmcaller'],tr:'tr_regen',r:'SR',wp:['lance','#4dd0e1','#e0f7fa'],wp2:['trident','#00b8d4','#b2ebf2'],acc:['tail:#26c6da'],f2:'Leviathan Lord'},
 {b:'p_yuki',n:'Yuki: Blaze Empress',tag:'What if winter burned?',el:['fire','fairy'],cls:['summoner','Phoenix'],tr:'tr_phoenix',r:'UR',wp:['fan','#ff7043','#ffd54f'],wp2:['naginata','#ff3d00','#ffd54f'],acc:['wings:#ff8a65:#ffd180','crown:#ffd54f'],f2:'Phoenix Empress'},
 {b:'p_nyx',n:'Nyx: Frost Widow',tag:'Patient. Cold. Deadly.',el:['ice','bug'],cls:['ranger','Trapper'],tr:'tr_predator',r:'SR',wp:['bow','#80deea','#ffffff'],wp2:['claws','#e0f7fa','#80deea'],acc:['mask:#b3e5fc'],f2:'Rime Queen'},
 {b:'p_aegis',n:'Aegis: Flame Templar',tag:'My oath burns eternal.',el:['fire','steel'],cls:['caster','Warcaster'],tr:'tr_focus',r:'SR',wp:['hammer','#ff7043','#ffd54f'],wp2:['hammer','#ffd54f','#ffffff',1],acc:['cape:#b71c1c'],f2:'Solar Templar'},
 {b:'p_sera',n:'Sera: Blood Moon',tag:'The moon hungers.',el:['dark','psychic'],cls:['assassin','Huntress'],tr:'tr_siphon',r:'SSR',wp:['twin','#ef5350'],wp2:['kusari','#ef5350'],acc:['horns:#ef5350'],f2:'Crimson Eclipse'},
 {b:'p_marin',n:'Marin: Tempest Siren',tag:'Ride the lightning!',el:['electric','water'],cls:['ranger','Gunner'],tr:'tr_gale',r:'SR',wp:['rifle','#29b6f6','#fff176'],wp2:['rifle','#fff176','#29b6f6'],acc:['tail:#29b6f6'],f2:'Storm Siren'},
 {b:'p_jinx',n:'Jinx: Lucky Charm',tag:'Heads you win, tails you win!',el:['fairy','psychic'],cls:['caster','Gambler'],tr:'tr_lucky',r:'SSR',wp:['tome','#ec407a','#fff59d'],wp2:['joker','#ffd54f'],acc:['halo:#fff59d'],f2:'Wild Fortune'},
 {b:'p_rex',n:'Rex: Inferno Forge',tag:'Hot metal, hotter temper.',el:['fire','rock'],cls:['fighter','Forgemaster'],tr:'tr_berserk',r:'SR',wp:['axe','#ff7043','#ffd54f'],wp2:['axe','#ffab00','#ffffff',1],acc:['spikes:#ff6d00'],f2:'Magma Forge'},
 {b:'p_raiden',n:'Raiden: Thunder God',tag:'Heaven\'s wrath, delivered.',el:['electric','steel'],cls:['fighter','Duelist'],tr:'tr_overdrive',r:'UR',wp:['lance','#fff176','#ffffff'],wp2:['odachi','#fffde7','#ffeb3b'],acc:['halo:#fff176'],f2:'Raijin Unbound'},
 {b:'p_yoruka',n:'Yoruka: Spirit Medium',tag:'They are all around us.',el:['ghost','psychic'],cls:['summoner','Medium'],tr:'tr_zen',r:'SSR',wp:['crescent','#9fa8da','#e8eaf6'],wp2:['tome','#9fa8da','#ffffff'],acc:['mask:#e8eaf6'],f2:'Spirit Queen'},
 {b:'p_kaede',n:'Kaede: Valkyrie Bloom',tag:'Petals, then steel.',el:['fairy','fight'],cls:['fighter','Valkyrie'],tr:'tr_berserk',r:'SR',wp:['axe','#f8bbd0','#ffffff'],wp2:['halberd','#f48fb1','#ffffff'],acc:['wings:#ffffff:#f8bbd0','halo:#f8bbd0'],f2:'Battle Maiden'},
 {b:'p_ryuga',n:'Ryuga: Frost Dragon Lord',tag:'Cold flames, colder heart.',el:['ice','dragon'],cls:['caster','Dragonmage'],tr:'tr_sage',r:'UR',wp:['crescent','#4fc3f7','#e1f5fe'],wp2:['tome','#e1f5fe','#4fc3f7'],acc:['horns:#b3e5fc','wings:#4fc3f7:#e1f5fe'],f2:'Glacier Wyrm'},
 {b:'p_vasto',n:'Vasto: Aureate Sovereign',tag:'...Light, at last.',el:['fairy','dragon'],cls:['fighter','Warlord'],tr:'tr_bulwark',r:'UR',wp:['halberd','#ffd54f','#ffffff'],wp2:['great','#fffde7','#ffd54f'],acc:['crown:#ffd54f','wings:#fff8e1:#ffe082'],f2:'Golden King'}];

(function applyClasses(){
 const byId=Object.fromEntries(PACKDEF.map(d=>[d.id,d]));
 PACKDEF.forEach(d=>{const k=BASECLS[d.id];if(k){d.cls=k[0];d.sub=k[1];d.idle=CLS_IDLE[k[0]]}});
 const mul=(st,cls)=>{const m=CLS_ST[cls],o={};for(const k in st)o[k]=Math.max(10,Math.round(st[k]*(m[k]||1)));return o};
 SKINS.forEach(S=>{const d=byId[S.b];if(!d)return;const e1=EL_OF(S.el[0]),e2=EL_OF(S.el[1]),first=d.name.split(' ')[0];
  const ratio=((a,b)=>{const A=CLS_ST[a],B=CLS_ST[b],o={};for(const k in A)o[k]=B[k]/A[k];return o})(d.cls,S.cls[0]);
  const stats={};for(const k in d.stats)stats[k]=Math.max(10,Math.round(d.stats[k]*(ratio[k]||1)));
  /* element mapping: base elements in order of appearance -> the new pair */
  const seen=[],mapU=u=>{if(u=='normal')return u;let i=seen.indexOf(u);if(i<0){seen.push(u);i=seen.length-1}return S.el[i%2]};
  const moves=d.moves.map((m,i)=>{const n={...m},u=mapU(m.u),E=EL_OF(u);n.u=u;n.n=E.n[i];
   if(n.kind!='sup'){const old=(m.fx&&m.fx[0])?m.fx[0].ch:0;
    if(i==0)n.fx=undefined;else n.fx=i>=4?[{id:E.fx[1],ch:i==5?1:.8}]:[{id:E.fx[0],ch:old||.35}];
    if(n.fx===undefined)delete n.fx;
    if(m.pj||(m.ra=='ranged'&&i>0))n.pj=[E.pj,E.c[0],E.c[1]];else delete n.pj}
   return n});
  const f2=d.form2,tr=S.tr,names=moves.map(m=>m.n);
  const sk={id:S.b+'_sk',skinOf:S.b,skin:{...S,srcH:_hsl(...[1,3,5].map(i=>parseInt(d.color.slice(i,i+2),16)))[0],pal:{h:e1.h,s:e1.s,l:e1.l||0}},
   gacha:S.r,clash:1,tag:S.tag,name:S.n,role:`${S.cls[1]} · ${S.el[0]}/${S.el[1]}`,color:e1.c[0],types:[...S.el],tstyle:e1.ts,
   desc:`What if ${first} was a ${CLS[S.cls[0]].n} (${S.cls[1]}) of ${S.el[0]} and ${S.el[1]}? New weapon, new element, new status effects and a new transformation.`,
   stats:mul(stats,S.cls[0]),base:d.base,size:d.size,pose:{...CLS_POSE[S.cls[0]]},idle:CLS_IDLE[S.cls[0]],cls:S.cls[0],sub:S.cls[1],
   moves,form2:{...f2,name:`${first}: ${S.f2}`,color:e1.c[1],desc:`${S.f2}: the skin's second form. Trait changes to ${tr.replace('tr_','')}, and the weapon is replaced.`,trait:tr,traitDef:undefined,names:[...names.slice(0,5),names[5]],ui:moves.map(m=>m.u)}};
  delete sk.form2.traitDef;
  PACKDEF.push(sk)});
})();
const SKIN_IDS=SKINS.map(s=>s.b+'_sk');
/* ---------- UI helpers ---------- */
const clsI=c=>c&&c.cls&&CLS[c.cls]?CLS[c.cls].i:'';
const clsTag=c=>c&&c.cls&&CLS[c.cls]?`${CLS[c.cls].i} ${CLS[c.cls].n} · ${c.sub||''}`:'';
function clsSort(list){const o=c=>(CLS_ORDER.indexOf(c.cls)+1||9)*10+(c.skinOf?1:0);return list.map((c,i)=>[c,i]).sort((a,b)=>o(a[0])-o(b[0])||a[1]-b[1]).map(x=>x[0])}
/* ---------- skin picker: roster shows the 20 fighters; owned skins are toggled per fighter ---------- */
const SKB={SR:1.04,SSR:1.06,UR:1.08};
function buildRoster(list){window.ALLCH=list;const sk=list.filter(c=>c.skinOf&&ECO.owns(c.id)),allb=list.filter(c=>!c.skinOf),base=allb.filter(c=>ECO.has(c.id));window.ALLBASE=clsSort(allb);
 base.forEach(b=>{b._sks=sk.filter(s=>s.skinOf==b.id);b._sks.forEach(s=>s._base=b)});
 const sel=ECO.S.skinSel||{};return clsSort(base).map(b=>b._sks.find(s=>s.id==sel[b.id])||b)}
function toggleSkin(arr,i){const c=arr[i],b=c._base||c;if(!b._sks||!b._sks.length)return c;const to=c.skinOf?b:b._sks[0];ECO.S.skinSel=ECO.S.skinSel||{};ECO.S.skinSel[b.id]=to.skinOf?to.id:'';ECO.save();arr[i]=to;return to}
const skBadge=(c,i)=>{const b=c._base||c;return b._sks&&b._sks.length?`<span class="skb${c.skinOf?' on':''}" data-k="${i}" title="Skin: ${c.skinOf?'ON (+'+Math.round((SKB[c.gacha]-1)*100)+'% stats)':'OFF'}">✨</span>`:''};
