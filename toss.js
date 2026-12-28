// Graduation page: each time the page is opened, caps and confetti are thrown up in the header, behind the title, and fall out of it again.
// Dark blue like the FER caps, with gold
{
const top=document.querySelector('.top'),calm=matchMedia('(prefers-reduced-motion:reduce)');
let stop=()=>{};
const toss=()=>{
  stop();if(calm.matches)return;
  const c=document.createElement('canvas'),g=c.getContext('2d'),w=top.clientWidth,h=top.clientHeight,k=Math.min(devicePixelRatio||1,2),dark=document.documentElement.dataset.theme==='dark',small=w<600;
  c.className='toss';c.setAttribute('aria-hidden','true');c.width=w*k;c.height=h*k;top.append(c);g.scale(k,k);g.lineJoin=g.lineCap='round';
  const R=(a,b)=>a+Math.random()*(b-a),pull=520,up=q=>-Math.sqrt(2*pull*h*q);
  const paper=dark?['#e3b14a','#5f8bd0','#f6d98c','#3a66b0']:['#dba63a','#24467f','#c08f27','#16305e'];
    const cap=dark?['#2f57a0','#1c3a73','#e3b14a']:['#1b386b','#0d1f42','#dba63a'],caps=[],bits=[],n=small?4:10,spot=i=>w*(i+R(.15,.85))/n;
  for(let i=0;i<n;i++)caps.push({x:spot(i),y:h+40,vx:R(-35,35),vy:up(R(.85,1.15)),s:small?R(.55,.75):R(.75,1.1),wait:R(0,.5),a:R(-.4,.4),va:R(-2.6,2.6)});
  // paper, spread evenly over the whole header
  const many=small?90:220,even=(i,m)=>w*(i+R(0,1))/m;
  for(let i=0;i<many;i++)bits.push({s:R(4,8),x:even(i,many),y:h+8,vx:R(-60,60),vy:up(R(.4,1.3)),wait:R(0,.7),fall:R(80,115),a:R(0,6),va:R(-7,7),t:R(0,6),col:paper[i%4]});
  const tones=dark?[['#e3b14a','#a8781d'],['#5f8bd0','#34589a'],['#f6d98c','#c9973a']]:[['#dba63a','#a87819'],['#2a4d8a','#132a54'],['#e8bf62','#b98a2b']];
  // paper streamers: strips that were curled once and keep that shape, and tumble down like the rest of the paper
  const strips=[],[coils,curls]=small?[6,9]:[14,20];
  for(let i=0;i<coils+curls;i++){
    const coil=i<coils,turns=coil?R(2.2,3.6):R(.35,.95),n=Math.round(coil?turns*14:16),rad=coil?R(5,7.5):R(28,44)/(turns*6.28),grow=coil?R(.1,.45):R(.3,1.1),pitch=coil?R(8,11):R(0,7),half=coil?R(1.9,2.6):R(2.1,3.2),line=[];
    let x=0,y=0,a=0;for(let j=0;j<=n;j++){const u=j/n,q=rad*(1+grow*(u-.5)),da=turns*6.283/n;line.push([x,y,(u-.5)*pitch*turns]);x-=Math.sin(a)*q*da;y+=Math.cos(a)*q*da;a+=da}
    const mx=line.reduce((t,v)=>t+v[0],0)/(n+1),my=line.reduce((t,v)=>t+v[1],0)/(n+1);line.forEach(v=>{v[0]-=mx;v[1]-=my});
    strips.push({line,half,tone:tones[i%3],x:coil?even(i,coils):even(i-coils,curls),y:h+30,vx:R(-55,55),vy:up(R(.5,1.25)),wait:R(0,.6),fall:R(62,92),sway:R(12,26),t:R(0,6),a:R(0,6),va:R(-1.6,1.6),b:R(.5,1.3),vb:R(-1.5,1.5),c:R(0,6),vc:R(-1.1,1.1)});
  }
  const shape=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(p=>g.lineTo(p[0],p[1]));g.closePath();g.fill()};
  const drawBit=p=>{g.rotate(p.a);g.scale(1,Math.cos(p.t*1.6));g.fillStyle=p.col;g.fillRect(-p.s/2,-p.s*.8,p.s,p.s*1.6)};
  const drawStrip=p=>{
    const ca=Math.cos(p.a),sa=Math.sin(p.a),cb=Math.cos(p.b),sb=Math.sin(p.b),cc=Math.cos(p.c),sc=Math.sin(p.c),at=(x,y,z)=>{const X=x*cc-y*sc,Y=x*sc+y*cc,v=Y*cb-z*sb,d=Y*sb+z*cb;return [X*ca-v*sa,X*sa+v*ca,d]},q=[];
    let o=null;for(const [x,y,z] of p.line){const e=[at(x,y,z-p.half),at(x,y,z+p.half)];if(o)q.push([o[0],o[1],e[1],e[0]]);o=e}
    q.sort((a,b)=>a[0][2]+a[2][2]-b[0][2]-b[2][2]);g.lineWidth=.7;
    for(const f of q){const c=p.tone[(f[1][0]-f[0][0])*(f[3][1]-f[0][1])-(f[1][1]-f[0][1])*(f[3][0]-f[0][0])>0?0:1];g.strokeStyle=c;shape(f,c);g.stroke()}
  };
  const drawCap=p=>{
    g.rotate(p.a);g.scale(p.s,p.s);
    g.fillStyle=cap[1];g.beginPath();g.moveTo(-17,2);g.lineTo(-17,15);g.quadraticCurveTo(0,25,17,15);g.lineTo(17,2);g.fill();
    shape([[0,-15],[36,0],[0,15],[-36,0]],cap[0]);
    const q=Math.sin(p.a*2)*5;g.strokeStyle=cap[2];g.lineWidth=2.2;g.beginPath();g.moveTo(0,0);g.lineTo(27,3);g.quadraticCurveTo(28,12,27+q,19);g.stroke();
    shape([[25+q,18],[30+q,18],[31+q,28],[23+q,28]],cap[2]);
  };
  let last=0,id;
  const step=now=>{
    const d=last?Math.min((now-last)/1000,.04):0;last=now;let left=0;g.clearRect(0,0,w,h);
    const place=(p,draw)=>{if(p.vy>0&&p.y>h+60)return;left++;g.save();g.translate(p.x,p.y);draw(p);g.restore()};
    for(const p of bits){
      if(p.wait>0){p.wait-=d;left++;continue}
      p.t+=d*4;p.a+=p.va*d;p.vy+=pull*d;if(p.vy>p.fall)p.vy=p.fall;p.x+=(p.vx+Math.sin(p.t)*22)*d;p.y+=p.vy*d;place(p,drawBit);
    }
    for(const p of strips){
      if(p.wait>0){p.wait-=d;left++;continue}
      p.t+=d*2.2;p.a+=p.va*d;p.b+=p.vb*d;p.c+=p.vc*d;p.vy+=pull*d;if(p.vy>p.fall)p.vy=p.fall;p.x+=(p.vx+Math.sin(p.t)*p.sway)*d;p.y+=p.vy*d;place(p,drawStrip);
    }
    for(const p of caps){
      if(p.wait>0){p.wait-=d;left++;continue}
      p.vy+=pull*d;p.x+=p.vx*d;p.y+=p.vy*d;p.a+=p.va*d;
      place(p,drawCap);
    }
    if(left)id=requestAnimationFrame(step);else c.remove();
  };
  id=requestAnimationFrame(step);stop=()=>{cancelAnimationFrame(id);c.remove()};
};
// pageshow also comes when someone returns with the Back button
addEventListener('pageshow',toss);
}
