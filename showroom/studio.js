'use strict';
const ZERO=[0,0,0,0,0,0];
function project(p,view,w,h,group) {
  const [u,v,e,a,x0,z0]=view.poses[group]||ZERO;
  const [x,y,z]=p;
  const X=x0+Math.cos(a)*(x-x0)+Math.sin(a)*(z-z0)+u-view.target[0];
  const Y=y+v-view.target[1];
  const Z=z0-Math.sin(a)*(x-x0)+Math.cos(a)*(z-z0)+e-view.target[2];
  const U=X*Math.cos(view.yaw)-Z*Math.sin(view.yaw);
  const V=X*Math.sin(view.yaw)+Z*Math.cos(view.yaw);
  const R=Y*Math.cos(view.pitch)-V*Math.sin(view.pitch);
  const T=Y*Math.sin(view.pitch)+V*Math.cos(view.pitch);
  const f=(h/view.span)/(1-T/view.distance);
  return [w*.5+f*U,h*.5-f*R];
}

function createGL(gl,mesh) {
  const vert=`
    precision highp float;
    attribute vec3 point,normal,base,finish;
    attribute vec2 decal;
    uniform vec3 offset,hinge;
    uniform vec3 center;
    uniform vec2 scale;
    uniform vec3 lens;
    varying vec3 N, K, M, P;
    varying vec2 UV;
    mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
      vec3 p=point,n=normal;
      mat2 joint=turn(-hinge.x);
      p.xz=joint*(p.xz-hinge.yz)+hinge.yz;
      n.xz=joint*n.xz;
      p+=offset-center;
      mat2 yaw=turn(lens.x),pitch=turn(lens.y);
      p.xz=yaw*p.xz;n.xz=yaw*n.xz;
      p.yz=pitch*p.yz;n.yz=pitch*n.yz;
      P=p; N=n; K=base; M=finish; UV=decal;
      gl_Position=vec4(p.xy*scale,-p.z*.077,1.-p.z/lens.z);
    }`;
  const frag=`
    precision highp float;
    uniform sampler2D sheet;
    uniform int pass;
    uniform vec3 lens;
    varying vec3 N,K,M,P;
    varying vec2 UV;
    float strip(float x,float a,float feather){return 1.-smoothstep(a,a+feather,abs(x));}
    void main(){
      if(pass==2) {
        vec4 ink=texture2D(sheet,UV);
        if(ink.a<.01) discard;
        gl_FragColor=ink; return;
      }
      vec3 V=normalize(vec3(0.,0.,lens.z)-P);
      vec3 n=normalize(N);
      if(dot(n,V)<0.)n=-n;
      float edge=pow(1.-clamp(dot(V,n),0.,1.),4.);
      float metallic=M.x,r=M.y;
      vec3 R=reflect(-V,n);
      // Linear softboxes and a pale concrete floor reflected by the metal.
      float win=strip(R.x+.59-.09*R.y,.067,r*.43+.02);
      float rail=strip(R.y-.55,.095,r*.48);
      float right=strip(R.x-.78,.034,r*.42);
      float fill=.51+.24*n.z+.23*n.y+.355*max(0.,dot(n,normalize(vec3(-.5,.72,.56))))
                        +.13*max(0.,dot(n,vec3(.8,.16,.45)));
      float env=.62+.24*smoothstep(-.45,.27,R.y)+.15*smoothstep(.04,.13,R.y)
                +.19*strip(R.y+.53,.08,.26);
      float highlight=win*.78+rail+right*.45;
      float f=mix(fill,env,metallic*.7);
      vec3 tint=mix(vec3(.94,.95,.98),vec3(1.,1.,1.),clamp(fill,0.,1.));
      vec3 color=K*f*tint+(vec3(.96,.99,1.)*(.06+.29*metallic)*highlight*(1.-r*.75));
      color+=vec3(.13,.15,.17)*edge*(.26+.74*metallic);
      float alpha=M.z;
      if(pass==1){
        float panes=strip(R.x+R.y*.22+.25,.19,.05)*(.58+.42*smoothstep(.0,.035,abs(fract(14.*R.x)-.5)));
        color+=vec3(.42,.50,.59)*(.26*panes+edge+.07);
        alpha=min(1.,alpha+.28*edge);
      }
      gl_FragColor=vec4(color,alpha);
    }`;
  const program=gl.createProgram();
  for(const [type,s] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]) {
    const sh=gl.createShader(type);gl.shaderSource(sh,s);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW);
  for (const [i,key] of ['point','normal','base','finish','decal'].entries()){
    const loc=gl.getAttribLocation(program,key);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,i===4?2:3,gl.FLOAT,false,56,i*12);
  }
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mesh.atlas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const u={};
  for(const l of ['center','offset','hinge','scale','lens','pass','sheet'])u[l]=gl.getUniformLocation(program,l);
  gl.uniform1i(u.sheet,0);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0,0,0,0);
  return (geometry,v)=>{
    const {width:w,height:h}=gl.canvas;
    gl.viewport(0,0,w,h);gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3fv(u.center,v.target);gl.uniform2f(u.scale,2*h/w/v.span,2/v.span);
    gl.uniform3f(u.lens,v.yaw,v.pitch,v.distance);
    let lastPass=-1;
    for (const {name,start,count,pass} of geometry.batches){
      if(pass!==lastPass){
        if(pass===0)gl.disable(gl.BLEND);else gl.enable(gl.BLEND);
        gl.depthMask(pass!==2);gl.uniform1i(u.pass,pass);lastPass=pass;
      }
      const [a,b,c,r,x,z]=v.poses[name]||ZERO;
      gl.uniform3f(u.offset,a,b,c);gl.uniform3f(u.hinge,r,x,z);
      gl.drawArrays(gl.TRIANGLES,start,count);
    }
  };
}

function renderer(container,builder,refresh){
  const mesh=geometry(builder);
  let canvas=container.querySelector('.product'), draw,hardware=false, lastKey='';
  function software() {
    if(hardware||!canvas.getContext('2d')) {
      const copy=canvas.cloneNode(false);
      canvas.replaceWith(copy);canvas=copy;
    }
    hardware=false;
    draw=createCPU(canvas);
    lastKey='';refresh();
  }
  const gl=canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'low-power',premultipliedAlpha:true});
  if(gl) {
    try {
      draw=createGL(gl,mesh);hardware=true;
      canvas.addEventListener('webglcontextlost', software,{once:true});
    } catch(e){software()}
  } else software();
  return function(v,moving) {
    const w=container.offsetWidth,h=container.offsetHeight;
    if(!w||!h)return;
    const dpr=Math.min(Math.max(devicePixelRatio,hardware?1.55:(moving?1.1:1.74)),2.2,Math.sqrt((hardware?1580000:(moving?430000:1100000))/(w*h)));
    const W=Math.round(w*dpr),H=Math.round(h*dpr);
    const key=JSON.stringify([W,H,v]);
    if(key===lastKey)return;
    lastKey=key;
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    draw(mesh,v);
  };
}
