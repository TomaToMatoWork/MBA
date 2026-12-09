allChars().then(R=>{R=R.map(migrateChar);document.getElementById('list').innerHTML=R.map(c=>{
 const a=statsOf(c,1),b=statsOf(c,2),f=c.form2||{name:c.name+' (Form 2)',desc:'Stats boosted by the form 2 boosts.'},wk=weakness(c.types||['normal']);
 const st=Object.keys(a).map(k=>`<div class="st"><span>${k.toUpperCase()}</span><div class="bar"><i style="width:${Math.min(100,a[k]/1.5)}%"></i></div><b>${a[k]}</b><em>${k=='hp'?Math.round(a.hp*hpMult(c)):b[k]}</em></div>`).join('');
 const mv=c.moves.map((m,i)=>({m,i})).filter(x=>!x.m.off).map(({m,i})=>{const cost=skillCost(m),ex=(m.fx||[]).map(x=>{const d=fxDef(x.id);return d?`${d.icon} ${d.name} ${Math.round(x.ch*100)}%`:''}).join(' · ');
  return `<li><div class="mb2"><img src="${A('mv/'+(m.u||'blank'))}"><img src="${A('mv/'+((f.ui&&f.ui[i])||m.u||'blank'))}"></div><b>${m.n}</b>${m.ux?' '+typeChips([m.ux]):''}${f.names&&f.names[i]?' → '+f.names[i]:''}<br><small>${RANGE[m.ra||'melee'].n} · ${SHAPE[m.sh||'single'].n} · ${DELIV[m.dl||''].n} · ${m.t=='p'?'physical':'special'} · power ${m.p} · ${cost}⚡${m.cond=='low'?' · needs HP ≤ 20%':''}${m.cond=='f2'?' · Form 2 only':''}${m.lim=='once'?' · once':''}${m.exh?' · exhausting':''}</small>${ex?`<br><small>${ex}</small>`:''}</li>`}).join('');
 return `<section class="ch" style="--c:${c.color}"><h3>${c.name} <small>${c.role||'Custom'}</small></h3><div>${typeChips(c.types)} <small>${hybridTier(c.types)} · ${hybridName(c.types)}</small></div><p>${c.desc||''}</p>
 <div class="forms"><div class="f">${fig(c,1)}Base</div><div class="f">${fig(c,2)}${f.name}</div></div>
 <small>Weak to: ${wk.w.map(([t,m])=>`${t} ×${m}`).join(', ')||'—'} · Resists: ${wk.r.map(([t,m])=>`${t} ×${m}`).join(', ')||'—'}</small>
 <div class="st"><span></span><span></span><small>Base</small><small>Form 2</small></div>${st}
 <p><b>2nd form:</b> ${f.desc}</p><ul>${mv}</ul></section>`}).join('')});
