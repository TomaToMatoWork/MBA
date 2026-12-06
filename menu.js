const $=s=>document.querySelector(s);
const B=[['Start','start.html',1124,304,70,40,993,251],['Characters','characters.html',1236,260,86,53,1181,210],['Settings','settings.html',1112,384,71,64,980,317],['FAQ','faq.html',1228,328,83,50,1171,264],['Quit','quit.html',1040,332,71,69,987,279],['Custom','custom.html',1308,264,86,56,1179,212]];
const mk=(b,i,x)=>`<a class="b${x||''}" href="${b[1]}" data-n="${b[0]}" style="width:${b[2]/13}%;--l:${b[4]/b[2]*100}%;--t:${b[5]/b[3]*100}%;--r:${(b[2]-b[6])/b[2]*100}%;--bt:${(b[3]-b[7])/b[3]*100}%"><img alt="" src="${A('ui/button_'+(i+1))}" onerror="this.parentNode.classList.add('nofx');this.remove()"><span>${b[0]}</span></a>`;
$('#t').textContent=CONFIG.title;
$('#nav').innerHTML=B.slice(0,5).map((b,i)=>mk(b,i)).join('');
$('#cu').innerHTML=mk(B[5],5,' cust');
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
