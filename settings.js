const $=s=>document.querySelector(s);
function paint(){$('#se').checked=SFX.on;$('#sv').value=SFX.vol;$('#mu').checked=store.get('music',true);$('#vol').value=store.get('vol',.6);$('#ps').checked=store.get('pass',CONFIG.passScreen);$('#gl').checked=store.get('glow',true)}
$('#se').onchange=e=>{if(e.target.checked!==SFX.on)SFX.toggle()};
$('#sv').oninput=e=>SFX.setVol(+e.target.value);$('#sv').onchange=()=>SFX.hit('fire');
$('#test').onclick=()=>{SFX.unlock();SFX.cast('electric');setTimeout(()=>SFX.hit('electric',{crit:1}),350);setTimeout(()=>SFX.heal(),750)};
$('#mu').onchange=e=>store.set('music',e.target.checked);$('#vol').oninput=e=>store.set('vol',+e.target.value);
$('#ps').onchange=e=>store.set('pass',e.target.checked);$('#gl').onchange=e=>store.set('glow',e.target.checked);
$('#bg').onclick=()=>$('#f').click();$('#f').onchange=e=>{if(e.target.files[0])pickBg(e.target.files[0],()=>{$('#bg').textContent='✔ Menu background saved'})};
$('#rb').onclick=()=>{store.set('menubg',null);$('#rb').textContent='✔ Background reset'};
paint();
