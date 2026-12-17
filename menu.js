const $=s=>document.querySelector(s);
const TILES=[['Shop','shop.html','🛒','Items and daily deals'],['Resonance','shop.html#gacha','🌀','Soul gacha banners'],['Characters','characters.html','🎭','Roster and stats'],['Custom','custom.html','🛠️','Build fighters'],['Profile','profile.html','👤','Banner and records'],['Friends','friends.html','👥','Add friends, challenge them live'],['Settings','settings.html','⚙️','Sound and look'],['FAQ','faq.html','📖','Learn the game']];
$('#t').innerHTML='<small>MULTIVERSAL</small>Battle Arena';
$('#nav').innerHTML=`<a class="play" data-n="Start" href="arena.html"><i>⚔️</i><span><b>Play</b><small>Clash Arena, classic duels and online</small></span><em>▶</em></a>
<div class="mg">${TILES.map(t=>`<a class="mt" data-n="${t[0]}" href="${t[1]}"><i>${t[2]}</i><b>${t[0]}</b><small>${t[3]}</small></a>`).join('')}</div>
<a class="qt" data-n="Quit" href="quit.html">Quit</a>`;
if(!store.get('glow',true))document.body.classList.add('noanim');
const bg=store.get('menubg',null)||A('bg/menu_bg');
document.body.style.backgroundImage=`linear-gradient(#0005,#000b),url("${bg}")`;
$('#bg').onclick=()=>$('#f').click();
$('#f').onchange=e=>{if(e.target.files[0])pickBg(e.target.files[0],()=>location.reload())};
// music: menu only, stops when Start is pressed
const M=CONFIG.music,au=new Audio(M.file);let stopped=false;au.loop=true;au.volume=store.get('vol',.6);
if(store.get('music',true)){
 const t=+sessionStorage.getItem('mt')||0;au.addEventListener('loadedmetadata',()=>{try{au.currentTime=t}catch(e){}},{once:true});
 au.addEventListener('playing',()=>{$('#np').textContent='♪ Now playing: '+M.title+' - '+M.artist;$('#np').hidden=false});
 const go=()=>{if(!stopped&&au.paused)au.play().catch(()=>{})};go();
 ['pointerdown','keydown','touchend'].forEach(e=>addEventListener(e,go));
}
document.querySelector('[data-n="Start"]').addEventListener('click',()=>{stopped=true;au.pause();sessionStorage.removeItem('mt')});
addEventListener('pagehide',()=>{if(!stopped)sessionStorage.setItem('mt',au.currentTime)});
