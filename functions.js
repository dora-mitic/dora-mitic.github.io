// The hero functions. A different one is picked on every refresh; ?f=net (or any id below) opens one directly.
// Each one is a name and draw(g, t), where t is the time in seconds. At t = 0 it shows its resting shape.
// g: w, h = canvas size (the whole screen width), x0..x1 = the text column left of the photo, at = [left, right] of the photo, face = the same, but empty on phones where the photo sits above.
{
// the drawing colours come from the theme in site.css
let WINE,RED,LIT,FAINT,PAPER,TEXT,PALE,BRAID,FIELD;
const colours=()=>{const s=getComputedStyle(document.documentElement),v=k=>s.getPropertyValue('--'+k).trim(),rgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
  WINE=v('l1');RED=v('l2');LIT=v('lit');FAINT=WINE+'55';PAPER=document.documentElement.dataset.theme==='dark'?v('plane'):'#ffffff';TEXT=v('second');PALE=v('dot');BRAID=[WINE,v('b2'),RED,v('b4')];FIELD=[rgb(v('field1')),rgb(v('field'))]};
colours();
const T=(en,hr)=>({en,hr});

// 12 training points, 10 new points, least squares in a Chebyshev basis
const truth=x=>.72*Math.sin(2.7*x),NOISE=[.16,-.2,.1,.22,-.17,-.09,.2,-.22,.12,.18,-.2,.1],NEW=[-.12,.15,-.1,-.14,.12,.1,-.15,.13,-.08,.12];
const train=NOISE.map((e,i)=>{const x=-.95+1.9*i/11;return[x,truth(x)+e]}),fresh=NEW.map((e,i)=>{const x=-.87+1.74*i/9;return[x,truth(x)+e]});
const cheb=(x,d)=>{const t=[1,x];for(let k=2;k<=d;k++)t[k]=2*x*t[k-1]-t[k-2];return t.slice(0,d+1)};
const fits={};
const fit=d=>fits[d]||(fits[d]=(()=>{
  const A=[...Array(d+1)].map(()=>Array(d+2).fill(0));
  for(const [x,y] of train){const b=cheb(x,d);b.forEach((u,i)=>{b.forEach((v,j)=>A[i][j]+=u*v);A[i][d+1]+=u*y})}
  for(let i=0;i<=d;i++){
    let m=i;for(let r=i;r<=d;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];
    for(let r=0;r<=d;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let k=i;k<=d+1;k++)A[r][k]-=f*A[i][k]}
  }
  const w=A.map((r,i)=>r[d+1]/r[i]);return x=>cheb(x,d).reduce((s,b,i)=>s+b*w[i],0);
})());

const N=20,CHOOSE=[1];for(let k=1;k<=N;k++)CHOOSE[k]=CHOOSE[k-1]*(N-k+1)/k;
const binom=(k,p)=>CHOOSE[k]*p**k*(1-p)**(N-k);
const bell=(x,s)=>Math.exp(-x*x/(2*s*s))/(s*Math.sqrt(2*Math.PI));

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

// all motion is built from this: rest on one state, then glide to the next. Returns [state, next state, 0..1 between them]
const phase=(t,list,rest,glide)=>{const k=Math.floor(t/(rest+glide)),x=clamp((t%(rest+glide)-rest)/glide,0,1);return[list[k%list.length],list[(k+1)%list.length],x*x*x*(x*(6*x-15)+10)]};
const glide=(t,list,rest,move)=>{const [a,b,e]=phase(t,list,rest,move);return a.map((v,i)=>v+(b[i]-v)*e)};

// two half moons with a few points on the wrong side, classified with a Gaussian kernel
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const MOONS=[...Array(64)].map((_,i)=>{const a=Math.PI*(i>>1)/31,s=i%2?1:-1,n=()=>(rnd()+rnd()-1)*.3;return[(s>0?Math.cos(a):1-Math.cos(a))+n(),(s>0?Math.sin(a):.45-Math.sin(a))+n(),i%17===5?-s:s]});
const tile=document.createElement('canvas');

// a small network, 2 inputs and 3 classes, trained to split a square into three regions
const NET={"W":[[[-2.03,0.05,0.01,1.46,-2.42,-0.77],[-0.08,-2.8,-1.39,0.09,-0.07,0.51]],[[-1.3,-0.17,-0.14,0.07,1.07,-0.05,-0.56,1.01],[0.08,-1.93,-0.47,-1.73,-0.1,-0.88,0.09,-0.08],[-0.03,-0.97,-0.14,-0.91,0.03,-0.4,-0.0,0.04],[0.93,0.12,0.1,-0.05,-0.77,0.04,0.39,-0.73],[-1.54,-0.2,-0.17,0.08,1.27,-0.05,-0.61,1.21],[-0.52,0.27,-0.05,0.33,0.4,0.11,-0.12,0.44]],[[1.26,-1.16,-0.63,-1.23,-0.62,-0.15],[-0.21,0.2,0.87,0.21,-0.67,1.79],[0.05,-0.04,0.18,-0.05,-0.26,0.37],[0.35,-0.33,0.51,-0.35,-0.82,1.51],[-1.03,0.95,0.51,0.99,0.5,0.14],[-0.03,0.03,0.32,0.03,-0.27,0.84],[0.52,-0.48,-0.22,-0.5,-0.11,-0.03],[-0.96,0.92,0.46,0.95,0.5,0.11]],[[1.85,-0.93,-0.95],[-1.62,0.94,0.9],[-0.35,1.34,-1.03],[-1.79,0.94,0.91],[-0.42,-0.98,1.51],[-0.03,1.94,-2.01]]],"B":[[0.19,0.02,0.03,-0.14,0.23,0.3],[0.08,0.24,0.64,-0.36,-0.06,0.07,-0.01,-0.07],[0.04,-0.05,-1.73,-0.05,-1.52,-0.49],[1.13,-0.97,-0.92]]};
const forward=x=>{const A=[x];NET.W.forEach((w,i)=>{const z=NET.B[i].map((b,j)=>w.reduce((s,r,k)=>s+r[j]*A[i][k],b));if(i<3)A.push(z.map(Math.tanh));else{const m=Math.max(...z),e=z.map(v=>Math.exp(v-m)),s=e.reduce((a,b)=>a+b);A.push(e.map(v=>v/s))}});return A};
const lang=()=>document.documentElement.lang;

// equal circles centred on the same line as the photo, with the same gap between all of them, the photo included.
// the row runs off both edges of the screen. i = 0 is the first whole circle.
const row=g=>{const R=g.face?106:80,gap=g.face?24:16,step=2*R+gap,mid=(g.at[0]+g.at[1])/2,side=g.face?(g.at[1]-g.at[0])/2+gap+R:step,o=g.face?[]:[mid];
  for(let x=mid-side;x+R>0;x-=step)o.unshift(x);for(let x=mid+side;x-R<g.w;x+=step)o.push(x);
  const first=o.findIndex(x=>x-R>=0);return o.map((x,i)=>[x,R,(i-first+6)%6])};

// a random braid word for n strands, as columns of [i, sign] crossings that do not touch each other (i counts from 0).
// sign +1: the upper strand goes over. A crossing never directly undoes the one before it.
const WORDS={},braid=n=>WORDS[n]??=(()=>{const cols=[],last=Array(n-1).fill(0),idle=Array(n-1).fill(0);let before=[];
  for(let k=0;k<120;k++){const col=[],order=[...Array(n-1).keys()].map(i=>[Math.random()-idle[i]*.4,i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
    for(const i of order){if(col.some(([j])=>Math.abs(i-j)<2))continue;const twist=before.includes(i);if(Math.random()>(twist?.2:idle[i]>1?1:.7))continue;
      col.push([i,last[i]||(Math.random()<.5?1:-1)])}
    if(!col.length){k--;continue}
    for(const [i,s] of col){last[i]=s;if(i)last[i-1]=0;if(i<n-2)last[i+1]=0}
    before=col.map(c=>c[0]);idle.forEach((_,i)=>idle[i]=before.includes(i)?0:idle[i]+1);cols.push(col.sort((a,b)=>a[0]-b[0]))}
  return cols})();
// which strand sits at which position just before column k
const ORDERS=[],order=(n,k)=>{if(!ORDERS.length)ORDERS.push([...Array(n).keys()]);for(let j=ORDERS.length;j<=k;j++){const a=[...ORDERS[j-1]],w=braid(n);for(const [i] of w[(j-1)%w.length])[a[i],a[i+1]]=[a[i+1],a[i]];ORDERS.push(a)}return ORDERS[k]};

const $=id=>document.getElementById(id),cv=$('plot'),c=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)');

const F=[
// flowers turn slowly; every few seconds the bouquet fades into a new one
{id:'roses',name:T('Rose curves','Polarne ruže'),draw(g,t){const D=[1,3,4,7,2,8],[a,b,e]=phase(t,[5,4,7,6,9],7,1.6);
  for(const [p,o] of [[a,1-e],[b,e]])if(o>0){g.c.globalAlpha=o;row(g).forEach(([cx,R,i])=>{const d=D[i%6]===p?11:D[i%6],q=[],end=2*Math.PI*d,m=300*d,turn=t*.05; // k = d would collapse into a circle
    for(let j=0;j<=m;j++){const u=end*j/m,r=R*Math.cos(p/d*u);q.push([cx+r*Math.cos(u+turn),g.h/2-r*Math.sin(u+turn)])}g.line(q,i%2?RED:WINE,2)})}g.c.globalAlpha=1}},

// the polynomial degree goes 3, 6, 11, 1
// the degree glides from about 2 to 11 and back without resting, turning round quickly at the simple end, blending the nearest three fits
{id:'overfit',name:T('Overfitting','Prenaučenost'),draw(g,t){const p=.4+10.4*Math.hypot(Math.sin(t*.25+.21),.14),n=Math.round(p),r=p-n,near=[[n-1,(.5-r)**2/2],[n,.75-r*r],[n+1,(.5+r)**2/2]].map(([d,k])=>[fit(clamp(d,1,11)),k]),X=x=>(x+1)/2*g.w,Y=y=>g.h/2-y*g.h*.36,o=[];
  for(let i=0;i<=500;i++){const x=-1+i/250;o.push([X(x),clamp(Y(near.reduce((s,[f,k])=>s+k*f(x),0)),-999,1999)])}
  g.line(o,RED,3);for(const [x,y] of train)g.dot(X(x),Y(y),5,WINE);for(const [x,y] of fresh)g.dot(X(x),Y(y),4.5,PAPER,WINE)}},

// one slow wave from left to right, while the two inputs drift
{id:'net',name:T('Neural network','Neuronska mreža'),draw(g,t){const p=[.5+.4*Math.sin(t*.21-.4),.5+.4*Math.sin(t*.16+.9)],A=forward(p.map(v=>2*v-1)),r=8,L=Math.min(32,g.x0)+r,X=i=>g.face?(i<4?L+(g.x1-r-L)*i/3:g.w-L):L+(g.w-2*L)*i/4,Y=(i,j)=>g.h/2+(j-(A[i].length-1)/2)*Math.min(28,(g.h-24)/7),c=g.c;
  const front=still.matches?null:t/6%1*6-.8,near=x=>front==null?1:Math.exp(-((front-x)**2)*3);
  for(let i=0;i<4;i++)NET.W[i].forEach((row,j)=>row.forEach((w,k)=>{const s=Math.min(1,Math.abs(w*A[i][j])/1.6);c.globalAlpha=.1+(front==null?.15:.4)*s*near(i+.5);g.line([[X(i),Y(i,j)],[X(i+1),Y(i+1,k)]],WINE,1)}));
  A.forEach((a,i)=>a.forEach((v,j)=>{const on=i===0?p[j]:Math.abs(v);c.globalAlpha=1;g.dot(X(i),Y(i,j),r,PALE);c.globalAlpha=clamp(on*near(i),0,1);g.dot(X(i),Y(i,j),r,LIT)}));c.globalAlpha=1}},

// the boundary tightens around the points and relaxes again
{id:'moons',lead:2,name:T('Nonlinear classification','Nelinearna klasifikacija'),draw(g,t){const G=10**glide(t,[[.7],[1.5],[.7],[-.3]],2.5,4)[0],L=Math.min(32,g.x0),sx=(g.w-2*L)/3.6,sy=g.h/2.5,X=x=>L+(x+1.3)*sx,Y=y=>g.h-(y+.95)*sy,q=8,nx=Math.ceil(g.w/q)+1,ny=Math.ceil(g.h/q)+1,V=new Float32Array(nx*ny),S=new Float64Array(nx*ny).fill(1e-300),c=g.c;
  const ex=new Float64Array(nx);
  for(const [a,b,k] of MOONS){for(let i=0;i<nx;i++)ex[i]=Math.exp(-G*((i*q-L)/sx-1.3-a)**2);for(let j=0;j<ny;j++){const ey=Math.exp(-G*((g.h-j*q)/sy-.95-b)**2);for(let i=0,m=j*nx;i<nx;i++,m++){const e=ex[i]*ey;V[m]+=k*e;S[m]+=e}}}
  for(let m=0;m<V.length;m++)V[m]/=S[m];
  tile.width=nx;tile.height=ny;const tc=tile.getContext('2d'),im=tc.createImageData(nx,ny);V.forEach((v,i)=>{const d=clamp(v*2.5,-1,1),k=i*4,gy=Math.floor(i/nx);[im.data[k],im.data[k+1],im.data[k+2]]=FIELD[v>0?0:1];im.data[k+3]=Math.abs(d)*(v>0?92:46)*Math.min(1,gy/4,(ny-1-gy)/4)});tc.putImageData(im,0,0);
  c.imageSmoothingEnabled=true;c.drawImage(tile,-q/2,-q/2,nx*q,ny*q);
  c.beginPath();for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=V[j*nx+i],b=V[j*nx+i+1],d=V[(j+1)*nx+i+1],e=V[(j+1)*nx+i],o=[];
    if(a>0!==b>0)o.push([i+a/(a-b),j]);if(b>0!==d>0)o.push([i+1,j+b/(b-d)]);if(e>0!==d>0)o.push([i+e/(e-d),j+1]);if(a>0!==e>0)o.push([i,j+a/(a-e)]);for(let k=0;k+1<o.length;k+=2){c.moveTo(o[k][0]*q,o[k][1]*q);c.lineTo(o[k+1][0]*q,o[k+1][1]*q)}}
  c.strokeStyle=WINE;c.lineWidth=2.5;c.lineCap='round';c.stroke();c.lineCap='butt';
  for(const [x,y,k] of MOONS)k>0?g.dot(X(x),Y(y),4.5,WINE,PAPER):g.dot(X(x),Y(y),4,PAPER,WINE)}},

// [steepness, centre]
{id:'sigmoid',lead:1.5,name:T('Sigmoid function','Sigmoidna funkcija'),draw(g,t){const [w,m]=glide(t,[[1.4,0],[3.5,-2],[.7,0],[2,2.5]],2,4),mid=(g.x0+g.x1)/2,u=(g.x1-g.x0)/14,base=g.h-28,top=16,Y=v=>base-v*(base-top),o=[],f=x=>1/(1+Math.exp(-w*(x-m)));for(let x=0;x<=g.w;x+=1)o.push([x,Y(f((x-mid)/u))]);
  g.area([...o,[g.w,base],[0,base]],RED+'22');for(const v of [0,1])g.line([[0,Y(v)],[g.w,Y(v)]],FAINT,1);g.line([[mid+u*m,base],[mid+u*m,Y(.5)]],RED,1.5);g.line(o,WINE,3);g.dot(mid+u*m,Y(.5),6,RED,PAPER);
  for(let k=-40;k<=40;k+=2){const x=mid+u*k;if(x>12&&x<g.w-12)g.text(k<0?'−'+-k:k,x,g.h-8)}g.text('1',Math.min(32,g.x0),Y(1)+16,'left')}},

// always travelling left to right; how tight it is changes only a little, about twice a minute
{id:'tangent',name:T('Tangent function','Funkcija tangens'),draw(g,t){const k=glide(t,[[2.2],[1.9],[2.2],[2.5]],22,10)[0],mid=(g.x0+g.x1)/2,u=74,a=g.h/7,per=Math.PI/k*u,n=Math.ceil(g.w/per)+2,m=g.h/2,go=t*.24%1,lim=Math.atan(m/a+.2);g.line([[0,m],[g.w,m]],FAINT,1);
  for(let i=-n;i<=n;i++){const cx=mid+(i+go)*per;if(cx<-per||cx>g.w+per)continue;g.c.setLineDash([4,6]);g.line([[cx+per/2,0],[cx+per/2,g.h]],RED+'88',1.25);g.c.setLineDash([]);
   const o=[];for(let j=0;j<=80;j++){const s=-lim+2*lim*j/80;o.push([cx+s/k*u,m-a*Math.tan(s)])}g.line(o,WINE,3)}}},

// every point n on a circle is joined to k·n; k glides from one whole number to the next, so each figure unfolds into the next one
{id:'cardioid',lead:2.5,name:T('Cardioid','Kardioida'),draw(g,t){const p=glide(t,[[2],[3],[4],[3]],3,7)[0],c=g.c;row(g).forEach(([cx,R,i])=>{const k=p+i;c.beginPath();for(let j=0;j<144;j++){const a=2*Math.PI*j/144+Math.PI,b=(a-Math.PI)*k+Math.PI;c.moveTo(cx+R*Math.cos(a),g.h/2+R*Math.sin(a));c.lineTo(cx+R*Math.cos(b),g.h/2+R*Math.sin(b))}
   c.globalAlpha=.55;c.strokeStyle=i%2?RED:WINE;c.lineWidth=.8;c.stroke();c.globalAlpha=1;c.beginPath();c.arc(cx,g.h/2,R,0,7);c.lineWidth=1.5;c.stroke()})}},

// four strands, woven differently on every visit, drifting left to right. New crossings come in from the left
{id:'braid',name:T('Braid group','Grupa pletenica'),draw(g,t){const n=4,c=g.c,gap=Math.min(56,(g.h-28)/(n-1)),cw=gap*1.5,lw=10,Y=i=>g.h/2+(i-(n-1)/2)*gap,COL=BRAID,word=braid(n),off=t*20;
  const strand=(x,a,b,s,over)=>{const path=()=>{c.beginPath();c.moveTo(x-.5,Y(b));c.bezierCurveTo(x+cw/2,Y(b),x+cw/2,Y(a),x+cw+.5,Y(a))};
    // cut a gap in the strand below, so the grid shows through it
    if(over){path();c.globalCompositeOperation='destination-out';c.lineWidth=lw+8;c.stroke();c.globalCompositeOperation='source-over'}path();c.strokeStyle=COL[s];c.lineWidth=lw;c.stroke()};
  for(let k=Math.floor(off/cw);;k++){const x=g.w-(k+1)*cw+off;if(x+cw<0)break;const at=order(n,k),busy=new Set();
    for(const [i,s] of word[k%word.length]){const up=at[i],low=at[i+1];busy.add(i).add(i+1);if(s<0){strand(x,i,i+1,up);strand(x,i+1,i,low,true)}else{strand(x,i+1,i,low);strand(x,i,i+1,up,true)}}
    for(let i=0;i<n;i++)if(!busy.has(i))strand(x,i,i,at[i])}}},

{id:'binomial',lead:2,name:T('Binomial distribution','Binomna distribucija'),draw(g,t){const p=glide(t,[[.7],[.5],[.25],[.5]],2.5,3.5)[0],x0=Math.min(32,g.x0),W=g.x1-x0,bw=W/(N+1),base=g.h-24,P=CHOOSE.map((_,k)=>binom(k,p)),top=Math.max(...P),peak=.24,fs=bw>22?1:4;
  P.forEach((v,k)=>{const x=x0+k*bw,h=v/peak*(base-12);g.bar(x+2,base-h,bw-4,h,WINE,.25+.75*v/top);if(k%fs===0)g.text(k,x+bw/2,g.h-6)});g.line([[x0,base],[g.x1,base]],FAINT,1)}},

// [mean, variance]. The curve runs edge to edge, but the peak and the shaded part always stay left of the photo
{id:'normal',lead:2,name:T('Normal distribution','Normalna distribucija'),draw(g,t){const [m,v]=glide(t,[[0,1],[-3,.6],[0,2.25],[3.5,1]],2.5,4),x0=Math.min(32,g.x0),p=Math.sqrt(v),base=g.h-24,mid=(x0+g.x1)/2,u=(g.x1-x0)/13,c=mid+u*m,Y=v=>base-v/.54*(base-12),o=[],a=[];
  for(let x=0;x<=g.w;x+=1)o.push([x,Y(bell((x-c)/u,p))]);for(let i=0;i<=160;i++){const x=-p+2*p*i/160;a.push([c+u*x,Y(bell(x,p))])}
  g.area([...a,[c+u*p,base],[c-u*p,base]],RED+'33');for(const s of [-p,p])g.line([[c+u*s,base],[c+u*s,Y(bell(p,p))]],RED,1.5);g.c.setLineDash([4,5]);g.line([[c,base],[c,Y(bell(0,p))]],FAINT,1.5);g.c.setLineDash([]);
  g.line([[0,base],[g.w,base]],FAINT,1);g.line(o,WINE,3);for(let k=-40;k<=40;k++){const x=mid+u*k;if(x>12&&x<g.w-12)g.text(k<0?'−'+-k:k,x,g.h-6)}}}
];

let cur,w,h,x0,x1,face,at,raf=0,prev=0,clock=0,paused=false,seen=true;
const path=p=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))};
const g={c,line(p,s,l){path(p);c.strokeStyle=s;c.lineWidth=l;c.stroke()},area(p,s){path(p);c.closePath();c.fillStyle=s;c.fill()},
  bar(x,y,bw,bh,s,a){c.globalAlpha=a;c.fillStyle=s;c.beginPath();c.roundRect(x,y,bw,bh,[Math.min(4,bh),Math.min(4,bh),0,0]);c.fill();c.globalAlpha=1},
  dot(x,y,r,f,s){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=2;c.stroke()}},
  text(t,x,y,al='center'){c.font='14px "STIX Two Text",serif';c.fillStyle=TEXT;c.textAlign=al;c.fillText(t,x,y)}};
const paint=()=>{c.clearRect(0,0,w,h);cur.draw(Object.assign(g,{w,h,x0,x1,face,at}),clock)};
// the canvas spans the whole screen, behind the photo; each drawing decides how much of it to use
const size=()=>{const b=cv.parentElement.getBoundingClientRect(),f=document.querySelector('.face').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);x0=b.left;x1=b.right;w=document.documentElement.clientWidth;h=Math.round(b.height);at=[f.left,f.right];face=f.left>=b.right?at:null;
  cv.style.cssText=`left:${-b.left}px;width:${w}px;height:${h}px`;cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);c.lineJoin='round';paint()};
// runs only while the drawing is on screen, not paused, and the visitor has not asked for reduced motion
const quiet=()=>still.matches&&!cur.game; // the game only moves because the visitor asked it to
const frame=now=>{raf=0;if(paused||!seen||quiet())return;clock+=clamp(now-prev,0,50)/1000;prev=now;paint();raf=requestAnimationFrame(frame)};
const move=()=>{if(!raf&&!paused&&seen&&!quiet()){prev=performance.now();raf=requestAnimationFrame(frame)}};
const words=()=>{const l=lang(),p=$('pause');$('fname').textContent=cur.name[l];cv.setAttribute('aria-label',cur.name[l]);p.hidden=quiet();p.classList.toggle('paused',paused);p.title=paused?(l==='hr'?'Pokreni animaciju':'Play animation'):(l==='hr'?'Pauziraj animaciju':'Pause animation');p.setAttribute('aria-label',p.title);
  for(const [id,en,hr] of [['prev','Previous function','Prethodna funkcija'],['next','Next function','Sljedeća funkcija']]){$(id).title=l==='hr'?hr:en;$(id).setAttribute('aria-label',$(id).title)}};
// lead skips most of the first rest, so something moves within a second, before anyone scrolls on
const use=f=>{if(cur===RUN&&f!==RUN)RUN.leave();cur=f;clock=f.lead||0;if(f===RUN){paused=false;RUN.enter()}words();size();move()};

let last;try{last=localStorage.fn}catch{}
const asked=new URLSearchParams(location.search).get('f'),pool=F.filter(f=>f.id!==last);
use(F.find(f=>f.id===asked)||pool[Math.floor(Math.random()*pool.length)]);
const keep=()=>{try{localStorage.fn=cur.id}catch{}};keep(); // so a refresh never shows the same one twice in a row
// the visitor can step through all of them; a refresh is random again.
// the easter egg hides halfway round the circle from wherever they started, so it always takes some looking to find
const from=F.indexOf(cur),circle=[...F.slice(from),...F.slice(0,from)];circle.splice(5,0,RUN);if(asked==='run')use(RUN);
for(const [id,k] of [['prev',-1],['next',1]])$(id).onclick=()=>{use(circle[(circle.indexOf(cur)+k+circle.length)%circle.length]);if(cur!==RUN)keep()};
RUN.onstart=()=>{paused=false;words();move()};RUN.asleep=()=>paused||!seen;
const doze=()=>{if(cur===RUN&&RUN.running()&&!paused){paused=true;words()}};addEventListener('blur',doze);document.addEventListener('visibilitychange',()=>{if(document.hidden)doze()});
$('pause').addEventListener('click',()=>{paused=!paused;words();move()});
addEventListener('resize',size);addEventListener('langchange',words);addEventListener('themechange',()=>{colours();paint()});
still.addEventListener('change',()=>{words();move()});
if(document.fonts)document.fonts.ready.then(paint);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(!seen)doze();move()}).observe(cv);
}
