// The easter egg: a runner in the header, in the spirit of the dinosaur game. It behaves like one of the hero functions
// (name + draw(g, t)), but functions.js never picks it at random: it can only be reached with the arrows.
// Everything is in game units: the header is 256 high, y grows downwards, the ground is at y = 234.
const RUN=(()=>{
const H=272,GROUND=250,GRAVITY=2550,JUMP=830,START=325,TOP=760,FRENZY=6;
const RAINBOW=['#e23b4e','#f08a24','#f5c93a','#3fae6b','#3f7fd6','#8a4fc4'];
const calm=matchMedia('(prefers-reduced-motion:reduce)'),$=id=>document.getElementById(id),hr=()=>document.documentElement.lang==='hr',tr=(en,h)=>hr()?h:en;
const rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const heads=['img/head.webp','img/head-gray.webp'].map(src=>{const i=new Image();i.src=src;return i});

// ---------- colours, from the theme ----------
let INK,RED,SOFT,PAPER,TEXT;
const colours=()=>{const s=getComputedStyle(document.documentElement),v=k=>s.getPropertyValue('--'+k).trim();INK=v('l1');RED=v('l2');SOFT=v('dot');PAPER=v('plane');TEXT=v('muted')};
colours();addEventListener('themechange',colours);

// ---------- sounds: [start s, Hz from, Hz to, length s, volume] ----------
let ac;
const SOUND={jump:[[0,420,680,.09,.5]],tick:[[0,900,700,.025,.35],[.07,1200,950,.03,.4]],smash:[[0,520,180,.08,.6]],
  drink:[[0,523,523,.09,.5],[.08,659,659,.09,.5],[.16,784,784,.09,.5],[.24,1047,1047,.22,.6]],crash:[[0,330,300,.12,.7],[.13,247,150,.32,.7]]};
const muted=()=>{try{return localStorage.sound==='off'}catch{return false}};
const play=k=>{if(muted())return;try{ac??=new AudioContext();ac.resume();const t0=ac.currentTime+.005;for(const [at,from,to,len,vol] of SOUND[k]){const o=ac.createOscillator(),v=ac.createGain(),u=t0+at;o.type='triangle';
  o.frequency.setValueAtTime(from,u);o.frequency.exponentialRampToValueAtTime(to,u+len);v.gain.setValueAtTime(.0001,u);v.gain.exponentialRampToValueAtTime(vol*.22,u+.006);v.gain.exponentialRampToValueAtTime(.0001,u+len);o.connect(v).connect(ac.destination);o.start(u);o.stop(u+len+.02)}}catch{}};

// ---------- things in the way ----------
// w = width, boxes = what counts as touching it: [x, height above ground of the bottom, width, height], tag = the name shown above it, by = how it is named when it gets her, quip = what she has to say about it
const line=(c,p,w=3,s=INK)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=s;c.lineWidth=w;c.stroke()};
const dot=(c,x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()};
const box=(c,x,y,w,h,r,f)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()};
const HAND='"Patrick Hand","Comic Sans MS",cursive'; // the game's own, less serious lettering
const word=(c,s,x,y,size,f)=>{c.fillStyle=f;c.font=`${size*1.12}px ${HAND}`;c.textAlign='center';c.fillText(s,x,y)};
// words on a paper-coloured halo, so they stay readable over hills and rainbows
const label=(c,s,x,y,size=15)=>{c.font=`${size*1.12}px ${HAND}`;c.textAlign='center';c.lineJoin='round';c.strokeStyle=PAPER;c.lineWidth=size/3.5;c.strokeText(s,x,y);c.fillStyle=INK;c.fillText(s,x,y)};
const wings=(c,x,y,t)=>{const f=Math.sin(t*14)*9;for(const s of [-1,1]){c.beginPath();c.moveTo(x+s*20,y);c.quadraticCurveTo(x+s*34,y-16-f,x+s*40,y+1-f*.8);c.quadraticCurveTo(x+s*32,y+5,x+s*20,y+9);c.fillStyle=SOFT;c.fill()}};
const THINGS={
  // student life
  exam:{w:44,boxes:[[3,0,38,50]],tag:["Exam","Ispit"],by:["an exam","je ubio ispit"],quip:["no escaping the retake now", "ne gine mi rok"],draw(c){c.save();c.translate(22,0);c.rotate(-.05);box(c,-15,-54,38,52,3,SOFT);box(c,-20,-52,40,52,3,INK);box(c,-17.5,-49.5,35,47,2,PAPER);line(c,[[-11,-42],[11,-42]],2.5,INK);word(c,tr('F','1'),0,-9,34,RED);c.restore()}},
  lab:{w:60,boxes:[[4,0,52,48]],tag:['Computer lab','Labos'],by:['a computer lab',"je ubio labos"],quip:["the TA was way too strict", "ma asistent prestrogo pitao"],draw(c,t){box(c,4,-52,52,37,4,INK);box(c,8,-48,44,29,2,PAPER);for(const [x,y,w,f] of [[12,-42,16,RED],[17,-35,26,INK],[17,-28,14,INK]])line(c,[[x,y],[x+w,y]],3,f);if(Math.floor(t*3)%2)box(c,35,-31,4,7,0,RED);box(c,26,-15,8,8,0,INK);box(c,0,-7,60,7,2,INK)}},
  rejection:{w:80,boxes:[[15,0,50,24],[24,24,32,20]],tag:['Rejection letter','Odbijenica'],by:['an internship rejection letter',"je ubila odbijenica za praksu"],quip:["at least I got the merch", "bitno da sam dobila merch"],draw(c){box(c,0,-54,80,44,3,INK);box(c,2.5,-51.5,75,40,2,PAPER);word(c,tr('Unfortunately,','Nažalost,'),40,-35,tr(12,16),RED);box(c,9,-26,62,26,4,INK);c.beginPath();c.moveTo(12,-22);c.lineTo(40,-8);c.lineTo(68,-22);c.strokeStyle=PAPER;c.lineWidth=2.5;c.stroke()}},
  alarm:{w:44,boxes:[[4,0,36,44]],tag:["8 a.m. lecture","Predavanje u 8"],by:["an 8 a.m. lecture","je ubilo predavanje u 8"],quip:["it's recorded, right?", "ima snimljeno jel?"],draw(c,t){c.save();c.translate(22,-21);c.rotate(Math.sin(t*38)*.05*(Math.sin(t*5)>0));line(c,[[-10,14],[-15,21]],4);line(c,[[10,14],[15,21]],4);for(const s of [-1,1]){c.beginPath();c.arc(s*13,-17,7.5,0,7);c.fillStyle=RED;c.fill()}dot(c,0,0,19,INK);dot(c,0,0,15,PAPER);line(c,[[0,0],[-6.5,4]],3);line(c,[[0,0],[0,-11]],2.5);dot(c,0,0,2.5,RED);c.restore()}},
  deadline:{w:58,boxes:[[3,0,52,38]],tag:["Deadline","Rok"],by:["a deadline","je ubio rok"],quip:["plenty of time, they said", "stignese rekli su"],draw(c,t){box(c,0,-42,58,30,6,INK);box(c,10,-12,6,12,1,INK);box(c,42,-12,6,12,1,INK);word(c,Math.floor(t*2)%2?'23:59':'23 59',29,-20,19,PAPER)}},
  integral:{w:30,boxes:[[7,0,14,54]],tag:["Integral","Integral"],by:["an integral","je ubio integral"],quip:["what is this, calc 2", "šta je ovo, matan2"],draw(c){c.beginPath();c.moveTo(28,-54);c.bezierCurveTo(22,-66,16,-58,15,-44);c.lineTo(13,-18);c.bezierCurveTo(12,-2,6,2,1,-7);c.strokeStyle=INK;c.lineWidth=5.5;c.stroke();dot(c,27,-54,3.8,INK);dot(c,3,-7,3.8,INK)}},
  // engineer life
  error:{w:58,boxes:[[3,0,52,42]],tag:["Error","Greška"],by:["an unknown error","je ubila nepoznata greška"],quip:["works on my machine", "na mom kompu radi"],draw(c){box(c,0,-46,58,46,5,INK);box(c,3,-33,52,30,2,PAPER);line(c,[[47,-42],[52,-37]],2,PAPER);line(c,[[52,-42],[47,-37]],2,PAPER);c.beginPath();c.moveTo(29,-31);c.lineTo(42,-7);c.lineTo(16,-7);c.closePath();c.fillStyle=RED;c.fill();line(c,[[29,-23],[29,-16]],3,'#fff');dot(c,29,-11,1.8,'#fff')}},
  semicolon:{w:24,boxes:[[3,0,17,44]],tag:["Missing semicolon","Točka-zarez"],by:["a missing semicolon","je ubila točka sa zarezom"],quip:["three hours for this...", "tri sata za ovo..."],draw(c){dot(c,12,-39,8,INK);dot(c,12,-15,8,RED);c.beginPath();c.moveTo(20,-15);c.quadraticCurveTo(20,-3,7,1);c.quadraticCurveTo(12,-5,11,-9);c.closePath();c.fillStyle=RED;c.fill()}},
  conflict:{w:70,boxes:[[3,0,62,28]],tag:["Merge conflict","Merge conflict"],by:["a merge conflict","je ubio merge conflict"],quip:["meet me in the middleee", "da se nađemo na polaa putaaa"],draw(c){for(let i=0;i<4;i++)line(c,[[14+i*17,-30],[2+i*17,-16],[14+i*17,-2]],5,i%2?INK:RED)}},
  build:{w:76,boxes:[[2,0,72,24]],tag:["Failed build","Pali build"],by:["a failed build","je ubio pali build"],quip:["but I only changed the README :(", "ali promijenila sam samo README :("],draw(c){line(c,[[12,-13],[64,-13]],4);for(const [i,px] of [12,38,64].entries()){dot(c,px,-13,12,i<2?INK:RED);if(i<2)line(c,[[px-5,-13],[px-1,-8.5],[px+5,-17]],2.5,PAPER);else{line(c,[[px-4,-17],[px+4,-9]],2.5,'#fff');line(c,[[px+4,-17],[px-4,-9]],2.5,'#fff')}}}},
  tokens:{w:56,boxes:[[2,10,52,38],[8,0,14,12]],tag:['Token limit','Limit tokena'],by:['a token limit',"je ubio limit tokena"],quip:["claude??? CLAUDE???", "claude??? CLAUDE???"],draw(c){box(c,0,-50,56,40,9,INK);c.beginPath();c.moveTo(9,-13);c.lineTo(10,0);c.lineTo(25,-13);c.closePath();c.fillStyle=INK;c.fill();box(c,3,-47,50,34,6,PAPER);word(c,'0',28,-23,27,RED);box(c,9,-19.5,38,3.5,1.75,SOFT)}},
  nan:{w:58,fly:1,boxes:[[5,68,48,20]],tag:["Not a number","Nije broj"],by:["a NaN","je ubio NaN"],quip:["someone divided by zero. it was me", "netko je dijelio s nulom. ja sam"],draw(c,t){wings(c,29,-79,t);box(c,3,-91,52,26,8,INK);word(c,'NaN',29,-72,19,PAPER)}},
  email:{w:56,fly:1,boxes:[[5,68,46,22]],tag:["Professor's email","Mail profesora"],by:["an email from the professor","je ubio mail profesora"],quip:["regards :(", "lp :("],draw(c,t){wings(c,28,-82,t);
    box(c,5,-94,46,29,4,INK);box(c,7.5,-91.5,41,24,2,PAPER);line(c,[[8,-90],[28,-76],[48,-90]],2.5);dot(c,49,-93,6.5,RED);word(c,'1',49,-89,11,'#fff')}}};
// everything is drawn a third bigger than it was designed, growing from the ground (or, for flying things, from the height she ducks under)
const BIG=1.32;for(const k of Object.values(THINGS)){k.from=k.fly?68:0;k.w*=BIG;k.boxes=k.boxes.map(([x,y,w,h])=>[x*BIG,k.from+(y-k.from)*BIG,w*BIG,h*BIG])}
const can=(c,x,y,rot,s=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);box(c,-7.5,-19,15,38,3,'#aeb7c4'); // silver lid and base
  c.save();c.beginPath();c.roundRect(-9.5,-16,19,32,3);c.clip();c.fillStyle='#1d3f94';c.fillRect(-10,-16,20,32);c.fillStyle='#dfe4ec';for(const p of [[[0,-16],[10,-16],[10,-2],[0,2]],[[0,2],[0,16],[-10,16],[-10,6]]]){c.beginPath();p.forEach(q=>c.lineTo(...q));c.fill()}
  dot(c,0,0,5.6,'#ffc906');for(const d of [-1,1]){c.beginPath();c.ellipse(d*5,.8,4.2,2.3,d*.35,0,7);c.fillStyle='#d8142c';c.fill()}c.restore();c.restore()};

// ---------- the runner ----------
// a pose is a list of points relative to her feet: hip, neck, knee + foot twice, elbow + hand twice, head (x, y) and its tilt
// she is one piece of wood: no knees and no elbows.
// how silly she is: [frames per stride (fewer = jerkier), leg swing, arm swing, head tilt, head sway]
const SILLY={idle:[6,.85,1.45,.2,3],run:[10,.72,1.08,.12,2]},rod=(x,y,a,l)=>[x+l/2*Math.sin(a),y+l/2*Math.cos(a),x+l*Math.sin(a),y+l*Math.cos(a)];
const pose=(kind,k,sip)=>{
  if(kind==='flat')return[8,-7,-24,-8,25,-8,42,-8,22,-20,36,-32,-21,-22,-21,-36,-12,-22,-9,-36,-50,-24,-1.5]; // over like a plank, limbs in the air
  const [frames,leg,arm,tilt,sway]=SILLY[kind]||SILLY.run,q=Math.round(k/(2*Math.PI)*frames)/frames*2*Math.PI,a=Math.sin(q)*leg,b=Math.sin(q)*arm,side=kind==='idle'?(Math.cos(q)>0?1:-1):Math.cos(q);
  if(kind==='duck')return[-14,-14,16,-24,...rod(-14,-14,a*1.1,15),...rod(-14,-14,-a*1.1,15),...rod(14,-22,-1.9,22),...rod(14,-22,-1.5,22),26,-35,.22+side*.02]; // tips forward as one board
  if(kind==='air')return[0,-31,2,-60,...rod(0,-31,.6,33),...rod(0,-31,-.6,33),...rod(2,-52,-1.25,25),...rod(2,-52,1.25,25),2,-80,0]; // a star jump
  const h=-33*Math.cos(a),n=h-29,out=[0,h,3,n,...rod(0,h,a,33),...rod(0,h,-a,33),...rod(3,n+7,b,25),...rod(3,n+7,-b,25),3+side*sway,n-20,side*tilt];
  if(sip>0){const e=Math.min(1,sip);[3+12,n+9,3+15,n-5].forEach((v,i)=>out[12+i]=mix(out[12+i],v,e))}
  return out};
const figure=(c,x,y,p,grey,sip)=>{c.save();c.translate(x,y);const L=(...i)=>line(c,i.map(j=>[p[j],p[j+1]]),5);L(2,16,18);L(0,8,10);L(2,0);L(0,4,6);if(!(sip>0))L(2,12,14); // the arm only comes in front of her face to drink
 
  c.save();c.translate(p[20],p[21]);c.rotate(p[22]);for(const [i,a] of [[0,1],[1,grey]])if(a>0&&heads[i].complete&&heads[i].naturalWidth){c.globalAlpha=a;c.drawImage(heads[i],-29,-34,58,62)}c.restore();
  if(sip>0){L(2,12,14);can(c,p[14]+3,p[15]-4,-1.1*Math.min(1,sip*2),.72)}c.restore()};

// ---------- one game ----------
let sketchy=false; // which of the two speech bubbles she gets, picked at every fall
let recent=[],notes=[],banner=0; // notes float up from smashed things, the banner is the Red Bull message
let state='ready',w=900,last=0,time=0,x,y,vy,step,dist,score,best=0,speed,rush,frenzy,safe,sipping,wait,canIn,things,cans,bits,trail,duck=false,held=false,early,from,dead,grey,cause,shown,hundred;
try{best=+localStorage.best||0}catch{}
const reset=()=>{recent=[];y=0;vy=0;step=0;dist=0;score=0;speed=START;rush=0;frenzy=0;safe=0;sipping=0;wait=420;canIn=7;things=[];cans=[];bits=[];trail=[];notes=[];banner=0;early=0;dead=0;grey=0;cause='';shown=-1;hundred=0};reset();
const words=()=>{const say=$('gsay'),b=$('gplay');$('game').hidden=state==='run';
  if(state!=='run'){const touch=matchMedia('(pointer:coarse)').matches;
    say.innerHTML=state==='ready'?`<b>${tr('You found the secret level','Tajna razina je otkrivena')}</b>${touch?tr('Tap to jump. Avoid everything except the Red Bull.','Dodir za skok. Izbjegni sve osim Red Bulla.'):tr('Space to jump, down to duck. Avoid everything except the Red Bull.','Razmaknica za skok, strelica dolje za čučanj. Izbjegni sve osim Red Bulla.')}`
      :`<b>${tr('Dora was killed by ','Doru ')+THINGS[cause].by[+hr()]}</b><q>${THINGS[cause].quip[+hr()]}</q><span class="final">${shown>=best&&shown>0?tr('New best: ','Novi rekord: '):tr('Epochs: ','Epohe: ')}${shown}</span>`;
    b.textContent=state==='ready'?tr('Play','Igraj'):tr('Try again','Ponovno')}
  $('gscore').textContent=`${tr('Epoch','Epoha')} ${Math.floor(score)}`+(best?` · ${tr('best','rekord')} ${best}`:'');
  const m=$('gmute'),off=muted();m.classList.toggle('off',off);m.title=off?tr('Sound on','Uključi zvuk'):tr('Mute','Isključi zvuk');m.setAttribute('aria-label',m.title);$('gduck').textContent=tr('Duck','Čučni')};
const start=()=>{if(state==='run'||state==='dead'&&dead<.45)return;reset();state='run';RUN.onstart?.();jump();words()};
const jump=()=>{held=true;if(y>=0){vy=-JUMP;y=-.01;play('jump')}else early=.12}; // a press just before landing still counts
const over=thing=>{state='dead';sketchy=Math.random()<.5;dead=0;from=pose(y<0?'air':duck?'duck':'run',step,0);cause=thing.kind;thing.hit=true;shown=Math.floor(score);if(shown>best){best=shown;try{localStorage.best=best}catch{}}play('crash');words();setTimeout(()=>{if(state==='dead'&&RUN.on)$('gplay').focus({preventScroll:true})},460)};
const burst=(px,py,n,cols)=>{for(let i=0;i<n;i++)bits.push({x:px,y:py,vx:rnd(-60,340),vy:rnd(-420,-60),r:rnd(2.5,6),c:cols[i%cols.length],t:0})};

// what may come next, by speed: easy things first, flying ones once she is warmed up
const next=()=>{const all=['exam','lab','rejection','alarm','error','semicolon','tokens'];if(speed>350)all.push('deadline','integral','conflict','build','email','nan');const ok=all.filter(k=>!recent.includes(k)),k=ok[Math.floor(Math.random()*ok.length)];recent=[k,...recent].slice(0,4);return k};
const hit=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by;
const body=()=>duck&&y>=0?[[x-18,-26,36,26],[x+8,-54,34,34]]:[[x-7,y-56,16,54],[x-9,y-100,34,40]];

const move=dt=>{time+=dt;
  if(state==='dead'){dead+=dt;grey=clamp(dead/.5,0,1);if(y<0){vy+=GRAVITY*dt;y=Math.min(0,y+vy*dt)}for(const b of bits){b.t+=dt;b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt}return}
  if(state!=='run')return;
  speed=Math.min(w<620?TOP-100:TOP,speed+11*dt);frenzy=Math.max(0,frenzy-dt);safe=Math.max(0,safe-dt);sipping=Math.max(0,sipping-dt);rush=mix(rush,frenzy>0?1:0,1-Math.exp(-dt*6));
  const v=speed*(w<620?.86:1)*(1+.6*rush),dx=v*dt;dist+=dx;score+=dx/34;step+=dt*(9.5+speed/110)*(1+.4*rush);early=Math.max(0,early-dt);
  if(Math.floor(score/100)>hundred){hundred=Math.floor(score/100);play('tick')}
  if(y<0){vy+=GRAVITY*(duck?2.2:1)*dt;if(!held&&vy<-330)vy=-330;y+=vy*dt;if(y>=0){y=0;vy=0;if(early>0)jump()}}
  // new things arrive at distances that always leave room to land and jump again
  wait-=dx;canIn-=dt;
  if(wait<=0){const gap=v*rnd(.98,1.75)+60;
    if(canIn<=0&&frenzy<=0){cans.push({x:w+30,h:Math.random()<.5?62:118});canIn=rnd(9,13);wait=gap*.8}
    else{const kind=next();things.push({kind,x:w+20,t:rnd(0,3)});wait=gap+THINGS[kind].w}}
  for(const o of things)o.x-=dx+(THINGS[o.kind].own||0)*dt;for(const o of cans)o.x-=dx;
  things=things.filter(o=>o.x>-90);cans=cans.filter(o=>o.x>-40);
  const me=body();
  for(const o of cans)if(me.some(b=>hit(...b,o.x-18,-o.h-24,36,48))){o.x=-99;frenzy=FRENZY;safe=FRENZY+1.1;sipping=.55;banner=2.4;canIn=rnd(17,24);play('drink');burst(x+20,-70,16,RAINBOW)}
  for(const o of things){const k=THINGS[o.kind];if(o.gone||!me.some(b=>k.boxes.some(([bx,by,bw,bh])=>hit(...b,o.x+bx,-by-bh,bw,bh))))continue;
    if(safe>0){o.gone=true;o.x=-99;score+=15;notes.push({s:`${THINGS[o.kind].tag[+hr()]} +15`,x:x+70,y:k.fly?-116:-84,t:0});play('smash');burst(x+26,k.fly?-78:-28,14,frenzy>0?RAINBOW:[INK,RED])}else{over(o);return}}
  for(const b of bits){b.t+=dt;b.vy+=900*dt;b.x+=(b.vx-v*.4)*dt;b.y+=b.vy*dt}bits=bits.filter(b=>b.t<1.1);for(const o of notes){o.t+=dt;o.y-=55*dt}notes=notes.filter(o=>o.t<.9);banner=Math.max(0,banner-dt);
  trail.unshift([dx,(duck&&y>=0?-18:y-40)]);let sum=0,i=0;for(;i<trail.length&&sum<x+60;i++)sum+=trail[i][0];trail.length=i};

const hill=(c,shift,h,every,colour,a)=>{c.globalAlpha=a;c.beginPath();c.moveTo(0,0);const o=((shift%every)+every)%every;for(let px=0;px<=w+8;px+=8){let s=0;for(let k=-1;k<=w/every+1;k++){const u=(px-(k*every-o+every/2))/(every*.17);s+=Math.exp(-u*u/2)}c.lineTo(px,-h*s)}c.lineTo(w+8,0);c.closePath();c.fillStyle=colour;c.fill();c.globalAlpha=1};
// what she has to say about it: a speech bubble that pops up out of her head at (px, py), t = 0 to 1 is the pop
const BUBBLE=.95; // seconds after the fall
const bubble=(c,s,px,py,t)=>{c.save();c.font=`${20*1.12}px ${HAND}`;c.textAlign='left';
  const lines=[''],max=w-52;for(const word of s.split(' ')){const l=lines.at(-1),n=l?l+' '+word:word;if(l&&c.measureText(n).width>max)lines.push(word);else lines[lines.length-1]=n}
  const bw=Math.max(...lines.map(l=>c.measureText(l).width))+32,bh=lines.length*25+17,L=clamp(px-36,8,Math.max(8,w-8-bw))-px,T=-12-bh,R=L+bw,B=-12,q=17,e=1+2.7*(t-1)**3+1.7*(t-1)**2; // a little too big, then just right
  c.translate(px,py);c.scale(e,e);c.fillStyle='#fff';
  if(sketchy){ // like a pen sketch: drawn twice, never quite the same
    const d=(j,k)=>new Path2D(`M${L+14+j} ${T+k}Q${L+bw/2} ${T-4-k} ${R-12} ${T+j}Q${R+4} ${T+2} ${R+j} ${T+bh/2}Q${R+1} ${B+k} ${R-16} ${B-j}L10 ${B+k}L${j} 0L-7 ${B-k}L${Math.min(-8,L+12)} ${B+j}Q${L-4} ${B-1} ${L+k} ${T+bh/2}Q${L-2} ${T+1} ${L+14+j} ${T+k}Z`);
    c.fill(d(0,0));c.strokeStyle='#6b1a2f';c.lineWidth=2;c.stroke(d(0,0));c.lineWidth=1.3;c.stroke(d(2,-2))}
  else{ // the classic one
    const p=new Path2D(`M${L+q} ${T}H${R-q}Q${R} ${T} ${R} ${T+q}V${B-q}Q${R} ${B} ${R-q} ${B}H9Q3 -5 0 0Q-6 -4 -9 ${B}H${Math.min(-9,L+q)}Q${L} ${B} ${L} ${B-q}V${T+q}Q${L} ${T} ${L+q} ${T}Z`);
    c.strokeStyle=RED;c.lineWidth=5;c.stroke(p);c.fill(p)}
  c.fillStyle='#3a0d19';lines.forEach((l,i)=>c.fillText(l,L+16,T+27+i*25));c.restore()};
// one small tear, from her lower eye down to the ground
const tear=(c,px,age)=>{const p=calm.matches?.45:(age%2.1)/2.1,grow=clamp(p/.3,0,1),fall=clamp((p-.3)/.4,0,1)**2,end=clamp((p-.72)/.28,0,1),yy=mix(-15,-2,fall);
  if(end>0){c.globalAlpha=1-end;c.beginPath();c.ellipse(px,-.5,3+end*8,1.2+end*1.6,0,0,7);c.fillStyle='#4aa8e0';c.fill();c.globalAlpha=1;return}
  const s=1.15*grow;c.save();c.translate(px,yy);c.scale(s,s);const d=new Path2D('M0 -7C2 -3 4.2 -1 4.2 1.8A4.2 4.2 0 0 1 -4.2 1.8C-4.2 -1 -2 -3 0 -7Z');c.strokeStyle='#fff';c.lineWidth=2;c.stroke(d);c.fillStyle='#4aa8e0';c.fill(d);dot(c,-1.3,1.6,1.1,'#fff');c.restore()};
const paint=c=>{
  // hills are bell curves; in a frenzy a rainbow comes up behind them
  if(rush>.01){const R=Math.min(w*.34,267);c.save();c.beginPath();c.rect(0,-GROUND,w,GROUND);c.clip();c.lineWidth=10.5;RAINBOW.forEach((s,i)=>{c.globalAlpha=.55*rush;c.beginPath();c.arc(w*.6,mix(R+10,60,rush),R-i*10,Math.PI,0);c.strokeStyle=s;c.stroke()});c.restore()}
  hill(c,dist*.12,96,460,SOFT,.32);hill(c,dist*.26+130,58,300,SOFT,.6);
  if(rush>.05&&!calm.matches)for(let i=0;i<14;i++){const px=w-((dist*1.5+i*w/14*1.37)%(w+160)),py=-24-((i*67)%186);c.globalAlpha=.7*rush;line(c,[[px,py],[px+60+i%3*30,py]],2.5,RAINBOW[i%6])}c.globalAlpha=1;
  // the ground is a number line
  line(c,[[0,1.5],[w,1.5]],2);c.fillStyle=TEXT;c.font='13px "STIX Two Text",serif';c.textAlign='center';for(let k=Math.max(0,Math.floor((dist-x)/60));k*60-dist+x<w+30;k++){const px=k*60-dist+x;line(c,[[px,1.5],[px,k%5?5:8]],1.5);if(k%5===0)c.fillText(k,px,20)}
  for(const o of cans){const bob=Math.sin(time*5)*4,s=14+Math.sin(time*6)*2;c.globalAlpha=.3;dot(c,o.x,-o.h+bob,s+20,'#f5c93a');c.globalAlpha=1;can(c,o.x,-o.h+bob,.15,1.35);box(c,o.x-46,-o.h+bob-62,92,27,13.5,'#f5c93a');word(c,'Red Bull',o.x,-o.h+bob-42,20,'#3a0d19')}
  const shove=state==='dead'?(1-(1-clamp(dead/.35,0,1))**3)*84:0; // what she ran into slides out of the way, so both stay visible
  for(const o of things){c.save();c.translate(o.x+(o.hit?shove:0),0);const k=THINGS[o.kind];c.save();c.translate(0,-k.from);c.scale(BIG,BIG);c.translate(0,k.from);k.draw(c,calm.matches?0:time+o.t);c.restore();if(!o.hit)label(c,k.tag[+hr()],k.w/2,-Math.max(...k.boxes.map(b=>b[1]+b[3]))-(k.fly?22:18),20);c.restore()}
  if(rush>.02&&trail.length>1){RAINBOW.forEach((s,i)=>{c.beginPath();let px=x-4;trail.forEach(([d,ty],j)=>{const wave=calm.matches?0:Math.sin(px*.045-time*9)*3.5,yy=ty+(i-2.5)*6.5+wave;j?c.lineTo(px,yy):c.moveTo(px,yy);px-=d});c.globalAlpha=Math.min(1,rush*1.2);c.strokeStyle=s;c.lineWidth=7;c.stroke()});c.globalAlpha=1}
  for(const b of bits){c.globalAlpha=clamp(1.1-b.t,0,1);dot(c,b.x,b.y,b.r,b.c)}c.globalAlpha=1;
  for(const o of notes){c.globalAlpha=clamp((.9-o.t)*3,0,1);label(c,o.s,o.x+20,o.y,20)}c.globalAlpha=1;
  if(banner>0&&state==='run'){const k=calm.matches?1:1+.25*Math.max(0,banner-2.15)/.25;c.save();c.globalAlpha=clamp(banner*3,0,1);c.translate(w/2,-184);c.scale(k,k);label(c,tr('You drank a Red Bull!','Dora je popila Red Bull!'),0,0,Math.min(34,w/15));c.restore()}
  // she blinks when the invincibility is about to end
  const warn=safe>0&&safe<1.6&&Math.floor(safe*7)%2;c.globalAlpha=warn&&!calm.matches?.55:1;
  if(state==='dead'){const e=1-(1-clamp(dead/.35,0,1))**3,to=pose('flat');figure(c,x+e*24,y,from.map((v,i)=>mix(v,to[i],e)),grey,0);
    if(dead>.35&&dead<BUBBLE)for(let i=0;i<3;i++){const a=(calm.matches?0:time*3)+i*2.1;c.globalAlpha=1;c.fillStyle=RED;c.font='20px '+HAND;c.textAlign='center';c.fillText('?',x-28+Math.cos(a)*36,-66+Math.sin(a)*7)}
    if(dead>BUBBLE&&y>=0)bubble(c,THINGS[cause].quip[+hr()],x-24,-64,calm.matches?1:clamp((dead-BUBBLE)/.38,0,1));
    if(dead>.7&&y>=0)tear(c,x-30,dead-.7)}
  else figure(c,x,y,pose(state==='ready'?'idle':y<0?'air':duck?'duck':'run',state==='ready'?(calm.matches?.7:time*9):step,sipping*3),0,sipping*3);c.globalAlpha=1};

const RUN={id:'run',game:true,on:false,name:{en:'Run, Dora',hr:'Trči, Dora'},
  draw(g,t){const k=g.h/H;w=g.w/k;x=Math.max(74,Math.min(g.x0/k+60,w*.24));let dt=clamp(t-last,0,.05);last=t;for(;dt>0;dt-=1/120)move(Math.min(dt,1/120));
    if(state==='run')$('gscore').textContent=`${tr('Epoch','Epoha')} ${Math.floor(score)}`+(best?` · ${tr('best','rekord')} ${best}`:'');
    const c=g.c;c.save();c.scale(k,k);c.translate(0,GROUND);c.lineCap=c.lineJoin='round';paint(c);c.restore()},
  // called by functions.js when the visitor arrives at the game or leaves it
  enter(){RUN.on=true;last=0;document.fonts?.load('20px "Patrick Hand"','Aažčć');state='ready';reset();document.querySelector('.hero').classList.add('gaming');words();$('gplay').focus({preventScroll:true})},
  leave(){RUN.on=false;state='ready';duck=held=false;document.querySelector('.hero').classList.remove('gaming')},
  running:()=>state==='run',words};

const KEYS={Space:'jump',ArrowUp:'jump',KeyW:'jump',ArrowDown:'duck',KeyS:'duck'};
addEventListener('keydown',e=>{const k=KEYS[e.code];if(!RUN.on||!k||e.ctrlKey||e.metaKey||e.altKey||state!=='run'||RUN.asleep?.())return;if(e.target.closest?.('button,a,input,select')&&e.code==='Space')return;e.preventDefault();if(e.repeat)return;k==='jump'?jump():duck=true});
addEventListener('keyup',e=>{const k=KEYS[e.code];if(k==='jump')held=false;if(k==='duck')duck=false});
$('gplay').addEventListener('click',start);
const hero=document.querySelector('.hero');
hero.addEventListener('pointerdown',e=>{if(!RUN.on||state!=='run'||RUN.asleep?.()||e.target.closest('button,a'))return;jump()});
addEventListener('pointerup',()=>{held=false});addEventListener('pointercancel',()=>{held=duck=false});
$('gduck').addEventListener('pointerdown',()=>{duck=true});for(const k of ['pointerup','pointerleave'])$('gduck').addEventListener(k,()=>{duck=false});$('gduck').addEventListener('contextmenu',e=>e.preventDefault());
$('gmute').addEventListener('click',()=>{try{localStorage.sound=muted()?'on':'off'}catch{}dispatchEvent(new Event('soundchange'));$('gmute').blur()});
addEventListener('soundchange',words);addEventListener('langchange',words);
return RUN})();
