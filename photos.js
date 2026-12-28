// A click shows a photo from an article in full size. Arrows move through the photos, Escape closes
{
const pics=[...document.querySelectorAll('.story figure img')],box=document.createElement('dialog'),big=document.createElement('img');let at=0;
box.className='whole';box.append(big);document.body.append(box);
const show=i=>{at=(i+pics.length)%pics.length;big.src=pics[at].src;big.alt=pics[at].alt;if(!box.open)box.showModal()};
pics.forEach((p,i)=>{
  const a=p.closest('a');
  if(a)a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();show(i)});
  else{p.tabIndex=0;p.setAttribute('role','button');p.addEventListener('click',()=>show(i));p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(i)}})}
});
box.addEventListener('click',()=>box.close());
box.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(at+1);if(e.key==='ArrowLeft')show(at-1)});
}
