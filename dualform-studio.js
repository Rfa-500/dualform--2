/* Dualform — lightweight parametric assemblies. All dimensions are illustrative. */
(() => {
  'use strict';
  const stage = document.querySelector('[data-assembly]');
  if (!stage) return;
  const canvas = stage.querySelector('canvas');
  const button = stage.querySelector('.df-explode');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const type = stage.dataset.assembly;

  // Yaw, pitch, bank, magnification and vertical centering.
  const [spin,tilt,roll,zoom,lift]={
    print:[.43, .39, 0, .453, .135],
    mold:[.34, .51, -1.26, .445, -.054],
    rotor:[.34, .885, .87, .541, .042],
    drive:[.32, 1.015, -.21, .486, .25],
    coupling:[.54, .542, 0, .465, .081],
    swatch:[-.14, 1.02, .063, .422, .162],
    cad:[.61, .397, .035, .557, .216]
  }[type];
  const clamp=value=>Math.min(1,Math.max(0,value));
  function smooth(t){ t=clamp(t); return t*t*(3-2*t); }
  const phase=(t,start,end)=>smooth((t-start)/(end-start));
  // Start at the retaining hardware, then let the larger components follow.
  // The poster and pre-rendered atlas retain their original linear poses.
  const impellerTravel=t=>phase(t,.24,1);
  const nutTravel=t=>phase(t,0,.78);
  const baseTravel=t=>phase(t,.22,1);
  const coverTravel=t=>phase(t,.12,.93);

  function createScene() {
    const gl = canvas.getContext('webgl', {alpha:true, antialias:true, powerPreference:'low-power'});
    if (!gl) return;

    // Each draw group is a rigid component. Normals are lit in camera space
    // so the softbox reflections follow the actual motion of the mechanism.
    const vertex = `
      attribute vec3 position, normal;
      attribute vec4 color;
      attribute vec2 uv;
      uniform vec4 model, view;
      uniform vec2 scale;
      varying vec3 N, P, local;
      varying vec4 finish;
      varying vec2 edgeUV;
      mat2 turn(float a) { float c=cos(a), s=sin(a);return mat2(c,s,-s,c); }
      void main(){
        vec3 p=position, n=normal;
        mat2 pivot=turn(model.w);
        p.xz=pivot*p.xz;
        n.xz=pivot*n.xz;
        p+=model.xyz;
        mat2 spin=turn(view.x), tip=turn(view.y), roll=turn(view.z);
        p.xz=spin*p.xz; n.xz=spin*n.xz;
        p.yz=tip*p.yz; n.yz=tip*n.yz;
        p.xy=roll*p.xy; n.xy=roll*n.xy;
        p.y+=view.w;
        N=n; P=p; local=position; finish=color; edgeUV=uv;
        gl_Position=vec4(p.xy*scale,-p.z*.23,1.-p.z*.035);
      }`;
    const fragment = `
      precision highp float;
      varying vec3 N, P, local;
      varying vec4 finish;
      varying vec2 edgeUV;
      uniform float meshView, buildHeight;
      float band(float x,float width){return 1.-smoothstep(0.,width,abs(x));}
      void main(){
        float metal=finish.a;
        if(metal<-.5 && local.y>buildHeight) discard;
        vec3 v=normalize(vec3(-P.xy*.035,1.));
        vec3 n=normalize(N);
        if(dot(v,n)<0.) n=-n;
        vec3 r=reflect(-v,n);
        vec3 base=finish.rgb;
        float key=max(0.,dot(n,normalize(vec3(-.54,.8,.64))));
        float fill=max(0.,dot(n,normalize(vec3(.98,.34,.2))));
        float fresnel=pow(1.-clamp(dot(n,v),0.,1.),3.);
        float window1=band(r.x+.45*r.y+.5,.6)*smoothstep(-.6,.24,r.y);
        float strip=band(r.y-.09*r.x-.42,.11);
        float edge=band(r.x-.4*r.y-.78,.19);
        float sky=smoothstep(-.88,.72,r.y);
        float ao=clamp(.86+.075*P.y+.085*P.z,.57,1.);
        float m=clamp(metal,0.,1.);
        vec3 soft=vec3(.79,.89,1.)*(.2+.36*sky)+vec3(1.,.96,.91)*(.78*key+.29*fill);
        vec3 gloss=vec3(1.,.95,.91)*window1+vec3(.83,.91,1.)*(edge*.97+strip*.64);
        vec3 result=base*soft*ao+gloss*mix(vec3(.15),base*.9+.17,m);
        result+=vec3(.74,.83,.91)*fresnel*(.19+m*.2);
        // FDM ridges, turned steel and the stippled build plate.
        if(metal<-.5) result*=.98+.092*sin(local.y*253.);
        if(m>.76) result*=.98+.025*sin(length(local.xz)*460.+local.y*19.);
        if(metal>1.5) result+=.047*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
        if(meshView>0.){
          vec2 e=min(edgeUV,1.-edgeUV);
          float line=1.-smoothstep(.008,.04,min(min(e.x,e.y),abs(edgeUV.x-edgeUV.y)));
          float cut=smoothstep(-.03,.03,meshView*4.8-2.4-P.x);
          vec3 blueprint=vec3(.045,.11,.18)+soft*vec3(.045,.15,.24)+line*vec3(.46,.73,.94);
          result=mix(result,blueprint,cut)+vec3(1.,.45,.12)*band(meshView*4.8-2.4-P.x,.022);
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

    const steel=[.63,.70,.77,.86], dark=[.19,.235,.29,.63], carbon=[.082,.105,.14,.25];
    const copper=[.81,.36,.13,.81], brass=[.86,.56,.20,.9], orange=[1,.316,.054,.035];
    const ivory=[.89,.91,.92,.12], blue=[.074,.31,.51,.13], recess=[.012,.017,.023,.025];
    const {cos,sin,PI}=Math, tau=2*PI;
    // Stream directly into a typed buffer to avoid boxing every vertex,
    // copying a large JS array and spiking memory use on phones.
    let mesh=new Float32Array(12*12288), cursor=0;
    const groups=[];
    const fixed=[0,0,0,0];
    let path=null;
    function group(pose) {
      groups.push({first:cursor/12, pose});
    }
    group(()=>fixed);
    // Transform a primitive once when building the static vertex buffer.
    let basis;
    function orient(map, build) {
      const before=basis;
      basis=map;
      build();
      basis=before;
    }
    function face(a,b,c,d,mat) {
      const triangle=d===c;
      if(basis) { a=basis(...a); b=basis(...b); c=basis(...c); d=triangle?c:basis(...d); }
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
      const u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2];
      const nx=y*w-z*v, ny=z*u-x*w, nz=x*v-y*u;
      const norm=Math.hypot(nx,ny,nz)||1;
      if(cursor+72>mesh.length) {
        const next=new Float32Array(mesh.length*2);
        next.set(mesh);
        mesh=next;
      }
      function add(p,s,t) {
        mesh[cursor++]=p[0]; mesh[cursor++]=p[1]; mesh[cursor++]=p[2];
        mesh[cursor++]=nx/norm; mesh[cursor++]=ny/norm; mesh[cursor++]=nz/norm;
        mesh[cursor++]=mat[0]; mesh[cursor++]=mat[1]; mesh[cursor++]=mat[2]; mesh[cursor++]=mat[3];
        mesh[cursor++]=s; mesh[cursor++]=t;
      }
      add(a,0,0); add(b,1,0); add(c,1,1);
      if(d!==c){ add(a,0,0); add(c,1,1); add(d,0,1); }
    }
    function circle(count,fn) { for(let i=0;i<count;i++) fn(i*tau/count,i); }
    // Bevelled revolved profiles with optional gear teeth.
    function ring(y,h,r,hole,mat,opts={}) {
      const {x=0,z=0,teeth=0,helix=0,sides=64,depth=.145}=opts;
      const bevel=Math.min(h*.19,(r-hole)*.17,.032);
      const profile=[[r-bevel,0],[r,bevel],[r,h-bevel],[r-bevel,h],
        [hole+bevel,h],[hole,h-bevel],[hole,bevel],[hole+bevel,0]];
      const count=teeth ? teeth*5 : sides;
      function section(i) {
        const step=teeth ? ([0,.19,.33,.61,.75][i%5]+Math.floor(i/5))/teeth : i/count;
        const crest=teeth && (i%5===2 || i%5===3);
        return profile.map(([radius,level],k)=>{
          const a=tau*step+helix*level/h;
          const rad=radius+(crest && k<4 ? depth : 0);
          return [x+cos(a)*rad,y+level,z+sin(a)*rad];
        });
      }
      let here=section(0);
      for(let i=1;i<=count;i++) {
        const next=section(i);
        for(let k=0;k<8;k++) {
          const j=(k+1)%8;
          if(!hole && k===3) { const top=[x,y+h,z]; face(here[3],next[3],top,top,mat); }
          else if(!hole && k===7) { const bottom=[x,y,z]; face(next[0],here[0],bottom,bottom,mat); }
          else if(hole || k<3) face(here[k],next[k],next[j],here[j],mat);
        }
        here=next;
      }
    }
    function bolt(x,y,z,r=.06,metal=steel) {
      const o={x,z,sides:16};
      ring(y,.009,r*1.26,0,recess,o);
      ring(y+.007,r*.57,r,0,metal,o);
      ring(y+.007+r*.57,.003,r*.53,0,recess,{...o,sides:6});
    }
    function bolts(y,rad,n,r=.06){circle(n,a=>bolt(rad*cos(a),y,rad*sin(a),r));}
    function corners(w,d,fn) {for(const x of [-w,w])for(const z of [-d,d])fn(x,z);}
    // Concentric rounded rectangles for enclosures, machined frames and tooling.
    function box(x,y,z,w,h,d,mat,r=.025,wall=0) {
      const W=w/2,D=d/2,b=Math.min(.021,h*.2,r*.4,wall?wall*.23:1);
      const corner=Math.min(r,W,D);
      const outline=[[0,b],[b,0],[h-b,0],[h,b]];
      if(wall) outline.push([h,wall-b],[h-b,wall],[b,wall],[0,wall-b]);
      const path=[];
      for(let i=0;i<4;i++) {
        const seg=r>.04?6:2;
        for(let j=0;j<=seg;j++) {
          const a=(i+j/seg)*PI/2;
          path.push(outline.map(([t,inset])=>{
            const rad=Math.max(.001,corner-inset);
            return [x+(i===0||i===3?1:-1)*(W-rad-inset)+rad*cos(a),y+t,
              z+(i<2?1:-1)*(D-rad-inset)+rad*sin(a)];
          }));
        }
      }
      const top=[x,y+h,z],bottom=[x,y,z];
      path.forEach((p,i)=>{
        const q=path[(i+1)%path.length];
        for(let k=0;k<(wall?8:3);k++){
          const j=(k+1)%8;
          face(p[k],q[k],q[j],p[j],mat);
        }
        if(!wall) { face(p[3],q[3],top,top,mat);face(p[0],q[0],bottom,bottom,mat); }
      });
    }
    function taper(y,h,r1,r2,mat,n=48) {
      const edge=(a,r,t)=>[r*cos(a),t,r*sin(a)];
      circle(n,a=>{
        const b=a+tau/n;
        face(edge(a,r1,y),edge(b,r1,y),edge(b,r2,y+h),edge(a,r2,y+h),mat);
      });
    }
    // Motion in part-local coordinates, then camera orbit.
    function printer() {
      // Build sheet, registration marks and four levelling fasteners.
      box(0,-1.16,0,3.64,.105,2.95,dark,.14);
      box(0,-1.055,0,3.63,.023,2.94,steel,.14);
      box(0,-1.032,0,3.62,.032,2.93,[.125,.146,.165,1.7],.135);
      corners(1.63,1.27,(x,z)=>{
        bolt(x,-1,z,.061);
        box(x*.85,-.999,z*.85,.27,.005,.013,ivory,.003);
        box(x*.93,-.998,z*.75,.013,.005,.26,ivory,.003);
      });
      for(let i=-13;i<=13;i++)box(i/10,-1,1.355,.009,.004,i%5 ? .045 : .088,steel,.003);
      // The aperture and wall profile are shared by the printed shell and tool path.
      function radius(a,h) {return .795+.094*cos(16*a-3.5*h)+.005;}
      function contour(a,h,d=0) {
        const r=radius(a,h)-d;
        return [r*cos(a),h,r*sin(a)];
      }
      const polymer=[.99,.305,.043,-1];
      const shell=(a,h)=>contour(a,h,.106);
      for(let j=0;j<14;j++){
        const h=-1+j*.08;
        circle(144,a=>{
          const b=a+tau/144;
          face(contour(a,h),contour(b,h),contour(b,h+.08),contour(a,h+.08),polymer);
          face(shell(a,h),shell(b,h),shell(b,h+.08),shell(a,h+.08),[.68,.18,.036,-1]);
        });
      }
      ring(-.999,.028,.96,.52,orange,{sides:96});
      const height=t=>-.38+.488*t;
      path=t=>height(t);
      group(t=>[0,height(t),0,3.5*height(t)/16]);
      // Top perimeter follows the rising cut through the helical ribs.
      circle(144,a=>{
        const b=a+tau/144;
        function top(angle,d) {
          const r=.795+.094*cos(16*angle)+.005-d;
          return [r*cos(angle),0,r*sin(angle)];
        }
        face(top(a,0),top(b,0),top(b,.106),top(a,.106),orange);
      });
      group(t=>{
        const h=height(t), a=.19+tau*1.09*t;
        const [px,,pz]=contour(a,h,.047);
        return [px,h+.003,pz,0];
      });
      // Brass tip, hex body, heater block, heat break and finned heat sink.
      taper(0,.165,.017,.144,brass);
      ring(.16,.126,.18,0,brass,{sides:6});
      ring(.281,.04,.134,0,copper);
      box(.045,.321,0,.54,.245,.445,dark,.043);
      box(.045,.36,.22,.48,.16,.012,carbon,.015);
      orient((x,y,z)=>[x,.437+z,.223+y],()=>{
        bolt(-.112,.01,0,.05,steel);
        bolt(.196,.01,0,.05,steel);
      });
      ring(.564,.16,.124,0,steel);
      ring(.628,.056,.154,0,copper);
      ring(.712,.52,.173,0,carbon);
      for(let i=0;i<8;i++)ring(.707+i*.064,.041,.326,0,i===0?steel:dark,{sides:48});
      ring(1.2,.091,.235,0,steel);
      ring(1.285,.068,.166,0,brass,{sides:6});
      ring(1.347,.038,.152,0,blue);
      ring(1.381,.19,.056,0,ivory);
      ring(1.567,.161,.026,0,orange);
    }

    function injection() {
      // Two rigid tool halves. Bushes stay with the moving platen.
      group(t=>[0,-.22-.65*smooth(t*1.25),0,0]);
      box(0,-.892,0,2.4,.18,2.19,dark,.084);
      box(0,-.712,0,2.15,.24,2.15,steel,.055);
      box(0,-.471,0,2.15,.236,2.15,[.41,.48,.56,.74],.055);
      box(0,-.235,0,2.14,.085,2.14,steel,.055);
      ring(-.145,.016,.89,.727,carbon);
      ring(-.128,.038,.795,.712,steel);
      ring(-.13,.153,.29,0,dark);
      ring(.022,.059,.227,0,steel);
      corners(.863,.863,(x,z)=>{
        ring(-.15,.038,.15,0,dark,{x,z,sides:32});
        ring(-.12,1.14,.083,0,steel,{x,z,sides:32});
        ring(.955,.055,.084,0,dark,{x,z,sides:32});
      });
      for(const x of [-.51,.51])for(const z of [-.48,.48]) {
        ring(-.144,.058,.045,0,steel,{x,z,sides:16});
      }
      group(t=>[0,.19+.92*smooth(t*1.13),0,0]);
      box(0,.127,0,2.14,.16,2.14,steel,.055);
      box(0,.287,0,2.14,.235,2.14,[.38,.46,.54,.78],.055);
      box(0,.523,0,2.41,.15,2.18,dark,.08);
      box(0,.673,0,2.04,.047,2.04,steel,.06);
      corners(.863,.863,(x,z)=>{
        ring(.71,.031,.14,0,carbon,{x,z,sides:32});
        ring(.738,.022,.127,.087,steel,{x,z,sides:32});
        ring(.741,.004,.079,0,recess,{x,z,sides:24});
      });
      ring(.72,.071,.62,.27,carbon);
      ring(.785,.103,.43,.22,steel);
      ring(.88,.026,.32,.185,dark);
      ring(.71,.026,.216,0,recess);
      bolts(.79,.526,6,.049);
      for(const j of [-1,1]) orient((x,y,z)=>[j*(1.065+y),x,z],()=>{
        for(const z of [-.54,.56]){
          ring(0,.065,.094,0,brass,{x:.406,z,sides:6});
          ring(.06,.071,.063,.04,brass,{x:.406,z,sides:24});
          ring(.06,.004,.04,0,carbon,{x:.406,z,sides:16});
        }
      });
      // Hold the molding to the core before ejecting it into the open space.
      group(t=>[0,-.045-.26*smooth(t*1.9)+.33*smooth((t-.49)*2.1),0,0]);
      ring(-.072,.196,.652,.536,orange,{teeth:24,depth:.107});
      ring(-.041,.096,.56,.236,orange);
      ring(-.105,.261,.272,.16,orange);
      circle(8,a=>orient((x,y,z)=>[cos(a)*x-sin(a)*z,y,sin(a)*x+cos(a)*z],()=>{
        box(.4,.051,0,.321,.057,.056,orange,.017);
      }));
    }

    function impeller() {
      group(t=>[0,-.31*impellerTravel(t),0,0]);
      ring(-1.17,.95,.186,0,steel);
      ring(-1.07,.13,.23,.167,dark);
      ring(-.8,.245,.43,.156,dark);
      ring(-.571,.115,.63,.166,steel);
      ring(-.47,.065,1.026,.19,carbon);
      bolts(-.408,.77,8,.055);
      group(t=>[0,.146*impellerTravel(t),0,.89*impellerTravel(t)]);
      ring(-.366,.098,1.536,.186,steel,{sides:96});
      ring(-.277,.081,1.512,.231,copper,{sides:96});
      ring(-.203,.02,1.434,.3,orange,{sides:96});
      circle(12,base=>{
        function pt(i,side,top){
          const u=i/20, r=.372+1.102*u, a=base+.8*u*u+.056*side+.117*top;
          return [r*cos(a),-.197+top*(.72-.4*u),r*sin(a)];
        }
        for(let i=0;i<20;i++) {
          for(const k of [0,1]) face(pt(i,k,0),pt(i+1,k,0),pt(i+1,k,1),pt(i,k,1),orange);
          face(pt(i,0,1),pt(i+1,0,1),pt(i+1,1,1),pt(i,1,1),[1,.48,.1,.15]);
        }
        face(pt(20,0,0),pt(20,1,0),pt(20,1,1),pt(20,0,1),copper);
      });
      taper(-.186,.73,.55,.361,orange);
      ring(.54,.071,.364,.175,copper);
      ring(.59,.044,.32,.172,steel);
      group(t=>[0,.47*phase(t,.125,.89),0,0]);
      ring(.637,.081,.323,.144,dark);
      ring(.71,.04,.281,.145,steel);
      group(t=>[0,.84*nutTravel(t),0,-1.4*nutTravel(t)]);
      ring(.75,.196,.235,.097,steel,{sides:6});
      ring(.94,.022,.173,.095,carbon);
    }

    function gears() {
      box(0,-.562,0,3.72,.186,2.29,carbon,.26);
      box(0,-.394,0,3.63,.106,2.2,steel,.245);
      box(0,-.305,0,3.52,.062,2.09,dark,.2);
      corners(1.545,.852,(x,z)=>bolt(x,-.242,z,.08));
      for(const px of [-.71,1.04]) {
        ring(-.248,.22,.391,0,carbon,{x:px});
        ring(-.065,.45,.187,0,steel,{x:px});
        ring(.371,.019,.116,0,dark,{x:px});
        ring(.39,.008,.068,0,recess,{x:px,sides:6});
      }
      // Equal module, opposite rotation. Tooth counts set the speed ratio.
      function gear(px,teeth,phase,speed,mat) {
        const radius=teeth*.035;
        group(t=>[px,0,0,phase+speed*t]);
        ring(-.1,.403,radius-.061,radius-.213,mat,{teeth,depth:.119});
        ring(-.074,.313,radius-.205,.22,mat);
        ring(.214,.046,radius-.23,radius-.259,mat);
        ring(.203,.12,.34,.205,mat);
        ring(.302,.045,.297,.204,steel);
        ring(.341,.021,.247,.19,carbon);
        circle(teeth===30 ? 8:6,a=>{
          const r=radius-.37,x=r*cos(a),z=r*sin(a);
          ring(.236,.01,teeth===30 ? .127:.065,0,carbon,{x,z,sides:24});
          ring(.242,.007,teeth===30 ? .114:.057,0,recess,{x,z,sides:24});
        });
      }
      gear(-.71,30,-.47*tau/30,1.68,steel);
      gear(1.04,20,.03*tau/20,-2.52,orange);
    }

    function enclosure() {
      const pcb=[.022,.265,.256,.24];
      group(t=>[0,-.25-.57*baseTravel(t),0,0]);
      box(0,-.47,0,2.76,.108,1.864,dark,.19);
      box(0,-.386,0,2.76,.326,1.864,carbon,.19,.091);
      corners(1.14,.672,(x,z)=>ring(-.38,.31,.111,.042,steel,{x,z,sides:24}));
      for(const x of [-.92,-.577]){
        box(x,-.301,.923,.26,.128,.073,steel,.032);
        box(x,-.281,.991,.22,.093,.01,recess,.022);
      }
      for(let i=0;i<9;i++)box(.118+i*.117,-.337,.931,.051,.154,.008,recess,.013);
      group(t=>[0,-.236-.26*baseTravel(t),0,0]);
      box(0,-.065,0,2.72,.046,1.825,orange,.19,.083);
      group(t=>[0,-.253+.057*baseTravel(t),0,0]);
      box(0,-.034,0,2.482,.065,1.53,pcb,.122);
      corners(1.14,.672,(x,z)=>{
        ring(.029,.019,.093,.051,brass,{x,z,sides:20});
        ring(.034,.003,.047,0,recess,{x,z,sides:12});
      });
      for(const side of [-1,1]){
        for(let i=0;i<10;i++){
          const q=-.475+i*.068;
          box(q,.038,side*.321,.028,.011,.19,steel,.003);
          box(q,.036,side*.475,.012,.006,.18,brass,.003);
          box(-.139+side*.354,.036,q+.134,.14,.018,.031,steel,.002);
        }
      }
      box(-.135,.044,0,.624,.091,.579,carbon,.026);
      ring(.132,.004,.027,0,steel,{x:-.351,z:.19,sides:14});
      for(let i=0;i<6;i++){
        box(.416+i*.112,.043,-.33,.067,.061,.224,ivory,.011);
        box(.416+i*.112,.04,.254,.069,.126,.45,dark,.008);
      }
      for(let j=0;j<3;j++) {
        const z=-.4+j*.398;
        ring(.035,.221,.135,0,dark,{x:-.855,z,sides:24});
        ring(.247,.02,.114,0,steel,{x:-.855,z,sides:24});
      }
      group(t=>[0,-.251+.725*coverTravel(t),0,0]);
      box(0,.061,0,2.76,.116,1.864,ivory,.19,.087);
      box(0,.162,0,2.76,.122,1.864,ivory,.19);
      box(0,.275,0,2.48,.02,1.586,[.758,.795,.83,.18],.152);
      box(0,.288,0,2.426,.016,1.53,ivory,.144);
      for(let i=0;i<9;i++) {
        const x=.094+i*.105;
        box(x,.302,0,.056,.009,.931,dark,.025);
        box(x,.309,0,.043,.004,.903,recess,.019);
      }
      for(let i=0;i<3;i++)box(-.673,.302,-.14+i*.144,.663,.012,.072,orange,.028);
      corners(1.14,.672,(x,z)=>ring(.3,.006,.057,0,recess,{x,z,sides:20}));
      group(t=>[0,-.255+1.076*phase(t,0,.84),0,0]);
      corners(1.14,.672,(x,z)=>{
        ring(.119,.189,.033,0,steel,{x,z,sides:12});
        bolt(x,.305,z,.077,dark);
      });
    }

    function samples() {
      const strokes={
        P:'0600404303', A:'0601103041464303', T:'00402026', U:'00064640', L:'000646',
        B:'060030414233033344453606', S:'400003434606', E:'40000646060333',
        G:'400006464323', N:'06004640'
      };
      // Raised lettering, in the same local space as each rotating sample.
      function stamp(label,ink) {
        let left=2.67-label.length*.165;
        for(const ch of label){
          const q=strokes[ch];
          for(let i=0;i<q.length-2;i+=2){
            const a=left+.026*Number(q[i]),b=(Number(q[i+1])-3)*.036;
            const u=left+.026*Number(q[i+2]),v=(Number(q[i+3])-3)*.036;
            const len=Math.hypot(u-a,v-b)||1;
            const x=.011*(v-b)/len,z=.011*(a-u)/len;
            face([a+x,.105,b+z],[u+x,.105,v+z],[u-x,.105,v-z],[a-x,.105,b-z],ink);
          }
          left+=.166;
        }
      }
      const colors=[carbon,blue,ivory,[.357,.433,.47,.2],orange];
      const names=['PA','TPU','PETG','ABS','PLA'];
      colors.forEach((c,i)=>{
        group(t=>[-1.22,-.256+i*.116,.146,(i-2)*(.243+.264*t)]);
        box(1.236,0,0,2.99,.103,.702,c,.111);
        const ink=i===2?dark:ivory;
        for(let j=0;j<7;j++)box(.416+j*.077,.102,0,.038,.018,.47,c,.016);
        stamp(names[i],ink);

      });
      group(()=>[-1.22,0,.146,0]);
      ring(-.28,.62,.115,0,carbon);
      ring(.311,.03,.215,0,steel);
      ring(.334,.053,.164,.073,dark);
      ring(.35,.031,.078,0,steel);
      ring(.38,.01,.043,0,recess,{sides:6});
    }

    function bearing() {
      // A recessed bearing seat, its mounting feet and reinforcement ribs.
      box(0,-1.05,0,3.16,.254,1.362,blue,.132);
      box(0,-.799,0,1.304,.234,1.205,blue,.046);
      corners(1.273,.382,(x,z)=>{
        ring(-.801,.021,.154,0,dark,{x,z,sides:24});
        ring(-.78,.039,.166,.107,steel,{x,z,sides:24});
        ring(-.793,.025,.092,0,recess,{x,z,sides:16});
      });
      for(const sign of [-1,1]){
        for(const z of [-.453,.329]){
          const a=[sign*.478,-.81,z],b=[sign*1.073,-.81,z],c=[sign*.76,.268,z];
          const side=p=>[p[0],p[1],p[2]+.123];
          face(a,b,c,c,blue);face(side(a),side(b),side(c),side(c),blue);
          face(b,c,side(c),side(b),blue);
          face(a,c,side(c),side(a),blue);
        }
      }
      orient((x,y,z)=>[x,.136-z,y],()=>{
        ring(-.568,1.136,.874,.586,blue,{sides:56});
        ring(.561,.056,.812,.575,carbon,{sides:48});
        ring(.61,.08,.732,.538,steel,{sides:48});
        ring(.681,.027,.632,.51,orange,{sides:48});
        ring(-.65,1.372,.55,.383,steel,{sides:48});
        ring(.708,.033,.502,.403,dark,{sides:48});
      });
      box(0,.959,0,.452,.127,.453,blue,.062);
      ring(1.08,.117,.166,.06,brass,{sides:6});
      ring(1.19,.101,.091,.051,steel,{sides:16});
    }
    const parts={print:printer,mold:injection,rotor:impeller,drive:gears,swatch:samples,coupling:enclosure,cad:bearing};
    parts[type]();
    const count=cursor/12;
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,mesh.subarray(0,cursor),gl.STATIC_DRAW);
    mesh=null;
    for(const [attr,dim,offset] of [['position',3,0],['normal',3,3],['color',4,6],['uv',2,10]]) {
      const id=gl.getAttribLocation(program,attr);
      gl.enableVertexAttribArray(id);
      gl.vertexAttribPointer(id,dim,gl.FLOAT,false,48,offset*4);
    }
    const uniform=name=>gl.getUniformLocation(program,name);
    const view=uniform('view'), size=uniform('scale'), model=uniform('model');
    const meshView=uniform('meshView'), build=uniform('buildHeight');
    return function draw(t,yaw,pitch,bank,z) {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(size,z*canvas.height/canvas.width,z);
      gl.uniform4f(view,yaw,pitch,bank,lift);
      gl.uniform1f(meshView,type==='cad'?t:0);
      gl.uniform1f(build,path?path(t):5);
      groups.forEach(({first,pose},i)=>{
        const next=groups[i+1]?.first ?? count;
        if(next===first) return;
        gl.uniform4fv(model,pose(t));
        gl.drawArrays(gl.TRIANGLES,first,next-first);
      });
    };
  }

  const hero=stage.closest('.df-hero');
  const pins=Array.from(stage.querySelectorAll('.df-part'));
  const notes=pins.map(pin=>document.getElementById(pin.getAttribute('aria-controls')));
  const duration={print:2350,mold:1210,rotor:1050,drive:2020,swatch:840,coupling:1150,cad:1250}[type];
  const label=button.querySelector('span');
  let frame=0, previous=0, visible=true, hover=false, pinned=false, detail=-1;
  let x=0,y=0,tx=0,ty=0,progress=0,intro=reduced.matches?0:1;
  let fallback=false, draw, lastAtlasFrame=-1;
  let width=0,height=0;
  let lx=0,ly=0,lightX=0,lightY=0;
  let held=-1, gesture=null, suppressClick=false;
  const hitY=[];
  const canMatchFocus=window.CSS?.supports('selector(:focus-visible)');
  const keyboardFocus=el=>canMatchFocus?el.matches(':focus-visible'):document.activeElement===el;
  const normalized=n=>Math.max(-1,Math.min(1,n));
  const {sin,cos}=Math;


  // Locations are in model coordinates. Apply the camera projection to the
  // HTML buttons too, so the callouts stay attached while the parts move.
  function anchors(t) {
    switch(type) {
      case 'print': {
        const h=-.38+.488*t, a=.19+2*Math.PI*1.09*t;
        const r=.753+.094*cos(16*a-3.5*h);
        return [[r*cos(a),h+.949,r*sin(a)],[-1.07,-1,.71]];
      }
      case 'mold':return [[.863,.254-.65*smooth(t*1.25),.863],[0,1.05+.92*smooth(t*1.13),0]];
      case 'drive':return [[-.71,.4,0],[1.04,.4,0]];
      case 'rotor':return [[1.03,.21+.146*(fallback?t:impellerTravel(t)),.287],
        [0,.918+.84*(fallback?t:nutTravel(t)),0]];
      case 'coupling':return [[.647,.061+.725*(fallback?t:coverTravel(t)),0],
        [-.666,-.54-.57*(fallback?t:baseTravel(t)),.932]];
      case 'swatch':return [0,4].map(i=>{
        const a=(i-2)*(.243+.264*t);
        return [-1.22+1.55*cos(a),-.15+i*.116,.146+1.55*sin(a)];
      });
      case 'cad':return [[-.482,.53,.727],[1.26,-.77,.39]];
    }
  }
  function paint() {
    // Ease in and out without changing the speed ratio of meshing gears.
    const eased=progress+(smooth(progress)-progress)*(type==='print' ? .3 : .54);
    const t=fallback ? Math.round(eased*15)/15 : eased;
    hero.style.setProperty('--light-x',(-lx*10).toFixed(1)+'px');
    hero.style.setProperty('--light-y',(-ly*6).toFixed(1)+'px');
    stage.style.setProperty('--daylight-x',(lx*27).toFixed(1)+'%');
    stage.style.setProperty('--daylight-y',(ly*17).toFixed(1)+'%');
    button.style.setProperty('--travel',eased.toFixed(3));
    if(fallback && lastAtlasFrame===t) return;
    lastAtlasFrame=t;
    // Start and finish at the poster's camera angle so a slow GPU does
    // not make the part jump when the live scene replaces the still.
    const u=fallback?0:x, v=fallback?0:y;
    const settle=fallback?0:sin(Math.PI*intro);
    const yaw=spin+.235*u-.105*settle+.16*t, pitch=tilt-.084*v, bank=roll+.04*u;
    const z=zoom-.008*settle;
    draw(t,yaw,pitch,bank,z);
    anchors(t).forEach(([a,b,c],i)=>{
      const X=a*cos(yaw)-c*sin(yaw), d=a*sin(yaw)+c*cos(yaw);
      const Y=b*cos(pitch)-d*sin(pitch), Z=b*sin(pitch)+d*cos(pitch);
      const f=z/(1-Z*.035);
      const left=.5+.375*(X*cos(bank)-Y*sin(bank))*f;
      hitY[i]=.5-.5*(X*sin(bank)+Y*cos(bank)+lift)*f;
      const dx=(width*left).toFixed(2), dy=(height*hitY[i]).toFixed(2);
      pins[i].style.transform='translate3d('+dx+'px,'+dy+'px,0) translate(-50%,-50%)';
    });
    stage.style.setProperty('--shadow-offset',(-u*5).toFixed(2)+'%');
    stage.style.setProperty('--shadow-width',1+t*.1);
  }

  function tick(now) {
    frame=0;
    if (!visible || document.hidden || detail!==-1) { previous=0; return; }
    const dt=previous?Math.min(64,Math.max(0,now-previous)):16;
    previous=now;
    const damp=1-Math.exp(-dt/115);
    const goal=(pinned || hover)?1:0;
    x+=(tx-x)*damp; y+=(ty-y)*damp;
    lx+=(lightX-lx)*damp; ly+=(lightY-ly)*damp;
    intro*=Math.exp(-dt/200);
    const travel=dt/(goal?duration:Math.min(790,duration));
    const manual=gesture?.dragging;
    if (reduced.matches) progress=goal;
    else if(manual) progress=gesture.progress;
    else if (goal) progress=Math.min(1,progress+travel);
    else progress=Math.max(0,progress-travel);
    if (Math.abs(goal-progress)<.001) progress=goal;
    paint();
    if(Math.max(Math.abs(tx-x),Math.abs(ty-y),Math.abs(lightX-lx),
      Math.abs(lightY-ly),manual?0:Math.abs(goal-progress),intro)>.001) wake();
    else previous=0;
  }
  function wake() {
    if(draw && !frame && visible && !document.hidden && detail===-1) frame=requestAnimationFrame(tick);
  }
  function resize() {
    if(!draw) return;
    const bounds=stage.getBoundingClientRect();
    if(!bounds.width || !bounds.height) return;
    width=bounds.width; height=bounds.height;
    const dpr=Math.min(2,window.devicePixelRatio||1,1152/width);
    const nextWidth=Math.round(width*dpr),nextHeight=Math.round(height*dpr);
    if(canvas.width!==nextWidth || canvas.height!==nextHeight){
      canvas.width=nextWidth; canvas.height=nextHeight;
    }
    lastAtlasFrame=-1;
    paint();
  }
  function showDetail(index) {
    if(index===detail) return;
    detail=index;
    pins.forEach((pin,i)=>{
      pin.setAttribute('aria-expanded',String(index===i));
      notes[i].hidden=index!==i;
      if(index===i) notes[i].classList.toggle('above',hitY[i]>.5);
    });
    if(index===-1) wake();
  }
  function pin(on) {
    showDetail(-1);
    pinned=on;
    hover=false;
    button.dataset.state=on?'open':'closed';
    label.textContent=on?button.dataset.close:button.dataset.open;
    wake();
  }
  function reset() {
    hover=false;
    tx=ty=lightX=lightY=0;
    if(reduced.matches) x=y=lx=ly=intro=0;
    wake();
  }
  pins.forEach((pin,i)=>{
    pin.setAttribute('aria-describedby',notes[i].id);
    pin.addEventListener('focus',()=>{
      if(keyboardFocus(pin))showDetail(i);
    });
    pin.addEventListener('blur',()=>{
      if(detail===i){held=-1;showDetail(-1);}
    });
    pin.addEventListener('click',()=>{
      held=held===i?-1:i;
      showDetail(held);
    });
  });
  // A horizontal swipe scrubs one cycle. A tap still plays it, and the
  // browser keeps control of vertical scrolling, pinch and edge gestures.
  stage.addEventListener('pointerdown',e=>{
    suppressClick=false;
    if(!draw || !e.isPrimary || e.pointerType==='mouse' || reduced.matches ||
      e.target.closest('button') || e.clientX<22 || innerWidth-e.clientX<22) return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,progress,start:progress};
  },{passive:true});
  function scrub(e) {
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(!gesture.dragging) {
      if(Math.max(Math.abs(dx),Math.abs(dy))<10) return;
      if(Math.abs(dy)*1.25>=Math.abs(dx)){ gesture=null; suppressClick=true; return; }
      gesture.dragging=true;
      stage.classList.add('is-scrubbing');
      held=-1; showDetail(-1);
    }
    const distance=dx/Math.max(132,width*.6);
    gesture.progress=clamp(gesture.start+distance);
    lightX=tx=normalized(distance);
    lightY=ty=normalized(2*(e.clientY-gesture.y)/height);
    wake();
  }
  function release(e) {
    if(!gesture || e.pointerId!==gesture.id) return;
    const drag=gesture;
    gesture=null;
    if(!drag.dragging) return;
    stage.classList.remove('is-scrubbing');
    suppressClick=true;
    reset();
    if(e.type==='pointerup') {
      progress=drag.progress;
      pin(progress>=.5);
    }
  }
  stage.addEventListener('pointerup',release);
  stage.addEventListener('pointercancel',release);
  hero.addEventListener('pointermove',e=>{
    if(gesture && e.pointerId===gesture.id) { scrub(e); return; }
    if(e.pointerType==='touch' || held!==-1 || !visible) return;
    const target=pins.indexOf(e.target.closest('.df-part'));
    if(target!==-1) { showDetail(target); return; }
    if(pins.some(keyboardFocus)) return;
    showDetail(-1);
    if(reduced.matches || !draw) return;
    const b=hero.getBoundingClientRect(),s=stage.getBoundingClientRect();
    if(!width || !height || !b.width || !b.height) return;
    lightX=normalized(2*(e.clientX-b.left)/b.width-1);
    lightY=normalized(2*(e.clientY-b.top)/b.height-1);
    const inside=stage.contains(e.target) && !button.contains(e.target);
    tx=inside?normalized(2*(e.clientX-s.left)/width-1):lightX*.35;
    ty=inside?normalized(2*(e.clientY-s.top)/height-1):lightY*.35;
    hover=inside && !pinned;
    wake();
  },{passive:true});
  function leave() {
    if(held===-1 && !pins.some(keyboardFocus)) showDetail(-1);
    reset();
  }
  hero.addEventListener('pointerleave',leave);
  hero.addEventListener('pointercancel',leave);
  stage.addEventListener('click',e=>{
    if(suppressClick && e.detail && e.target===stage){suppressClick=false; return;}
    if(e.target.closest('.df-part')) return;
    held=-1;
    if(detail!==-1 && !button.contains(e.target)) showDetail(-1);
    else pin(!pinned);
  });
  document.addEventListener('pointerdown',e=>{
    if(!stage.contains(e.target)){ held=-1; showDetail(-1); }
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    held=-1;
    if(detail!==-1) showDetail(-1);
    else pin(false);
  });
  if(reduced.addEventListener) reduced.addEventListener('change',reset);
  else reduced.addListener(reset);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize',resize);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible) wake();
    else { previous=0; leave(); }
  }).observe(stage);
  document.addEventListener('visibilitychange',()=>{
    previous=0;
    if(!document.hidden) wake();
    else {
      gesture=null;
      stage.classList.remove('is-scrubbing');
      leave();
    }
  });
  function present() {
    resize();
    button.hidden=false;
    pins.forEach(pin=>pin.hidden=false);
    stage.classList.add('is-live');
    wake();
  }

  // The fallback only loads when WebGL is unavailable or its context is lost.
  // The sixteen original views keep their baked poses and matching pin positions.
  function useFrames() {
    if(fallback) return;
    fallback=true;
    cancelAnimationFrame(frame);
    frame=previous=x=y=tx=ty=lx=ly=lightX=lightY=intro=0;
    draw=null;
    held=-1;
    showDetail(-1);
    stage.classList.remove('is-live');
    button.hidden=true;
    pins.forEach(pin=>pin.hidden=true);
    const atlas=new Image();
    atlas.decoding='async';
    atlas.onload=()=>{
      canvas.style.backgroundImage='url("'+atlas.src+'")';
      draw=t=>{
        const index=Math.round(t*15);
        canvas.style.backgroundPosition=(index%4)*100/3+'% '+Math.floor(index/4)*100/3+'%';
      };
      present();
    };
    atlas.src=stage.querySelector('img').src.replace('/part-', '/atlas-');
  }

  canvas.addEventListener('webglcontextlost',useFrames,{once:true});
  // Keep the small HTML poster visible while the first paint completes.
  // A restored tab that starts far below the hero does not need a GL context.
  function initialize(){
    if(fallback || draw) return;
    try { draw=createScene(); } catch { draw=null; }
    if(draw) present();
    else useFrames();
  }
  if('IntersectionObserver' in window) {
    const near=new IntersectionObserver(entries=>{
      if(entries[0].isIntersecting) {
        near.disconnect();
        requestAnimationFrame(initialize);
      }
    },{rootMargin:'240px'});
    near.observe(stage);
  } else requestAnimationFrame(initialize);
})();
