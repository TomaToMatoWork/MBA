/* Competitive Forge: build fighters for Clash Arena (roles, coins, SP, effects, passives). Saved with clash:1 */
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const STK=['hp','atk','def','spa','spd','spe'],SNM={hp:'HP',atk:'Attack',def:'Defense',spa:'Sp. Atk',spd:'Sp. Def',spe:'Speed'},BUDGET=330;
const TYPES=['normal','fire','water','grass','electric','ice','fight','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','fairy','sound','crystal','cosmic'];
const SLOTS=[
 {role:'basic',label:'Basic attack',note:'Free. Gains +1 Skill Point for your team.',c:'#9ad',p:42,t:'p',ra:'melee',sh:'single',dl:'',pr:[30,60]},
 {role:'skill',label:'Skill 1',note:'Costs 1-2 Skill Points. Strong break power.',c:'#6cf',p:85,t:'s',ra:'ranged',sh:'single',dl:'straight',pr:[40,160]},
 {role:'skill',label:'Skill 2',note:'Costs 1-2 Skill Points.',c:'#6cf',p:110,t:'p',ra:'melee',sh:'single',dl:'',pr:[40,160]},
 {role:'skill',label:'Support skill',note:'Heal or buff your team. No damage.',c:'#7e9',kind:'sup',tgt:'ally',heal:25},
 {role:'ult',label:'Ultimate',note:'Needs 100% charge. Big finish.',c:'#fc4',p:170,t:'s',ra:'ranged',sh:'single',dl:'beam',pr:[90,220]},
 {role:'final',label:'Final skill',note:'Once per fight, only at 35% HP or lower.',c:'#f66',p:150,t:'p',ra:'melee',sh:'single',dl:'chain',cond:'low',pr:[80,220]}];
const DL=[['','Direct hit (1 coin)'],['straight','Projectile (1 coin)'],['homing','Homing (1 coin)'],['return','Returning (2 coins)'],['bounce','Bouncing (2 coins)'],['chain','Chained (3 coins)'],['beam','Beam (3 coins)']];
const SH=[['single','Single target'],['cone','Cone (3 foes)'],['pbaoe','Burst (3 foes)'],['line','Line (same row)'],['spray','Spray (3 random)'],['gaoe','Everyone']];
const F2=[['','No Form 2',{}],['berserk','Berserker: hits harder, softer',{hp:1,atk:1.4,spa:1.4,def:.85,spd:.85,spe:1.1}],['bulwark','Bulwark: very tanky',{hp:1.1,atk:1.05,spa:1.05,def:1.5,spd:1.5,spe:.9}],['swift','Swift: speed and tempo',{hp:1,atk:1.2,spa:1.2,def:.9,spd:.9,spe:1.6}],['balanced','Awakened: everything up',{hp:1.1,atk:1.25,spa:1.25,def:1.25,spd:1.25,spe:1.25}]];
let D=blank(),editId=null,SRC=[],lastId=null;
function blank(){return{name:'',color:'#35e0ff',types:['normal',''],stats:{hp:55,atk:55,def:50,spa:55,spd:50,spe:55},passive:'',f2:'',src:null,spr:null,
 moves:SLOTS.map((s,i)=>({n:['Strike','Focus Shot','Heavy Blow','Rally','Overdrive','Last Stand'][i],u:'',p:s.p||0,t:s.t||'p',ra:s.ra||'melee',sh:s.sh||'single',dl:s.dl||'',kind:s.kind||'',tgt:s.tgt||'ally',heal:s.heal||0,fx:[null,null]}))}}
const msg=t=>{let m=$('.msg');if(!m){m=document.createElement('div');m.className='msg';document.body.appendChild(m)}m.textContent=t;clearTimeout(m._t);m._t=setTimeout(()=>m.remove(),3200)};
const mvOut=(m,i)=>{const s=SLOTS[i],o={k:'s'+(i+1),n:(m.n||'').trim()||s.label,u:m.u||D.types[0]||'normal',ux:'',rl:s.role,lim:s.role=='final'?'once':'',cond:s.cond||'',exh:0,off:false,fx:m.fx.filter(Boolean).map(f=>({id:f.id,ch:+f.ch||.5}))};
 if(s.kind){Object.assign(o,{kind:'sup',tgt:m.tgt,heal:+m.heal||0,t:'s',p:0,ra:'ranged',sh:'single',dl:''})}else Object.assign(o,{t:m.t,p:+m.p,ra:m.ra,sh:m.sh,dl:m.dl});
 const sp=D.spr&&D.spr.moves[i];if(sp)Object.assign(o,sp);return o};
const cost=(m,i)=>SLOTS[i].kind?0:skillCost({...mvOut(m,i)});
function total(){return STK.reduce((a,k)=>a+D.stats[k],0)}
/* ---------- sprite sources ---------- */
async function loadSrc(){const all=await allChars();SRC=all.filter(c=>c.custom);}
function thumb(c){const s=(c.sprites||{}).stance;return s?`<img src="${s}" alt="">`:'<div style="height:60px"></div>'}
async function fillPack(){for(const c of SRC.filter(c=>c.pack&&!c._full)){try{packFull(c)}catch(e){}const el=document.querySelector(`[data-sp="${c.id}"]`);if(el)el.querySelector('div,img')&&(el.querySelector('div,img').outerHTML=thumb(c));await new Promise(r=>setTimeout(r,5))}}
function useSprite(id){const c=SRC.find(x=>x.id==id);if(!c)return;if(c.pack)packFull(c);D.src=id;
 D.spr={sprites:c.sprites||{},sprites2:c.sprites2||{},anim:c.anim||{},scales:c.scales||{},flip:c.flip||0,models:c.models||{},tvfx:c.tvfx||'',tstyle:c.tstyle||'aura',tvs:c.tvs||1,sfx:c.sfx||{},nature:{up:'',dn:''},name:c.name,
  moves:c.moves.slice(0,6).map(m=>{const o={};['proj','pf','pjs','pjy','pjr'].forEach(k=>{if(m[k]!=null&&m[k]!=='')o[k]=m[k]});return o})};
 if(!D.name)D.name=c.name+' C';if(D.color=='#35e0ff')D.color=c.color||D.color;draw();msg('Sprite and animations copied from '+c.name)}
/* ---------- load an existing fighter (simple or competitive) ---------- */
function fromChar(c){const d=blank();d.name=c.name;d.color=c.color;d.types=[(c.types||['normal'])[0]||'normal',(c.types||[])[1]||''];d.stats={...d.stats,...c.stats};d.passive=c.passive||'';
 d.f2=(c.form2&&c.form2.preset)||'';d.src=c.id;
 d.spr={sprites:c.sprites||{},sprites2:c.sprites2||{},anim:c.anim||{},scales:c.scales||{},flip:c.flip||0,models:c.models||{},tvfx:c.tvfx||'',tstyle:c.tstyle||'aura',tvs:c.tvs||1,sfx:c.sfx||{},nature:c.nature||{up:'',dn:''},name:c.name,
  moves:(c.moves||[]).slice(0,6).map(m=>{const o={};['proj','pf','pjs','pjy','pjr'].forEach(k=>{if(m[k]!=null&&m[k]!=='')o[k]=m[k]});return o})};
 d.moves=d.moves.map((dm,i)=>{const m=(c.moves||[])[i];if(!m||m.off)return dm;if(SLOTS[i].kind&&m.kind!='sup')return dm;if(!SLOTS[i].kind&&m.kind=='sup')return dm;
  return{...dm,n:m.n,u:m.u||'',p:m.p??dm.p,t:m.t||dm.t,ra:m.ra||dm.ra,sh:m.sh||dm.sh,dl:m.dl||'',tgt:m.tgt||dm.tgt,heal:m.heal??dm.heal,fx:[(m.fx||[])[0]||null,(m.fx||[])[1]||null]}});return d}
/* ---------- save and convert ---------- */
async function build(){const f2=F2.find(x=>x[0]==D.f2),sp=D.spr;
 const c={id:editId||'c_'+Date.now(),custom:true,v:3,clash:1,name:D.name.trim(),role:'Competitive',color:D.color,desc:'Competitive custom fighter.',types:[...new Set(D.types.filter(Boolean))],stats:{...D.stats},passive:D.passive,nature:sp.nature||{up:'',dn:''},tag:'',
  sprites:sp.sprites,sprites2:sp.sprites2,anim:sp.anim,scales:sp.scales,flip:sp.flip,models:sp.models,tvfx:sp.tvfx,tstyle:sp.tstyle,tvs:sp.tvs,sfx:sp.sfx,moves:D.moves.map(mvOut)};
 const nm=c.moves.map(m=>m.n);c.form2=f2&&f2[0]?{name:c.name+' (Form 2)',color:D.color,desc:'Awakened form.',preset:f2[0],mult:{...f2[2]},trait:'',traitDef:null,names:nm,ui:c.moves.map(m=>m.u),mv:c.moves.map(()=>({}))}:{name:c.name+' (Form 2)',color:D.color,desc:'',mult:{hp:1,atk:1,def:1,spa:1,spd:1,spe:1},trait:'',traitDef:null,names:nm,ui:c.moves.map(m=>m.u),mv:c.moves.map(()=>({})),none:1};
 if(f2&&!f2[0])delete c.form2.none;return c}
async function save(){if(!D.name.trim())return msg('Give your fighter a name.');if(!D.spr)return msg('Pick a sprite first (Sprite section).');if(total()>BUDGET)return msg('Stats are over budget by '+(total()-BUDGET)+'.');
 const c=await build();if(!c.form2.mult||c.form2.none){delete c.form2}await idb.put(c);editId=null;D=blank();msg('Saved! Find it in Clash Arena.');await lib();draw();window.scrollTo(0,0)}
async function toSimple(id){const R=await idb.all(),c=R.find(x=>x.id==id);if(!c)return;const n=JSON.parse(JSON.stringify(c));n.id='c_'+Date.now();n.clash=0;n.name=(c.name+' S').slice(0,20);n.role='Custom';n.desc='Converted from a competitive fighter.';
 n.moves=n.moves.map((m,i)=>{const o={...m};delete o.rl;if(m.kind=='sup')o.p=o.p||0;if(i==5){o.cond='low'}return o});await idb.put(n);msg('Made a Simple copy: '+n.name);lib()}
/* ---------- UI ---------- */
function fxOpts(sel){const L=fxAll().filter(e=>!e.trait&&e.cat!='Clash passive'),g={};L.forEach(e=>(g[e.cat]=g[e.cat]||[]).push(e));return'<option value="">No effect</option>'+Object.entries(g).map(([k,v])=>`<optgroup label="${esc(k)}">${v.map(e=>`<option value="${e.id}" ${sel==e.id?'selected':''}>${e.icon||''} ${esc(e.name)} (${e.target=='self'?'self':'foe'})</option>`).join('')}</optgroup>`).join('')}
function passOpts(){return'<option value="">None</option>'+fxAll().filter(e=>e.cat=='Clash passive').map(e=>`<option value="${e.id}" ${D.passive==e.id?'selected':''}>${e.icon||''} ${esc(e.name)}</option>`).join('')}
function skHTML(m,i){const s=SLOTS[i],sup=!!s.kind,cs=cost(m,i),sp=s.role=='skill'?(cs>=80?2:1):0;
 return`<div class="sk" style="--c:${s.c}"><h4><span>${s.label} <span class="badge">${s.role.toUpperCase()}</span></span><small>${sup?'support':`${s.role=='ult'||s.role=='final'?'':cs+' cost · '}${s.role=='skill'?sp+' SP':s.role=='basic'?'+1 SP':s.role=='ult'?'100% charge':'once at 35% HP'}`}</small></h4><div class="hint">${s.note}</div>
 <div class="row"><div><label>Name</label><input data-i="${i}" data-f="n" maxlength="22" value="${esc(m.n)}"></div><div><label>Element</label><select data-i="${i}" data-f="u"><option value="">Same as fighter</option>${TYPES.map(t=>`<option ${m.u==t?'selected':''}>${t}</option>`).join('')}</select></div></div>
 ${sup?`<div class="row"><div><label>Target</label><select data-i="${i}" data-f="tgt">${[['self','Self'],['ally','One ally'],['allies','Whole team']].map(([v,l])=>`<option value="${v}" ${m.tgt==v?'selected':''}>${l}</option>`).join('')}</select></div><div><label>Heal ${m.heal}% HP</label><input type="range" min="0" max="60" data-i="${i}" data-f="heal" value="${m.heal}"></div></div>`:
 `<label>Power ${m.p} (${s.pr[0]}-${s.pr[1]})</label><input type="range" min="${s.pr[0]}" max="${s.pr[1]}" data-i="${i}" data-f="p" value="${m.p}">
 <div class="row3"><div><label>Type</label><select data-i="${i}" data-f="t"><option value="p" ${m.t=='p'?'selected':''}>Physical</option><option value="s" ${m.t=='s'?'selected':''}>Special</option></select></div><div><label>Range</label><select data-i="${i}" data-f="ra"><option value="melee" ${m.ra=='melee'?'selected':''}>Melee (front line)</option><option value="ranged" ${m.ra=='ranged'?'selected':''}>Ranged</option></select></div><div><label>Shape</label><select data-i="${i}" data-f="sh">${SH.map(([v,l])=>`<option value="${v}" ${m.sh==v?'selected':''}>${l}</option>`).join('')}</select></div></div>
 <label>Coins and delivery</label><select data-i="${i}" data-f="dl">${DL.map(([v,l])=>`<option value="${v}" ${m.dl==v?'selected':''}>${l}</option>`).join('')}</select>`}
 ${[0,1].map(j=>{const f=m.fx[j];return`<div class="fxr"><select data-i="${i}" data-j="${j}" data-f="fx">${fxOpts(f&&f.id)}</select><select data-i="${i}" data-j="${j}" data-f="fc" ${f?'':'disabled'}>${[.25,.5,.75,1].map(c=>`<option value="${c}" ${(f&&f.ch||.5)==c?'selected':''}>${c*100}%</option>`).join('')}</select></div>`}).join('')}</div>`}
function draw(){const sy=scrollY,b=total();
 $('#app').innerHTML=`<div class="mode"><a href="custom.html">Simple maker</a><b>Competitive</b></div><h1>Competitive Forge</h1><div class="sub">Build fighters for Clash Arena: roles, Skill Points, coins, break power, passives and Form 2. ${editId?'<b>Editing a saved fighter.</b>':''}</div>
 <div class="card"><h3>1. Sprite</h3><div class="hint" style="margin:0 0 6px">Pick any saved or pack fighter to borrow its sprite, animations and projectiles. Draw new sprites in the Simple maker, then they appear here.</div>
  <div class="pick">${SRC.map(c=>`<button class="tl ${D.src==c.id?'on':''}" data-sp="${c.id}">${thumb(c)}${esc(c.name)}</button>`).join('')||'<small>No sprites yet. Make one in the Simple maker first.</small>'}</div></div>
 <div class="card"><h3>2. Basics</h3><div class="row"><div><label>Name</label><input id="nm" maxlength="20" value="${esc(D.name)}"></div><div><label>Color</label><input id="cl" type="color" value="${D.color}"></div></div>
  <div class="row"><div><label>Element 1</label><select id="t0">${TYPES.map(t=>`<option ${D.types[0]==t?'selected':''}>${t}</option>`).join('')}</select></div><div><label>Element 2</label><select id="t1"><option value="">None</option>${TYPES.map(t=>`<option ${D.types[1]==t?'selected':''}>${t}</option>`).join('')}</select></div></div>
  <label>Passive (always on in battle)</label><select id="ps">${passOpts()}</select><div class="hint" id="pd"></div>
  <label>Form 2 (unlocked when the Form gauge fills)</label><select id="f2">${F2.map(f=>`<option value="${f[0]}" ${D.f2==f[0]?'selected':''}>${f[1]}</option>`).join('')}</select></div>
 <div class="card"><h3>3. Stats <span class="bud ${b>BUDGET?'bad':''}" style="float:right">${b}/${BUDGET}</span></h3>${STK.map(k=>`<div class="stat"><span>${SNM[k]}</span><input type="range" min="20" max="130" data-s="${k}" value="${D.stats[k]}"><b>${D.stats[k]}</b></div>`).join('')}<div class="hint">Speed decides turn order on the timeline. Defense and Sp. Def also give more guard points before Break.</div></div>
 <div class="card"><h3>4. Kit</h3><div class="hint" style="margin:0 0 6px">Six fixed roles, like the roster fighters. Effects you make in the <a href="custom.html" style="color:var(--cy)">Effect Forge</a> show up in the lists too.</div>${D.moves.map(skHTML).join('')}</div>
 <div class="bar"><button class="btn p" id="sv">${editId?'Save changes':'Save fighter'}</button>${editId?'<button class="btn" id="cn">Cancel</button>':''}<a class="btn g" href="arena.html">Play</a></div>
 <div class="card lib"><h3>Your competitive fighters</h3><div id="lib"></div></div>
 <div class="card lib"><h3>Convert from Simple</h3><div class="hint" style="margin:0 0 6px">Opens a Simple fighter as a draft here (sprite, stats, skills carried over). Your original stays untouched.</div><div id="simp"></div></div>`;
 bind();lib();scrollTo(0,sy);fillPack()}
function bind(){
 document.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>useSprite(b.dataset.sp));
 $('#nm').oninput=e=>D.name=e.target.value;$('#cl').oninput=e=>D.color=e.target.value;$('#t0').onchange=e=>D.types[0]=e.target.value;$('#t1').onchange=e=>D.types[1]=e.target.value;
 $('#ps').onchange=e=>{D.passive=e.target.value;pd()};$('#f2').onchange=e=>D.f2=e.target.value;pd();
 document.querySelectorAll('[data-s]').forEach(r=>r.oninput=()=>{D.stats[r.dataset.s]=+r.value;r.nextElementSibling.textContent=r.value;const b=$('.bud');b.textContent=total()+'/'+BUDGET;b.classList.toggle('bad',total()>BUDGET)});
 document.querySelectorAll('[data-i]').forEach(el=>el.onchange=()=>{const m=D.moves[+el.dataset.i],f=el.dataset.f,j=+el.dataset.j;
  if(f=='fx'){m.fx[j]=el.value?{id:el.value,ch:(m.fx[j]&&m.fx[j].ch)||.5}:null}else if(f=='fc'){if(m.fx[j])m.fx[j].ch=+el.value}else m[f]=['p','heal'].includes(f)?+el.value:el.value;draw()});
 document.querySelectorAll('input[data-i]').forEach(el=>{el.oninput=()=>{const l=el.previousElementSibling;if(l&&l.tagName=='LABEL')l.textContent=l.textContent.replace(/\d+/,el.value)};if(el.type=='text')el.onchange=()=>{D.moves[+el.dataset.i].n=el.value}});
 $('#sv').onclick=save;if($('#cn'))$('#cn').onclick=()=>{editId=null;D=blank();draw()}}
function pd(){const d=D.passive&&fxDef(D.passive);$('#pd').textContent=d?fxDesc(d):''}
async function lib(){const R=await idb.all();const C=R.filter(c=>c.clash),S=R.filter(c=>!c.clash&&c.moves&&c.moves.length);
 if(!$('#lib'))return;$('#lib').innerHTML=C.map(c=>`<div class="it"><span>${esc(c.name)}</span><span><button class="btn s" data-e="${c.id}">Edit</button><button class="btn s" data-s2="${c.id}">To Simple</button><button class="btn s r" data-d="${c.id}">Delete</button></span></div>`).join('')||'<small>None yet.</small>';
 $('#simp').innerHTML=S.map(c=>`<div class="it"><span>${esc(c.name)}</span><span><button class="btn s p" data-cv="${c.id}">Make Competitive</button></span></div>`).join('')||'<small>No Simple fighters saved.</small>';
 document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{const c=C.find(x=>x.id==b.dataset.e);D=fromChar(c);D.src=null;D.spr.name=c.name;editId=c.id;D.f2=(c.form2&&c.form2.preset)||'';draw();scrollTo(0,0)});
 document.querySelectorAll('[data-s2]').forEach(b=>b.onclick=()=>toSimple(b.dataset.s2));
 document.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{if(confirm('Delete this fighter?')){await idb.del(b.dataset.d);lib()}});
 document.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>{const c=S.find(x=>x.id==b.dataset.cv);D=fromChar(c);D.name=(c.name+' C').slice(0,20);editId=null;draw();scrollTo(0,0);msg('Loaded as a draft. Tweak it and press Save.')})}
loadSrc().then(draw);
