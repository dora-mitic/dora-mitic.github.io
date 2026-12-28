// The birthday candles on the graduation page: pointing at one (or a tap, or Enter) blows it out and tells the wish. They stay out until the page is opened again
{
const box=document.querySelector('.wish'),said=box.querySelector('.said'),all=[...box.querySelectorAll('.candles button')];
const say=(en,hr)=>{said.innerHTML='';for(const [l,t] of [['en',en],['hr',hr]]){const s=document.createElement('span');s.lang=l;s.textContent=t;said.append(s)}};
const label=()=>all.forEach(b=>{const hr=document.documentElement.lang==='hr',out=b.classList.contains('out');b.setAttribute('aria-pressed',out);b.setAttribute('aria-label',hr?`Svjećica za ${b.dataset.age}. rođendan`:`Candle for birthday ${b.dataset.age}`)});
const blow=b=>{
  if(b.classList.contains('out'))return;b.classList.add('out');label();const a=b.dataset.age;
  if(all.every(x=>x.classList.contains('out')))say('All ten blown out, and the wish came true.','Svih deset je ugašeno, a želja se ispunila.');
  else say(`Age ${a}: “I wish to get into FER.”`,`${a}. rođendan: „Želim upasti na FER.”`);
};
all.forEach(b=>{b.addEventListener('pointerenter',()=>blow(b));b.addEventListener('click',()=>blow(b))});
addEventListener('langchange',label);label();
}
