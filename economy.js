/* ECO: currencies, inventory, shop, gacha (Soul Resonance), daily login, quests and battle rewards. Stored in localStorage (mba_eco). */
const ECO=(()=>{
 const KEY='mba_eco';
 const ITEMS={potion:{n:'Potion',i:'🧪',d:'Heal 35% HP.',p:120,mode:'both'},elixir:{n:'Elixir',i:'💊',d:'Heal 70% HP and cleanse.',p:320,mode:'both'},drink:{n:'Energy Tonic',i:'⚡',d:'+40% ultimate charge.',p:150,mode:'both'},
  charm:{n:'Aegis Charm',i:'🛡',d:'Gain a barrier worth 25% max HP. (Clash)',p:220,mode:'clash'},cell:{n:'Spirit Cell',i:'🔋',d:'+2 Skill Points for your team. (Clash)',p:260,mode:'clash'},
  core:{n:'Resonance Core',i:'🔮',d:'Use in Collection to add 1 Resonance star to any fighter.',p:1500,mode:'meta'}};
 const RAR={R:{n:'R',c:'#9fb4c8',w:70},SR:{n:'SR',c:'#b36bff',w:25},SSR:{n:'SSR',c:'#ffc233',w:4.2},UR:{n:'UR',c:'#ff4d6d',w:.8}};
 const PITY={ssr:30,ur:70,soft:50,cost:60,ten:540};
 const UR=['p_yuki_sk','p_raiden_sk','p_ryuga_sk','p_vasto_sk'],SSR=['blue_sk','p_zeke_sk','p_lumi_sk','p_sera_sk','p_jinx_sk','p_yoruka_sk'],SRS=['red_sk','p_sora_sk','p_mira_sk','p_gorath_sk','p_drako_sk','p_nyx_sk','p_aegis_sk','p_marin_sk','p_rex_sk','p_kaede_sk'];
 /* 5 starter fighters (one per class); the other 15 come from class banners */
 const STARTERS=['red','blue','p_yoruka','p_mira','p_sora'];
 const CHAR_R={p_gorath:'UR',p_yuki:'UR',p_raiden:'UR',p_vasto:'UR',p_ryuga:'UR',p_rex:'SSR',p_sera:'SSR',p_jinx:'SSR',p_zeke:'SSR',p_drako:'SSR',p_aegis:'SR',p_lumi:'SR',p_nyx:'SR',p_marin:'SR',p_kaede:'SR'};
 const CB=(id,cls,ic,name,ur,ssr,sr,c,c2)=>({id,type:'char',cls,ic,name,sub:'Fighter banner',feat:ur,ur:[ur],ssr:[ssr],sr:[sr],c,c2});
 const BANNERS=[
  CB('c_fighter','fighter','🛡️','Fighter Hall','p_gorath','p_rex','p_aegis','#ff5252','#3a0a0a'),
  CB('c_caster','caster','🔮','Caster Spire','p_yuki','p_sera','p_lumi','#4fc3f7','#06233a'),
  CB('c_assassin','assassin','🗡️','Assassin Alley','p_raiden','p_jinx','p_nyx','#ffd600','#2a2200'),
  CB('c_summoner','summoner','🐺','Summoner Grove','p_vasto','p_zeke','p_marin','#69f0ae','#06301a'),
  CB('c_ranger','ranger','🏹','Ranger Vale','p_ryuga','p_drako','p_kaede','#ff9100','#3a1a00'),
  {id:'moon',type:'skin',name:'Thunder God',sub:'UR rate-up',feat:'p_raiden_sk',ur:UR,ssr:SSR,sr:SRS,c:'#ffd600',c2:'#2a2200'},
  {id:'blaze',type:'skin',name:'Phoenix Rising',sub:'UR rate-up',feat:'p_yuki_sk',ur:UR,ssr:SSR,sr:SRS,c:'#ff6d00',c2:'#3a1200'},
  {id:'dragon',type:'skin',name:'Dragon Court',sub:'UR rate-up',feat:'p_ryuga_sk',ur:UR,ssr:SSR,sr:SRS,c:'#4fc3f7',c2:'#06233a'},
  {id:'std',type:'skin',name:'Skin Gate',sub:'Every skin, no rate-up',feat:null,ur:UR,ssr:SSR,sr:SRS,c:'#b06bff',c2:'#1a0a3a'}];
 const SHARD_COST={SR:60,SSR:160,UR:360},SHARD_DUPE={SR:15,SSR:40,UR:100};
 const R_ITEMS=[['potion',2],['drink',2],['gold',300],['charm',1],['elixir',1],['gold',200],['gems',10],['cell',1]];
 const ACH=[{id:'w5',t:'Win 5 battles',k:'wins',n:5,r:{m:50}},{id:'w25',t:'Win 25 battles',k:'wins',n:25,r:{m:100,t:1}},{id:'w100',t:'Win 100 battles',k:'wins',n:100,r:{m:300,t:3}},{id:'b10',t:'Play 10 battles',k:'bat',n:10,r:{g:800}},{id:'b50',t:'Play 50 battles',k:'bat',n:50,r:{m:100,sh:30}},{id:'p10',t:'Do 10 pulls',k:'pulls',n:10,r:{m:60}},{id:'p50',t:'Do 50 pulls',k:'pulls',n:50,r:{m:200,t:2}},{id:'p100',t:'Do 100 pulls',k:'pulls',n:100,r:{m:400,sh:100}},{id:'s1',t:'Own 1 skin',k:'skins',n:1,r:{m:60,t:1}},{id:'s5',t:'Own 5 skins',k:'skins',n:5,r:{m:150,sh:40}},{id:'s10',t:'Own 10 skins',k:'skins',n:10,r:{m:300,t:3}},{id:'s20',t:'Own all 20 skins',k:'skins',n:20,r:{m:600,sh:200}},{id:'st7',t:'7-day login streak',k:'streak',n:7,r:{m:100,t:1}}];
 const DAILY=[{g:600,m:30},{m:80},{i:'elixir',n:2,g:300},{t:1,m:30},{g:1200,m:50},{i:'charm',n:2,m:60},{m:200,t:2,sh:30}];
 const QPOOL=[{id:'win2',t:'Win 2 battles',ev:'win',n:2,g:300,m:20,sh:5},{id:'play3',t:'Play 3 battles',ev:'play',n:3,g:250,m:20,sh:5},{id:'clash1',t:'Win a Clash Arena battle',ev:'clashwin',n:1,g:300,m:25,sh:5},{id:'item2',t:'Use 2 items in battle',ev:'item',n:2,g:200,m:20,sh:5},{id:'hard1',t:'Beat a Hard or Adaptive CPU',ev:'hardwin',n:1,g:400,m:30,sh:8},{id:'pull1',t:'Do 1 Soul Resonance pull',ev:'pull',n:1,g:200,m:20,sh:5},{id:'online1',t:'Play an online match',ev:'online',n:1,g:300,m:25,sh:5}];
 const today=()=>new Date().toISOString().slice(0,10);
 const seed=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
 const def=()=>({gold:1000,gems:700,ticket:3,shards:0,ach:{},inv:{potion:2,drink:2},owned:{},stars:{},pity:{},pulls:0,hist:[],daily:{last:'',streak:0},q:{day:'',list:[],prog:{},done:{}},shop:{day:'',bought:{}},bat:0,wins:0,firstWin:''});
 let S;try{S=Object.assign(def(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=def()}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}ECO.onchange&&ECO.onchange()};
 const rollDay=()=>{const d=today();if(S.q.day!=d){const r=seed('q'+d),pool=[...QPOOL],l=[];while(l.length<3)l.push(pool.splice(Math.floor(r()*pool.length),1)[0].id);S.q={day:d,list:l,prog:{},done:{}}}if(S.shop.day!=d){S.shop={day:d,bought:{}}}};
 rollDay();
 const A={S,ITEMS,RAR,PITY,BANNERS,STARTERS,CHAR_R,DAILY,QPOOL,ACH,SHARD_COST,SHARD_DUPE,today,get shards(){return S.shards||0},
  get gold(){return S.gold},get gems(){return S.gems},get ticket(){return S.ticket},
  save,rollDay,
  qDef:id=>QPOOL.find(q=>q.id==id),
  owns:id=>!!S.owned[id],has:id=>STARTERS.includes(id)||!CHAR_R[id]||!!S.owned[id],rar:id=>CHAR_R[id]||'',stars:id=>S.stars[id]||0,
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
  buyTicket(){const b=S.shop.bought.ticket||0;if(b>=5)return'Daily limit reached (5).';if(S.gold<600)return'Not enough gold.';S.gold-=600;S.ticket++;S.shop.bought.ticket=b+1;save();return''},
  buyGems(){const b=S.shop.bought.gems||0;if(b>=5)return'Daily limit reached (5).';if(S.gold<1000)return'Not enough gold.';S.gold-=1000;S.gems+=100;S.shop.bought.gems=b+1;save();return''},
  /* daily login */
  canClaim(){return S.daily.last!=today()},
  claimDaily(){if(!A.canClaim())return null;const y=new Date(Date.now()-864e5).toISOString().slice(0,10);S.daily.streak=S.daily.last==y?S.daily.streak+1:1;S.daily.last=today();const r=DAILY[(S.daily.streak-1)%7];A.grant(r);save();return r},
  grant(r){if(r.g)S.gold+=r.g;if(r.m)S.gems+=r.m;if(r.t)S.ticket+=r.t;if(r.sh)S.shards=(S.shards||0)+r.sh;if(r.i)S.inv[r.i]=(S.inv[r.i]||0)+r.n},
  /* quests */
  track(ev,n){rollDay();n=n||1;S.q.list.forEach(id=>{const q=A.qDef(id);if(q.ev==ev&&!S.q.done[id])S.q.prog[id]=Math.min(q.n,(S.q.prog[id]||0)+n)});save()},
  claimQ(id){const q=A.qDef(id);if(!q||S.q.done[id]||(S.q.prog[id]||0)<q.n)return null;S.q.done[id]=1;S.gold+=q.g;S.gems+=q.m;S.shards=(S.shards||0)+(q.sh||0);save();return q},
  /* battle rewards */
  reward(o){rollDay();const R={gold:0,gems:0,ticket:0,notes:[]};S.bat++;A.track('play');
   if(o.online)A.track('online');
   if(o.won){S.wins++;A.track('win');if(o.mode=='clash')A.track('clashwin');if(o.lvl=='hard'||o.lvl=='adaptive')A.track('hardwin');
    R.gold=110+({easy:0,normal:30,hard:70,adaptive:100}[o.lvl]||0)+(o.online?60:0);
    if(S.firstWin!=today()){S.firstWin=today();R.gold+=300;R.gems+=50;R.notes.push('First win of the day: +300 🪙 +50 💎')}
    if(o.online||o.lvl=='hard'||o.lvl=='adaptive')R.gems+=12;
    if(Math.random()<.12){R.ticket=1;R.notes.push('Lucky drop: 🎫 Resonance Ticket!')}}
   else R.gold=40;
   if(o.local){return{gold:0,gems:0,ticket:0,notes:[]}}
   S.gold+=R.gold;S.gems+=R.gems;S.ticket+=R.ticket;save();return R},
  /* gacha */
  rates(b){return b},
  pull(bid,n,pay){const b=BANNERS.find(x=>x.id==bid);if(!b)return null;const cost=n>=10?PITY.ten*Math.floor(n/10)+PITY.cost*(n%10):PITY.cost*n;
   if(pay=='ticket'){if(S.ticket<n)return{err:'Not enough tickets.'};}else if(S.gems<cost)return{err:'Not enough Soul Gems.'};
   if(pay=='ticket')S.ticket-=n;else S.gems-=cost;
   const P=S.pity[bid]=S.pity[bid]||{s:0,u:0,gf:0,gu:0},out=[],pick=a=>a[Math.floor(Math.random()*a.length)];
   for(let i=0;i<n;i++){P.s++;P.u++;S.pulls++;
    let ur=.008+(P.u>=PITY.soft?(P.u-PITY.soft+1)*.05:0),ssr=.042+(P.s>=PITY.ssr-10?(P.s-(PITY.ssr-11))*.05:0),rr=Math.random(),r='R';
    if(P.u>=PITY.ur||rr<ur)r='UR';else if(P.s>=PITY.ssr||rr<ur+ssr)r='SSR';else if(rr<ur+ssr+.2)r='SR';
    if(n>=10&&i==n-1&&r=='R'&&!out.some(o=>o.r!='R'))r='SR';
    let it;
    if(r=='UR'){P.u=0;P.s=0;let id;if(b.feat&&b.ur.includes(b.feat)&&(P.gu||Math.random()<.5)){id=b.feat;P.gu=0}else{id=pick(b.ur);if(b.feat&&b.ur.includes(b.feat)&&id!=b.feat)P.gu=1}it={t:'char',id}}
    else if(r=='SSR'){P.s=0;it={t:'char',id:pick(b.ssr)}}
    else if(r=='SR'){it={t:'char',id:pick(b.sr)}}
    else{const x=pick(R_ITEMS);it=x[0]=='gold'?{t:'gold',n:x[1]}:x[0]=='gems'?{t:'gems',n:x[1]}:{t:'item',k:x[0],n:x[1]};it.sh=4}
    it.r=r;out.push(it)}
   out.forEach(it=>{if(it.t=='char'){if(S.owned[it.id]){it.dupe=1;it.sh=SHARD_DUPE[it.r];if((S.stars[it.id]||0)>=5){const g=it.r=='UR'?40:it.r=='SSR'?20:10;S.gems+=g;it.conv=g}else S.stars[it.id]=(S.stars[it.id]||0)+1}else S.owned[it.id]=1}
    else if(it.t=='item')S.inv[it.k]=(S.inv[it.k]||0)+it.n;else if(it.t=='gems')S.gems+=it.n;else if(it.t=='gold')S.gold+=it.n;
    if(it.sh)S.shards=(S.shards||0)+it.sh;
    S.hist.unshift({r:it.r,t:it.t,id:it.id,k:it.k,n:it.n,at:Date.now()})});
   S.hist=S.hist.slice(0,40);A.track('pull',n);save();return{out,P}},
  /* shard exchange: pick any skin you don't own */
  shardCost:r=>SHARD_COST[r],
  exchange(id,r){const c=SHARD_COST[r];if(S.owned[id])return'Already owned.';if((S.shards||0)<c)return'Not enough Skin Shards ('+c+' needed).';S.shards-=c;S.owned[id]=1;save();return''},
  /* milestones */
  achProg(a){return a.k=='wins'?S.wins:a.k=='bat'?S.bat:a.k=='pulls'?S.pulls:a.k=='skins'?Object.keys(S.owned).filter(k=>k.endsWith('_sk')).length:a.k=='streak'?(S.daily.streak||0):0},
  claimAch(id){const a=ACH.find(x=>x.id==id);if(!a||S.ach[id]||A.achProg(a)<a.n)return null;S.ach[id]=1;A.grant(a.r);save();return a},
  fragPool:[],
  starUp(id){if(!S.inv.core)return'No Resonance Cores.';if((S.stars[id]||0)>=5)return'Already max resonance.';S.inv.core--;S.stars[id]=(S.stars[id]||0)+1;save();return''},
  reset(){S=def();Object.assign(A.S,S);save()}};
 A.S=S;return A})();
