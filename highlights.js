// Highlights: moving across a photo flips through the photos of that event, and each big photo slides open when it is first seen
{
const list=document.querySelector('.hl'),page=()=>list.style.setProperty('--page',document.documentElement.clientWidth+'px');
page();addEventListener('resize',page);
const turn=(a,n)=>{a.querySelectorAll('.reel img').forEach((x,i)=>x.classList.toggle('off',i!==n));a.querySelectorAll('.dashes i').forEach((x,i)=>x.classList.toggle('on',i===n))};
const seen=new IntersectionObserver(all=>all.forEach(({isIntersecting,target:a})=>{
  if(!isIntersecting)return;seen.unobserve(a);a.classList.remove('wait');
  // the other photos load only now
  const reel=a.querySelector('.reel'),first=reel.querySelector('img');
  for(const n of reel.dataset.more.split(' ')){const x=new Image();x.className='off';x.alt='';x.src=first.getAttribute('src').replace(/[^/]+$/,n+'.webp');reel.append(x)}
}),{threshold:.25});
for(const a of list.querySelectorAll('a')){
  const reel=a.querySelector('.reel'),n=reel.dataset.more.split(' ').length+1,dashes=document.createElement('div');
  dashes.className='dashes';dashes.setAttribute('aria-hidden','true');for(let i=0;i<n;i++)dashes.append(document.createElement('i'));
  a.querySelector('.tale').append(dashes);turn(a,0);
  a.classList.add('wait');seen.observe(a);
  reel.addEventListener('dragstart',e=>e.preventDefault());
  reel.addEventListener('pointermove',e=>{
    const q=reel.getBoundingClientRect(),left=Math.max(q.left,0),k=Math.floor((e.clientX-left)/(Math.min(q.right,innerWidth)-left)*n),at=Math.max(0,Math.min(n-1,k)),x=reel.children[at];
    if(x?.complete&&x.naturalWidth)turn(a,at);
  });
  reel.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')turn(a,0)});
}
}
