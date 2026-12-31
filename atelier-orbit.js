/* Dualform • Geometría paramétrica. Sin bibliotecas, sin descargas de modelos. */
(() => {
'use strict';
const {sin,cos,PI,max,min,pow,sqrt,abs,sign}=Math, T=PI*2, clamp=(x,a,b)=>max(a,min(x,b));
const add=(v,w,s=1)=>[v[0]+w[0]*s,v[1]+w[1]*s,v[2]+w[2]*s];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=([x,y,z])=>{const d=1/(sqrt(x*x+y*y+z*z)||1);return [x*d,y*d,z*d]};
const diff=(p,q)=>add(p,q,-1);
const sq=(x,n)=>sign(x)*pow(abs(x),n);
const settings=[
 {title:'Hélice',rings:54,angle:[-.54,-.49,.20],zoom:4.29,thick:.145},
 {title:'Órbita',rings:66,angle:[-.45,.22,.34],zoom:4.26,thick:.127},
 {title:'Trébol',rings:112,angle:[.19,-.09,-.22],zoom:4.28,thick:.106}
];
const path=a=>[(2.13+.89*cos(3*a))*cos(2*a),(2.13+.89*cos(3*a))*sin(2*a),1.01*sin(3*a)];
// Closed cross sections follow a helical airfoil, a twisted cuff or a trefoil knot.
function section(type,a,t,twist=1){
 const C=cos(t),S=sin(t);
 if(type===2){
  const p=path(a),d=norm(diff(path(a+.001),path(a-.001))),u=norm(cross(d,[0,0,1])),v=cross(u,d);
  return add(add(add(p,u,.8*C),v,.8*S),d,.4*S*twist);
 }
 let x,z,k,p;
 if(!type){
  x=1.23*sq(C,.64);z=1.08*sq(S,.64);p=2.27+x;
  k=a+(.44*z+.22*x)*twist;
 }else{
  let f=1.5*a;
  x=1.34*C*cos(f)-.75*S*sin(f);z=1.34*C*sin(f)+.75*S*cos(f);
  p=2.34+x;k=a+(.18*z+.09*x)*twist;
 }
 return [p*cos(k),p*sin(k),z];
}
function geometry(type,fine=true,twist=1,count=1){
 const spec=settings[type],R=Math.round(spec.rings*count),M=fine?(type===2?44:80):(type===2?24:44),steps=fine?3:1;
 const P=(steps+1)*4,total=R*M*P;
 const data=new Float32Array(total*9),tris=new Uint32Array(total*6);
 let a1=0,a2=0;
 let radius=0;
 for(let i=0;i<R;i++){
  const a=T*i/R, start=i*M*P;
  for(let j=0;j<M;j++){
   const t=T*j/M,p=section(type,a,t,twist);
   const along=diff(section(type,a+.001,t,twist),section(type,a-.001,t,twist));
   const edge=norm(diff(section(type,a,t+.001,twist),section(type,a,t-.001,twist)));
   const up=norm(cross(along,edge));
   const side=norm(cross(edge,up));
   const half=min(.095,max(.014,(along[0]*side[0]+along[1]*side[1]+along[2]*side[2])*T/R*125));
   const high=spec.thick,corner=min(half*.58,.035);
   for(let l=0;l<4;l++){
    for(let k=0;k<=steps;k++){
     const phi=(l+k/steps)*PI/2,co=cos(phi),si=sin(phi);
     const u=(l===0||l===3?1:-1)*(half-corner)+co*corner;
     const v=(l<2?1:-1)*(high-corner)+si*corner;
     const pos=add(add(p,side,u),up,v),no=add([co*side[0],co*side[1],co*side[2]],up,si);
     const interior=type===2?1:.58+.42*clamp((Math.hypot(p[0],p[1])-1.1)/1.82,0,1);
     const occlusion=(.22+.78*pow(clamp((v/high+1)*.5,0,1),.87))*(.67+.33*max(0,si))*interior;
     for(let j=0;j<3;j++)data[a1++]=pos[j];
     for(let j=0;j<3;j++)data[a1++]=no[j];
     data[a1++]=occlusion;data[a1++]=i/R;data[a1++]=v/high;
     radius=max(radius,Math.hypot(...pos));
     const h=l*(steps+1)+k,b=start+j*P,c=start+(j+1)%M*P;
     const bb=b+(h+1)%P,cc=c+(h+1)%P;
     tris[a2++]=b+h;tris[a2++]=c+h;tris[a2++]=cc;
     tris[a2++]=b+h;tris[a2++]=cc;tris[a2++]=bb;
    }
   }
  }
 }
 return {data,indices:tris,radius};
}
function rotation(x,y,z,roll){
 const sx=sin(x),cx=cos(x),sy=sin(y),cy=cos(y),sz=sin(z),cz=cos(z),c=cos(roll),s=sin(roll);
 const first=[cz*cy,sz*cy,-sy],second=[cz*sy*sx-sz*cx,sz*sy*sx+cz*cx,cy*sx],last=[cz*sy*cx+sz*sx,sz*sy*cx-cz*sx,cy*cx];
 return new Float32Array([...first.map((n,i)=>c*n+s*second[i]),...first.map((n,i)=>c*second[i]-s*n),...last]);
}
function graphic(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:false});
 if(!gl)return null;
 const program=gl.createProgram();
 function shader(type,src){
  const handle=gl.createShader(type);
  gl.shaderSource(handle,src);gl.compileShader(handle);
  if(!gl.getShaderParameter(handle,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(handle));
  gl.attachShader(program,handle);gl.deleteShader(handle);
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 extra;
 uniform mat3 model;
 uniform float scale;
 out vec3 P,N,object,detail;
 void main(){
  object=pos; P=model*pos; N=model*normal; detail=extra;
  gl_Position=vec4(P.xy/scale, -P.z*.105, 1.-P.z*.054);
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 P,N,object,detail;
 uniform float blueprint;
 out vec4 color;
 float grain(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float sat(float v){return clamp(v,0.,1.);}
 void main(){
  vec3 v=normalize(vec3(0.,0.,18.5)-P);
  vec3 n=normalize(N);
  if(dot(n,v)<0.) n=-n;
  vec3 r=reflect(-v,n);
  float ao=detail.x;
  float edge=pow(1.-sat(dot(n,v)),3.);
  float top=sat(dot(n,normalize(vec3(-.54,.72,.5))));
  float side=sat(dot(n,normalize(vec3(.84,.25,-.4))));
  float base=ao*(.31+.91*top+.57*side+.28*sat(n.z)+.09*P.y);
  float f=.5+.5*sin(object.z*425.);
  float layer=mix(1.,.94+.06*f,1.-smoothstep(.009,.024,fwidth(object.z)));
  vec3 c=vec3(1.45,.315,.039)*base*layer;
  c.g*=.74+.44*base;
  c.r+=.18*ao;
  float soft=pow(sat(dot(r,normalize(vec3(-.48,.82,.62)))),9.);
  float strip=pow(sat(dot(r,normalize(vec3(.9,.45,-.3)))),14.);
  float rim=pow(sat(dot(r,normalize(vec3(-.8,.36,-.45)))),20.);
  c+=ao*(vec3(.99,.72,.54)*soft*.6+vec3(1.,.86,.74)*strip*.94+vec3(1.,.5,.27)*rim*1.1);
  c+=edge*ao*vec3(.72,.44,.27)*(.75+n.y*.45);
  float g=grain(gl_FragCoord.xy)-.5;
  c=(c/(vec3(1.)+c*.43))*1.07;
  c+=g*.044*sqrt(ao);
  float lines=abs(fract(object.z*8.)-.5)/max(.001,fwidth(object.z*8.));
  vec3 diagram=vec3(.15,.19,.22)*base+vec3(.85,.92,.97)*ao*(.12+edge+.66*(1.-smoothstep(.0,.88,lines)))+vec3(.11)*soft;
  color=vec4(mix(c,diagram,blueprint),1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('program');
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const uniform=k=>gl.getUniformLocation(program,k),model=uniform('model'),scale=uniform('scale'),ink=uniform('blueprint');
 let last,count;const vb=gl.createBuffer(),ib=gl.createBuffer();
 return (mesh,mat,size,plan)=>{
  if(last!==mesh){
   gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW);
   for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);count=mesh.indices.length;last=mesh;
  }
  gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix3fv(model,false,mat);gl.uniform1f(scale,size);gl.uniform1f(ink,plan);
  gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
 };
}
// The low-power fallback projects the same surfaces into a small depth buffer.
function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:true});
 let points,frame,depth;
 return ({data:D,indices:I},m,scale,blue)=>{
  const w=canvas.width,h=w/2;
  if(!frame||frame.width!==w){frame=ctx.createImageData(w,w);depth=new Float32Array(w*w)}
  if(!points||points.length<D.length)points=new Float32Array(D.length);
  const B=points,F=frame.data;
  F.fill(0);depth.fill(-10);
  for(let i=0;i<D.length;i+=9){
   const x=D[i],y=D[i+1],z=D[i+2],X=x*m[0]+y*m[3]+z*m[6],Y=x*m[1]+y*m[4]+z*m[7],Z=x*m[2]+y*m[5]+z*m[8];
   const s=h/(scale*(1-.054*Z));
   B[i]=h+X*s;B[i+1]=h-Y*s;B[i+2]=Z;
   const a=D[i+3],b=D[i+4],c=D[i+5],ao=D[i+6];
   let u=a*m[0]+b*m[3]+c*m[6],v=a*m[1]+b*m[4]+c*m[7],r=a*m[2]+b*m[5]+c*m[8];
   if(r<0){r=-r;u=-u;v=-v}
   const top=max(0,-u*.54+v*.72+r*.5),side=max(0,u*.84+v*.25-r*.4);
   const base=ao*(.29+.9*top+.57*side+.29*r+.09*Y);
   const edge=(1-r)**3;
   const rx=2*u*r,ry=2*v*r,rz=2*r*r-1;
   const spec=ao*(pow(max(0,-rx*.42+ry*.72+rz*.543),10)*.6+pow(max(0,rx*.855+ry*.428-rz*.285),13)*.85+edge*.65);
   const R=base*1.45+.18*ao+spec,G=base*.315*(.74+.44*base)+spec*.72,L=base*.039+spec*.54;
   const wire=ao*(.16+.92*edge)+base*.25;
   B[i+3]=255*((1-blue)*1.07*R/(1+.43*R)+blue*wire*.78);
   B[i+4]=255*((1-blue)*1.07*G/(1+.43*G)+blue*wire*.9);
   B[i+5]=255*((1-blue)*1.07*L/(1+.43*L)+blue*wire);
  }
  for(let n=0;n<I.length;n+=3){
   let a=I[n]*9,b=I[n+1]*9,c=I[n+2]*9;
   if(B[b+1]<B[a+1]){let t=a;a=b;b=t}
   if(B[c+1]<B[a+1]){let t=c;c=a;a=t}
   if(B[c+1]<B[b+1]){let t=c;c=b;b=t}
   const ay=B[a+1],by=B[b+1],cy=B[c+1],ax=B[a],bx=B[b],cx=B[c];
   const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
   if(abs(det)<.001)continue;
   const db=(cy-ay)/det,dc=(ay-by)/det,dx=(cx-ax)/(cy-ay);
   for(let v=max(0,Math.ceil(ay));v<cy&&v<w;v++){
    const l=ax+(v-ay)*dx,rt=v<by?ax+(bx-ax)*(v-ay)/(by-ay):bx+(cx-bx)*(v-by)/(cy-by);
    let x=max(0,Math.ceil(min(l,rt))),xmax=min(w-1,max(l,rt));
    let j=(x-ax)*db-(v-ay)*(cx-ax)/det,k=(x-ax)*dc+(v-ay)*(bx-ax)/det;
    for(let point=v*w+x;x<=xmax;x++,point++,j+=db,k+=dc){
     const i=1-j-k,Z=B[a+2]*i+B[b+2]*j+B[c+2]*k;
     if(depth[point]>=Z)continue;
     depth[point]=Z;
     const p=point*4;
     F[p]=B[a+3]*i+B[b+3]*j+B[c+3]*k;
     F[p+1]=B[a+4]*i+B[b+4]*j+B[c+4]*k;
     F[p+2]=B[a+5]*i+B[b+5]*j+B[c+5]*k;
     F[p+3]=255;
    }
   }
  }
  ctx.putImageData(frame,0,0);
 };
}
// DOM bridge
const one=q=>document.querySelector(q);
const canvas=one('#orb'),play=one('#play-orb'),widget=one('#exhibit'),studio=one('#studio');
const slot=one('#slot'), stage=one('#platform'),namePlate=one('#piece-name');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const chips=Array.from(document.querySelectorAll('[data-shape]'));
let gpu,plot,view=0,mesh,moving=!reduce.matches,active=true,last=0,frame=0,rebuild=false,shapePulse=0;
let rx=0,ry=0,mx=0,my=0,pitch=0,yaw=0,spin=0,draft=0,desired=0,focus=1,drag=null;
let density=1,twist=1,hue='orange',render=canvas,slow=false;
const filters={orange:'none',titanium:'grayscale(1) brightness(1.25) contrast(1.08)',ocean:'hue-rotate(181deg) saturate(.94)',jade:'hue-rotate(124deg) saturate(.85)'};
function prepare(){
 let device;
 try{device=graphic(canvas)}catch{}
 if(!device){
  render=canvas.cloneNode();canvas.replaceWith(render);
  plot=software(render);gpu=false;
 }else{plot=device;gpu=true}
}
prepare();
function resize(){
 const side=render.getBoundingClientRect().width;
 if(side<2)return;
 const res=clamp(Math.round(side*min(devicePixelRatio,2)),300,gpu?(slow?800:1420):(slow?486:studio.open?650:580));
 if(res!==render.width)render.width=render.height=res;
 draw();
}
function make(fine=gpu){
 mesh=geometry(view,fine,twist,density);rebuild=false;
}
function draw(){
 if(!mesh)return;
 const s=settings[view],ang=s.angle;
 const mat=rotation(ang[0]+rx+pitch,ang[1]+ry+yaw,ang[2],spin);
 const size=(s.zoom+.13*abs(sin(yaw)))*(1+.085*shapePulse)/focus;
 plot(mesh,mat,size,draft);
}
function still(){
 if(frame)cancelAnimationFrame(frame);
 frame=0;last=0;
}
function start(){
 if(!frame&&!document.hidden&&active&&!card.open)frame=requestAnimationFrame(update);
}
function update(time){
 frame=0;
 if(!active||document.hidden||card.open)return;
 const delta=last?min(64,time-last):17;
 if(last&&!drag && delta<((gpu&&!slow)?15:gpu?29:40)){start();return;}
 last=time;
 const f=reduce.matches?1:1-Math.exp(-delta/98);
 if(moving&&!drag)spin+=delta*(view===0?.000072:.00017);
 rx+=(my-rx)*f;ry+=(mx-ry)*f;draft+=(desired-draft)*f;
 shapePulse=reduce.matches?0:shapePulse*Math.exp(-delta/130);
 const begin=performance.now();
 if(rebuild)make();
 draw();widget.classList.add('live');
 if(!gpu&&!slow&&performance.now()-begin>42&&render.width>486){slow=true;resize()}
 if((moving&&!drag)||shapePulse>.001||abs(rx-my)+abs(ry-mx)+abs(draft-desired)>.001)start();
}
function toggle(value){
 moving=value;
 play.setAttribute('aria-label',value?'Pausar rotación':'Girar automáticamente');
 play.title=play.getAttribute('aria-label');
 play.classList.toggle('paused',!value);

 start();
}
play.onclick=()=>toggle(!moving);
function turn(dx,dy){
 yaw+=dx;pitch=clamp(pitch+dy,-1.7,1.7);start();
}
render.addEventListener('pointerdown',e=>{
 if(drag||e.button!==0)return;
 render.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 render.classList.add('turning');
});
render.addEventListener('pointermove',e=>{
 if(drag&&e.pointerId===drag.id){
  const k=4.4/render.clientWidth;
  turn((e.clientX-drag.x)*k,(e.clientY-drag.y)*k);drag.x=e.clientX;drag.y=e.clientY;
 }
});
render.addEventListener('lostpointercapture',()=>{drag=null;render.classList.remove('turning');start()});
render.addEventListener('keydown',e=>{
 const step={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]};
 if(e.key in step){e.preventDefault();turn(...step[e.key]);}
 if(e.key==='Home'){e.preventDefault();pitch=yaw=spin=0;start()}
});
function follow(e){
 if(drag||e.pointerType==='touch'||reduce.matches)return;
 const rect=render.getBoundingClientRect();
 mx=clamp((e.clientX-rect.left)/rect.width-.5,-1,1)*.19;
 my=clamp((e.clientY-rect.top)/rect.height-.5,-1,1)*.18;start();
}
[one('.opening'),studio].forEach(zone=>{
 zone.addEventListener('pointermove',follow,{passive:true});
 zone.addEventListener('pointerleave',()=>{mx=my=0;start()});
});
function choose(i){
 view=i;mx=my=rx=ry=spin=pitch=yaw=0;shapePulse=reduce.matches?0:1;
 chips.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 namePlate.textContent=settings[i].title;
 render.setAttribute('aria-label',settings[i].title+'. Arrastra o usa las flechas para girar.');
 updateValues();rebuild=true;start();
}
chips.forEach((b,n)=>b.onclick=()=>choose(n));
function color(current){
 hue=current;
 render.style.filter=desired?'none':filters[hue];
 document.querySelectorAll('[data-tone]').forEach(b=>b.setAttribute('aria-pressed',String(hue===b.dataset.tone)));
}
document.querySelectorAll('[data-tone]').forEach(b=>b.onclick=()=>{blueprint(false);color(b.dataset.tone)});
function blueprint(val){
 desired=Number(val);render.style.filter=desired?'none':filters[hue];one('#lineview').setAttribute('aria-pressed',String(Boolean(val)));start();
}
one('#lineview').onclick=()=>blueprint(!desired);
const controls=['#rib-count','#twist','#orbit-scale'].map(one);
function updateValues(){
 controls.forEach((c,i)=>{
  const val=i?c.value+' %':String(Math.round(settings[view].rings*density));
  c.parentNode.querySelector('output').textContent=val;
  c.setAttribute('aria-valuetext',val);
  c.style.setProperty('--amount',100*(+c.value-c.min)/(c.max-c.min)+'%');
 });
}
updateValues();
function rebuildPart(){
 density=+controls[0].value/100;twist=+controls[1].value/100;focus=+controls[2].value/100;
 updateValues();
 rebuild=true;start();
}
controls.forEach((c,i)=>{c.oninput=()=>{if(i<2)rebuildPart();else{focus=+c.value/100;updateValues();start()}}});

one('#reset-orb').onclick=()=>{
 controls.forEach(c=>c.value='100');choose(view);color('orange');blueprint(false);rebuildPart();
};
one('#open-studio').onclick=()=>{
 one('#arena').append(widget);studio.showModal();active=true;rebuildPart();resize();start();
};
one('#close-studio').onclick=()=>studio.close();
studio.onclose=()=>{
 if(location.hash.startsWith('#forma='))history.replaceState(null,'',location.pathname+location.search);
 slot.prepend(widget);focus=1;controls[2].value='100';mx=my=0;updateValues();resize();start();one('#open-studio').focus({preventScroll:true});
};
// A shareable studio preset uses the fragment only and never sends form data.
const finishes=Object.keys(filters),card=one('#print-sheet'),preview=one('#print-design');
const download=one('#download-sheet'),link=one('#share-sheet'),manual=one('#link-manual');
function shareURL(){
 const preset=[view,finishes.indexOf(hue),...controls.map(c=>+c.value),desired,
   Math.round((pitch+rx)*1000),Math.round(((yaw+ry)%T)*1000),Math.round((spin%T)*1000)];
 return location.origin+location.pathname+'#forma='+preset.join('.');
}
function restore(){
 const code=location.hash.slice(7);
 if(!location.hash.startsWith('#forma=')||code.length>70||!/^\d\.\d\.\d{2,3}\.-?\d{1,3}\.\d{2,3}\.[01]\.-?\d{1,4}\.-?\d{1,4}\.-?\d{1,4}$/.test(code))return;
 const [index,tone,amount,bend,zoom,technical,X,Y,Z]=code.split('.').map(Number);
 if(!settings[index]||!finishes[tone]||amount<36||amount>128||amount%2||bend< -120||bend>160||zoom<68||zoom>144)return;
 if(card.open)card.close();
 choose(index);color(finishes[tone]);blueprint(technical);toggle(false);
 pitch=clamp(X/1000,-1.88,1.88);yaw=Y/1000;spin=Z/1000;
 controls[0].value=amount;controls[1].value=bend;controls[2].value=zoom;
 if(!studio.open)one('#open-studio').click();else rebuildPart();
}
function makeCard(){
 const image=document.createElement('canvas'),c=image.getContext('2d');
 const w=1680,h=1960;image.width=w;image.height=h;
 const glow=c.createRadialGradient(862,804,50,862,810,1000);
 glow.addColorStop(0,'#303134');glow.addColorStop(1,'#101113');
 c.fillStyle=glow;c.fillRect(0,0,w,h);
 const width=render.width;
 try{
  render.width=render.height=1440;make(true);shapePulse=0;draft=desired;draw();
  if(!desired&&filters[hue]!=='none'){
   // Use coordinates in the original color space, including on mobile Safari.
   if('filter' in c)c.filter=filters[hue];
   else {
    const tmp=document.createElement('canvas');tmp.width=tmp.height=1440;
    const paint=tmp.getContext('2d');paint.drawImage(render,0,0);
    const buf=paint.getImageData(0,0,1440,1440),d=buf.data;
    const theta=(hue==='ocean'?181:124)*PI/180;
    const sat=hue==='ocean'?.94:.85;
    for(let i=0;i<d.length;i+=4){
     if(!d[i+3])continue;
     const r=d[i],g=d[i+1],b=d[i+2],z=.213*r+.715*g+.072*b;
     if(hue==='titanium'){d[i]=d[i+1]=d[i+2]=z*1.35-10.2;continue}
     d[i]=z+sat*((r-z)*cos(theta)+(b-z)*sin(theta));
     d[i+1]=z+sat*((g-z)*cos(theta)+(.143*r+.14*g-.283*b)*sin(theta));
     d[i+2]=z+sat*((b-z)*cos(theta)-(r-z)*sin(theta));
    }
    paint.putImageData(buf,0,0);c.drawImage(tmp,120,170);
   }
  }
  if(desired||hue==='orange'||'filter' in c)c.drawImage(render,120,170);
  c.filter='none';
 }finally{render.width=render.height=width;make();draw()}
 const mark=one('#df-logo-link img');
 if(mark?.naturalWidth)c.drawImage(mark,84,72,62,70);
 c.fillStyle='#fff';c.font='bold 56px Manrope, sans-serif';c.fillText('Dualform',164,126);
 c.font='600 27px Manrope, sans-serif';c.textAlign='right';c.fillStyle='#d6d6d3';c.fillText('ESTUDIO 3D    /    PANAMÁ',1596,119);
 c.strokeStyle='#ffffff50';c.lineWidth=2;
 for(const y of [188,1590]){c.beginPath();c.moveTo(84,y);c.lineTo(1596,y);c.stroke()}
 c.textAlign='left';c.fillStyle='#ff6936';c.font='bold 26px Manrope, sans-serif';c.fillText('DISEÑO CONCEPTUAL',84,1682);
 c.fillStyle='white';c.font='italic 144px Georgia, serif';c.fillText(settings[view].title,77,1848);
 const val=[Math.round(settings[view].rings*density),controls[1].value+' %',desired?'Técnico':one('[data-tone="'+hue+'"]').ariaLabel||one('[data-tone="'+hue+'"]').getAttribute('aria-label')];
 ['Aletas','Torsión','Acabado visual'].forEach((label,i)=>{
  const x=[819,1030,1318][i];c.fillStyle='#bfbfbf';c.font='500 31px Manrope,sans-serif';c.fillText(label,x,1735);
  c.fillStyle='#fff';c.font='bold 49px Manrope,sans-serif';c.fillText(String(val[i]),x,1810);
 });
 return image.toDataURL('image/png');
}
let linkTimer;
one('#save-design').onclick=()=>{
 const button=one('#save-design');button.disabled=true;button.setAttribute('aria-busy','true');
 manual.hidden=true;link.querySelector('span').textContent='Copiar enlace';
 const url=shareURL();
 try{
  preview.src=makeCard();download.href=preview.src;
  download.download='Dualform-'+settings[view].title+'.png';
  manual.value=url;card.showModal();still();
 }finally{button.disabled=false;button.removeAttribute('aria-busy')}
};
link.onclick=async()=>{
 const caption=link.querySelector('span');
 try{
  await navigator.clipboard.writeText(manual.value);
  caption.textContent='Enlace copiado';
  clearTimeout(linkTimer);
  linkTimer=setTimeout(()=>caption.textContent='Copiar enlace',2400);
 }catch{manual.hidden=false;manual.focus();manual.select()}
};
one('#sheet-back').onclick=()=>card.close();
card.onclick=e=>{if(e.target===card)card.close()};
card.onclose=()=>{preview.removeAttribute('src');download.removeAttribute('href');start()};
window.addEventListener('hashchange',restore);
render.addEventListener('webglcontextlost',e=>{e.preventDefault();still();widget.classList.remove('live')});
render.addEventListener('webglcontextrestored',()=>{plot=graphic(render);start()});
new ResizeObserver(resize).observe(render);
new IntersectionObserver(events=>{active=studio.open||events[0].isIntersecting;if(active)start();else still()},{rootMargin:'70px'}).observe(slot);
document.addEventListener('visibilitychange',()=>{if(document.hidden)still();else start()});
reduce.addEventListener('change',()=>toggle(!reduce.matches));
toggle(moving);make();resize();start();restore();
})();
