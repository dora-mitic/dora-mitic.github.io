// The birthday candles on the graduation page: pointing at one (or a tap, or Enter) blows it out. They stay out until the page is opened again
{
const all=[...document.querySelectorAll('.wish .candles button')];
const label=()=>all.forEach(b=>{const hr=document.documentElement.lang==='hr',out=b.classList.contains('out');b.setAttribute('aria-pressed',out);b.setAttribute('aria-label',hr?`Svjećica za ${b.dataset.age}. rođendan`:`Candle for birthday ${b.dataset.age}`)});
const blow=b=>{if(b.classList.contains('out'))return;b.classList.add('out');label()};
all.forEach(b=>{b.addEventListener('pointerenter',()=>blow(b));b.addEventListener('click',()=>blow(b))});
addEventListener('langchange',label);label();
}
