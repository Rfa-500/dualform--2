'use strict';
(()=>{
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const pin=$('.pin'), main=$('#inicio'), words=$('.words'), stage=$('.studio');
  const steps=all('.steps button'), chapters=all('.story'), rail=$('.steps'),guide=$('.guide span');
  const [back,next]=all('.switch button'),tray=$('.sectors'),sectors=all('.sectors li');
  const buttons=$('.callouts'),note=$('.note'), photo=$('.warehouse');
  const media=matchMedia('(prefers-reduced-motion:reduce)');
  const press=$('.model.press'),fdm=$('.model.fdm');
  const saturate=x=>Math.min(1,Math.max(0,x)), mix=(a,b,k)=>a+(b-a)*k;
  const ease=(a,b,t)=>{const x=saturate((t-a)/(b-a));return x*x*(3-2*x)};
  const shift=(x=0,y=0,z=0,a=0,u=0,v=0)=>[x,y,z,a,u,v];
  const labelData=[
    ['Protección del molde','La puerta corrediza da acceso al molde cuando el equipo está detenido.'],
    ['Panel de control','El operador ajusta la temperatura, la presión y el tiempo de cada ciclo.'],
    ['Tolva de alimentación','Los gránulos caen desde la tolva hasta el cilindro, donde se funden antes de entrar al molde.'],
    ['Alimentador de filamento','El sistema selecciona una bobina y lleva su filamento hasta el cabezal.'],
    ['Cabezal de impresión','La boquilla funde el filamento y traza el contorno de cada capa.'],
    ['Pieza impresa','Al terminar la impresión, la plataforma desciende para poder retirar el engranaje.']
  ];
  const dots=labelData.map(([name],i)=>{
    const btn=document.createElement('button');
    btn.type='button';btn.className='spot';btn.hidden=true;
    btn.setAttribute('aria-label',name);btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','part-info');
    btn.append(document.createElement('span'));buttons.append(btn);
    btn.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&locked<0)inspect(i)});
    btn.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&locked<0&&!btn.matches(':focus-visible'))inspect(-1)});
    btn.addEventListener('focus',()=>{if(btn.matches(':focus-visible'))inspect(i)});
    btn.addEventListener('blur',()=>{if(detail===i){locked=-1;inspect(-1)}});
    btn.addEventListener('click',()=>{locked=locked===i?-1:i;inspect(locked)});
    return btn;
  });
  let detail=-1,locked=-1,selected=-1,frame=0,prior=0,shape=[];
  let mx=0,my=0,px=0,py=0,journey=0,goal=0,intro=media.matches?0:1;
  let mobile=false,H=0,W=0,depth=0,headerSpace=0,lastWidth=0;
  const motion=[0,0,0,0,0,0];
  function wake(){if(!frame) frame=requestAnimationFrame(update)}
  function inspect(i) {
    if(detail===i)return;
    detail=i;
    dots.forEach((el,j)=>el.setAttribute('aria-expanded',String(i===j)));
    note.hidden=i<0;
    if(i>=0){
      note.firstElementChild.textContent=labelData[i][0];
      note.lastElementChild.textContent=labelData[i][1];
      note.classList.toggle('top',parseFloat(dots[i].style.top)>H*.52);
    }
    wake();
  }
  function clearInfo(){locked=-1;inspect(-1)}
  function choose(i) {
    if(i===selected)return;
    clearInfo();
    words.style.setProperty('--dir',i>selected?'1':'-1');
    selected=i;
    steps.forEach((b,j)=>{
      if(i===j)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
      b.classList.toggle('past',i>j);
      chapters[j].classList.toggle('active',i===j);
      chapters[j].inert=i!==j;chapters[j].setAttribute('aria-hidden',String(i!==j));
    });
    back.disabled=i===0;next.disabled=i===3;
    guide.textContent=i===3?'Vuelve al inicio':'Desplázate para explorar';
    $('.guide').classList.toggle('reverse',i===3);
    tray.inert=i!==3;
    tray.setAttribute('aria-hidden',String(i!==3));
  }
  function travel(i) {
    clearInfo();
    window.scrollTo({top:Math.max(0,Math.min(3,i))*depth/3,behavior:media.matches?'instant':'smooth'});
  }
  steps.forEach((b,i)=>b.addEventListener('click',()=>travel(i)));
  back.onclick=()=>travel(selected-1);
  next.onclick=()=>travel(selected+1);
  $('.guide').onclick=()=>travel(selected===3?0:selected+1);
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.spot'))clearInfo()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')clearInfo();
    if(e.metaKey||e.altKey||e.ctrlKey||e.target.closest('header,#df-mobile-drawer'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      const n=Math.max(0,Math.min(3,selected+(e.key==='ArrowRight'?1:-1)));
      if(e.target.closest('.steps'))steps[n].focus({preventScroll:true});
      travel(n);
    }
  });
  function handleScroll(){
    const k=3*saturate(window.scrollY/depth);
    if(Math.abs(goal-k)>.008)clearInfo();
    goal=k;wake();
  }
  addEventListener('scroll',handleScroll,{passive:true});
  const place=(el,x,y)=>{el.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)'};
  function layout(){
    const rotated=lastWidth && Math.abs(innerWidth-lastWidth)>50;
    const progress=goal;
    lastWidth=innerWidth;
    mobile=getComputedStyle($('.exhibit')).display==='flex';
    shape=chapters.map(x=>x.offsetHeight);
    if(mobile)words.style.height=Math.ceil(Math.max(...shape.slice(0,3))+8)+'px';
    else words.style.removeProperty('height');
    depth=Math.max(1,main.offsetHeight-pin.offsetHeight);
    H=stage.clientHeight;W=stage.clientWidth;
    headerSpace=tray.offsetHeight+12;
    if(rotated){
      clearInfo();
      window.scrollTo({top:depth*progress/3,behavior:'instant'});
    }
    handleScroll();
  }
  function follow(e){
    if(e.pointerType!=='mouse'||media.matches||detail!==-1)return;
    mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;
    wake();
  }
  document.addEventListener('pointermove',follow,{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{mx=my=0;wake()});
  media.addEventListener('change',()=>{mx=my=intro=0;wake()});
  window.addEventListener('resize',layout);
  if('ResizeObserver'in window) {
    const watch=new ResizeObserver(layout);
    [pin,...chapters].forEach(el=>watch.observe(el));
  }
  function ground(el,view,large){
    const c=el.querySelector('.ground');
    if(c.width!==W || c.height!==H){c.width=W;c.height=H}
    const ctx=c.getContext('2d');
    ctx.clearRect(0,0,W,H);
    const plane=(x,z)=>project([x,0,z],view,W,H);
    // Contact patch follows the feet in the very same projection as the product.
    function patch(x,z,rx,rz,a){
      const center=plane(x,z),A=plane(x+rx,z),B=plane(x,z+rz);
      ctx.save();
      ctx.setTransform(A[0]-center[0],A[1]-center[1],B[0]-center[0],B[1]-center[1],center[0],center[1]);
      let light=ctx.createRadialGradient(0,0,.04,0,0,1);
      light.addColorStop(0,'rgba(14,23,35,'+a+')');
      light.addColorStop(.54,'rgba(27,36,47,'+(a*.54)+')');light.addColorStop(1,'rgba(31,43,60,0)');
      ctx.fillStyle=light;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    if(large){
      patch(.43,0,6,3.73,.30);
      for(let i=0;i<6;i++)patch(i*1.39-3.02,0,2.05,1.84,.22);
      for(const x of [-3.82,-1.81,.16,4.79])for(const z of [-.79,.79])patch(x,z,.49,.56,.59);
    }else{
      patch(0,0,3.8,3.77,.37);patch(0,0,2.78,2.73,.49);
      for(const x of [-1.42,1.42])for(const z of [-1.39,1.39])patch(x,z,.62,.71,.5);
    }
  }
  const drawPress=renderer(press,buildPress,wake),drawFDM=renderer(fdm,buildFDM,wake);
  const pointsPress=[[-1.45,2.61,.94],[.131,3.41,1.056],[2.05,4.48,.67]];
  const pointsFDM=[[.36,5.5,1.18],[.52,3.06,.56],[.1,1.90,1.02]];
  function paint(t,animated){
    if(!W||!H)return;
    const open=ease(.17,.97,t)*(1-ease(1.11,1.69,t));
    const swap=ease(1.16,1.85,t), reveal=ease(1.52,2.045,t)*(1-ease(2.14,2.71,t));
    const finish=ease(2.2,2.98,t);
    const down=headerSpace*finish;
    const lift=mobile?Math.max(0,(words.offsetHeight-shape[3]-10))*finish:0;
    const area=Math.max(68,H-down+lift), oy=-(down+lift)*.5;
    place(words,0,mobile?0:-down*.47);
    const vibe=(1-.7*finish);
    const yaw=px*.076*vibe,tilt=py*.032*vibe;
    const floorLift=pin.offsetHeight*((mobile?.04:.09)*(1-swap)+finish*(mobile?.169:.195));
    photo.style.transform='translate3d('+(-px*5-t*2.1)+'px,'+(-py*3-floorLift)+'px,0) scale('+(1+open*.042+reveal*.032+intro*.047)+')';
    const s1=1-ease(1.25,1.68,t),s2=ease(1.37,1.77,t);
    const pressAlpha=Math.max(s1,ease(2.35,2.84,t));
    const printerAlpha=s2;
    const stageX=mobile?.235:.266;
    const xPress=W*(-.08*swap*(1-finish)-.155*finish);
    const xFDM=W*(stageX*(1-swap)+.337*finish);
    const xAngle=.227+open*.41-.26*swap+.325*finish+yaw+intro*.22;
    const yAngle=.147+.085*open+.025*swap+tilt;
    const entry=1+.075*intro;
    const pressW=mix(11.9,10.84,open)*(1+swap*.12+finish*.21);
    const v1={yaw:xAngle,pitch:yAngle,distance:32,target:[.02+.25*open,2.38,.04],
      span:Math.max(pressW*H/W,(6.4+.35*open)*H/area)*entry,
      poses:{
        guard:shift(-2.24*Math.max(ease(0,.80,open),motion[0])),
        platen:shift(-.66*Math.max(ease(.14,1,open),ease(.18,1,motion[0]))),
        console:shift(0,0,.175*motion[1],.42*motion[1],.45,1.07),
        drive:shift(.304*motion[2])
      }};
    const v2={yaw:.35+yaw+.1*reveal+.65*(1-swap)-.06*finish,pitch:.135+tilt+.024*(1-reveal)+.055*motion[3],distance:27,
      target:[-.68*reveal,3.09+.1*motion[3],0],span:Math.max(7.61*H/area,(7.46+1.32*reveal)*H/W,(1+finish*1.36)*7.63*H/W),
      poses:{
        door:shift(0,0,0,-1.65*Math.max(reveal,motion[5]),-1.48,1.70),
        head:shift(-1.14*ease(0,.81,reveal)+.43*motion[4]*reveal),
        bed:shift(0,-.61*Math.max(reveal,motion[4],motion[5])),
      }};
    function display(el,draw,v,alpha,x){
      el.style.opacity=String(alpha);el.setAttribute('aria-hidden',String(alpha<.5));
      if(alpha<.001)return;
      place(el,x,oy);
      ground(el,v,el===press);draw(v,animated);
    }
    display(press,drawPress,v1,pressAlpha,xPress);
    display(fdm,drawFDM,v2,printerAlpha,xFDM);
    dots.forEach((dot,i)=>{
      const first=i<3;
      const show=first?t<1.255:t>1.78&&t<2.32;
      if(dot.hidden===show)dot.hidden=!show;
      if(!show || (detail===i && dot.style.left))return;
      const point=(first?pointsPress:pointsFDM)[i%3];
      const [x,y]=project(point,first?v1:v2,W,H,i===4?'head':i===5?'bed':'body');
      dot.style.left=(x+(first?xPress:xFDM))+'px';
      dot.style.top=(y+oy)+'px';
    });
    tray.style.opacity=ease(2.48,2.82,t);
    place(tray,0,36*(1-finish));
    sectors.forEach((sector,i)=>{
      const k=ease(2.49+i*.043,2.72+i*.043,t);
      sector.style.opacity=k;place(sector,0,16*(1-k));
    });
    rail.style.setProperty('--progress',String(.125+.25*t));
  }
  function update(now){
    frame=0;
    if(document.hidden){prior=0;return}
    const dt=prior?Math.min(100,now-prior):16;
    const speed=media.matches?1:1-Math.exp(-dt/71);
    const diff=(a,b,s)=>Math.abs(a-b)<.001?b:mix(a,b,s);
    prior=now;
    journey=diff(journey,goal,speed);
    const t=media.matches?Math.round(goal):journey;
    choose(t<.48?0:t<1.49?1:t<2.57?2:3);
    px=diff(px,mx,media.matches?1:1-Math.exp(-dt/174));
    py=diff(py,my,media.matches?1:1-Math.exp(-dt/174));
    intro=diff(intro,0,media.matches?1:1-Math.exp(-dt/213));
    let moving=journey!==goal||px!==mx||py!==my||intro!==0;
    for(let i=0;i<6;i++){
      const end=detail===i?1:0;
      motion[i]=diff(motion[i],end,media.matches?1:1-Math.exp(-dt/170));
      if(motion[i]!==end)moving=true;
    }
    paint(t,moving);
    if(moving)wake();else prior=0;
  }
  // Keep transitions reversible. A stopped wheel between the two machines
  // should always resolve to one clear product rather than two ghosted images.
  let settle;
  window.addEventListener('scroll',()=>{
    clearTimeout(settle);
    settle=setTimeout(()=>{
      if(media.matches)return;
      if(goal>1.24 && goal<1.84) goal=goal<1.49?1.2:1.96;
      if(goal>2.32 && goal<2.955) goal=goal<2.57?2.1:3;
      wake();
    },230);
  },{passive:true});
  document.addEventListener('visibilitychange',wake);
  layout();
  journey=goal;wake();
})();
