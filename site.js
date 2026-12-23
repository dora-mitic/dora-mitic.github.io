// EN / HR switch, shared by every page
{
const root=document.documentElement,buttons=document.querySelectorAll('[data-l]');
const mark=()=>buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===root.lang));
const set=l=>{root.lang=l;try{localStorage.lang=l}catch{}mark();dispatchEvent(new Event('langchange'))};
buttons.forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.l!==root.lang)set(b.dataset.l);
}));
mark();
}

// light / dark, shared by every page. Follows the device until the visitor chooses
{
const root=document.documentElement,b=document.getElementById('theme'),dark=()=>root.dataset.theme==='dark';
const words=()=>{const hr=root.lang==='hr';b.title=dark()?(hr?'Svijetla tema':'Light mode'):(hr?'Tamna tema':'Dark mode');b.setAttribute('aria-label',b.title)};
const set=t=>{root.dataset.theme=t;words();dispatchEvent(new Event('themechange'))};
b.addEventListener('click',()=>{const t=dark()?'light':'dark';try{localStorage.theme=t}catch{}set(t)});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',e=>{let own;try{own=localStorage.theme}catch{}if(!own)set(e.matches?'dark':'light')});
addEventListener('langchange',words);words();
}

// the CV menu closes after a choice, a click elsewhere or Escape
document.querySelectorAll('.cv').forEach(d=>{
  addEventListener('click',e=>{if(d.open&&(!d.contains(e.target)||e.target.closest('a')))d.open=false});
  d.addEventListener('keydown',e=>{if(e.key==='Escape'&&d.open){d.open=false;d.querySelector('summary').focus()}});
});

// project pictures: hovering (or tabbing to) a project plays its gallery, leaving returns to the first picture
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.querySelectorAll('.item').forEach(a=>{
  const box=a.querySelector('.show'),all=[...box.children];let i=0,timer;
  // the next picture fades in on top of the current one, so nothing dims in between
  const show=k=>{k%=all.length;if(k===i)return;all.forEach((x,j)=>{x.classList.toggle('was',j===i);x.classList.toggle('on',j===k)});i=k;all[k].animate([{opacity:0},{opacity:1}],{duration:800,easing:'ease-in-out'})};
  const next=()=>{show(i+1);timer=setTimeout(next,2200)};
  const start=()=>{clearTimeout(timer);timer=setTimeout(next,250)};
  const stop=()=>{if(a.matches(':hover'))return;clearTimeout(timer);show(0)};
  a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')start()});a.addEventListener('pointerleave',stop);
  a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))start()});a.addEventListener('blur',stop);
});

// timeline: the line for today, and showing or hiding the school years
{const d=new Date(),month=d.getMonth()+(d.getDate()-.5)/new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),b=document.getElementById('more');
// experience counts months from October 2026, education counts years
const mark=(id,at)=>{const list=document.getElementById(id);if(!list)return;const s=getComputedStyle(list),x=(at-s.getPropertyValue('--from'))/s.getPropertyValue('--years');list.style.setProperty('--now',x);list.classList.toggle('today',x>=0&&x<=1)};
const today=()=>{mark('work',(d.getFullYear()-2026)*12+month-9);mark('time',d.getFullYear()+month/12)};today();
if(b)b.addEventListener('click',()=>{b.setAttribute('aria-expanded',!document.getElementById('time').classList.toggle('short'));today()})}
