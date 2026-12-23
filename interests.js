// Areas of interest, as tickets whose stub tears off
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
// a click snaps the stub off along the dashed line, which comes back by itself after BACK ms, or on the next click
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
const BACK=3000;
const tear=btn=>{clearTimeout(btn.back);btn.back=setTimeout(()=>mend(btn),BACK);const [a,b]=btn.children,h=btn.offsetHeight,w=a.offsetWidth;
  // a clean perforated edge: one small even wave, cut into both halves so they match
  const waves=Math.round(h/9),line=[];for(let k=0;k<=waves*8;k++)line.push([6+2*Math.cos(k/8*2*Math.PI),k/(waves*8)*h]);
  const cut=(x0,far)=>`polygon(${far}px 0,${line.map(([x,y])=>`${(x0+x).toFixed(1)}px ${y.toFixed(1)}px`).join(',')},${far}px ${h}px)`;
  a.style.clipPath=cut(w-12,0);b.style.clipPath=cut(0,b.offsetWidth);
  btn.classList.add('torn');btn.setAttribute('aria-pressed','true');play();if(calm.matches)return;
  // it snaps free with the click, then glides off
  b.animate([{transform:'none',opacity:1,easing:'cubic-bezier(.2,.8,.3,1)'},{transform:'translate(9px,-2px) rotate(3deg)',opacity:1,offset:.32,easing:'cubic-bezier(.4,0,.7,.6)'},{transform:'translate(26px,34px) rotate(8deg)',opacity:0}],{duration:460})};
const mend=btn=>{clearTimeout(btn.back);const [a,b]=btn.children;btn.classList.remove('torn');btn.setAttribute('aria-pressed','false');a.style.clipPath=b.style.clipPath='';b.getAnimations().forEach(x=>x.cancel());
  if(!calm.matches)b.animate([{transform:'translateX(28px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:EASE})};
const tearing=()=>body.querySelectorAll('button').forEach(btn=>{btn.setAttribute('aria-pressed','false');btn.onclick=()=>btn.classList.contains('torn')?mend(btn):tear(btn)});

const mute=document.getElementById('sound'),muteWords=()=>{const hr=lang()==='hr';mute.hidden=!/^tickets/.test(sec.dataset.style);mute.classList.toggle('off',!sound);mute.title=sound?(hr?'Isključi zvuk':'Mute'):(hr?'Uključi zvuk':'Sound on');mute.setAttribute('aria-label',mute.title);};
mute.onclick=()=>{sound=!sound;try{localStorage.sound=sound?'on':'off'}catch{}muteWords();dispatchEvent(new Event('soundchange'))};
addEventListener('soundchange',()=>{try{sound=localStorage.sound!=='off'}catch{}muteWords()});

const STYLES={
  tickets:()=>{list('tickets',i=>`<button type="button"><div class="half a"><div class="main"><i aria-hidden="true">${i+1}</i><span>${name(i)}</span></div></div><div class="half b"><div class="stub">${art(i)}</div></div></button>`);tearing()},
  // KEEP: the stamps are saved for a future section (see them at index.html?areas=stamps)
  stamps:()=>list('stamps',i=>`<div>${art(i)}<i aria-hidden="true">${i+1}</i><span>${name(i)}</span></div>`)};
const use=k=>{sec.dataset.style=k;STYLES[k]();muteWords()};
const asked=new URLSearchParams(location.search).get('areas');use(Object.hasOwn(STYLES,asked||'')?asked:'tickets');
addEventListener('langchange',()=>use(sec.dataset.style));
}
