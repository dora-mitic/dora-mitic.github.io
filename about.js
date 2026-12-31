// About me: a random quote from quotes.js, shaded like attention in a language model
{
const box=document.querySelector('.about');
let last=-1;try{last=+(localStorage.quote??-1)}catch{}
const pool=QUOTES.map((_,i)=>i).filter(i=>i!==last||QUOTES.length<2),n=pool[Math.floor(Math.random()*pool.length)],q=QUOTES[n];
try{localStorage.quote=n}catch{}
const shade=s=>s.replace(/([*_])([^*_]+)\1/g,(_,m,w)=>`<span style="--k:${m==='*'?1:.6}">${w}</span>`).replace(/\bI /g,'I\u00a0');
box.querySelector('blockquote').innerHTML=['en','hr'].map(l=>`<p lang="${l}">${shade(q[l])}</p>`).join('');
const who=box.querySelector('.who');who.hidden=!q.who;if(q.who)who.innerHTML=['en','hr'].map(l=>`<span lang="${l}">${q.who[l]}</span>`).join('');

// on wide screens the quote is as large as fits in two lines
const fit=()=>box.querySelectorAll('blockquote p').forEach(p=>{p.style.fontSize='';if(!p.offsetWidth||innerWidth<=820)return;
  for(let z=92;z>=34;z-=2){p.style.fontSize=z+'px';if(p.offsetHeight<=124&&p.scrollWidth<=p.clientWidth)break}});
fit();let wait;const again=()=>{clearTimeout(wait);wait=setTimeout(fit,60)};
addEventListener('resize',again);addEventListener('langchange',again);document.fonts.ready.then(again);document.fonts.addEventListener('loadingdone',again);
}
