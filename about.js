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
// What I'm up to: the rope, the wooden clothespins, and each sheet hung at the height and angle of the rope
{
const up=document.getElementById('upto'),cols=up.querySelector('.cols'),sheets=[...cols.children];
const PEG=`<path d="M-5.500-39Q-5.500-42-2-42H6Q9-42 9-39V-8L7.500 17H-4Z" fill="#8a5f31"/><path d="M-8-38Q-8-42-4.500-42H3.500Q7-42 7-38V-9L5.500 19Q5.300 21 3.500 21H-4.500Q-6.300 21-6.500 19L-8-9Z" fill="url(#wood)"/><path d="M-4.500-39C-5-28-3.500-20-4.500-12M-.5-40C.5-30-1.200-24-.2-13M3.800-38C3.200-30 4.600-22 3.800-12M-3.500 1C-3 8-3.800 13-3.200 18M2.500 0C2 7 3 12 2.300 18" stroke="#9a6b38" stroke-opacity=".5" stroke-width=".9"/><path d="M-7.500 7.500Q0 9.500 6.500 7.500" stroke="#7d5428" stroke-opacity=".55" stroke-width="1.600"/><path d="M-10-7.500H9.500M-10-4H9.500" stroke="#77777c" stroke-width="2.600" stroke-linecap="round"/><path d="M-9.500-8.100H9M-9.500-4.600H9" stroke="#dcdce0" stroke-width=".9" stroke-linecap="round"/>`;
up.insertAdjacentHTML('beforeend','<svg class="line" fill="none" aria-hidden="true"></svg>');const line=up.lastElementChild;
const hang=()=>{
  const W=up.clientWidth,small=innerWidth<=820,sag=small?9:Math.min(26,26*(W/1300)**2);let ropes='',pegs='';
  // on a phone the sheets are below each other, so each one gets its own rope
  for(const row of small?sheets.map(s=>[s]):[sheets]){
    const place=e=>{let x=0,y=0;for(let n=e;n&&n!==up;n=n.offsetParent){x+=n.offsetLeft;y+=n.offsetTop}return[x,y]};
    const top=place(row[0])[1],y=x=>top+sag*(1-((x-W/2)/(W/2))**2),d=`M-10 ${y(-10)}Q${W/2} ${2*(top+sag)-y(-10)} ${W+10} ${y(W+10)}`;
    ropes+=`<path d="${d}" stroke="#1e1719" stroke-opacity=".13" stroke-width="4" transform="translate(0 5)"/><path d="${d}" stroke="#c2a077" stroke-width="4.4"/><path d="${d}" stroke="#8f6d45" stroke-width="4.4" stroke-dasharray="1.6 4.4" stroke-opacity=".7"/>`;
    row.forEach((e,i)=>{const w=e.offsetWidth,c=place(e)[0]+w/2,xs=[c-w*.39,c+w*.39],[a,b]=xs.map(y),turn=Math.atan2(b-a,xs[1]-xs[0])*180/Math.PI;
      e.style.translate=`0 ${((a+b)/2-top-5).toFixed(1)}px`;e.style.rotate=turn.toFixed(2)+'deg';
      xs.forEach((x,j)=>{pegs+=`<g transform="translate(${x.toFixed(1)} ${y(x).toFixed(1)}) rotate(${(turn+[-2.5,2][j]*(i%2?-1:1)).toFixed(1)})">${PEG}</g>`})});
  }
  line.innerHTML=`<defs><linearGradient id="wood" x1="0" x2="1"><stop stop-color="#c99a5f"/><stop offset=".3" stop-color="#ecc990"/><stop offset=".75" stop-color="#ddb478"/><stop offset="1" stop-color="#b98748"/></linearGradient></defs>${ropes}${pegs}`;
};
hang();const watch=new ResizeObserver(hang);watch.observe(up);watch.observe(cols);
}
