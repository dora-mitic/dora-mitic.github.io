// Areas of interest, as tickets whose stub tears off. A torn ticket is a chosen area: everything on the page
// with its number in data-areas is listed under the tickets
{
const AREAS=[{en:'Machine learning',hr:'Strojno učenje'},{en:'Data science',hr:'Znanost o podacima'},{en:'Applied mathematics',hr:'Primijenjena matematika'},{en:'Cybersecurity',hr:'Kibernetička sigurnost'}];
const sec=document.getElementById('areas'),body=sec.querySelector('.areas-body'),lang=()=>document.documentElement.lang,name=i=>AREAS[i][lang()];
const list=(cls,f)=>{body.innerHTML=`<ul class="a-${cls}">`+AREAS.map((_,i)=>`<li class="o${i+1}">${f(i)}</li>`).join('')+'</ul>'};

// line drawings on a 120 x 120 square: a network, a bell curve over bars, a rose curve, a shield with a keyhole
const ART=(()=>{
  const L=[[2,[42,78]],[3,[28,60,92]],[2,[42,78]]],X=[20,60,100];let net='',dots='';
  L.forEach(([,ys],i)=>{if(L[i+1])ys.forEach(a=>L[i+1][1].forEach(b=>net+=`M${X[i]} ${a}L${X[i+1]} ${b}`));ys.forEach(y=>dots+=`<circle class="solid" cx="${X[i]}" cy="${y}" r="7"/>`)});
  let bars='',bell='M8 98';for(let i=0;i<9;i++){const h=62*Math.exp(-(((i-4)/2.1)**2)/2);bars+=`<rect class="solid" opacity=".45" x="${13+i*10.6}" y="${98-h}" width="8" height="${h}"/>`}
  for(let x=8;x<=112;x+=2)bell+=`L${x} ${(98-70*Math.exp(-(((x-60)/22)**2)/2)).toFixed(1)}`;
  let rose='';for(let k=0;k<=360;k++){const a=k*Math.PI/180,r=44*Math.cos(7*a);rose+=(k?'L':'M')+(60+r*Math.cos(a-Math.PI/2)).toFixed(1)+' '+(60+r*Math.sin(a-Math.PI/2)).toFixed(1)}
  return[`<path d="${net}"/>${dots}`,`${bars}<path d="${bell}"/><path d="M6 98H114"/>`,`<circle cx="60" cy="60" r="50"/><path d="${rose}"/>`,
    '<path d="M60 12L100 26V58C100 84 82 100 60 110C38 100 20 84 20 58V26Z"/><circle class="solid" cx="60" cy="52" r="10"/><path class="solid" d="M56 58H64L68 80H52Z"/>'];
})();
const art=i=>`<svg class="art" viewBox="0 0 120 120" aria-hidden="true">${ART[i]}</svg>`;

// ---------- tearing the tickets ----------
// a click snaps the stub off along the dashed line, the next click brings it back
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let sound=true;try{sound=localStorage.sound!=='off'}catch{}

// short sounds made in the browser. noise: [start s, Hz, sharpness, length s, volume], tone: [start s, Hz from, Hz to, length s, volume]
const TICK={noise:[[0,3000,1.5,.014,.7],[.07,3800,1.5,.014,.9]],tone:[[0,900,700,.025,.25],[.07,1200,950,.03,.3]]}; // a double tick
let ac;const play=()=>{if(!sound)return;try{ac??=new AudioContext();ac.resume();const t0=ac.currentTime+.005,out=ac.createGain(),k=TICK;out.gain.value=.28;out.connect(ac.destination);
  for(const [at,freq,q,len,vol] of k.noise){const n=Math.ceil(ac.sampleRate*len),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/n*6);
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=vol;s.connect(f).connect(g).connect(out);s.start(t0+at)}
  for(const [at,from,to,len,vol] of k.tone){const o=ac.createOscillator(),g=ac.createGain(),u=t0+at;o.frequency.setValueAtTime(from,u);o.frequency.exponentialRampToValueAtTime(to,u+len);
    g.gain.setValueAtTime(.0001,u);g.gain.exponentialRampToValueAtTime(vol,u+.004);g.gain.exponentialRampToValueAtTime(.0001,u+len);o.connect(g).connect(out);o.start(u);o.stop(u+len+.01)}}catch{}};

const EASE='cubic-bezier(.4,0,.2,1)';
const picked=new Set();
const cutOff=btn=>{const [a,b]=btn.children,h=btn.offsetHeight,w=a.offsetWidth;
  // a clean perforated edge: one small even wave, cut into both halves so they match
  const waves=Math.round(h/9),line=[];for(let k=0;k<=waves*8;k++)line.push([6+2*Math.cos(k/8*2*Math.PI),k/(waves*8)*h]);
  const cut=(x0,far)=>`polygon(${far}px 0,${line.map(([x,y])=>`${(x0+x).toFixed(1)}px ${y.toFixed(1)}px`).join(',')},${far}px ${h}px)`;
  a.style.clipPath=cut(w-12,0);b.style.clipPath=cut(0,b.offsetWidth);
  btn.classList.add('torn');btn.setAttribute('aria-pressed','true')};
const tear=btn=>{cutOff(btn);play();if(calm.matches)return;const b=btn.children[1];
  // it snaps free with the click, then glides off
  b.animate([{transform:'none',opacity:1,easing:'cubic-bezier(.2,.8,.3,1)'},{transform:'translate(9px,-2px) rotate(3deg)',opacity:1,offset:.32,easing:'cubic-bezier(.4,0,.7,.6)'},{transform:'translate(26px,34px) rotate(8deg)',opacity:0}],{duration:460})};
const mend=btn=>{const [a,b]=btn.children;btn.classList.remove('torn');btn.setAttribute('aria-pressed','false');a.style.clipPath=b.style.clipPath='';b.getAnimations().forEach(x=>x.cancel());
  if(!calm.matches)b.animate([{transform:'translateX(28px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:EASE})};
const tickets=()=>[...body.querySelectorAll('.a-tickets button')];
const tearing=()=>tickets().forEach((btn,i)=>{btn.setAttribute('aria-pressed','false');if(picked.has(i+1))cutOff(btn);
  btn.onclick=()=>{if(picked.delete(i+1))mend(btn);else{picked.add(i+1);tear(btn)}show()}});
// the torn edge is measured in pixels, so it is cut again when the size changes
const recut=()=>tickets().forEach(btn=>{if(btn.classList.contains('torn')){btn.children[0].style.clipPath=btn.children[1].style.clipPath='';cutOff(btn)}});
addEventListener('resize',recut);

// ---------- what belongs to the chosen areas ----------
const both=(en,hr)=>`<span lang="en">${en}</span><span lang="hr">${hr}</span>`;
const found=document.createElement('div');found.className='found';found.setAttribute('role','status');body.after(found);
// why each entry belongs to an area, only with facts from its page or the CV
const WHY={
  'kad-se-male-ruke-sloze/index.html':{1:both('A neural network that reads 86.9% of letters correctly on people it had never seen, compared with two other models','Neuronska mreža koja točno čita 86,9&nbsp;% slova kod osoba koje nikad nije vidjela, uspoređena s još dva modela'),2:both('More than 60,000 samples, tested person by person','Više od 60.000 uzoraka, testirano osobu po osobu')},
  'phispy/index.html':{1:both('Computer vision with OpenCV, MediaPipe and Grounding DINO','Računalni vid uz OpenCV, MediaPipe i Grounding DINO'),2:both('33 buildings compared with a poll of 2,214 people, with the test plan written in advance','33 zgrade uspoređene s anketom na 2.214 ljudi, uz unaprijed napisan plan testiranja'),3:both('The golden ratio, Fibonacci numbers and correlation','Zlatni rez, Fibonaccijevi brojevi i korelacija')},
  'braids-on-geek/index.html':{3:both('The braid group, permutations and Burau matrices','Grupa pletenica, permutacije i Burauove matrice')},
  '#infinum':{1:both('An AI meeting notetaker with semantic search and automated evaluation','AI alat za bilješke sa sastanaka, sa semantičkim pretraživanjem i automatskom evaluacijom')}};
const work=[...document.querySelectorAll('[data-areas]')].map(el=>{const type=el.matches('.item')?'project':el.closest('#work')?'job':'degree';return{el,type,areas:el.dataset.areas.split(' ').map(Number),href:type==='project'?el.getAttribute('href'):'#'+el.id,
  title:el.querySelector('h3,strong').innerHTML,note:el.querySelector(type==='project'?'.meta em':'span.meta').innerHTML}});
// projects without a page yet. On the receipt they are highlighted and lead to What I'm up to.
// When one gets its page, delete it here and put data-areas on its item in index.html
const SOON=[{areas:[4],title:both('A cybersecurity project','Projekt iz kibernetičke sigurnosti')}];
work.push(...SOON.map(s=>({...s,type:'soon'})));
// courses, listed in What I'm up to. When one is finished, change its note
const COURSES=[{areas:[4],title:both('Ethical Hacker course','Tečaj Ethical Hacker'),note:both('In progress, with Cisco Networking Academy','U tijeku, uz Cisco Networking Academy')}];
work.push(...COURSES.map(c=>({...c,type:'course',href:'#upto'})));
// printed on each ticket, so it shows at once that there is more behind some areas than others
const count=ws=>{const c=t=>ws.filter(w=>w.type===t).length,p=c('project'),en=[],hr=[];
  if(p){en.push(p+(p===1?' project':' projects'));hr.push(p+(p%10===1&&p%100!==11?' projekt':p%10>1&&p%10<5&&(p%100<12||p%100>14)?' projekta':' projekata'))}
  if(c('job')){en.push('work experience');hr.push('radno iskustvo')}if(c('degree')){en.push('degree');hr.push('studij')}
  const s=c('soon');if(s){en.push(p?s+' in the works':s+(s===1?' project':' projects')+' in the works');hr.push(p?s+' u pripremi':s+(s===1?' projekt':s<5?' projekta':' projekata')+' u pripremi')}
  const k=c('course');if(k){en.push(k+(k===1?' course':' courses'));hr.push(k+(k===1?' tečaj':' tečaja'))}
  return en.length?both(en.join(', '),hr.join(', ')):both('An interest for now','Zasad samo interes')};
const behind=n=>count(work.filter(w=>w.areas.includes(n)));
const HINT=`<p>${both('Tear a ticket or two to see the related projects, experience and education.','Otkini jednu ili dvije karte i pogledaj povezane projekte, iskustvo i obrazovanje.')}</p>`;
const mine=n=>work.filter(w=>w.areas.includes(n)),why=(w,n)=>WHY[w.href]?.[n]??w.note;
// a receipt as wide as the tickets, with a column for each torn one
const show=()=>{
  if(!picked.size){found.innerHTML=HINT;return}
  found.innerHTML='<div class="receipt"><div>'+[...picked].sort().map(n=>`<section><h3>${name(n-1)}</h3><ul>${mine(n).map(w=>w.type==='soon'?`<li class="soon"><a href="#upto"><strong>${w.title}</strong><small>${both('In the works. <u>See what I’m up to...</u>','U pripremi. <u>Pogledaj čime se bavim...</u>')}</small></a></li>`:`<li><a href="${w.href}"><strong>${w.title}</strong><small>${why(w,n)}</small></a></li>`).join('')}</ul><p>${behind(n)}</p></section>`).join('')+`</div></div><button type="button">${both('Put the tickets back together','Spoji karte')}</button>`;
  found.querySelector('button').onclick=()=>{const first=Math.min(...picked);tickets().forEach(btn=>{if(btn.classList.contains('torn'))mend(btn)});picked.clear();show();tickets()[first-1].focus({preventScroll:true})}};

const mute=document.getElementById('sound'),muteWords=()=>{const hr=lang()==='hr';mute.hidden=!/^tickets/.test(sec.dataset.style);mute.classList.toggle('off',!sound);mute.title=sound?(hr?'Isključi zvuk':'Mute'):(hr?'Uključi zvuk':'Sound on');mute.setAttribute('aria-label',mute.title);};
mute.onclick=()=>{sound=!sound;try{localStorage.sound=sound?'on':'off'}catch{}muteWords();dispatchEvent(new Event('soundchange'))};
addEventListener('soundchange',()=>{try{sound=localStorage.sound!=='off'}catch{}muteWords()});

const STYLES={
  tickets:()=>{list('tickets',i=>`<button type="button"><div class="half a"><div class="main"><i aria-hidden="true">${i+1}</i><span>${name(i)}<small>${behind(i+1)}</small></span></div></div><div class="half b"><div class="stub">${art(i)}</div></div></button>`);tearing()},
  // KEEP: the stamps are saved for a future section (see them at index.html?areas=stamps)
  stamps:()=>list('stamps',i=>`<div>${art(i)}<i aria-hidden="true">${i+1}</i><span>${name(i)}</span></div>`)};
const use=k=>{sec.dataset.style=k;STYLES[k]();found.hidden=k!=='tickets';show();muteWords()};
const asked=new URLSearchParams(location.search).get('areas');use(Object.hasOwn(STYLES,asked||'')?asked:'tickets');
addEventListener('langchange',()=>use(sec.dataset.style));
}
