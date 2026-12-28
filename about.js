// About me: a random quote from quotes.js, its highlighted words on scraps of cloth
{
const box=document.querySelector('.about');
// a random number below n, never the same one twice in a row
const pick=(key,n)=>{let last=-1;try{last=+(localStorage[key]??-1)}catch{}const pool=[...Array(n).keys()].filter(i=>i!==last||n<2),i=pool[Math.floor(Math.random()*pool.length)];try{localStorage[key]=i}catch{}return i};
const q=QUOTES[pick('quote',QUOTES.length)];
const shade=s=>s.replace(/([*_])([^*_]+)\1/g,(_,m,w)=>`<span>${w}</span>`);
box.querySelector('blockquote').innerHTML=['en','hr'].map(l=>`<p lang="${l}">${shade(q[l])}</p>`).join('');
const who=box.querySelector('.who');who.hidden=!q.who;if(q.who)who.innerHTML=['en','hr'].map(l=>`<span lang="${l}">${q.who[l]}</span>`).join('');

// the scraps: cloth from img/quote, a different mix on each visit
const MIXES=[['stripe-m','plaid-d','tweed-m','check-d'],['plaid-m','stripe-m'],['plaid-d','stripe-d'],['plaid-m','stripe-d','stripe-m','plaid-d']],mix=MIXES[pick('cloth',MIXES.length)];
const random=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// a slightly crooked rectangle with the zigzag edge of pinking shears, in px
const edge=(w,h,r)=>{const c=[[0,0],[w,0],[w,h],[0,h]].map(([x,y])=>[x+(x?-1:1)*r()*w*.02,y+(y?-1:1)*r()*h*.1]);
  return `polygon(${c.flatMap((a,i)=>{const b=c[(i+1)%4],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),n=Math.max(2,Math.round(len/5));
    return Array.from({length:n},(_,k)=>{const d=k%2?2.6:-1;return `${(a[0]+dx*k/n+dy/len*d).toFixed(1)}px ${(a[1]+dy*k/n-dx/len*d).toFixed(1)}px`})})})`};
const cut=()=>{box.querySelectorAll('.scrap').forEach(e=>e.remove());
  box.querySelectorAll('blockquote p').forEach(p=>{p.style.fontSize='';if(!p.offsetWidth)return;
    // on wide screens the quote is as large as fits in two lines
    if(innerWidth>820)for(let z=92;z>=34;z-=2){p.style.fontSize=z+'px';if(p.offsetHeight<=124&&p.scrollWidth<=p.clientWidth)break}
    p.querySelectorAll('span').forEach((e,i)=>{const r=random(11+i*97),s=document.createElement('i'),size=parseFloat(getComputedStyle(e).fontSize);s.className='scrap';s.style.rotate=((r()-.5)*4).toFixed(1)+'deg';
      s.innerHTML=`<i style="background-image:url(img/quote/${mix[i%mix.length]}.webp);background-position:${-Math.round(r()*200)}px ${-Math.round(r()*120)}px;clip-path:${edge(e.offsetWidth+size*.04,e.offsetHeight,r)}"></i>`;e.prepend(s)})})};
cut();let wait;const again=()=>{clearTimeout(wait);wait=setTimeout(cut,60)};
addEventListener('resize',again);addEventListener('langchange',again);document.fonts.ready.then(again);document.fonts.addEventListener('loadingdone',again);
}
