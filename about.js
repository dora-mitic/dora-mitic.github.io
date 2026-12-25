// About me: a random quote from quotes.js, shaded like attention in a language model.
// Pointing at a word or at a fact brings out what belongs to it
{
const box=document.querySelector('.about'),FACT={then:'a',now:'b',next:'c'};
let last=-1;try{last=+(localStorage.quote??-1)}catch{}
const pool=QUOTES.map((_,i)=>i).filter(i=>i!==last||QUOTES.length<2),n=pool[Math.floor(Math.random()*pool.length)],q=QUOTES[n];
try{localStorage.quote=n}catch{}
const shade=s=>s.replace(/([*_])([^*_|]+)(?:\|(\w+))?\1/g,(_,m,w,f)=>`<span${f?` data-g="${FACT[f]}"`:''} style="--k:${m==='*'?1:.6}">${w}</span>`);
box.querySelector('blockquote').innerHTML=['en','hr'].map(l=>`<p lang="${l}">${shade(q[l])}</p>`).join('');
const who=box.querySelector('.who');who.hidden=!q.who;if(q.who)who.innerHTML=['en','hr'].map(l=>`<span lang="${l}">${q.who[l]}</span>`).join('');

const parts=[...box.querySelectorAll('[data-g]')];
const light=g=>parts.forEach(x=>x.classList.toggle('off',!!g&&x.dataset.g!==g));
box.addEventListener('pointerover',e=>light(e.target.closest('[data-g]')?.dataset.g));
box.addEventListener('pointerleave',()=>light());
}
