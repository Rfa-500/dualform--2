(() => {
 const all=q=>[...document.querySelectorAll(q)],one=q=>document.querySelector(q);
 const small=matchMedia('(max-width:760px)');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 all('.action').forEach(button=>button.addEventListener('pointerenter',e=>{
  if(e.pointerType==='touch')return;
  const r=button.getBoundingClientRect();
  button.style.setProperty('--px',(e.clientX-r.left)+'px');
  button.style.setProperty('--py',(e.clientY-r.top)+'px');
 }));
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){target.classList.add('appear');observer.unobserve(target)}
 },{rootMargin:'0px 0px -10%'});
 all('.block,.am,.finish').forEach(node=>observer.observe(node));
 const proceed=all('.proc button'),photos=all('.process-photo');
 proceed.forEach((b,i)=>b.addEventListener('click',()=>{
  const open=b.getAttribute('aria-expanded')!=='true';
  proceed.forEach((item,j)=>{
   const show=j===i&&open;
   item.setAttribute('aria-expanded',String(show));
   document.getElementById(item.getAttribute('aria-controls')).hidden=!show;
   if(open){
    const photo=photos[j];
    photo.classList.toggle('outgoing',photo.classList.contains('active')&&!show);
    photo.classList.toggle('active',show);
    photo.setAttribute('aria-hidden',String(!show));
   }
  });
  if(small.matches&&open&&b.getBoundingClientRect().top<82)b.scrollIntoView({block:'start'});
 }));
 const examples=all('.example');
 function display(at){
  examples.forEach((ex,index)=>{
   const active=at===index;
   ex.classList.toggle('active',active);
   ex.querySelector('button').setAttribute('aria-expanded',String(active));
   ex.querySelector('div').inert=!active;
  });
 }
 examples.forEach((panel,n)=>{
  const control=panel.querySelector('button');
  control.onclick=()=>{
   if(panel.classList.contains('active'))return;
   display(n);
   if(small.matches){
    const offset=one('.showcase').getBoundingClientRect().top+window.scrollY+n*92-82;
    window.scrollTo({top:offset,behavior:reduce.matches?'instant':'smooth'});
   }
  };
  control.onkeydown=e=>{
   if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
   e.preventDefault();
   const next=examples[(n+(e.key==='ArrowRight'?1:-1)+examples.length)%examples.length].querySelector('button');
   next.focus({preventScroll:true});next.click();
  };
 });
 const track=one('.client-loop'),toggle=one('#play-clients');
 toggle.onclick=()=>{
  const paused=track.classList.toggle('stopped');
  toggle.classList.toggle('paused',paused);
  toggle.setAttribute('aria-label',paused?'Reanudar logos':'Pausar logos');
 };
 track.addEventListener('focusout',()=>{
  requestAnimationFrame(()=>{if(!track.contains(document.activeElement))track.parentElement.scrollLeft=0});
 });
})();
