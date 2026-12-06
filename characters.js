allChars().then(R=>{document.getElementById('list').innerHTML=R.map(c=>{
 const a=statsOf(c,1),b=statsOf(c,2),f=c.form2||{name:c.name+' (Form 2)',desc:'Stats boosted by the form 2 multipliers in config.js.'};
 const st=Object.keys(a).map(k=>`<div class="st"><span>${k.toUpperCase()}</span><div class="bar"><i style="width:${Math.min(100,a[k]/1.5)}%"></i></div><b>${a[k]}</b><em>${k=='hp'?Math.round(a.hp*hpMult(c)):b[k]}</em></div>`).join('');
 const mv=c.moves.map((m,i)=>`<li><div class="mb2"><img src="${A('mv/'+(m.u||'blank'))}"><img src="${A('mv/'+((f.ui&&f.ui[i])||'blank'))}"></div><b>${m.n}</b>${f.names?' → '+f.names[i]:''}<br><small>${m.k}${m.range?' (range)':''} · power ${m.p} · ${m.t=='p'?'physical':'special'}</small></li>`).join('');
 return `<section class="ch" style="--c:${c.color}"><h3>${c.name} <small>${c.role||'Custom'}</small></h3><p>${c.desc||''}</p>
 <div class="forms"><div class="f">${fig(c,1)}Base</div><div class="f">${fig(c,2)}${f.name}</div></div>
 <div class="st"><span></span><span></span><small>Base</small><small>Form 2</small></div>${st}
 <p><b>2nd form:</b> ${f.desc}</p><ul>${mv}</ul></section>`}).join('')});
