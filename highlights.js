// Highlights: pointing at a line under the text fades to its photo (on a phone, tap a line or swipe the photo),
// and each big photo slides open when it is first seen
{
const list=document.querySelector('.hl'),page=()=>list.style.setProperty('--page',document.documentElement.clientWidth+'px');
page();addEventListener('resize',page);
// the new photo fades in over the old one, which stays underneath until then
const turn=(a,n)=>{
  const all=[...a.querySelectorAll('.reel img')],was=all.findIndex(x=>!x.classList.contains('off')&&!x.classList.contains('was'));if(was===n)return;
  all.forEach((x,i)=>{x.classList.toggle('off',i!==n&&i!==was);x.classList.toggle('was',i===was);x.classList.toggle('in',i===n)});
  a.querySelectorAll('.dashes i').forEach((x,i)=>x.classList.toggle('on',i===n));
};
const seen=new IntersectionObserver(all=>all.forEach(({isIntersecting,target:a})=>{
  if(!isIntersecting)return;seen.unobserve(a);a.classList.remove('wait');
  // the other photos load only now
  const reel=a.querySelector('.reel'),first=reel.querySelector('img');
  for(const n of reel.dataset.more.split(' ')){const x=new Image();x.className='off';x.alt='';x.src=first.getAttribute('src').replace(/[^/]+$/,n+'.webp');reel.append(x)}
}),{threshold:.25});
for(const a of list.querySelectorAll('a')){
  const reel=a.querySelector('.reel'),n=reel.dataset.more.split(' ').length+1,dashes=document.createElement('div');
  dashes.className='dashes';dashes.setAttribute('aria-hidden','true');for(let i=0;i<n;i++)dashes.append(document.createElement('i'));
  dashes.firstChild.className='on';a.querySelector('.tale').append(dashes);
  a.classList.add('wait');seen.observe(a);
  reel.addEventListener('dragstart',e=>e.preventDefault());
  let at=0,from=null,swiped=false;
  const go=k=>{k=(k+n)%n;const x=reel.children[k];if(x?.complete&&x.naturalWidth){at=k;turn(a,k)}};
  [...dashes.children].forEach((x,k)=>x.addEventListener('pointerenter',()=>go(k)));
  dashes.addEventListener('click',e=>e.preventDefault());
  reel.addEventListener('pointerdown',e=>{swiped=false;from=e.pointerType==='mouse'?null:e.clientX});
  reel.addEventListener('pointermove',e=>{if(from===null||Math.abs(e.clientX-from)<40)return;go(at+(e.clientX<from?1:-1));from=null;swiped=true});
  reel.addEventListener('click',e=>{if(swiped){e.preventDefault();swiped=false}});
}
}
