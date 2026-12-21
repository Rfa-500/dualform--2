// Haitian Mars • injection molding press. Floor at y=0, the operator faces +z.
function buildPress(g) {
  const {box,cyl,quad,tube,label,group}=g;
  const m=(c,k=.22,r=.4,a=1)=>[c,k,r,a];
  const blue=m('#164aaf',.27,.31),edge=m('#0b3483',.3,.27),pale=m('#efeff1',.16,.33),
    ice=m('#d8dee4',.21,.28), base=m('#3e444c',.52,.36), gray=m('#515760',.42,.41),
    gun=m('#282e36',.53,.29), black=m('#14191f',.42,.27), rim=m('#24282b',.12,.52),
    gap=m('#090e14',.04,.58), zinc=m('#8b959f',.74,.33), chrome=m('#bcc9d4',.9,.18),
    red=m('#ec1425',.05,.3), yellow=m('#ffca08',.04,.34), amber=m('#f69814',.16,.29);
  const slab=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,0);
  const rod=(x,y,z,r,l,c,n=20,r2=r)=>cyl(x,y,z,r,l,'x',c,n,r2);
  const post=(x,y,z,r,l,c,n=20,r2=r)=>cyl(x,y,z,r,l,'y',c,n,r2);
  const disk=(x,y,z,r,l,c,n=16)=>cyl(x,y,z,r,l,'z',c,n);
  function screw(x,y,z,r=.019,c=zinc) {
    disk(x,y,z,r,.012,c,8);
    disk(x,y,z+.007,r*.5,.004,gap,6);
  }
  function boltPanel(x,y,z,w,h,r=.016) {
    for(const dx of [-1,1])for(const dy of [-1,1]) screw(x+dx*(w*.5-.068),y+dy*(h*.5-.065),z,r,gun);
  }
  // Chamfered folded sheet-metal covers, convex outline extruded along z.
  function panel(points,back,front,c) {
    const ctr=points.reduce(([sx,sy],[x,y])=>[sx+x/points.length,sy+y/points.length],[0,0]);
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length],u=[...a,front],v=[...b,front],p=[...a,back],q=[...b,back];
      quad(u,p,q,v,c);
      const t=[...ctr,front],s=[...ctr,back];
      quad(t,u,v,t,c);
      quad(s,q,p,s,c);
    }
  }
  function warning(x,y,z,r=.107) {
    function triangle(s,d,c) {
      const a=[x,y+s,z+d],b=[x-.94*s,y-.7*s,z+d],k=[x+.94*s,y-.7*s,z+d];
      quad(a,b,k,a,c);
    }
    triangle(r,0,gap);triangle(r*.81,.003,yellow);
    slab(x,y+.103*r,z+.007,r*.155,.54*r,.003,black);
    slab(x,y-.35*r,z+.007,r*.14,r*.14,.003,black);
  }
  function sticker(x,y,z,w) {
    slab(x,y,z,w,w*.88,.006,pale);
    slab(x,y+w*.36,z+.005,w,.113*w,.004,amber);
    for(const dy of [-.24,.12]) {
      warning(x-w*.319,y+w*dy,z+.008,.127*w);
      for(let i=0;i<3;i++)slab(x+w*.12,y+w*(dy+.063-i*.055),z+.008,w*(i===2?.38:.52),w*.018,.003,base);
    }
  }
  // Levelling shoes and longitudinal bed.
  for(const x of [-3.82,-1.81,.16,4.79])for(const z of [-.79,.79]) {
    post(x,.059,z,.192,.118,rim);
    post(x,.131,z,.159,.044,black,20,.129);
    post(x,.187,z,.07,.095,zinc,6);
    post(x,.26,z,.051,.158,chrome,12);
    box(x,.357,z,.34,.25,.23,gun,.024);
    if(z>0)screw(x,.331,z+.117,.046,chrome);
  }
  box(.51,.389,0,9.06,.209,1.92,gun,.024);
  box(.51,.525,0,9.04,.072,1.89,black);
  box(.52,1.238,-.146,9.04,1.497,1.584,gun,.025);
  box(.508,1.99,-.006,9.082,.09,1.911,black);
  for(const [a,b] of [[-4.004,-1.813],[.144,.9]]) {
    box((a+b)/2,1.147,.825,b-a,1.301,.287,gray,.013);
    boltPanel((a+b)/2,1.147,.973,b-a,1.301);
  }
  // Recessed parts chute under the clamp.
  box(-.84,1.526,.825,1.93,.548,.287,gray,.009);
  box(-.84,.595,.825,1.93,.192,.287,gray,.009);
  slab(-.84,.972,.654,1.51,.565,.009,gap);
  for(const x of [-1.69,.01])slab(x,.966,.825,.23,.577,.287,gray);
  quad([-1.577,.69,.97],[-.102,.69,.97],[-.102,.847,.655],[-1.577,.847,.655],base);
  boltPanel(-.84,1.147,.973,1.93,1.301);
  box(-1.548,1.893,.844,4.94,.173,.243,base,.007);
  for(let i=0;i<7;i++)screw(-3.94+i*.796,1.887,.974,.019,gun);
  disk(.431,1.896,.974,.092,.039,black);
  disk(.431,1.896,1,.074,.011,zinc);
  slab(.431,1.896,1.01,.081,.014,.006,pale);
  slab(.704,1.893,.976,.293,.114,.013,blue);
  label('CE',.704,1.894,.987,.107,.062,'#ffffff');
  for(let i=0;i<3;i++) {
    const x=1.468+i*1.345;
    box(x,1.247,.832,1.329,1.646,.317,blue,.018);
    const lx=x+(i===0?.514:-.514);
    screw(lx,1.259,.999,.033,chrome);
    warning(x, .534,1.002,.117);
  }
  sticker(4.562,1.894,1.001,.245);
  box(4.911,1.257,.85,.132,1.627,.25,edge,.015);
  slab(4.911,1.362,.982,.039,.272,.014,black);
  // Visible end vent, service hatch and rear access panels.
  box(5.047,1.246,-.01,.117,1.479,1.834,base,.022);
  slab(5.11,1.22,-.014,.024,.774,1.08,black);
  for(let i=0;i<13;i++)slab(5.142,.871+i*.058,-.015,.049,.024,1.045,gray);
  for(let i=0;i<3;i++)box(1.468+i*1.345,1.261,-.861,1.329,1.562,.211,blue,.015);
  // Clamp casting, rear glass, and longitudinal guides.
  box(-2.095,2.006,-.01,6.086,.146,1.846,gun,.021);
  box(-1.125,2.975,-.797,2.989,1.937,.095,black,.019);
  slab(-1.125,2.985,-.742,2.62,1.718,.023,base);
  for(const z of [-.729,.724]){
    box(-1.306,3.901,z,2.74,.113,.11,gun);
    box(-1.285,2.13,z,2.738,.079,.09,chrome);
    for(const y of [2.357,3.632])rod(-1.31,y,z*.77,.084,2.86,chrome,20);
  }
  // Fixed left clamping unit, blue chamfer trim and indicator stack.
  panel([[-5.49,2.365],[-5.222,2.029],[-2.552,2.029],[-2.552,3.991],[-5.49,3.991]],-.879,.813,blue);
  panel([[-5.37,2.371],[-5.119,2.028],[-2.532,2.028],[-2.532,3.993],[-5.37,3.993]],-.887,.826,pale);
  box(-2.55,3.02,.84,.058,1.953,.042,zinc,.009);
  slab(-5.501,2.923,.123,.021,.718,.894,edge);
  for(let i=0;i<12;i++)slab(-5.522,2.626+i*.053,.123,.029,.024,.847,gun);
  post(-5.063,4.037,.317,.113,.094,zinc);
  post(-5.063,4.104,.317,.095,.058,gun);
  post(-5.063,4.206,.317,.087,.16,m('#54ba64',.12,.28));
  post(-5.063,4.292,.317,.088,.014,chrome);
  // Original cover livery on the fascia.
  const ink='#102d67';
  quad([-5.197,3.69,.835],[-5.075,3.566,.835],[-4.953,3.69,.835],[-5.075,3.814,.835],ink);
  label('HT',-5.075,3.689,.84,.154,.077,'#ffffff',{weight:850});
  label('HAITIAN',-4.612,3.742,.836,.624,.142,ink,{weight:850});
  label('PLASTICS MACHINERY',-4.615,3.619,.836,.633,.058,'#646b7d',{weight:600});
  slab(-3.033,2.796,.838,.594,.106,.012,red);
  slab(-3.28,2.584,.838,.102,.239,.012,red);
  const curve=[[-3.28,2.515,.84],[-3.075,2.515,.84]];
  for(let i=1;i<=12;i++){const a=1.91*i/12;curve.push([-3.075+.336*Math.sin(a),2.179+.336*Math.cos(a),.84]);}
  tube(curve,.055,red,8);
  label('MA',-3.682,2.219,.85,.264,.152,'#cb202e',{weight:750});
  label('1600',-3.351,2.219,.85,.37,.152,ink,{weight:650});
  // Mold and moving platen. The front and back tie bars frame the mold.
  rod(-2.351,2.985,0,.292,1.223,chrome);
  rod(-2.409,2.985,0,.471,.32,gun);
  box(-.375,2.99,.003,.357,1.806,1.444,gun,.055);
  box(-.643,2.989,0,.209,1.102,1.004,zinc,.027);
  box(-.818,2.988,0,.142,.98,.905,chrome,.019);
  rod(-.896,2.969,0,.318,.079,gun);
  rod(-.942,2.969,0,.247,.049,amber);
  for(const dy of [-.416,.416])for(const dz of [-.31,.31])rod(-1.016,2.989+dy,dz,.028,.35,chrome,10);
  for(const y of [2.353,3.635]) {
    disk(-.364,y,.748,.076,.035,zinc);
    screw(-.364,y,.769,.037,chrome);
  }
  group('platen',()=>{
    box(-1.597,2.989,.001,.394,1.727,1.354,base,.056);
    box(-1.322,2.989,0,.164,1.213,1.011,chrome,.024);
    box(-1.137,2.989,0,.204,1.099,.96,gray,.018);
    box(-.996,2.989,0,.078,.98,.908,chrome,.01);
    rod(-.965,2.97,0,.306,.043,gun);
    // Orange gear still seated against the opening core.
    const resin=m('#fa5c14',.025,.33),root=m('#b5340c',.035,.42);
    rod(-.919,2.97,0,.224,.058,resin,40);
    rod(-.89,2.97,0,.184,.013,root,40);
    rod(-.877,2.97,0,.111,.044,resin,28);
    rod(-.851,2.97,0,.057,.009,gun,20);
    for(let i=0;i<16;i++) {
      const a=i*Math.PI/8;
      const v=(x,b,r)=>[x,2.97+r*Math.sin(a+b),r*Math.cos(a+b)];
      const back=-.944,front=-.885;
      const corners=x=>[v(x,-.126,.212),v(x,-.076,.269),v(x,.076,.269),v(x,.126,.212)];
      const lo=corners(back),hi=corners(front);
      quad(...hi,resin);
      for(let j=0;j<3;j++)quad(lo[j],hi[j],hi[j+1],lo[j+1],resin);
      if(i%2===0)rod(-.883,2.97+Math.sin(a)*.151,Math.cos(a)*.151,.021,.007,gun,8);
    }
    for(const y of [2.352,3.635])for(const z of [-.555,.555])rod(-1.6,y,z,.134,.463,zinc,16);
    for(const y of [2.544,3.426])screw(-1.558,y,.68,.046,zinc);
    for(const y of [2.699,3.262]){
      disk(-1.142,y,.505,.052,.07,amber,6);
      disk(-1.142,y,.549,.031,.053,gun,8);
    }
  });
  // Sliding safety screen.
  group('guard',()=>{
    for(const x of [-2.464,-.24])box(x,2.985,.897,.113,1.904,.094,black,.012);
    for(const y of [2.095,3.877]){
      box(-1.352,y,.895,2.147,.126,.097,black,.009);
      slab(-1.352,y+.04,.947,2.123,.012,.009,base);
    }
    slab(-1.35,2.983,.905,2.123,1.658,.018,m('#3b5164',.16,.12,.27));
    for(const x of [-2.459,-.242])for(const y of [2.126,3.858])screw(x,y,.947,.017,gray);
    box(-.28,2.978,1.041,.072,.656,.061,black,.014);
    for(const y of [2.696,3.257])box(-.28,y,.991,.074,.079,.118,gun,.007);
    quad([-2.393,3.761,.92],[-2.393,3.718,.92],[-.331,3.771,.92],[-.331,3.8,.92],m('#edf8ff',.1,.32,.34));
  });
  // HMI and keypad support, emergency stop and LCD interface.
  box(.058,3.005,.013,.458,1.869,1.409,black,.039);
  box(.162,3.189,.741,.566,1.117,.347,gun,.027);
  tube([[-.086,3.911,.653],[-.086,4.034,.653],[.028,4.034,.653],[.028,3.937,.653]],.022,black);
  group('console',()=>{
    box(.128,3.394,.941,.665,1.251,.149,gun,.023);
    box(.128,3.394,1.017,.646,1.234,.031,zinc,.009);
    slab(.128,3.704,1.036,.547,.472,.012,gun);
    slab(.128,3.704,1.044,.504,.426,.008,m('#bdcedd',.16,.26));
    slab(.128,3.875,1.05,.499,.068,.005,blue);
    for(let i=0;i<4;i++){
      slab(-.022,3.792-.072*i,1.05,.128,.034,.005,ice);
      slab(.101+i*.012,3.792-.072*i,1.05,.095+i*.027,.027,.005,[blue,zinc,amber,blue][i]);
      slab(.308,3.792-.072*i,1.05,.064,.03,.005,pale);
    }
    for(let i=0;i<6;i++)for(let j=0;j<8;j++){
      slab(-.114+j*.069,3.361-i*.083,1.04,.047,.056,.015,i===0?gun:(j===7?i===5?red:blue:i%2?pale:ice));
    }
    disk(-.098,2.671,.96,.112,.073,black);
    disk(-.098,2.671,1.004,.089,.021,yellow);
    disk(-.098,2.671,1.043,.061,.068,red);
  });
  // Parallel support rails, movable carriage shoes and feed hoses.
  for(const z of [-.443,.442]){
    box(3.579,2.089,z,2.517,.062,.259,zinc,.012);
    box(3.579,2.133,z,2.476,.04,.169,chrome,.007);
    for(const x of [2.448,4.683])post(x,2.162,z,.044,.024,gun,6);
  }
  for(const z of [-.53,-.355]){
    tube([[4.438,2.749,z],[4.734,2.661,z],[4.86,2.537,z],[4.899,2.312,z],[4.843,2.141,z],[4.692,2.04,z]],.071,black,12);
    post(4.694,2.08,z,.097,.073,zinc,12);
  }
  box(.421,3.103,0,.239,1.133,1.069,gun,.024);
  for(const y of [2.749,3.482])for(const z of [-.456,.456])rod(.399,y,z,.078,.342,zinc,10);
  group('drive',()=>{
    for(const x of [2.575,4.054])for(const z of [-.442,.442]) {
      box(x,2.186,z,.382,.073,.321,gun);
      box(x,2.375,z,.257,.32,.236,base);
      box(x,2.562,z,.535,.071,.364,black);
      box(x,2.619,z,.612,.059,.328,gun);
      if(z>0)for(const dx of [-.182,.182])screw(x+dx,2.568,.633,.026,zinc);
    }
    // Barrel, band heaters, tapered nozzle and pressure cylinder.
    rod(.55,3.12,0,.115,.847,chrome);
    rod(1.29,3.12,0,.198,1.723,gun);
    rod(.724,3.12,0,.367,.714,blue,24,.317);
    box(.89,3.124,.337,.769,.417,.253,blue,.027);
    box(.737,3.139,.469,.364,.172,.048,gun,.014);
    rod(1.061,3.13,.511,.048,.947,chrome,14);
    warning(1.127,3.246,.476,.093);
    for(let i=0;i<8;i++) {
      const x=1.281+i*.081;
      rod(x,3.122,0,.242,.071,i%2?zinc:chrome,20);
      box(x,3.343,0,.051,.067,.132,gun,.006);
    }
    rod(1.977,3.12,0,.323,.201,black);
    box(2.173,3.107,0,.531,.633,.584,base);
    tube([[1.37,2.949,.14],[1.37,2.641,.14],[1.418,2.609,.14],[2.315,2.609,.14],[2.335,2.706,.14]],.019,zinc);
    tube([[.749,3.423,.26],[.749,3.565,.26],[.867,3.565,.26],[.867,3.426,.26]],.026,black);
    // Granulate hopper. Dark inner walls are open at the lip.
    post(2.028,3.499,-.018,.127,.237,chrome);
    post(2.028,3.91,-.018,.173,.624,blue,48,.689);
    post(2.028,4.555,-.018,.69,.674,blue,48);
    post(2.028,4.894,-.018,.714,.061,blue,48);
    post(2.028,4.928,-.018,.66,.012,edge,48);
    post(2.028,4.938,-.018,.602,.012,gun,48);
    sticker(2.028,4.657,.686,.235);
    quad([1.977,3.717,.272],[2.079,3.717,.272],[2.101,4.007,.51],[1.955,4.007,.51],ice);
    quad([1.995,3.754,.315],[2.061,3.754,.315],[2.074,3.986,.509],[1.982,3.986,.509],edge);
    // Injection drive fairing with recessed handle, port gauges and rear cooling louvres.
    panel([[2.36,2.715],[5.312,2.715],[5.312,3.944],[5.113,4.134],[2.902,4.134],[2.36,3.597]],-.82,.753,blue);
    panel([[2.146,2.71],[4.758,2.71],[4.758,3.876],[4.616,4.006],[2.619,4.006],[2.146,3.533]],-.833,.802,black);
    panel([[2.162,2.724],[4.742,2.724],[4.742,3.859],[4.602,3.989],[2.63,3.989],[2.162,3.524]],-.844,.821,pale);
    box(3.413,3.332,.834,.631,.097,.017,black,.008);
    slab(3.415,3.34,.843,.51,.019,.013,gray);
    for(const x of [2.527,2.746]){
      disk(x,2.919,.828,.099,.034,zinc);
      disk(x,2.919,.85,.079,.017,ice);
      screw(x,2.919,.868,.034,chrome);
    }
    label('5T',4.179,3.668,.836,.32,.132,'#4a535b',{weight:660});
    disk(3.912,3.666,.835,.053,.016,'#42a760',12);
    for(let i=0;i<7;i++)disk(4.042+i*.066,3.803-.004*(i-3)**2,.831,.015,.011,blue,8);
    for(let j=0;j<9;j++)slab(5.318,2.921+j*.077,-.071,.018,.024,.928,edge);
  });
  return {guard:[-1.37,2.96,.94],platen:[-1.22,2.96,.48],console:[.13,3.39,1.05],drive:[1.29,3.12,.25],hopper:[2.03,4.47,.68]};
}
