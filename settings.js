const $=s=>document.querySelector(s),on=v=>v?'ON':'OFF';
function paint(){$('#mu').textContent='Menu music: '+on(store.get('music',true));$('#ps').textContent='Pass-phone screen: '+on(store.get('pass',CONFIG.passScreen));$('#gl').textContent='Title animation: '+on(store.get('glow',true));$('#vol').value=store.get('vol',.6)}
$('#mu').onclick=()=>{store.set('music',!store.get('music',true));paint()};
$('#vol').oninput=e=>store.set('vol',+e.target.value);
$('#ps').onclick=()=>{store.set('pass',!store.get('pass',CONFIG.passScreen));paint()};
$('#gl').onclick=()=>{store.set('glow',!store.get('glow',true));paint()};
$('#bg').onclick=()=>$('#f').click();$('#f').onchange=e=>{if(e.target.files[0])pickBg(e.target.files[0],()=>{$('#bg').textContent='✔ Menu background saved'})};
$('#rb').onclick=()=>{store.set('menubg',null);$('#rb').textContent='✔ Background reset'};
paint();
