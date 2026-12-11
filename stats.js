/* ===== Stats menu: radar chart, RPG class presets, Pokemon-style natures + tiers, live role / speed-rank readout =====
   Saved values stay the same six stats (hp atk def spa spd spe) so battles keep working; a nature is stored as {up,dn}. */
const STI={hp:'❤️',atk:'⚔️',def:'🛡️',spa:'🔮',spd:'✨',spe:'💨'},STMIN=5,STMAX=150;
const SDESC={hp:'Max HP = HP × 4 + 60',atk:'Strength of physical skills',def:'Cuts physical damage taken',spa:'Strength of special skills',spd:'Cuts special damage taken',spe:'Dodge chance and turn speed'};
const NATN={atk:{def:'Lonely',spa:'Adamant',spd:'Naughty',spe:'Brave'},def:{atk:'Bold',spa:'Impish',spd:'Lax',spe:'Relaxed'},spa:{atk:'Modest',def:'Mild',spd:'Rash',spe:'Quiet'},spd:{atk:'Calm',def:'Gentle',spa:'Careful',spe:'Sassy'},spe:{atk:'Timid',def:'Hasty',spa:'Jolly',spd:'Naive'}};
const NATK=['atk','def','spa','spd','spe'];
const natName=n=>n&&n.up&&n.dn&&n.up!=n.dn&&NATN[n.up]?NATN[n.up][n.dn]:'Hardy';
/* class presets: weights in the order hp, atk, def, spa, spd, spe — scaled to the point budget */
const CLASSES=[['Balanced','⚖️',[1,1,1,1,1,1]],['Tank','🛡️',[1.5,.8,1.6,.5,1.3,.5]],['Bruiser','🥊',[1.3,1.5,1.1,.3,.8,.8]],['Glass cannon','💥',[.6,1.8,.6,.4,.6,1.4]],['Mage','🔮',[.8,.3,.6,1.8,1,1.2]],['Speedster','💨',[.8,1.1,.6,.8,.6,1.9]],['Assassin','🗡️',[.7,1.5,.6,.5,.6,1.7]],['Sentinel','🔰',[1.4,.4,1,.9,1.6,.7]]];
const TIERS=[[25,'Poor','#8a8f9c'],[45,'Low','#c98a4a'],[65,'Average','#d9c441'],[90,'Good','#6cc04a'],[115,'Great','#2bb7a0'],[999,'Superb','#4da3ff']];
const tierOf=v=>TIERS.find(t=>v<t[0]);
const RAD=['hp','atk','def','spe','spd','spa'];
let CMP='';
function fitStats(w,budget){const sum=w.reduce((a,b)=>a+b,0),v=w.map(x=>Math.max(STMIN,Math.min(STMAX,Math.round(x/sum*budget)))),ord=w.map((x,i)=>i).sort((a,b)=>w[b]-w[a]);
 let diff=budget-v.reduce((a,b)=>a+b,0),g=2000;while(diff!=0&&g--){for(const i of ord){if(diff>0&&v[i]<STMAX){v[i]++;diff--}else if(diff<0&&v[i]>STMIN){v[i]--;diff++}if(!diff)break}}return v}
const effStats=()=>statsOf({stats:D.stats,nature:D.nat},1);
function roleOf(E){const off=Math.max(E.atk,E.spa),bulk=(E.hp+E.def+E.spd)/3,kind=E.atk>E.spa*1.25?'physical':E.spa>E.atk*1.25?'special':'mixed';
 if(E.spe>=85&&off>=70)return `Fast ${kind} attacker`;if(E.spe>=90)return 'Speedster';if(off>=95&&bulk<55)return `Glass cannon (${kind})`;if(bulk>=75&&off<55)return 'Wall / tank';if(bulk>=60&&off>=65)return `Bruiser (${kind})`;if(off>=80)return `${kind[0].toUpperCase()+kind.slice(1)} attacker`;return 'All-rounder'}
function radarSVG(E,C){const cx=140,cy=140,R=92,pt=(i,v,m=1)=>{const a=-Math.PI/2+i*Math.PI/3,r=R*m*Math.min(1,v/STMAX);return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]},poly=S=>RAD.map((k,i)=>pt(i,S[k]).map(n=>n.toFixed(1)).join(',')).join(' ');
 let s='<svg viewBox="0 0 280 280" role="img" aria-label="Stat chart">';[1/3,2/3,1].forEach(f=>s+=`<polygon class="rg" points="${RAD.map((k,i)=>pt(i,STMAX*f).map(n=>n.toFixed(1)).join(',')).join(' ')}"/>`);
 RAD.forEach((k,i)=>{const p=pt(i,STMAX);s+=`<line class="rg" x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}"/>`});
 if(C)s+=`<polygon class="rc" points="${poly(C)}"/>`;s+=`<polygon class="rm" points="${poly(E)}"/>`;
 RAD.forEach((k,i)=>{const p=pt(i,E[k]),l=pt(i,STMAX,1.3),t=tierOf(E[k]);s+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="${t[2]}" stroke="#000" stroke-width="1"/><text x="${l[0].toFixed(1)}" y="${(l[1]-3).toFixed(1)}" text-anchor="middle" class="rl">${STI[k]} ${NM[k]}</text><text x="${l[0].toFixed(1)}" y="${(l[1]+13).toFixed(1)}" text-anchor="middle" class="rv" fill="${t[2]}">${E[k]}</text>`});
 return s+'</svg>'}
function setStat(k,v){v=Math.round(+v);if(isNaN(v))v=D.stats[k];const room=CONFIG.customBudget-(tot()-D.stats[k]),nv=Math.max(STMIN,Math.min(STMAX,v,room));
 msg(v>nv&&nv==room&&nv<STMAX&&v>D.stats[k]?'No points left — lower another stat first.':'');D.stats[k]=nv;pts();refreshChk()}
function setAll(arr){ST.forEach((k,i)=>D.stats[k]=arr[i]);pts();refreshChk()}
const statsHTML=()=>`<h3>Fighter stats <small id="pts"></small></h3><div class="stgrid">
<div class="stcol"><div class="stcard"><div class="meter"><i id="mtr"></i></div><div class="mtxt" id="mtxt"></div><div class="radar" id="radar"></div>
 <div class="row"><b>Compare with</b><select id="cmp"></select></div><small>Orange = your fighter (with its nature). Dashed blue = the fighter you compare with. Outer ring = 150.</small></div>
 <div class="stcard"><b class="sth">Battle readout</b><div id="stsum"></div></div></div>
<div class="stcol"><div class="stcard"><b class="sth">Class presets</b><small>Tap one to spread your points like a game class, then fine-tune below.</small><div class="cls">${CLASSES.map((c,i)=>`<button class="chip2" data-cls="${i}">${c[1]} ${c[0]}</button>`).join('')}</div></div>
 <div class="stcard"><b class="sth">Nature <small>(like Pokémon)</small></b><small>A nature gives +10% to one stat and −10% to another. HP is never changed.</small>
  <div class="row"><b>Boosts +10%</b><select id="natU"><option value="">— none —</option>${NATK.map(k=>`<option value="${k}">${STI[k]} ${NM[k]}</option>`).join('')}</select></div>
  <div class="row"><b>Lowers −10%</b><select id="natD"><option value="">— none —</option>${NATK.map(k=>`<option value="${k}">${STI[k]} ${NM[k]}</option>`).join('')}</select></div><div class="natn" id="natN"></div>
  <div class="row2"><button class="chip2" id="natR">🎲 Random nature</button><button class="chip2" id="natC">Clear</button></div></div>
 <div class="stcard"><b class="sth">Spend your points</b>${ST.map(k=>`<div class="sr"><div class="sh"><span class="si">${STI[k]}</span><b>${NM[k]}</b><span class="tier" id="tr_${k}"></span><span class="ef" id="ef_${k}"></span></div>
  <div class="sc2"><button class="stp" data-sd="${k}:-5">−5</button><button class="stp" data-sd="${k}:-1">−</button><input type="range" min="${STMIN}" max="${STMAX}" id="ss_${k}" data-sk="${k}" aria-label="${NM[k]}"><button class="stp" data-sd="${k}:1">+</button><button class="stp" data-sd="${k}:5">+5</button><input type="number" class="num sn" min="${STMIN}" max="${STMAX}" id="sn_${k}" data-kn="${k}"></div><small>${SDESC[k]}</small></div>`).join('')}
  <div class="row2"><button class="chip2" id="stRst">↺ Reset</button><button class="chip2" id="stRnd">🎲 Random build</button><button class="chip2" id="stFill">➕ Spend leftover</button></div></div></div></div><div id="mult"></div>`;
function updStats(){if(!document.getElementById('radar'))return;
 const E=effStats(),T=tot(),B=CONFIG.customBudget,left=B-T,$g=id=>document.getElementById(id);
 $g('mtr').style.width=Math.min(100,T/B*100)+'%';$g('mtr').style.background=left<0?'#e53935':left==0?'#43a047':'#ff9a1f';
 $g('mtxt').innerHTML=left>0?`<b>${left}</b> points left to spend`:left==0?'✔ All points spent':`<b>${-left}</b> over budget — lower something`;
 ST.forEach(k=>{const t=tierOf(E[k]),v=D.stats[k],ss=$g('ss_'+k),sn=$g('sn_'+k),tr=$g('tr_'+k),ef=$g('ef_'+k);
  if(document.activeElement!==ss)ss.value=v;if(document.activeElement!==sn)sn.value=v;ss.style.accentColor=t[2];tr.textContent=t[1];tr.style.background=t[2];
  const d=E[k]-v;ef.className='ef'+(d>0?' up':d<0?' dn':'');ef.textContent=k=='hp'?`Max HP ${E.hp*4+60}`:d?`→ ${E[k]} (${d>0?'+10%':'−10%'})`:'';
  document.querySelector(`[data-sd="${k}:-1"]`).disabled=document.querySelector(`[data-sd="${k}:-5"]`).disabled=v<=STMIN;document.querySelector(`[data-sd="${k}:1"]`).disabled=document.querySelector(`[data-sd="${k}:5"]`).disabled=v>=STMAX||left<=0});
 const all=oppList(),C=CMP?(all.find(c=>c.id==CMP)||null):null,cs=C?statsOf(C,1):null;$g('radar').innerHTML=radarSVG(E,cs);
 const cm=$g('cmp');if(cm.options.length!=all.length+1){cm.innerHTML='<option value="">— nobody —</option>'+all.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}cm.value=CMP;
 $g('natU').value=D.nat.up||'';$g('natD').value=D.nat.dn||'';const nn=D.nat.up&&D.nat.dn&&D.nat.up!=D.nat.dn;$g('natN').innerHTML=nn?`<b>${natName(D.nat)}</b> <span class="ef up">+${NM[D.nat.up]}</span> <span class="ef dn">−${NM[D.nat.dn]}</span>`:'<b>Hardy</b> <small>neutral — no changes</small>';
 const os=all.map(c=>statsOf(c,1)),avg=f=>os.length?os.reduce((a,s)=>a+f(s),0)/os.length:f(E),pb=s=>(s.hp*4+60)*(s.def+40),sb=s=>(s.hp*4+60)*(s.spd+40),fast=os.filter(s=>s.spe<E.spe).length,off=Math.max(E.atk,E.spa),bst=ST.reduce((a,k)=>a+E[k],0);
 const chip=(l,v,s)=>`<div class="sc3"><small>${l}</small><b>${v}</b>${s?`<small>${s}</small>`:''}</div>`;
 $g('stsum').innerHTML=`<div class="role">${roleOf(E)}</div><div class="sgrid">${chip('Max HP',E.hp*4+60)}${chip('Stat total',bst)}${chip('Best attack',off,E.atk>=E.spa?'physical':'special')}${chip('Speed',`${fast}/${os.length}`,'fighters you outspeed')}${chip('Physical bulk',Math.round(pb(E)/avg(pb)*100),'100 = average')}${chip('Special bulk',Math.round(sb(E)/avg(sb)*100),'100 = average')}</div>`}
function bindStats(){const $g=id=>document.getElementById(id);if(!$g('radar'))return;
 document.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>{const [k,d]=b.dataset.sd.split(':');setStat(k,D.stats[k]+ +d)});
 document.querySelectorAll('[data-sk]').forEach(r=>r.oninput=()=>setStat(r.dataset.sk,r.value));
 document.querySelectorAll('[data-kn]').forEach(n=>{n.onchange=()=>{setStat(n.dataset.kn,n.value);n.value=D.stats[n.dataset.kn]}});
 document.querySelectorAll('[data-cls]').forEach(b=>b.onclick=()=>setAll(fitStats(CLASSES[+b.dataset.cls][2],CONFIG.customBudget)));
 $g('stRst').onclick=()=>setAll([50,50,50,50,50,50]);
 $g('stRnd').onclick=()=>setAll(fitStats(ST.map(()=>Math.random()+.25),CONFIG.customBudget));
 $g('stFill').onclick=()=>{let left=CONFIG.customBudget-tot(),g=1000;const ord=[...ST].sort((a,b)=>D.stats[b]-D.stats[a]);while(left>0&&g--){for(const k of ord){if(left>0&&D.stats[k]<STMAX){D.stats[k]++;left--}}}pts();refreshChk()};
 $g('cmp').onchange=e=>{CMP=e.target.value;updStats()};
 const nat=()=>{if(D.nat.up&&D.nat.up==D.nat.dn)D.nat.dn='';pts()};
 $g('natU').onchange=e=>{D.nat.up=e.target.value;if(D.nat.dn==D.nat.up)D.nat.dn='';nat()};$g('natD').onchange=e=>{D.nat.dn=e.target.value;if(D.nat.up==D.nat.dn)D.nat.up='';nat()};
 $g('natC').onclick=()=>{D.nat={up:'',dn:''};updStats();pts()};
 $g('natR').onclick=()=>{const u=NATK[Math.floor(Math.random()*5)],o=NATK.filter(k=>k!=u);D.nat={up:u,dn:o[Math.floor(Math.random()*4)]};updStats();pts()};
 updStats()}

/* ===== Form 2 editor ===== */
const TRDESC={tr_berserk:'+15% attack and special attack, and heal 10% of damage dealt.',tr_regen:'Recover a little HP every turn.',tr_armor:'Take 15% less damage from everything.',tr_overdrive:'Gain +20 bonus energy every turn.',tr_vamp:'Heal 20% of the damage you deal.',tr_haste:'+15% speed and a 15% chance to evade attacks.',tr_thorn:'Reflect damage to melee attackers and take 5% less damage.',tr_sage:'+20% special attack, +15% special defense and +10 energy per turn.'};
const MSTEPS=[.5,1,1.5,2,2.5,3,4,5];
const mcost=m=>m>=1?m-1:-(1-m)*1.5;
const F2PRE=[['Berserk','😡',{hp:.5,atk:4,def:.5,spa:1,spd:1,spe:3},'tr_berserk'],['Fortress','🏰',{hp:1.5,atk:2,def:3,spa:1,spd:2.5,spe:.5},'tr_armor'],['Arcane','🔮',{hp:1,atk:.5,def:1,spa:4,spd:3,spe:1.5},'tr_sage'],['Swift','💨',{hp:1,atk:2.5,def:.5,spa:2,spd:1,spe:4},'tr_haste'],['Ascended','✨',{hp:1.25,atk:2,def:2,spa:2,spd:2,spe:2},'tr_regen'],['Glass Giant','🗿',{hp:1.5,atk:5,def:.5,spa:1,spd:.5,spe:1},'tr_vamp']];
function f2Stats(){const e=effStats(),o={};ST.forEach(k=>o[k]=k=='hp'?Math.round(e.hp*D.mult.hp):Math.round(e[k]*D.mult[k]));return o}
function renderMult(){const el=document.getElementById('mult');if(!el)return;
 const left=+(FB-msum()).toFixed(2),tr=(typeof FXTRAITS=='function'?FXTRAITS():[]),cur=tr.find(t=>t.id==D.trait);
 el.innerHTML=`<h3>Second form boost <small>${left>=0?left+' points left':'over budget'} of ${FB}</small></h3>
 <small>Each +1x costs 1 point. Dropping a stat below 1x refunds 1.5 points, so you can trade weakness for power.</small>
 <div class="row2">${F2PRE.map((p,i)=>`<button class="chip2" data-pre="${i}">${p[1]} ${p[0]}</button>`).join('')}<button class="chip2" data-pre="-1">↺ Reset</button></div>`
 +ST.map(k=>`<div class="row"><b>${NM[k]}</b><div class="mx">${MSTEPS.map(v=>`<button class="mxb${D.mult[k]==v?' on':''}" data-m="${k}" data-v="${v}">${v}x</button>`).join('')}</div><em class="pv2">${k=='hp'?Math.round((D.stats.hp*4+60)*D.mult.hp)+' HP':'→ '+Math.round(effStats()[k]*D.mult[k])}</em></div>`).join('')
 +`<div class="row"><b>Trait</b><select id="trSel"><option value="">— none —</option>${tr.map(t=>`<option value="${t.id}"${t.id==D.trait?' selected':''}>${t.icon} ${t.name}</option>`).join('')}</select></div><small>${cur?TRDESC[cur.id]||'':'A passive bonus that is active for as long as the second form lasts.'}</small>
 <div class="radar2"><div class="radar">${radarSVG(f2Stats(),effStats())}</div><small>Filled = Form 2, outline = Form 1</small></div>`;
 el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const k=b.dataset.m,old=D.mult[k],nv=+b.dataset.v;D.mult[k]=nv;if(msum()>FB+1e-9)D.mult[k]=old;renderMult()});
 el.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pre;if(i<0){D.mult={hp:1,atk:1,def:1,spa:1,spd:1,spe:1};D.trait=''}else{D.mult={...F2PRE[i][2]};D.trait=F2PRE[i][3]}renderMult()});
 const sel=document.getElementById('trSel');if(sel)sel.onchange=()=>{D.trait=sel.value;renderMult()}}
