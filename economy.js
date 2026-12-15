/* ECO: currencies, inventory, shop, gacha (Soul Resonance), daily login, quests and battle rewards. Stored in localStorage (mba_eco). */
const ECO=(()=>{
 const KEY='mba_eco';
 const ITEMS={potion:{n:'Potion',i:'🧪',d:'Heal 35% HP.',p:120,mode:'both'},elixir:{n:'Elixir',i:'💊',d:'Heal 70% HP and cleanse.',p:320,mode:'both'},drink:{n:'Energy Tonic',i:'⚡',d:'+40% ultimate charge.',p:150,mode:'both'},
  charm:{n:'Aegis Charm',i:'🛡',d:'Gain a barrier worth 25% max HP. (Clash)',p:220,mode:'clash'},cell:{n:'Spirit Cell',i:'🔋',d:'+2 Skill Points for your team. (Clash)',p:260,mode:'clash'},
  core:{n:'Resonance Core',i:'🔮',d:'Use in Collection to add 1 Resonance star to any fighter.',p:1500,mode:'meta'}};
 const RAR={R:{n:'R',c:'#9fb4c8',w:70},SR:{n:'SR',c:'#b36bff',w:25},SSR:{n:'SSR',c:'#ffc233',w:4.2},UR:{n:'UR',c:'#ff4d6d',w:.8}};
 const PITY={ssr:40,ur:90,soft:70,cost:150};
 const BANNERS=[
  {id:'moon',name:'Moonlit Blade',sub:'Raiden Moonblade rate-up',feat:'p_raiden',ur:['p_ryuga','p_vasto'],ssr:['p_raiden','p_yoruka','p_kaede'],c:'#7e57c2',c2:'#1a1040'},
  {id:'crim',name:'Crimson Captain',sub:'Ryuga Flameheart rate-up',feat:'p_ryuga',ur:['p_ryuga','p_vasto'],ssr:['p_raiden','p_yoruka','p_kaede'],c:'#ff5722',c2:'#3a0d05'},
  {id:'std',name:'Soul Gate',sub:'Every exclusive fighter, no rate-up',feat:null,ur:['p_ryuga','p_vasto'],ssr:['p_raiden','p_yoruka','p_kaede'],c:'#35e0ff',c2:'#06233a'}];
 const SR_ITEMS=[['elixir',3],['cell',3],['charm',3],['core',1],['gems',30],['frag',1],['frag',1]],R_ITEMS=[['potion',2],['drink',2],['gold',300],['charm',1],['potion',3],['gold',200]];
 const DAILY=[{g:500},{m:50},{i:'potion',n:3},{t:1},{g:1000},{i:'elixir',n:2},{m:150,t:2}];
 const QPOOL=[{id:'win2',t:'Win 2 battles',ev:'win',n:2,g:300,m:10},{id:'play3',t:'Play 3 battles',ev:'play',n:3,g:250,m:10},{id:'clash1',t:'Win a Clash Arena battle',ev:'clashwin',n:1,g:300,m:15},{id:'item2',t:'Use 2 items in battle',ev:'item',n:2,g:200,m:10},{id:'hard1',t:'Beat a Hard or Adaptive CPU',ev:'hardwin',n:1,g:400,m:20},{id:'pull1',t:'Do 1 Soul Resonance pull',ev:'pull',n:1,g:200,m:10},{id:'online1',t:'Play an online match',ev:'online',n:1,g:300,m:15}];
 const today=()=>new Date().toISOString().slice(0,10);
 const seed=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
 const def=()=>({gold:800,gems:450,ticket:1,inv:{potion:2,drink:2},owned:{},stars:{},pity:{},pulls:0,hist:[],daily:{last:'',streak:0},q:{day:'',list:[],prog:{},done:{}},shop:{day:'',bought:{}},bat:0,wins:0,firstWin:''});
 let S;try{S=Object.assign(def(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=def()}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}ECO.onchange&&ECO.onchange()};
 const rollDay=()=>{const d=today();if(S.q.day!=d){const r=seed('q'+d),pool=[...QPOOL],l=[];while(l.length<3)l.push(pool.splice(Math.floor(r()*pool.length),1)[0].id);S.q={day:d,list:l,prog:{},done:{}}}if(S.shop.day!=d){S.shop={day:d,bought:{}}}};
 rollDay();
 const A={S,ITEMS,RAR,PITY,BANNERS,DAILY,QPOOL,today,
  get gold(){return S.gold},get gems(){return S.gems},get ticket(){return S.ticket},
  save,rollDay,
  qDef:id=>QPOOL.find(q=>q.id==id),
  owns:id=>!!S.owned[id],stars:id=>S.stars[id]||0,
  bonus:id=>1+.03*(S.stars[id]||0),
  count:k=>S.inv[k]||0,
  loadout(){const o={potion:1,drink:1};for(const k of['potion','elixir','drink','charm','cell'])o[k]=(o[k]||0)+Math.min(3,S.inv[k]||0);return o},
  consume(k,n){S.inv[k]=Math.max(0,(S.inv[k]||0)-n);save()},
  give(k,n){S.inv[k]=(S.inv[k]||0)+n;save()},
  addMoney(g,m,t){S.gold+=g||0;S.gems+=m||0;S.ticket+=t||0;save()},
  /* shop */
  dailyDeals(){rollDay();const r=seed('s'+S.shop.day),k=['potion','elixir','drink','charm','cell'];const out=[];while(out.length<3){const x=k.splice(Math.floor(r()*k.length),1)[0];out.push({k:x,off:30,n:3})}return out},
  price(k,deal){const p=ITEMS[k].p;return deal?Math.round(p*.7):p},
  buy(k,n,deal){const lim=deal?3:null,bk=(deal?'d_':'')+k;if(deal&&(S.shop.bought[bk]||0)+n>lim)return'Daily limit reached.';const c=A.price(k,deal)*n;if(S.gold<c)return'Not enough gold.';S.gold-=c;S.inv[k]=(S.inv[k]||0)+n;if(deal)S.shop.bought[bk]=(S.shop.bought[bk]||0)+n;save();return''},
  buyTicket(){const b=S.shop.bought.ticket||0;if(b>=3)return'Daily limit reached (3).';if(S.gold<1200)return'Not enough gold.';S.gold-=1200;S.ticket++;S.shop.bought.ticket=b+1;save();return''},
  buyGems(){const b=S.shop.bought.gems||0;if(b>=3)return'Daily limit reached (3).';if(S.gold<2000)return'Not enough gold.';S.gold-=2000;S.gems+=100;S.shop.bought.gems=b+1;save();return''},
  /* daily login */
  canClaim(){return S.daily.last!=today()},
  claimDaily(){if(!A.canClaim())return null;const y=new Date(Date.now()-864e5).toISOString().slice(0,10);S.daily.streak=S.daily.last==y?S.daily.streak+1:1;S.daily.last=today();const r=DAILY[(S.daily.streak-1)%7];A.grant(r);save();return r},
  grant(r){if(r.g)S.gold+=r.g;if(r.m)S.gems+=r.m;if(r.t)S.ticket+=r.t;if(r.i)S.inv[r.i]=(S.inv[r.i]||0)+r.n},
  /* quests */
  track(ev,n){rollDay();n=n||1;S.q.list.forEach(id=>{const q=A.qDef(id);if(q.ev==ev&&!S.q.done[id])S.q.prog[id]=Math.min(q.n,(S.q.prog[id]||0)+n)});save()},
  claimQ(id){const q=A.qDef(id);if(!q||S.q.done[id]||(S.q.prog[id]||0)<q.n)return null;S.q.done[id]=1;S.gold+=q.g;S.gems+=q.m;save();return q},
  /* battle rewards */
  reward(o){rollDay();const R={gold:0,gems:0,ticket:0,notes:[]};S.bat++;A.track('play');
   if(o.online)A.track('online');
   if(o.won){S.wins++;A.track('win');if(o.mode=='clash')A.track('clashwin');if(o.lvl=='hard'||o.lvl=='adaptive')A.track('hardwin');
    R.gold=110+({easy:0,normal:30,hard:70,adaptive:100}[o.lvl]||0)+(o.online?60:0);
    if(S.firstWin!=today()){S.firstWin=today();R.gold+=300;R.gems+=30;R.notes.push('First win of the day: +300 🪙 +30 💎')}
    if(o.online||o.lvl=='hard'||o.lvl=='adaptive')R.gems+=8;
    if(Math.random()<.07){R.ticket=1;R.notes.push('Lucky drop: 🎫 Resonance Ticket!')}}
   else R.gold=40;
   if(o.local){return{gold:0,gems:0,ticket:0,notes:[]}}
   S.gold+=R.gold;S.gems+=R.gems;S.ticket+=R.ticket;save();return R},
  /* gacha */
  rates(b){return b},
  pull(bid,n,pay){const b=BANNERS.find(x=>x.id==bid);if(!b)return null;const cost=PITY.cost*n;
   if(pay=='ticket'){if(S.ticket<n)return{err:'Not enough tickets.'};}else if(S.gems<cost)return{err:'Not enough Soul Gems.'};
   if(pay=='ticket')S.ticket-=n;else S.gems-=cost;
   const P=S.pity[bid]=S.pity[bid]||{s:0,u:0,gf:0,gu:0},out=[];
   for(let i=0;i<n;i++){P.s++;P.u++;S.pulls++;
    let ur=.008+(P.u>=PITY.soft?(P.u-PITY.soft+1)*.06:0),ssr=.042+(P.s>=30?(P.s-29)*.04:0),rr=Math.random(),r='R';
    if(P.u>=PITY.ur||rr<ur)r='UR';else if(P.s>=PITY.ssr||rr<ur+ssr)r='SSR';else if(rr<ur+ssr+.25)r='SR';
    if(n>=10&&i==n-1&&r=='R'&&!out.some(o=>o.r!='R'))r='SR';
    let it;
    if(r=='UR'){P.u=0;P.s=0;let id;if(b.feat&&b.ur.includes(b.feat)&&(P.gu||Math.random()<.5)){id=b.feat;P.gu=0}else{id=b.ur[Math.floor(Math.random()*b.ur.length)];if(b.feat&&b.ur.includes(b.feat)&&id!=b.feat)P.gu=1}it={t:'char',id}}
    else if(r=='SSR'){P.s=0;let id;if(b.feat&&b.ssr.includes(b.feat)&&(P.gf||Math.random()<.5)){id=b.feat;P.gf=0}else{id=b.ssr[Math.floor(Math.random()*b.ssr.length)];if(b.feat&&b.ssr.includes(b.feat)&&id!=b.feat)P.gf=1}it={t:'char',id}}
    else if(r=='SR'){const x=SR_ITEMS[Math.floor(Math.random()*SR_ITEMS.length)];it=x[0]=='gems'?{t:'gems',n:x[1]}:x[0]=='frag'?{t:'frag'}:{t:'item',k:x[0],n:x[1]}}
    else{const x=R_ITEMS[Math.floor(Math.random()*R_ITEMS.length)];it=x[0]=='gold'?{t:'gold',n:x[1]}:{t:'item',k:x[0],n:x[1]}}
    it.r=r;out.push(it)}
   out.forEach(it=>{if(it.t=='char'){if(S.owned[it.id]){it.dupe=1;if((S.stars[it.id]||0)>=5){const g=it.r=='UR'?60:25;S.gems+=g;it.conv=g}else S.stars[it.id]=(S.stars[it.id]||0)+1}else S.owned[it.id]=1}
    else if(it.t=='item')S.inv[it.k]=(S.inv[it.k]||0)+it.n;else if(it.t=='gems')S.gems+=it.n;else if(it.t=='gold')S.gold+=it.n;
    else if(it.t=='frag'){const pool=A.fragPool;it.id=pool&&pool.length?pool[Math.floor(Math.random()*pool.length)]:null;if(it.id){S.stars[it.id]=Math.min(5,(S.stars[it.id]||0)+1)}else{S.gold+=300;it.t='gold';it.n=300}}
    S.hist.unshift({r:it.r,t:it.t,id:it.id,k:it.k,n:it.n,at:Date.now()})});
   S.hist=S.hist.slice(0,40);A.track('pull',n);save();return{out,P}},
  fragPool:[],
  starUp(id){if(!S.inv.core)return'No Resonance Cores.';if((S.stars[id]||0)>=5)return'Already max resonance.';S.inv.core--;S.stars[id]=(S.stars[id]||0)+1;save();return''},
  reset(){S=def();Object.assign(A.S,S);save()}};
 A.S=S;return A})();
