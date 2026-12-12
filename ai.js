/* ---- CPU opponent: easy / normal / hard / adaptive ---- */
const AILV={easy:'Easy',normal:'Normal',hard:'Hard',adaptive:'Adaptive'};
const AILVD={easy:'Picks moves at random and rarely defends or heals. Good for learning.',normal:'Uses its strongest skills, heals when hurt and sometimes defends.',hard:'Reads your stance, finishes you off, plays defence smartly and thinks two turns ahead.',adaptive:'Everything Hard does, plus it learns how YOU play (it remembers across matches) and counters your habits.'};
const rnd=a=>a[Math.floor(RNG()*a.length)];
const usable=(p,e,m)=>!(p.en<cost(p,e,m)||sealed(p,m)||(m.cond=='low'&&p.hp>p.max*C.finalHp)||(m.cond=='f2'&&p.form!=2)||(m.lim=='once'&&p.usedSk[m.k]));
const aiCl=p=>({...p,fx:p.fx.slice(),usedSk:{...p.usedSk},it:{...p.it}});
/* expected damage of move m from a onto d given d's visible stance */
function aiHit(a,d,m){const I=skillInfo(m);let dmg=est(a,d,m),self=0;const st=d.stance;
 if(I.mine)return{dmg:dmg*.8,self:0};
 const ev=fxSum(d,'eva');if(ev&&!I.nodge)dmg*=1-clamp(ev*I.dodge,0,.6);
 if(st=='dodge'&&!I.nodge){const ch=clamp((DF.dodgeBase+(es(d,'spe')-es(a,'spe'))/400)*I.dodge,.05,.85);dmg*=1-ch}
 else if(st=='block'){const r=clamp(DF.blockBase+es(d,'def')/400,.4,.85)*(1-I.pierce);dmg*=1-r}
 else if(st=='counter'&&I.counter&&d.hp>dmg){self=Math.min(C.maxDmg,dmg*DF.counterDmg);dmg=0}
 const fxv=(m.fx||[]).reduce((t,f)=>{const x=fxDef(f.id);return t+(x?(x.target=='self'?.03:.06)*d.max*f.ch:0)},0);
 return{dmg:Math.min(dmg,d.hp)+fxv*.5,self,raw:dmg}}
const aiBest=(a,d)=>mv(a).filter(m=>a.en+E.turn>=cost(a,d,m)||usable(a,d,m)).reduce((b,m)=>{const h=aiHit({...a,stance:null},{...d,stance:null},m).dmg;return h>b.d?{d:h,m}:b},{d:0,m:null});
/* position value from p's point of view */
const aiVal=(p,e,tp,te)=>{const hp=Math.max(0,p.hp)/p.max-Math.max(0,e.hp)/e.max;let v=hp*100+(p.en-e.en)/E.max*8+(p.g-e.g)/G.max*5;
 if(e.hp<=0)v+=60;if(p.hp<=0)v-=60;if(tp&&te)v+=(tp.reduce((t,q)=>t+(q.hp>0?q.hp/q.max:0),0)-te.reduce((t,q)=>t+(q.hp>0?q.hp/q.max:0),0))*20;return v};
function aiCands(p,e,i){const L=[];mv(p).forEach(m=>{if(usable(p,e,m))L.push({a:{t:'atk',k:m.k},m,cat:cost(p,e,m)>=60?'atkHi':'atkLo'})});
 ['dodge','block','counter'].forEach(k=>L.push({a:{t:'def',k},cat:k}));
 if(p.it.potion&&p.hp<p.max*.8)L.push({a:{t:'item',k:'potion'},cat:'potion'});
 if(p.it.drink&&p.en<E.max-25)L.push({a:{t:'item',k:'drink'},cat:'drink'});
 if(i!=null)bench(i).forEach(q=>L.push({a:{t:'sw',q:PARTY[i].indexOf(q)},q,cat:'switch'}));
 if(p.form==1&&p.g>=G.max&&p.c.form2)L.push({a:{t:'tf'},cat:'tf'});return L}
/* apply candidate c by p onto e (expected value), returns [p2,e2] */
function aiSim(p,e,c){const p2=aiCl(p),e2=aiCl(e);p2.stance=null;
 if(c.a.t=='atk'){const h=aiHit(p,e,c.m);const co=cost(p,e,c.m);p2.en-=co;e2.hp-=h.dmg;p2.hp-=h.self;e2.stance=null;if(h.dmg>0||h.self>0){p2.en=Math.min(E.max,p2.en+E.onHit);e2.en=Math.min(E.max,e2.en+E.onHurt)}if(p.form==1)p2.g=Math.min(G.max,p2.g+G.attack)}
 else if(c.a.t=='def')p2.stance=c.a.k;
 else if(c.a.t=='item'){if(c.a.k=='potion')p2.hp=Math.min(p.max,p.hp+p.max*C.items.potion.heal);else p2.en=Math.min(E.max,p.en+C.items.drink.energy)}
 else if(c.a.t=='sw'){const q=aiCl(c.q);q.stance=null;return[q,e2]}
 else if(c.a.t=='tf'){const r=p.hp/p.max;p2.form=2;p2.s=statsOf(p.c,2);p2.max=Math.round(maxHp(statsOf(p.c,1))*hpMult(p.c));p2.hp=Math.max(1,r*p2.max);p2.g=0}
 return[p2,e2]}
/* what the foe is likely to do: learned (adaptive) */
const AIM=(()=>{const K='aimem',def=()=>({n:0,hi:{},lo:{}});let M=store.get(K,null)||def();
 const bucket=en=>en>=E.max*.6?'hi':'lo';
 return{M:()=>M,reset(){M=def();store.set(K,M)},
  obs(cat,aiEn){const b=M[bucket(aiEn)];b[cat]=(b[cat]||0)+1;M.n++;if(M.n>400){['hi','lo'].forEach(x=>{for(const k in M[x])M[x][k]*=.5});M.n=Math.round(M.n/2)}store.set(K,M)},
  freq(cat,aiEn){const b=M[bucket(aiEn)],t=Object.values(b).reduce((s,v)=>s+v,0);return t<4?null:((b[cat]||0)+.3)/(t+2)}}})();
const AICAT=(a,p)=>{if(a.t=='atk'){const m=mv(p).find(x=>x.k==a.k);return m&&skillCost(m)>=60?'atkHi':'atkLo'}return a.t=='def'?a.k:a.t=='item'?a.k:a.t=='sw'?'switch':a.t};
function aiPickAction(ix,lvl){const p=P[ix],e=P[1-ix],L=aiCands(p,e,ix),atk=L.filter(x=>x.a.t=='atk'),defs=L.filter(x=>x.a.t=='def'),pot=L.find(x=>x.a.k=='potion'),dr=L.find(x=>x.a.k=='drink'),tf=L.find(x=>x.a.t=='tf'),sw=L.filter(x=>x.a.t=='sw');
 const hurt=p.hp/p.max;
 if(lvl=='easy'){if(tf&&RNG()<.4)return tf.a;if(pot&&hurt<.4&&RNG()<.25)return pot.a;if(dr&&!atk.length&&RNG()<.5)return dr.a;if(atk.length&&RNG()<.82)return rnd(atk).a;return rnd(defs).a}
 if(lvl=='normal'){if(tf&&RNG()<.8)return tf.a;if(pot&&hurt<.33&&RNG()<.6)return pot.a;if(dr&&!atk.length&&RNG()<.6)return dr.a;
  if(sw.length&&hurt<.3&&RNG()<.25)return rnd(sw).a;
  if(atk.length){if(RNG()<.15&&e.en>=70)return rnd(defs).a;const sc=atk.map(x=>({x,s:aiHit(p,e,x.m).dmg*(.8+RNG()*.4)})).sort((a,b)=>b.s-a.s);return(RNG()<.75?sc[0]:rnd(sc)).x.a}
  return(dr?dr:rnd(defs)).a}
 /* hard + adaptive: look ahead. */
 const ad=lvl=='adaptive',eL=aiCands(e,p,1-ix).filter(x=>x.a.t!='sw'||ad);
 const eLs=eL.map(c=>{const [e2,p2]=aiSim(e,p,c);return{c,v:aiVal(e2,p2)}});
 /* prior: foe is a decent player (softmax of its own evaluation) */
 const T=ad?9:6,mx=Math.max(...eLs.map(x=>x.v));let wsum=0;eLs.forEach(x=>{x.w=Math.exp((x.v-mx)/T);wsum+=x.w});eLs.forEach(x=>x.w/=wsum);
 if(ad){const n=AIM.M().n,lam=Math.min(.85,n/14);if(lam>0){let s2=0;eLs.forEach(x=>{const f=AIM.freq(x.c.cat,p.en);if(f!=null)x.w=Math.pow(x.w+1e-4,1-lam)*Math.pow(f,lam);s2+=x.w});eLs.forEach(x=>x.w/=s2)}}
 const nxt=(p2,e2)=>{let b=-1e9;for(const c of aiCands(p2,e2,null)){if(c.a.t=='sw')continue;const [a3,b3]=aiSim(p2,e2,c);const v=aiVal(a3,b3);if(v>b)b=v}return b};
 let best=null,bv=-1e9;
 for(const c of L){const [p1,e1]=aiSim(p,e,c);let v;
  if(e1.hp<=0)v=200;
  else{const e1s=aiCl(e1);e1s.en=Math.min(E.max,e1s.en+E.turn+Math.floor(e1s.s.spe/10));v=0;
   for(const x of eLs){const cc=x.c.a.t=='sw'?x.c:x.c;const [e2,p2]=aiSim(e1s,p1,cc);const base=aiVal(p2,e2,PARTY[ix].map(q=>q==p?p2:q),PARTY[1-ix].map(q=>q==e?e2:q));const fut=ad?nxt(p2,e2)*.5+base*.5:base;v+=x.w*(p2.hp<=0?base-30:fut)}}
  if(c.a.t=='def')v-=1.2;if(c.a.t=='sw')v-=4;if(c.a.t=='item'&&c.a.k=='drink'&&p.en>E.max*.5)v-=6;
  if(c.a.t=='tf')v+=10;if(lvl=='hard')v+=RNG()*1.5;
  if(v>bv){bv=v;best=c}}
 return best.a}
/* choose a fresh fighter after a KO / in a draft */
const aiMatch=(q,e)=>{if(!q||!e)return 0;const a=aiBest({...q,stance:null},e),b=aiBest({...e,stance:null},q);return a.d/Math.max(1,e.hp)-b.d/Math.max(1,q.hp)};
function aiPickNext(rest,e,lvl){if(lvl=='easy'||lvl=='normal'&&RNG()<.5)return rnd(rest);return rest.map(q=>({q,s:aiMatch(q,e)+(lvl=='adaptive'?0:0)})).sort((a,b)=>b.s-a.s)[0].q}
function aiDraft(ROSTER,size,lvl,foe){const pool=ROSTER.slice().sort(()=>RNG()-.5),out=[];
 if(lvl=='easy'||lvl=='normal')return pool.slice(0,size);
 const score=c=>{const me=newP(c);return foe.length?foe.reduce((t,q)=>t+aiMatch(me,q),0)/foe.length:0};
 const sc=pool.map(c=>{try{return{c,s:score(c)+RNG()*.25}}catch(e){return{c,s:0}}}).sort((a,b)=>b.s-a.s);return sc.slice(0,size).map(x=>x.c)}
