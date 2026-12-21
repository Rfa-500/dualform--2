'use strict';
// All model units are relative. Positive Z is toward the viewing window.
function geometry(builder) {
  let active='body', ox=4,oy=4,rowH=0;
  const batches=[],layers=[new Map(),new Map(),new Map()],colors=new Map();
  const atlas=document.createElement('canvas');
  atlas.width=atlas.height=1024;
  const ctx=atlas.getContext('2d');
  function material(m) {
    if(typeof m==='string'&&colors.has(m))return colors.get(m);
    const [c,metal=.12,rough=.42,a=1]=typeof m==='string'?[m]:m;
    const col=parseInt(c.length===4?c.slice(1).replace(/./g,x=>x+x):c.slice(1),16);
    const val=[(col>>16&255)/255,(col>>8&255)/255,(col&255)/255,metal,rough,a];
    if(typeof m==='string')colors.set(m,val);
    return val;
  }
  function bucket(mat,pass=mat[5]<.999?1:0) {
    const layer=layers[pass];
    if(!layer.has(active))layer.set(active,[]);
    return layer.get(active);
  }
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  const unit=v=>{const m=Math.hypot(...v)||1;return v.map(q=>q/m)};
  function vertex(buf,p,n,c,u=0,v=0) {
    buf.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],c[3],c[4],c[5],u,v);
  }
  function face(buf,c,a,b,d,e) {
    const n=unit(cross(sub(b,a),sub(d,a)));
    vertex(buf,a,n,c);vertex(buf,b,n,c);vertex(buf,d,n,c);
    if(e){vertex(buf,a,n,c);vertex(buf,d,n,c);vertex(buf,e,n,c)}
  }
  function quad(a,b,d,e,mat) {const c=material(mat);face(bucket(c),c,a,b,d,e)}
  // A small flat bevel on each housing picks up the warehouse lights.
  function box(x,y,z,w,h,d,mat,bevel=.015) {
    const m=material(mat),buf=bucket(m),pos=[x,y,z],dim=[w*.5,h*.5,d*.5];
    const r=Math.min(bevel,...dim.map(q=>q*.84));
    const pt=(i,a,b,c)=>pos.map((q,j)=>q+[a,b,c][j]*(dim[j]-(i===j?0:r)));
    for(let i=0;i<3;i++) {
      const j=(i+1)%3,k=(j+1)%3;
      for(const sign of [-1,1]){
        const list=[];
        for(const [v,t] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
          const s=[];s[i]=sign;s[j]=v;s[k]=t;list.push(pt(i,...s));
        }
        face(buf,m,...list);
        if(!r) continue;
        for(const v of [-1,1]){
          const s=[];s[i]=sign;s[j]=v;s[k]=1;
          const a=pt(i,...s),b=pt(j,...s);
          s[k]=-1;
          face(buf,m,a,b,pt(j,...s),pt(i,...s));
        }
      }
    }
    if(r)for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1])
      face(buf,m,pt(0,a,b,c),pt(1,a,b,c),pt(2,a,b,c));
  }
  function spindle(A,B,r,s,c,count,caps=true) {
    const buf=bucket(c),v=sub(B,A),len=Math.hypot(...v);
    if(len<1e-6)return;
    const N=unit(v),T=unit(cross(N,Math.abs(N[1])>.985?[0,0,1]:[0,1,0])),R=cross(N,T);
    function section(i) {
      const t=2*Math.PI*i/count,rad=T.map((p,j)=>Math.cos(t)*p+Math.sin(t)*R[j]);
      const a=A.map((p,j)=>p+r*rad[j]),b=B.map((p,j)=>p+s*rad[j]);
      const n=unit(rad.map((q,j)=>q+(r-s)*N[j]/len));
      return {a,b,n};
    }
    let p=section(0);
    for(let i=1;i<=count;i++) {
      const q=section(i);
      if(count<=8) face(buf,c,p.a,q.a,q.b,p.b);
      else {
        vertex(buf,p.a,p.n,c);vertex(buf,q.a,q.n,c);vertex(buf,q.b,q.n,c);
        vertex(buf,p.a,p.n,c);vertex(buf,q.b,q.n,c);vertex(buf,p.b,p.n,c);
      }
      if(caps&&r>0)face(buf,c,A,q.a,p.a);
      if(caps&&s>0)face(buf,c,B,p.b,q.b);
      p=q;
    }
  }
  function cyl(x,y,z,r,len,axis,mat,sides=28,r2=r) {
    const a=[x,y,z],b=a.slice(),i='xyz'.indexOf(axis);
    a[i]-=len*.5;b[i]+=len*.5;
    spindle(a,b,r,r2,material(mat),sides);
  }
  function tube(points,r,mat,sides=10) {
    const c=material(mat);
    for(let i=1;i<points.length;i++) spindle(points[i-1],points[i],r,r,c,sides,points.length===2);
  }
  function label(text,x,y,z,w,h,color,options={}) {
    const ht=46,wd=Math.min(560,Math.ceil(ht*w/h));
    if(ox+wd>1020){ox=4;oy+=rowH+6;rowH=0}
    if(oy+ht>1024)return;
    rowH=Math.max(rowH,ht);
    ctx.save();ctx.translate(ox,oy);
    if(options.background){ctx.fillStyle=options.background;ctx.fillRect(0,0,wd,ht)}
    ctx.font=(options.weight||750)+' 46px Arial,sans-serif';
    ctx.fillStyle=Array.isArray(color)?color[0]:color;
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.scale(wd/(ctx.measureText(text).width+3),1.06);
    ctx.fillText(text,(ctx.measureText(text).width+3)*.5,ht*.48);ctx.restore();
    const m=[1,1,1,0,.7,1],b=bucket(m,2),n=[0,0,1];
    for(const [u,v] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])
      vertex(b,[x+(u-.5)*w,y+(.5-v)*h,z+.0018],n,m,(ox+u*wd)/1024,(oy+v*ht)/1024);
    ox+=wd+6;
  }
  function group(name,fn){const before=active;active=name;fn();active=before}
  const meta=builder({box,cyl,tube,quad,label,group});
  let size=0;
  for(const layer of layers)for(const arr of layer.values())size+=arr.length;
  const data=new Float32Array(size);
  let ptr=0;
  for(const pass of [0,2,1]) for(const [name,array] of layers[pass]){
    batches.push({name,start:ptr/14,count:array.length/14,pass});
    data.set(array,ptr);ptr+=array.length;
  }
  return {data,batches,atlas,meta};
}

