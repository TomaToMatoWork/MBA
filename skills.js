/* Types (Pokemon chart, with HSR-style element names), skill attributes, skill cost, old-save migration */
const IMM=.25; // "no effect" matchups still deal a trickle so fights keep going
const TCH={normal:{half:['rock','steel'],zero:['ghost']},
 fire:{dbl:['grass','ice','bug','steel'],half:['fire','water','rock','dragon']},
 water:{dbl:['fire','ground','rock'],half:['water','grass','dragon']},
 grass:{dbl:['water','ground','rock'],half:['fire','grass','poison','flying','bug','dragon','steel']},
 electric:{dbl:['water','flying'],half:['electric','grass','dragon'],zero:['ground']},
 ice:{dbl:['grass','ground','flying','dragon'],half:['fire','water','ice','steel']},
 fight:{dbl:['normal','ice','rock','dark','steel'],half:['poison','flying','psychic','bug','fairy'],zero:['ghost']},
 poison:{dbl:['grass','fairy'],half:['poison','ground','rock','ghost'],zero:['steel']},
 ground:{dbl:['fire','electric','poison','rock','steel'],half:['grass','bug'],zero:['flying']},
 flying:{dbl:['grass','fight','bug'],half:['electric','rock','steel']},
 psychic:{dbl:['fight','poison'],half:['psychic','steel'],zero:['dark']},
 bug:{dbl:['grass','psychic','dark'],half:['fire','fight','poison','flying','ghost','steel','fairy']},
 rock:{dbl:['fire','ice','flying','bug'],half:['fight','ground','steel']},
 ghost:{dbl:['psychic','ghost'],half:['dark'],zero:['normal']},
 dragon:{dbl:['dragon'],half:['steel'],zero:['fairy']},
 dark:{dbl:['psychic','ghost'],half:['fight','dark','fairy']},
 steel:{dbl:['ice','rock','fairy'],half:['fire','water','electric','steel']},
 fairy:{dbl:['fight','dragon','dark'],half:['fire','poison','steel']},
 sound:{dbl:['crystal','ice','ghost'],half:['steel','rock','cosmic']},crystal:{dbl:['fire','flying','poison'],half:['steel','rock','electric']},cosmic:{dbl:['dragon','psychic','fairy'],half:['steel','dark','cosmic']}};
/* the new elements also change how older types hit them */
(()=>{const a=(t,k,v)=>{(TCH[t][k]=TCH[t][k]||[]).push(v)};a('steel','dbl','crystal');a('ground','dbl','crystal');a('electric','dbl','sound');a('bug','dbl','sound');a('dark','dbl','cosmic');a('fight','half','cosmic');a('ghost','half','sound')})();
const TYPELIST=Object.keys(TCH);
const TLABEL={normal:'Normal (Physical)',fire:'Fire',water:'Water',grass:'Grass (Nature)',electric:'Electric (Lightning)',ice:'Ice',fight:'Fighting',poison:'Poison',ground:'Ground',flying:'Flying (Wind)',psychic:'Psychic (Quantum)',bug:'Bug',rock:'Rock',ghost:'Ghost (Imaginary)',dragon:'Dragon',dark:'Dark',steel:'Steel',fairy:'Fairy (Light)',sound:'Sound (Sonic)',crystal:'Crystal (Gem)',cosmic:'Cosmic (Space)'};
const TCOL={normal:'#a8a77a',fire:'#ee8130',water:'#6390f0',grass:'#7ac74c',electric:'#f7d02c',ice:'#96d9d6',fight:'#c22e28',poison:'#a33ea1',ground:'#e2bf65',flying:'#a98ff3',psychic:'#f95587',bug:'#a6b91a',rock:'#b6a136',ghost:'#735797',dragon:'#6f35fc',dark:'#705746',steel:'#b7b7ce',fairy:'#ee99ac',sound:'#17b8a6',crystal:'#2bd9ff',cosmic:'#4f46e5'};
function typeMult(att,def){const c=TCH[att];if(!c)return 1;let m=1;(def||[]).forEach(t=>{if(c.dbl&&c.dbl.includes(t))m*=2;else if(c.half&&c.half.includes(t))m*=.5;else if(c.zero&&c.zero.includes(t))m*=IMM});return Math.max(IMM,Math.min(4,m))}
const weakness=types=>{const w=[],r=[];TYPELIST.forEach(a=>{const m=typeMult(a,types);if(m>1)w.push([a,m]);else if(m<1)r.push([a,m])});return{w,r}};
const typeChips=ts=>(ts||['normal']).map(t=>`<span class="tchip" style="background:${TCOL[t]||'#777'}">${t}</span>`).join('');
/* ---- elemental reactions: a skill of type t hitting a target that carries status e ---- */
const REACT=[
 {e:'wet',t:['electric'],m:1.5,use:1,n:'Electro-Charged'},
 {e:'wet',t:['ice'],m:1.3,use:1,n:'Flash Freeze',give:'freeze'},
 {e:'burn',t:['water'],m:1.25,use:1,n:'Steam Burst'},
 {e:'freeze',t:['fire'],m:1.4,use:1,n:'Melt'},
 {e:'freeze',t:['fight','rock','steel','ground'],m:1.4,use:1,n:'Shatter'},
 {e:'toxic',t:['fire'],m:1.3,use:1,n:'Toxic Blaze'},
 {e:'poison',t:['fire'],m:1.2,use:1,n:'Toxic Blaze'},
 {e:'leech',t:['fire'],m:1.35,use:1,n:'Wildfire'},
 {e:'curse',t:['fairy'],m:1.25,use:1,n:'Purifying Light'},
 {e:'soulmark',t:['ghost','dark','psychic'],m:1.25,use:0,n:'Soul Resonance'},
 {e:'paralysis',t:['ground','rock'],m:1.2,use:1,n:'Grounded'},
 {e:'wet',t:['sound'],m:1.35,use:0,n:'Sonic Wave'},
 {e:'freeze',t:['sound'],m:1.5,use:1,n:'Glass Break'},
 {e:'burn',t:['crystal'],m:1.3,use:0,n:'Prism Flare'},
 {e:'soulmark',t:['cosmic'],m:1.3,use:1,n:'Gravity Well'},
 {e:'vulnerable',t:['cosmic','sound'],m:1.15,use:0,n:'Exposed'}];
const reactOf=(d,m)=>{const ts=[m.u,m.ux].filter(Boolean),on=(d.fx||[]).map(e=>e.id);return REACT.filter(r=>on.includes(r.e)&&r.t.some(t=>ts.includes(t))).sort((a,b)=>b.m-a.m)};
const reactMult=(d,m)=>{const r=reactOf(d,m)[0];return r?r.m:1};
/* ---- skill attributes ---- */
const RANGE={melee:{n:'Melee',note:'Adjacent / very short',counter:1},ranged:{n:'Ranged',note:'Beyond melee distance'},global:{n:'Global',note:'Unlimited / full map',nodge:1,mult:.9}};
const SHAPE={single:{n:'Single Target',note:'One unit only',mult:1.1},pb:{n:'Point-Blank',note:'Around the caster',mult:1.2},pbaoe:{n:'Circular (PBAoE)',note:'Radial zone, placed',dodge:.5},
 cone:{n:'Conical / Cone',note:'Fan-shaped, forward (2 hits)',hits:[.6,.6]},line:{n:'Line / Column',note:'Straight strip (ignores half of Block)',pierce:.5},
 box:{n:'Rectangular / Box',note:'Box-shaped zone (hard to dodge)',dodge:.3},spray:{n:'Spray',note:'Cone from character (3 small hits)',hits:[.4,.4,.4]},
 trample:{n:'Trample / Path',note:'Along movement path (2 hits)',hits:[.65,.65],lunge:1},gaoe:{n:'Global AoE',note:'Entire map / all (cannot be dodged)',nodge:1,mult:.85}};
const DELIV={'':{n:'None (direct hit)',note:'Plain strike'},hitscan:{n:'Hitscan',note:'Instant, no travel time (harder to dodge)',dodge:.5,vis:'flash'},straight:{n:'Projectile (straight)',note:'Travels in a line',vis:'proj'},
 arc:{n:'Arcing projectile',note:'Curved trajectory (easier to dodge)',dodge:1.25,vis:'arc'},pierce:{n:'Piercing',note:'Passes through targets (ignores 60% of Block)',pierce:.6,vis:'proj'},
 nopierce:{n:'Non-piercing',note:'Stops at first hit',vis:'proj'},homing:{n:'Homing',note:'Locks onto target (very hard to dodge)',dodge:.3,vis:'proj'},
 return:{n:'Returning',note:'Comes back (boomerang, 2 hits)',hits:[1,.5],vis:'boom'},bounce:{n:'Bouncing',note:'Bounces off ground (2 hits)',hits:[.7,.5],vis:'bounce'},
 chain:{n:'Chained',note:'Jumps between targets (3 hits)',hits:[1,.6,.4],vis:'proj'},beam:{n:'Beam / Laser',note:'Continuous, over time (3 ticks)',hits:[.45,.45,.45],vis:'beam'},
 whip:{n:'Whip',note:'Instant column, one hit (ignores half of Block)',pierce:.5,vis:'whip'},splash:{n:'Splash',note:'On impact, small radius (+15%)',mult:1.15,vis:'proj'},
 mine:{n:'Mine',note:'Planted / thrown, delayed (hits next turn, +40%)',mine:1,mult:1.4,vis:'proj'},throw:{n:'Throwable weapon',note:'Throw & retrieve (+15%, gives back 10 energy)',mult:1.15,regen:10,vis:'spin'}};
function skillInfo(m){const R=RANGE[m.ra||'melee']||RANGE.melee,S=SHAPE[m.sh||'single']||SHAPE.single,Dl=DELIV[m.dl||'']||DELIV[''];
 const hits=Dl.hits||S.hits||[1];return{hits,sum:hits.reduce((a,b)=>a+b,0),mult:(R.mult||1)*(S.mult||1)*(Dl.mult||1)*(m.cond=='low'?1.4:1),pierce:Math.max(S.pierce||0,Dl.pierce||0),dodge:(S.dodge||1)*(Dl.dodge||1),nodge:!!(R.nodge||S.nodge),counter:!!R.counter,
  vis:Dl.vis||((m.ra||'melee')=='melee'?'lunge':'proj'),mine:!!Dl.mine,regen:Dl.regen||0}}
function skillCost(m){const i=skillInfo(m),pw=m.p*i.sum*i.mult;let c=pw<=50?0:pw<=90?pw-50:pw<=150?40+(pw-90)*1.5:130+(pw-150)*1.7;c+=(m.fx||[]).filter(Boolean).reduce((t,f)=>{const d=fxDef(f.id);return t+((d&&d.cost)||0)*(f.ch||.5)},0);return Math.min(300,Math.round(c/5)*5)}
const SKDEF=[{n:'Basic Strike',p:45,t:'p',ra:'melee',sh:'single',dl:''},{n:'Skill 2',p:80,t:'s',ra:'ranged',sh:'single',dl:'straight'},{n:'Skill 3',p:190,t:'p',ra:'melee',sh:'single',dl:''},
 {n:'Skill 4',p:60,t:'s',ra:'ranged',sh:'cone',dl:'straight',off:1},{n:'Skill 5',p:60,t:'p',ra:'melee',sh:'single',dl:'',off:1},{n:'Skill 6',p:60,t:'s',ra:'ranged',sh:'single',dl:'homing',off:1}];
/* ---- old saves (basic/ability/range/final/ult) -> skills s1..s6 ---- */
const OLDK={basic:'s1',ability:'s2',range:'s3',final:'s4',ult:'s5'};
function migrateChar(c){if(!c||!c.moves||!c.moves[0]||c.moves[0].k!='basic')return c;
 const mk=o=>{if(!o)return o;const r={};for(const k in o){const m=k.match(/^(f2_)?(basic|ability|range|final|ult)$/);r[m?(m[1]||'')+OLDK[m[2]]:k]=o[k]}return r};
 c.sprites=mk(c.sprites);c.sprites2=mk(c.sprites2);c.sfx=mk(c.sfx);c.scales=mk(c.scales);c.anim=mk(c.anim);
 const T=[{ra:'melee',sh:'single',dl:''},{ra:'melee',sh:'single',dl:''},{ra:'ranged',sh:'single',dl:'straight'},{ra:'melee',sh:'pbaoe',dl:'',cond:'low',lim:'once',exh:1},{ra:'melee',sh:'single',dl:''}];
 c.moves=c.moves.slice(0,5).map((m,i)=>({...m,...T[i],k:'s'+(i+1),p:i==3?Math.min(m.p,230):m.p})).concat([{...SKDEF[5],k:'s6',n:'Skill 6',u:'',off:1}]);
 const f=c.form2;if(f){['names','ui'].forEach(a=>{f[a]=(f[a]||[]).slice(0,5);f[a][5]=a=='names'?'Skill 6':''})}
 c.types=c.types||['normal'];c.v=3;return c}

/* ---- hybrid & multi-hybrid elements (2 types = hybrid, 3-4 = multi-hybrid) ---- */
const tshort=t=>(TLABEL[t]||t).split(' ')[0];
const HYBRIDS=[{n:'Steam',t:['fire','water']},{n:'Magma',t:['fire','ground']},{n:'Storm',t:['electric','flying']},{n:'Blizzard',t:['ice','flying']},{n:'Frostfire',t:['fire','ice']},{n:'Swamp',t:['water','poison']},{n:'Smog',t:['fire','poison']},{n:'Quake',t:['ground','rock']},{n:'Phantom',t:['ghost','psychic']},{n:'Shadow Blade',t:['dark','steel']},{n:'Thunder Fist',t:['electric','fight']},{n:'Dragon Knight',t:['dragon','steel']},{n:'Pixie',t:['fairy','flying']},{n:'Moonlit',t:['fairy','psychic']},{n:'Enchanted Forest',t:['fairy','grass']},{n:'Wyrm Slayer',t:['fairy','fight']},
 {n:'Void',t:['dark','ghost','psychic']},{n:'Primal',t:['fire','water','grass']},{n:'Tempest',t:['water','electric','flying']},{n:'Venom Fang',t:['poison','bug','dark']},{n:'Abyss',t:['water','dark','ghost']},{n:'Celestial',t:['psychic','flying','steel']},{n:'Seraph',t:['fairy','flying','psychic']},{n:'Court of Thorns',t:['fairy','grass','poison']},{n:'Elemental Lord',t:['fire','water','electric','grass']},{n:'Chaos',t:['dragon','dark','ghost','fire']}];
const hybridName=ts=>{ts=(ts||[]).filter(Boolean);if(ts.length<2)return ts[0]?tshort(ts[0]):'Normal';const k=[...ts].sort().join(),h=HYBRIDS.find(x=>[...x.t].sort().join()==k),p=ts.map(tshort).join(' + ');return h?h.n+' ('+p+')':p};
const hybridTier=ts=>{const n=(ts||[]).filter(Boolean).length;return n>=3?'Multi-hybrid':n==2?'Hybrid':'Pure type'};
const stabFor=n=>n<=1?1.3:n==2?1.25:n==3?1.2:1.15; // own-type bonus shrinks as a fighter mixes more types
const moveMult=(m,def)=>Math.max(IMM,Math.min(4,typeMult(m.u,def)*(m.ux?typeMult(m.ux,def):1))); // hybrid skills: both types apply
const moveStab=(m,atk)=>{const a=(atk||[]).filter(Boolean);return(a.includes(m.u)||(m.ux&&a.includes(m.ux)))?stabFor(a.length):1};

/* ---- arena fields: favoured elements deal +20%, weak elements -15% ---- */
const STAGES=[{n:'Sunset Dojo',ic:'⛩️',up:['fight','fire'],down:['ghost','fairy']},{n:'Neon City',ic:'🌃',up:['electric','psychic'],down:['ground','grass']},{n:'Misty Forest',ic:'🌲',up:['grass','bug'],down:['fire','ice']},{n:'Volcano',ic:'🌋',up:['fire','ground'],down:['water','ice']},{n:'Frozen Cave',ic:'🧊',up:['ice','rock'],down:['fire','flying']},{n:'Sky Temple',ic:'☁️',up:['flying','fairy'],down:['ground','dark']},{n:'Haunted Hall',ic:'🏚️',up:['ghost','dark'],down:['fairy','normal']},{n:'Toxic Swamp',ic:'☣️',up:['poison','water'],down:['steel','electric']}];
const FUP=1.2,FDN=.85;
