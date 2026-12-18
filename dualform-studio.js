/* Dualform — lightweight parametric assemblies. All dimensions are illustrative. */
(() => {
  'use strict';
  const stage = document.querySelector('[data-assembly]');
  if (!stage) return;
  const canvas = stage.querySelector('canvas');
  const button = stage.querySelector('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const type = stage.dataset.assembly;

  function createScene() {
    const gl = canvas.getContext('webgl', {alpha:true, antialias:true, powerPreference:'low-power'});
    if (!gl) return;

    // A single mesh carries a disassembly distance per component. Studio lighting
    // stays fixed in view space so the highlights travel with the actual normals.
    const vertex = `
      attribute vec3 position, normal;
      attribute vec4 color;
      attribute vec2 motion;
      uniform vec4 pose;
      uniform vec2 scale;
      varying vec3 N, P, local;
      varying vec4 finish;
      mat2 turn(float a) { float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
      void main(){
        vec3 p=position, n=normal;
        p.y+=motion.x*pose.w;
        mat2 spin=turn(pose.x + motion.y*pose.w);
        mat2 tip=turn(pose.y);
        mat2 roll=turn(pose.z);
        p.xz=spin*p.xz; n.xz=spin*n.xz;
        p.yz=tip*p.yz; n.yz=tip*n.yz;
        p.xy=roll*p.xy; n.xy=roll*n.xy;
        N=n; P=p; local=position; finish=color;
        gl_Position=vec4(p.xy*scale, -p.z*.24, 1.-p.z*.038);
      }`;
    const fragment = `
      precision highp float;
      varying vec3 N, P, local;
      varying vec4 finish;
      float band(float x,float width){return 1.-smoothstep(0.,width,abs(x));}
      void main(){
        vec3 v=normalize(vec3(-P.xy*.038,1.));
        vec3 n=normalize(N);
        if(dot(v,n)<0.) n=-n;
        vec3 r=reflect(-v,n);
        float metal=finish.a;
        vec3 base=finish.rgb;
        float key=max(0.,dot(n,normalize(vec3(-.52,.92,.6))));
        float fill=max(0.,dot(n,normalize(vec3(1.,.32,.15))));
        float rim=pow(max(0.,1.-dot(n,v)),3.);
        float window1=band(r.x+.45*r.y+.45,.48)*smoothstep(-.45,.2,r.y);
        float strip=band(r.y-.13*r.x-.43,.14);
        float edge=band(r.x-.31*r.y-.8,.17);
        float sky=smoothstep(-.85,.7,r.y);
        float ao=clamp(.86+.08*P.y+.10*P.z,.55,1.);
        vec3 soft=vec3(.74,.85,1.)*(.15+.3*sky)+vec3(1.,.96,.91)*(.82*key+.24*fill);
        vec3 gloss=vec3(1.,.95,.91)*window1+vec3(.78,.9,1.)*(edge*.84+strip*.46);
        vec3 result=base*soft*ao + gloss*mix(vec3(.18),base*.85+.14,metal);
        result+=vec3(.6,.78,1.)*rim*(.2+metal*.22);
        if(metal<.01){
          float layer=sin(local.y*360.);
          result*=1.+layer*.05;
        }
        // Parametric isolines on the digital preparation model.
        if(metal>1.1){
          float section=band(fract(local.y*11.)-.5,.065);
          float meridian=band(fract(atan(local.z,local.x)*9.5493)-.5,.055);
          result=mix(result*.7,vec3(.64,.92,1.),.65*max(section,meridian));
        }
        gl_FragColor=vec4(result,1.);
      }`;
    function shader(kind, src) {
      const s=gl.createShader(kind);
      gl.shaderSource(s,src);
      gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }
    const vs=shader(gl.VERTEX_SHADER,vertex), fs=shader(gl.FRAGMENT_SHADER,fragment);
    if(!vs || !fs) return;
    const program=gl.createProgram();
    gl.attachShader(program,vs);
    gl.attachShader(program,fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);

    const steel=[.65,.72,.79,.86], dark=[.19,.235,.29,.66], carbon=[.083,.108,.14,.29];
    const copper=[.91,.31,.076,.36], orange=[1,.335,.065,0], ivory=[.88,.9,.91,.15];
    const blue=[.15,.41,.65,.1], digital=[.19,.43,.58,1.2], recess=[.018,.022,.03,.04];
    const {cos,sin,PI}=Math, tau=2*PI;
    const mesh=[];
    let lift=0, twist=0;
    function component(distance,rotation=0) { lift=distance; twist=rotation; }
    function face(a,b,c,d,mat) {
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
      const u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2];
      const nx=y*w-z*v, ny=z*u-x*w, nz=x*v-y*u;
      const length=Math.hypot(nx,ny,nz)||1;
      for (const p of [a,b,c,a,c,d]) {
        mesh.push(p[0],p[1],p[2],nx/length,ny/length,nz/length,mat[0],mat[1],mat[2],mat[3],lift,twist);
      }
    }
    function circle(count,fn) { for(let i=0;i<count;i++) fn(i*tau/count,i); }
    // Sweep a closed bevel profile, optionally around a toothed or polygonal rim.
    function ring(y,h,r,hole,mat,opts={}) {
      const {x=0,z=0,teeth=0,helix=0,sides=128}=opts;
      const bevel=Math.min(h*.19,(r-hole)*.17,.034);
      const profile=[[r-bevel,0],[r,bevel],[r,h-bevel],[r-bevel,h],
        [hole+bevel,h],[hole,h-bevel],[hole,bevel],[hole+bevel,0]];
      const count=teeth ? teeth*6 : sides;
      function section(i) {
        const step=teeth ? ([0,.15,.33,.60,.78,1][i%6]+Math.floor(i/6))/teeth : i/count;
        const crest=teeth && (i%6===2 || i%6===3);
        return profile.map(([radius,level],k)=>{
          const a=tau*step+helix*level/h;
          const rad=radius+(crest && k<4 ? .145 : 0);
          return [x+cos(a)*rad,y+level,z+sin(a)*rad];
        });
      }
      let here=section(0);
      for(let i=1;i<=count;i++) {
        const next=section(i);
        if(!teeth || i%6) {
          for(let k=0;k<8;k++) {
            const j=(k+1)%8;
            face(here[k],next[k],next[j],here[j],mat);
          }
        }
        here=next;
      }
    }
    function bolts(y,rad,n,size=.1) {
      circle(n,a=>{
        const o={x:rad*cos(a),z:rad*sin(a),sides:24};
        ring(y,.018,size*1.25,0,recess,o);
        ring(y+.012,size*.52,size,0,steel,o);
        ring(y+.012+size*.52,.005,size*.51,0,recess,{...o,sides:6});
      });
    }
    function plate(y,h,r,mat) {
      const w=r-.14;
      const path=[];
      for(let i=0;i<4;i++) {
        for(let j=0;j<=8;j++) {
          const a=(i+j/8)*PI/2;
          path.push([(i===0||i===3?w:-w)+.14*cos(a),(i<2?w:-w)+.14*sin(a)]);
        }
      }
      const profile=[[.98,0],[1,.025],[1,h-.025],[.98,h]];
      const edge=(i,k)=>[path[i][0]*profile[k][0],y+profile[k][1],path[i][1]*profile[k][0]];
      path.forEach((_,i)=>{
        const j=(i+1)%path.length;
        for(let k=0;k<3;k++) face(edge(i,k),edge(j,k),edge(j,k+1),edge(i,k+1),mat);
        for(const k of [0,3]) face(edge(i,k),edge(j,k),[0,y+profile[k][1],0],[0,y+profile[k][1],0],mat);
      });
    }
    function pins(y,h,r,mat) {
      for(const x of [-r,r]) for(const z of [-r,r]) {
        const opt={x,z,sides:32};
        ring(y,h,.086,0,mat,opt);
        ring(y+h,.007,.045,0,recess,{...opt,sides:6});
      }
    }
    function rotor() {
      circle(13,base=>{
        function pt(i,side,top){
          const t=i/16, r=.46+.99*t, a=base+.74*t*t+.055*side+.06*top;
          return [r*cos(a),-.225+top*(.58-.32*t),r*sin(a)];
        }
        for(let i=0;i<16;i++) {
          for(const k of [0,1]) face(pt(i,k,0),pt(i+1,k,0),pt(i+1,k,1),pt(i,k,1),orange);
          face(pt(i,0,1),pt(i+1,0,1),pt(i+1,1,1),pt(i,1,1),copper);
        }
        face(pt(16,0,0),pt(16,1,0),pt(16,1,1),pt(16,0,1),orange);
      });
    }
    let spin=.42, tilt=.69, roll=-.88;
    switch(type) {
      case 'print':
        component(-.77); ring(-.74,.2,.92,.32,dark); ring(-.57,.06,.8,.35,steel);
        component(-.38,.22); ring(-.47,.07,1.12,.33,orange);
        component(0,.38); ring(-.37,.76,1.32,1.02,orange,{teeth:27,helix:.20});
        ring(-.22,.44,1.05,.36,orange); ring(-.32,.7,.59,.34,orange);
        circle(8,a=>{
          const o={x:.805*cos(a),z:.805*sin(a),sides:36};
          ring(.219,.015,.142,0,copper,o);
          ring(.233,.006,.111,0,recess,o);
        });
        component(.4);ring(.39,.14,.57,.32,carbon);
        component(.83);ring(.53,.25,.5,.25,steel);ring(.78,.015,.43,.34,dark);
        tilt=.85;roll=-.94;break;
      case 'mold':
        component(-1);plate(-.71,.3,1.08,dark);pins(-.41,1,.87,steel);
        component(-.54);plate(-.4,.29,1.03,steel);ring(-.11,.04,.81,.25,dark);
        component(0);ring(-.07,.205,.73,.32,orange,{teeth:20});ring(.11,.065,.46,.26,copper);
        component(.66);plate(.17,.3,1.03,steel);pins(.47,.025,.87,carbon);
        component(1);plate(.47,.17,1.08,dark);pins(.64,.035,.87,steel);
        ring(.64,.09,.59,.23,steel);ring(.73,.025,.37,.215,carbon);bolts(.73,.48,6,.055);
        tilt=.47;roll=-1.15;spin=.58;break;
      case 'rotor':
        component(-.75);ring(-.63,.28,.88,.235,steel);
        component(-.44);ring(-.45,.125,1.5,.34,dark);ring(-.35,.04,1.5,1.39,steel);
        component(0,.55);ring(-.313,.095,1.47,.26,orange);rotor();ring(-.22,.59,.5,.22,copper);
        component(.46);ring(.36,.08,.5,.24,dark);
        component(.84);ring(.44,.19,.39,.17,steel,{sides:6});ring(.63,.04,.24,.15,dark);
        tilt=.83;roll=.76;break;
      case 'swatch':
        [dark,blue,ivory,orange,carbon].forEach((c,i)=>{
          component((i-2)*.48,(i-2)*.17);
          const y=(i-2)*.259-.11;
          plate(y,.22,1.035,c);
          ring(y+.22,.018,.135,.08,steel,{x:.73,z:.73,sides:36});
          ring(y+.222,.006,.08,0,recess,{x:.73,z:.73,sides:24});
        });
        tilt=.48;roll=-.48;spin=.75;break;
      case 'drive':
        component(-.92);ring(-.88,.32,.86,.3,steel,{teeth:18});ring(-.56,.08,.72,.33,carbon);
        component(-.4,-.22);ring(-.48,.37,1.28,.46,dark,{teeth:32,helix:-.09});ring(-.11,.03,1.15,1.1,steel);
        component(.03);ring(-.08,.16,1.19,.45,copper);ring(.08,.065,.92,.46,carbon);
        component(.46,.21);ring(.15,.39,1.26,.46,steel,{teeth:32,helix:.09});
        ring(.54,.05,1.09,.44,dark);bolts(.59,.87,8);
        component(.95);ring(.59,.23,.64,.32,steel);ring(.82,.05,.56,.34,carbon);
        tilt=.61;roll=-1.14;break;
      case 'cad':
        component(-.64);ring(-.72,.16,1.38,.38,dark);ring(-.56,.05,1.38,.38,copper);
        component(0,.25);ring(-.51,.26,1.29,.42,digital,{teeth:24});
        for(let i=0;i<6;i++)ring(-.25+i*.1,.09,1.25-i*.105,.38,digital);
        component(.38);ring(.35,.18,.77,.35,orange);bolts(.53,.6,6,.068);
        component(.86);ring(.53,.22,.49,.25,steel);
        tilt=.64;roll=.72;break;
      default:
        component(-.94);ring(-.83,.38,.71,.31,steel);ring(-.6,.15,1.27,.34,dark);
        component(-.56);ring(-.43,.18,1.37,.38,steel);ring(-.25,.055,1.3,.36,carbon);
        component(0,.32);ring(-.19,.46,1.29,.32,orange,{teeth:20,helix:.105});
        component(.53);ring(.27,.22,1.29,.42,dark);ring(.49,.04,1.24,1.18,steel);bolts(.49,.97,10);
        component(.94);ring(.5,.17,.76,.32,steel);ring(.67,.07,.59,.32,carbon);ring(.74,.16,.52,.28,steel);
    }
    const count=mesh.length/12;
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
    mesh.length=0;
    for(const [attr,dim,offset] of [['position',3,0],['normal',3,3],['color',4,6],['motion',2,10]]) {
      const id=gl.getAttribLocation(program,attr);
      gl.enableVertexAttribArray(id);
      gl.vertexAttribPointer(id,dim,gl.FLOAT,false,48,offset*4);
    }
    const pose=gl.getUniformLocation(program,'pose'), size=gl.getUniformLocation(program,'scale');
    return function draw() {
      const zoom = (type === 'mold' ? .456 : .505) - .042*spread-.023*intro;
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(size,zoom*canvas.height/canvas.width,zoom);
      gl.uniform4f(pose,spin+.47*x-.56*intro,tilt-.15*y,roll+.08*x,spread);
      gl.drawArrays(gl.TRIANGLES,0,count);
    };
  }

  let frame=0, previous=0, visible=true, hover=false, pinned=false;
  let x=0,y=0,tx=0,ty=0,spread=.32, intro=reduced.matches?0:1;
  function tick(now) {
    frame=0;
    const dt=previous ? Math.max(0,now-previous) : 16;
    previous=now;
    const a=1-Math.exp(-dt/140);
    const goal=(pinned || hover) ? 1 : .32;
    x+=(tx-x)*a; y+=(ty-y)*a;
    spread+=(goal-spread)*(reduced.matches ? 1 : 1-Math.exp(-dt/220));
    intro*=Math.exp(-dt/260);
    draw();
    if(Math.max(Math.abs(tx-x),Math.abs(ty-y),Math.abs(goal-spread),intro)>.002) wake();
    else previous=0;
  }
  function wake() {
    if(draw && !frame && visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  function resize() {
    const width=canvas.clientWidth;
    if(!draw || !width) return;
    const dpr=Math.min(2,devicePixelRatio||1,1152/width);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    draw();
  }
  function pin(on) {
    pinned=on;
    button.setAttribute('aria-pressed',String(on));
    wake();
  }
  function reset() {
    hover=false;
    tx=ty=0;
    if(reduced.matches) x=y=intro=0;
    wake();
  }
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch' || reduced.matches) return;
    if (fallback) {
      hover=!button.contains(e.target);
      wake();
      return;
    }
    const b=stage.getBoundingClientRect();
    tx=2*(e.clientX-b.left)/b.width-1;
    ty=2*(e.clientY-b.top)/b.height-1;
    hover=e.target!==button && !button.contains(e.target);
    wake();
  });
  stage.addEventListener('pointerleave',reset);
  stage.addEventListener('pointercancel',reset);
  stage.addEventListener('click',e=>{
    if(button.contains(e.target) || !hover) pin(!pinned);
  });
  button.addEventListener('keydown',e=>{if(e.key==='Escape') pin(false);});
  reduced.addEventListener('change',reset);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize',resize);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible) wake();
  }).observe(stage);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) wake();});
  function present() {
    resize();
    button.hidden=false;
    stage.classList.add('is-live');
    wake();
  }

  // No GPU is required to inspect the part. Only fetch the sixteen rendered
  // views for browsers that can't use the mesh, or after graphics context loss.
  let fallback=false, draw;
  function useFrames() {
    if(fallback) return;
    fallback=true;
    cancelAnimationFrame(frame);
    frame=previous=x=y=tx=ty=intro=0;
    draw=null;
    stage.classList.remove('is-live');
    button.hidden=true;
    const atlas=new Image();
    atlas.onload=()=>{
      canvas.style.backgroundImage='url("'+atlas.src+'")';
      let last=-1;
      draw=()=>{
        const frameIndex=Math.round((spread-.32)*15/.68);
        if(last===frameIndex) return;
        last=frameIndex;
        canvas.style.backgroundPosition=(last%4)*100/3+'% '+Math.floor(last/4)*100/3+'%';
      };
      present();
    };
    atlas.src=stage.querySelector('img').src.replace('/part-', '/atlas-');
  }

  canvas.addEventListener('webglcontextlost',useFrames,{once:true});
  // Let the header, text and lightweight still paint before compiling shaders.
  requestAnimationFrame(()=>{
    if(fallback) return;
    try { draw=createScene(); } catch { draw=null; }
    if(draw) present();
    else useFrames();
  });
})();
