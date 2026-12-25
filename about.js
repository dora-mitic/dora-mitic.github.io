// About me: the quote is shaded like attention in a language model. Pointing at a word or at a fact brings out what belongs to it
{
const box=document.querySelector('.about'),parts=[...box.querySelectorAll('[data-g]')];
const light=g=>parts.forEach(x=>x.classList.toggle('off',!!g&&x.dataset.g!==g));
box.addEventListener('pointerover',e=>light(e.target.closest('[data-g]')?.dataset.g));
box.addEventListener('pointerleave',()=>light());
}
