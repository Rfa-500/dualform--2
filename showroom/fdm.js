// Compact enclosed FDM machine. Origin at floor center, front along +Z.
function buildFDM(g) {
  const B = (...args)=>g.box(...args);
  const C = (...args)=>g.cyl(...args);
  const Q = (...args)=>g.quad(...args);
  const line = (...args)=>g.tube(...args);
  const text = (...args)=>g.label(...args);
  const {sin,cos,PI} = Math;
  const tau = PI*2;
  const casing = ['#474c51',.46,.39], rail = ['#60666b',.51,.33], edge = ['#737b80',.51,.32];
  const graphite = ['#282d33',.18,.44], black = ['#14191d',.14,.41], rubber = ['#1d2126',.03,.66];
  const shadow = ['#090e13',.02,.60], steel = ['#b6c2ca',.89,.22], alloy = ['#8996a1',.81,.36];
  const ivory = ['#e1e6e5',.18,.3], brass = ['#d3a35b',.72,.3], copper = ['#c77242',.78,.3];
  const amber = ['#ffc355',.05,.28];
  const pin = (x,y,z,r=.023)=> {
    C(x,y,z,r,.013,'z',alloy,10);
    C(x,y,z+.008,r*.52,.009,'z',black,6);
  };

  // Rolled cabinet, panel seams and isolated feet.
  for(const x of [-1.42,1.42])for(const z of [-1.39,1.39]) {
    C(x,.048,z,.166,.096,'y',rubber,20);
    C(x,.102,z,.144,.027,'y',black,20);
  }
  B(0,.147,0,3.38,.107,3.27,black,.039);
  B(0,.255,-.018,3.431,.209,3.352,casing,.045);
  B(0,.33,-.03,3.088,.154,3.24,graphite,.02);
  B(0,.257,1.657,3.048,.258,.086,rail,.018);
  B(0,.395,1.635,3.034,.019,.026,black,.003);
  B(0,2.223,-1.605,3.39,4.04,.18,graphite,.035);
  B(0,4.104,-.008,3.429,.301,3.344,casing,.044);
  B(0,4.252,-.03,3.224,.035,3.18,black,.016);
  B(0,4.273,-.055,3.061,.014,3.01,['#303740',.5,.14],.005);
  for(const s of [-1,1]) {
    const x = s*1.61;
    B(x,2.18,-.064,.205,4.086,3.211,casing,.047);
    B(x,2.18,1.564,.218,4.132,.274,rail,.067);
    B(x,2.18,-1.57,.213,4.132,.238,casing,.052);
    B(s*1.716,2.172,-.058,.009,3.885,2.992,graphite,.002);
    B(s*1.722,2.172,-.058,.008,3.847,2.946,['#373d43',.31,.48],.002);
    B(s*1.727,2.165,1.37,.004,3.75,.015,black,0);
    B(s*1.729,2.25,1.03,.004,3.393,.016,casing,0);
    for(let j=0;j<12;j++)
      B(s*1.731,.53+j*.055,-1.042,.01,.025,.474,black,.003);
    // Embossed side insignia.
    for(const dz of [-.122,.12]) B(s*1.734,2.386,dz,.012,.54,.087,black,.003);
    Q([s*1.743,2.574,-.087],[s*1.743,2.418,-.087],[s*1.743,2.242,.085],[s*1.743,2.399,.085],black);
    B(s*1.733,2.019,.004,.01,.035,.401,black,0);
    B(x*.94,2.15,1.512,.078,3.53,.099,black,.018);
  }

  // Interior baffles, lead screws and chamber heater grille.
  B(0,1.967,-1.476,2.874,3.093,.073,black,.028);
  B(-.17,1.831,-1.429,2.086,2.626,.041,graphite,.018);
  for(let i=0;i<6;i++) B(-.9+i*.307,1.69,-1.389,.031,2.315,.04,casing,.009);
  B(0,.417,-.04,2.961,.04,2.711,rubber,.012);
  for(const s of [-1,1]) {
    const x=s*1.37;
    B(x,2.113,-1.29,.209,3.502,.39,casing,.024);
    B(x,2.028,1.118,.238,3.243,.17,black,.011);
    C(x,1.955,1.223,.045,3.08,'y',steel,18);
    C(x*.91,1.928,1.168,.027,2.94,'y',alloy,12);
    C(x,1.726,-.93,.044,2.599,'y',steel,16);
    for(const y of [.488,3.468]) {
      B(x,y,1.212,.205,.14,.208,graphite,.024);
      pin(x,y,1.324);
    }
    for(let i=0;i<34;i++) C(x,.57+.078*i,1.223,.049,.021,'y',casing,10);
    B(s*1.459,3.473,.084,.059,.18,2.664,black,.009);
    B(s*1.42,3.463,.095,.024,.065,2.48,'#f5fffa',.005);
  }
  B(-.727,2.632,-1.35,.98,.98,.172,black,.037);
  C(-.727,2.632,-1.266,.433,.074,'z',shadow,28);
  C(-.727,2.632,-1.217,.149,.035,'z',graphite,24);
  for(let i=0;i<9;i++) {
    const a=i*tau/9;
    const fan=(r,delta)=>[-.727+r*cos(a+delta),2.632+r*sin(a+delta),-1.207];
    Q(fan(.134,0),fan(.149,.59),fan(.387,.318),fan(.407,.036),casing);
  }
  for(let j=-4;j<=4;j++) B(-.727,2.632+j*.087,-1.181,.849,.023,.026,graphite,.004);
  // CoreXY rails and stops.
  for(const y of [3.127,3.373]) {
    C(0,y,.092,.067,2.925,'x',steel,20);
    C(0,y-.041,.006,.087,2.875,'x',black,14);
  }
  for(const x of [-1.341,1.341]) {
    B(x,3.239,.079,.262,.566,.53,graphite,.024);
    C(x,3.239,.355,.064,.105,'z',alloy,16);
    C(x,3.239,.411,.032,.019,'z',shadow,8);
  }
  B(0,3.511,.028,2.721,.066,.131,rubber,.011);
  B(0,3.7,-.108,3.068,.198,3.019,graphite,.014);

  g.group('head',()=>{
    const x=.59;
    B(x,3.158,.179,.636,.708,.516,black,.052);
    B(x,3.151,.407,.61,.659,.184,['#9da6ac',.22,.37],.035);
    B(x,3.106,.498,.516,.534,.041,graphite,.018);
    C(x,3.126,.538,.223,.058,'z',black,32);
    C(x,3.126,.573,.162,.018,'z',shadow,28);
    for(let j=0;j<8;j++) {
      const a=tau*j/8;
      const blade=(r,k)=>[x+r*cos(a+k),3.126+r*sin(a+k),.585];
      Q(blade(.049,0),blade(.052,.57),blade(.158,.426),blade(.16,.041),rail);
    }
    C(x,3.126,.596,.068,.025,'z',rail,16);
    C(x,3.126,.611,.052,.017,'z',graphite,16);
    for(const a of [-1,1]) for(const b of [-1,1]) pin(x+a*.238,3.158+b*.266,.52,.017);
    B(x,2.792,.146,.316,.105,.306,rail,.011);
    for(let i=0;i<4;i++) C(x,2.69+i*.04,.18,.115,.027,'y',alloy,12);
    B(x,2.636,.18,.296,.144,.246,black,.018);
    C(x,2.54,.18,.082,.066,'y',brass,6);
    C(x,2.47,.18,.016,.08,'y',brass,18,.074);
    B(x+.156,2.651,.201,.038,.095,.062,copper,.004);
    for(const s of [-1,1]) {
      B(x+s*.216,2.751,.281,.086,.18,.186,graphite,.015);
      B(x+s*.204,2.657,.278,.113,.048,.141,black,.009);
    }
    line([[x-.149,3.44,.2],[x-.156,3.626,.176],[x-.204,3.684,.13],[x-.218,3.753,.11]],.041,ivory);
    line([[x+.084,3.454,.206],[x+.117,3.571,.231],[x+.246,3.678,.157],[x+.254,3.735,.116]],.058,rubber);
  });

  // The printed part is a hollow spur gear with a stepped hub, a chamfer
  // and layer ridges around the crown. All dimensions follow the build plate.
  g.group('bed',()=>{
    B(0,1.192,.043,2.539,.197,2.53,black,.046);
    B(0,1.303,.043,2.584,.094,2.58,rail,.023);
    B(0,1.356,.043,2.6,.028,2.598,['#bd985e',.56,.42],.008);
    B(0,1.211,1.308,2.482,.15,.072,alloy,.015);
    text('Bambu Lab',-.796,1.209,1.348,.447,.078,'#253039',{weight:800});
    for(let i=0;i<3;i++) B(.951+i*.071,1.222,1.347,.039,.042,.007,black,.002);
    for(const x of [-1.35,1.35]) {
      B(x,1.239,1.173,.234,.232,.23,graphite,.014);
      C(x,1.262,1.223,.086,.327,'y',alloy,16);
      B(x,1.13,-.877,.279,.159,.252,graphite,.012);
    }
    const orange = ['#fc6516',.015,.36], lip = ['#ff8c3d',.045,.29];
    const shade = ['#bf3e0d',.015,.49], mid = ['#eb510c',.012,.37];
    const teeth=14, steps=teeth*6;
    function profile(i) {
      const k=i%6;
      const theta=(Math.floor(i/6)+[0,.135,.238,.547,.646,.787][k])*tau/teeth;
      const r=[.671,.671,.824,.824,.671,.671][k];
      const pt=(rad,y,phase=0)=>[rad*cos(theta+phase),y,.18+rad*sin(theta+phase)];
      return [pt(.238,1.37),pt(r-.035,1.37),pt(r,1.397),pt(r,2.36),pt(r-.04,2.4),pt(.565,2.4),pt(.538,2.38),pt(.538,2.31),pt(.368,2.31),pt(.368,2.382),pt(.345,2.4),pt(.258,2.4),pt(.238,2.376)];
    }
    const band=[shade,mid,orange,lip,orange,lip,shade,mid,shade,lip,orange,lip,shade];
    let prev=profile(0);
    for(let i=1;i<=steps;i++) {
      const next=profile(i);
      for(let j=0;j<prev.length;j++) {
        const k=(j+1)%prev.length;
        Q(prev[j],prev[k],next[k],next[j],band[j]);
      }
      for(let j=1;j<=11;j++) {
        const y=1.398+j*.08;
        const a=(p,h)=>[p[0]*1.002,h,.18+(p[2]-.18)*1.002];
        Q(a(prev[2],y),a(prev[2],y+.007),a(next[2],y+.007),a(next[2],y),mid);
      }
      prev=next;
    }
    for(let i=0;i<6;i++) {
      const a=tau*i/6;
      C(.452*cos(a),2.313,.18+.452*sin(a),.046,.009,'y',shade,12);
    }
  });

  // Upper frame, LCD, jog wheel, printed badges.
  B(0,3.946,1.475,3.078,.569,.442,casing,.025);
  B(0,3.974,1.688,3.001,.496,.015,rail,.006);
  B(0,3.67,1.64,3.037,.046,.082,black,.01);
  B(-.9,4.145,1.724,1.107,.361,.087,graphite,.032);
  B(-1.061,4.142,1.767,.699,.291,.024,black,.008);
  B(-1.082,4.147,1.78,.601,.216,.009,['#112932',.08,.17],.003);
  text('P1S   ·   0.20 mm',-1.082,4.185,1.79,.493,.068,'#ade8e1',{weight:600});
  B(-1.078,4.105,1.79,.49,.023,.006,rail,0);
  B(-1.141,4.105,1.798,.364,.023,.005,'#74e7ce',0);
  C(-.552,4.139,1.776,.123,.029,'z',alloy,24);
  C(-.552,4.139,1.796,.095,.019,'z',casing,24);
  C(-.552,4.139,1.809,.055,.017,'z',steel,16);
  C(-.552,4.139,1.82,.036,.013,'z',ivory,16);
  text('Bambu Lab',1.05,4.083,1.708,.579,.101,'#f8faf9',{weight:700});
  text('P1S',.886,3.964,1.708,.215,.079,'#ebeeee',{weight:650});
  B(.601,4.086,1.706,.034,.105,.011,ivory,0);
  B(.692,4.086,1.706,.034,.105,.011,ivory,0);
  Q([.619,4.131,1.713],[.674,4.088,1.713],[.674,4.055,1.713],[.619,4.098,1.713],ivory);

  // AMS cassette with four spools, curved acrylic and individual feeders.
  B(0,4.335,-.061,2.892,.122,2.274,rubber,.047);
  B(0,4.427,-.05,3.134,.158,2.537,casing,.056);
  B(0,4.818,-.161,3.08,.755,2.243,graphite,.04);
  B(0,4.817,1.061,3.021,.728,.136,black,.017);
  B(0,5.242,-.057,3.188,.114,2.614,graphite,.035);
  B(0,5.298,-.062,3.17,.025,2.612,rail,.01);
  for(const side of [-1,1]) {
    B(side*1.529,4.815,1.162,.066,.807,.142,rail,.015);
    for(let j=0;j<6;j++)B(side*1.549,4.579+.077*j,-.88,.022,.018,.49,black,.004);
  }
  const colors=['#f6f1dc','#65b765','#4280c9','#e75a3a'];
  const axleY=5.192, axleZ=-.125;
  const axs=[-1.14,-.38,.38,1.14];
  for(const [i,x] of axs.entries()) {
    const filament=[colors[i],.017,.36];
    C(x,axleY,axleZ,.89,.575,'x',filament,48);
    for(let j=-4;j<=4;j++) C(x+j*.056,axleY,axleZ,.895,.017,'x',filament,36);
    for(const side of [-1,1]) {
      const fx=x+side*.302;
      C(fx,axleY,axleZ,.973,.041,'x',rail,48);
      C(fx+side*.021,axleY,axleZ,.916,.018,'x',graphite,48);
      C(fx+side*.024,axleY,axleZ,.522,.025,'x',casing,32);
      C(fx+side*.039,axleY,axleZ,.317,.029,'x',rubber,24);
      for(let j=0;j<8;j++) {
        const a=j*PI/8+.159;
        C(fx+side*.044,axleY+.689*sin(a),axleZ+.689*cos(a),.096,.014,'x',shadow,12);
      }
    }
    B(x,4.96,1.154,.445,.4,.109,rail,.039);
    C(x,4.812,1.168,.159,.474,'y',casing,20,.132);
    C(x,5.101,1.166,.128,.114,'y',brass,18);
    C(x,5.105,1.166,.135,.05,'y',graphite,18);
    B(x,5.155,1.18,.287,.035,.255,alloy,.009);
    B(x,4.909,1.31,.121,.029,.027,filament,.007);
    B(x,4.636,1.294,.189,.025,.018,'#989fa6',.006);
    pin(x-.211,4.931,1.221,.018);
    pin(x+.211,4.931,1.221,.018);
    line([[x,5.17,1.169],[x,5.463,.976],[x,5.647,.614]],.018,filament,8);
  }
  B(0,4.833,1.351,2.986,.703,.014,['#283645',.17,.16,.36],.004);
  B(0,5.239,1.284,.437,.098,.155,rail,.025);
  B(0,5.246,1.361,.203,.056,.007,alloy,.001);
  text('AMS',1.166,5.227,1.266,.325,.089,'#edece6',{weight:800});
  const hood=(x,a)=>[x,5.307+.972*sin(a),-.047+1.289*cos(a)];
  const pane=['#415261',.14,.16,.165], rim=['#4f6070',.29,.22,.47];
  for(let i=0;i<28;i++) {
    const a=PI*i/28,b=PI*(i+1)/28;
    Q(hood(-1.52,a),hood(-1.52,b),hood(1.52,b),hood(1.52,a),pane);
    for(const side of [-1,1]){
      const x=side*1.533;
      const center=[x,5.307,-.047];
      Q(center,hood(x,a),hood(x,b),center,rim);
      Q(hood(1.51*side,a),hood(1.51*side,b),hood(1.554*side,b),hood(1.554*side,a),rail);
    }
  }
  // Front glass and latch open about the left hinge, separate from the shell.
  for(const y of [.649,3.324]) {
    C(-1.48,y,1.70,.047,.277,'y',graphite,16);
    C(-1.48,y+.132,1.70,.036,.028,'y',alloy,14);
  }
  g.group('door',()=>{
    B(0,3.583,1.693,2.973,.115,.054,rubber,.012);
    B(0,.473,1.693,2.973,.136,.054,rubber,.011);
    for (const x of [-1.444,1.444]) B(x,2.024,1.693,.079,3.062,.054,rubber,.011);
    for (const y of [.617,3.41]) {
      B(-1.345,y,1.709,.28,.091,.047,graphite,.021);
      pin(-1.239,y,1.744,.023);
    }
    Q([-1.426,.526,1.702],[1.427,.526,1.702],[1.427,3.534,1.702],[-1.426,3.534,1.702],['#293847',.27,.106,.215]);
    Q([-1.418,3.008,1.709],[-1.418,3.398,1.709],[1.124,3.534,1.709],[.58,3.534,1.709],['#c8d5dd',.17,.08,.053]);
    B(1.367,2.021,1.742,.291,.142,.08,graphite,.031);
    B(1.352,2.021,1.789,.353,.115,.038,ivory,.016);
    text('Bambu Lab',1.353,2.023,1.814,.278,.052,'#37404a',{weight:700});
  });
  return {
    pivot:[-1.48,2.024,1.7], handle:[1.35,2.02,1.814],
    head:[.59,3.126,.608], nozzle:[.59,2.43,.18],
    bed:[0,1.913,.937], ams:[.38,5.574,1.103]
  };
}
