import { soundtrack } from './wrapped-audio';
import { makePoster } from './wrapped-poster';

const one = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const many = <T extends HTMLElement = HTMLElement>(selector: string) => Array.from(document.querySelectorAll<T>(selector));
const dialog = one<HTMLDialogElement>('dialog');
const slides = many('main > section');
const nav = one('nav');
const markers = many('[data-chapter]');
const next = one('.next');
const mixes = many('.remixed');
const choices = many<HTMLButtonElement>('.choice');
const answer = one('#answer');
const chime = soundtrack(one('#audio'));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let scene = 0, remix = 0;

function celebrate(origin: HTMLElement) {
  if (reduced.matches) return;
  const box = origin.getBoundingClientRect();
  for (let i=0; i<34; i++) {
    const piece = document.createElement('i');
    const x = box.left + box.width/2;
    const y = box.top + box.height/2;
    const dx = (Math.random()-.5) * Math.min(700,innerWidth);
    const rise = 60 + Math.random()*220;
    const color = ['#ff5037','#3157fb','#fff9e7','#191914','#ff9ec5'][i%5];
    piece.style.cssText = `position:fixed;z-index:4;left:${x}px;top:${y}px;background:${color};width:9px;height:16px;pointer-events:none`;
    document.body.append(piece);
    piece.animate([
      { transform:'translate(0,0)' },
      { transform:`translate(${dx*.75}px,-${rise}px) rotate(220deg)`,offset:.43 },
      { transform:`translate(${dx}px,${rise}px) rotate(520deg)`,opacity:0 }
    ], {duration:710+Math.random()*460,easing:'ease-out'}).onfinish = ()=>piece.remove();
  }
}

function show(index: number) {
  if (index<0 || index===scene) return;
  scene = index % slides.length;
  const current = slides[scene];
  document.body.dataset.scene = current.id;
  slides.forEach(slide=>slide.hidden = slide !== current);
  nav.hidden = scene===0;
  markers.forEach((button,i)=>{
    button.classList.toggle('past', i+1<scene);
    if (scene===i+1) button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
  one('.counter b').textContent = String(scene).padStart(2,'0');
  const end = scene===slides.length-1;
  next.setAttribute('aria-label', (end ? next.dataset.replay : next.dataset.next)!);
  one('meta[name="theme-color"]').setAttribute('content',getComputedStyle(document.body).getPropertyValue('--paper'));
  if (!scene) {
    choices.forEach(b=>{b.disabled=false; b.classList.remove('wrong')});
    if (answer) answer.textContent='';
    mixes[remix].hidden=true;
    remix=0;
    mixes[remix].hidden=false;
  }
  (scene ? current : one('#start')).focus({preventScroll:true});
  window.scrollTo(0,0);
  if (end) celebrate(one('#poster'));
  chime();
}

markers.forEach((button,i)=>{
  const title = slides[i+1].querySelector('h2')!.textContent!;
  button.setAttribute('aria-label',title);
  button.title=title;
  button.onclick=()=>show(i+1);
});
one('#start').onclick = next.onclick = () => show(scene+1);
one('.previous').onclick = () => show(scene-1);
one('#replay').onclick = () => show(0);

document.addEventListener('keydown',e=>{
  if (dialog.open || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key==='ArrowRight') show(scene+1);
  else if (e.key==='ArrowLeft') show(scene-1);
  else if (e.key==='Home') show(0);
  else if (e.key==='End') show(slides.length-1);
  else return;
  e.preventDefault();
});
let start: Touch | undefined;
document.addEventListener('touchstart',e=>{
  start = !dialog.open && e.touches.length===1 ? e.touches[0] : undefined;
},{passive:true});
document.addEventListener('touchend',e=>{
  if (!start || dialog.open) return;
  const dx=e.changedTouches[0].clientX-start.clientX;
  const dy=e.changedTouches[0].clientY-start.clientY;
  if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.6) show(scene+(dx<0 ? 1 : -1));
  start=undefined;
},{passive:true});

for(const button of many('#library,.shelf button')) {
  button.onclick=()=>{
    const {month,title}=button.dataset;
    one('#library-title').textContent = title ?? button.textContent;
    for(const row of many('dialog li')) row.hidden = !!month && month!==row.dataset.month;
    dialog.showModal();
    dialog.scrollTop=0;
  };
}
dialog.onclick=e=>{
  const b=dialog.getBoundingClientRect();
  if (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dialog.close();
};

const jump = one('.jump');
jump.onclick=()=>{
  if (!reduced.matches) jump.animate([
    {transform:'none'},{transform:'translateY(-13%) rotate(-9deg)'},{transform:'none'}
  ], {duration:480,easing:'ease-in-out'});
  celebrate(jump);
  chime();
};
choices.forEach(button=>button.onclick=()=>{
  const correct=button.dataset.correct==='true';
  choices.forEach(b=>b.disabled=true);
  if (correct) celebrate(button);
  else button.classList.add('wrong');
  const result=document.createElement('strong');
  result.textContent=(correct ? answer.dataset.yes : answer.dataset.no)!;
  answer.replaceChildren(result,' '+answer.dataset.answer);
  chime();
});
one('#shuffle').onclick=()=>{
  mixes[remix].hidden=true;
  remix=(remix+1)%mixes.length;
  mixes[remix].hidden=false;
  chime();
};
void makePoster(one('#poster'),one('#save'),document.querySelector<SVGElement>('.runner')!);
