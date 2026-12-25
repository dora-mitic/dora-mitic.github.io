// About me: a random quote from quotes.js, shaded like attention in a language model
{
const box=document.querySelector('.about');
let last=-1;try{last=+(localStorage.quote??-1)}catch{}
const pool=QUOTES.map((_,i)=>i).filter(i=>i!==last||QUOTES.length<2),n=pool[Math.floor(Math.random()*pool.length)],q=QUOTES[n];
try{localStorage.quote=n}catch{}
const shade=s=>s.replace(/([*_])([^*_]+)\1/g,(_,m,w)=>`<span style="--k:${m==='*'?1:.6}">${w}</span>`);
box.querySelector('blockquote').innerHTML=['en','hr'].map(l=>`<p lang="${l}">${shade(q[l])}</p>`).join('');
const who=box.querySelector('.who');who.hidden=!q.who;if(q.who)who.innerHTML=['en','hr'].map(l=>`<span lang="${l}">${q.who[l]}</span>`).join('');
}
