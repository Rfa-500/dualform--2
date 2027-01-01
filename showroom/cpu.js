// The software path uses the same triangles, hinges, labels and camera as WebGL.
// Scan conversion is confined to the covered spans. No per-frame canvas readback.
function createCPU(canvas) {
  'use strict';
  const ctx = canvas.getContext('2d', {alpha:true});
  const labels = new WeakMap();
  const zero = [0,0,0,0,0,0];
  let frame, depth, pixels;
  function readAtlas(atlas) {
    if (!labels.has(atlas)) {
      const source = atlas.getContext('2d');
      labels.set(atlas, source.getImageData(0,0,atlas.width,atlas.height));
    }
    return labels.get(atlas);
  }

  return function draw(mesh, view) {
    const W = canvas.width, H = canvas.height;
    if (!W || !H) return;
    if (!frame || frame.width!==W || frame.height!==H) {
      frame = ctx.createImageData(W,H);
      depth = new Float32Array(W*H);
      pixels = new Uint32Array(frame.data.buffer);
    } else {
      frame.data.fill(0);
      depth.fill(0);
    }
    const out = frame.data, v = mesh.data;
    const sx = (W-1)/2, sy = (H-1)/2, zoom = H/view.span;
    const [tx,ty,tz] = view.target, inv = 1/view.distance, invF = inv/zoom;
    const cy=Math.cos(view.yaw), syaw=Math.sin(view.yaw);
    const cp=Math.cos(view.pitch), sp=Math.sin(view.pitch);
    for (const batch of mesh.batches) {
      const [dx=0,dy=0,dz=0,angle=0,px=0,pz=0] = view.poses?.[batch.name] || zero;
      const ca=Math.cos(angle), sa=Math.sin(angle);
      const c=cy*ca+syaw*sa, s=syaw*ca-cy*sa;
      const ax=dx+px*(1-ca)-pz*sa-tx, az=dz+pz*(1-ca)+px*sa-tz;
      const ox=cy*ax-syaw*az, oy=dy-ty, oz=syaw*ax+cy*az;
      const label=batch.pass===2, glass=batch.pass===1;
      const atlas=label && readAtlas(mesh.atlas);
      const end=(batch.start+batch.count)*14;
      // Reciprocal distance is affine in screen space and greater near the lens.
      for (let i=batch.start*14; i<end; i+=42) {
        const x0=v[i],    h0=v[i+1]+oy,  z0=v[i+2],  f0=s*x0+c*z0+oz;
        const x1=v[i+14], h1=v[i+15]+oy, z1=v[i+16], f1=s*x1+c*z1+oz;
        const x2=v[i+28], h2=v[i+29]+oy, z2=v[i+30], f2=s*x2+c*z2+oz;
        const a=1/(1-(sp*h0+cp*f0)*inv);
        const b=1/(1-(sp*h1+cp*f1)*inv);
        const d=1/(1-(sp*h2+cp*f2)*inv);
        const A=sx+zoom*a*(c*x0-s*z0+ox), B=sy-zoom*a*(cp*h0-sp*f0);
        const C=sx+zoom*b*(c*x1-s*z1+ox), D=sy-zoom*b*(cp*h1-sp*f1);
        const E=sx+zoom*d*(c*x2-s*z2+ox), F=sy-zoom*d*(cp*h2-sp*f2);
        const ux=C-A, uy=D-B, vx=E-A, vy=F-B;
        const area=ux*vy-uy*vx;
        if (Math.abs(area)<.012 || Math.max(A,C,E)<0 || Math.min(A,C,E)>=W) continue;
        // Sort just the scan edges. Interpolation still uses the original basis.
        let X=A,Y=B,Xm=C,Ym=D,Xb=E,Yb=F,tmp;
        if (Y>Ym) { tmp=X;X=Xm;Xm=tmp;tmp=Y;Y=Ym;Ym=tmp; }
        if (Ym>Yb) { tmp=Xm;Xm=Xb;Xb=tmp;tmp=Ym;Ym=Yb;Yb=tmp; }
        if (Y>Ym) { tmp=X;X=Xm;Xm=tmp;tmp=Y;Y=Ym;Ym=tmp; }
        const y0=Math.max(0,Math.ceil(Y)), y1=Math.min(H,Math.ceil(Yb));
        if (y1<=y0) continue;
        const left=(Xb-X)/(Yb-Y), up=Ym===Y?0:(Xm-X)/(Ym-Y), low=Ym===Yb?0:(Xb-Xm)/(Yb-Ym);
        const ddx=((b-a)*vy-(d-a)*uy)/area, ddy=((d-a)*ux-(b-a)*vx)/area;
        let red=0,green=0,blue=0,alpha=v[i+11], flat=0;
        let U=0,V=0,udx=0,udy=0,vdx=0,vdy=0;
        if (label) {
          const w=atlas.width, h=atlas.height;
          U=v[i+12]*a*w; V=v[i+13]*a*h;
          const r=v[i+26]*b*w-U, q=v[i+40]*d*w-U;
          const t=v[i+27]*b*h-V, j=v[i+41]*d*h-V;
          udx=(r*vy-q*uy)/area; udy=(q*ux-r*vx)/area;
          vdx=(t*vy-j*uy)/area; vdy=(j*ux-t*vx)/area;
        } else {
          // Broad skylight, a warm key and a cool strip reflected in machined edges.
          const n=s*v[i+3]+c*v[i+5];
          let nx=c*v[i+3]-s*v[i+5], ny=cp*v[i+4]-sp*n, nz=sp*v[i+4]+cp*n;
          if (nz+((B-sy)*ny-(A-sx)*nx)*invF<0) { nx=-nx;ny=-ny;nz=-nz; }
          const m=v[i+9], rough=v[i+10];
          const diffuse=.47+.24*nz+.17*ny+.39*Math.max(0,-.44*nx+.71*ny+.55*nz)
            +.075*Math.max(0,.9*nx+.16*ny+.4*nz);
          const rx=2*nx*nz, ry=2*ny*nz;
          const sky=.52+.53*Math.min(1,Math.max(0,.47+2.5*ry));
          const light=diffuse+(sky-diffuse)*m*.64;
          const band=(rx+.54-ry*.13)/(rough*.15+.075);
          const edge=(ry-.57)/(rough*.21+.07);
          const sheen=(.08+.44*m)*(1-.70*rough)*(.8/(1+band*band)+.94/(1+edge*edge))
            +.055*(1-nz)*(1-nz);
          red=255*(light*v[i+6]+sheen);
          green=255*(light*v[i+7]+sheen*1.025);
          blue=255*(light*v[i+8]+sheen*1.075);
          if (glass) alpha=Math.min(1,alpha+.19*(1-nz)*(1-nz));
          else flat=0xff000000 | Math.min(255,red+.5) | (Math.min(255,green+.5)<<8) | (Math.min(255,blue+.5)<<16);
        }
        for (let y=y0;y<y1;y++) {
          const p=X+(y-Y)*left, q=y<Ym ? X+(y-Y)*up : Xm+(y-Ym)*low;
          const start=Math.max(0,Math.ceil(Math.min(p,q)));
          const stop=Math.min(W,Math.ceil(Math.max(p,q)));
          let z=a+(start-A)*ddx+(y-B)*ddy, k=y*W+start;
          if (!glass && !label) {
            for (const kEnd=k+stop-start; k<kEnd; k++,z+=ddx) {
              if (z<=depth[k]) continue;
              depth[k]=z;
              pixels[k]=flat;
            }
            continue;
          }
          for (let x=start;x<stop;x++,z+=ddx,k++) {
            if (z+(label ? .000035 : 0)<=depth[k]) continue;
            const dst=k*4;
            if (label) {
              // Four subpixel samples preserve thin strokes on small labels.
              const u=(U+udx*(x-A)+udy*(y-B))/z;
              const t=(V+vdx*(x-A)+vdy*(y-B))/z;
              const su=Math.min(2,Math.abs((udx-u*ddx)/z)*.25);
              const st=Math.min(2,Math.abs((vdy-t*ddy)/z)*.25);
              alpha=red=green=blue=0;
              for (let sample=0;sample<4;sample++) {
                const tex=(((t+(sample&2?st:-st))|0)*atlas.width+((u+(sample&1?su:-su))|0))*4;
                const weight=atlas.data[tex+3];
                alpha+=weight; red+=weight*atlas.data[tex];
                green+=weight*atlas.data[tex+1]; blue+=weight*atlas.data[tex+2];
              }
              if (!alpha) continue;
              red/=alpha; green/=alpha; blue/=alpha; alpha/=1020;
            }
            if (!label) depth[k]=z;
            const keep=(1-alpha)*out[dst+3]/255, total=alpha+keep;
            if (!total) continue;
            out[dst]=(red*alpha+out[dst]*keep)/total;
            out[dst+1]=(green*alpha+out[dst+1]*keep)/total;
            out[dst+2]=(blue*alpha+out[dst+2]*keep)/total;
            out[dst+3]=total*255;
          }
        }
      }
    }
    // Small screen-space contact shadows where panels and recesses meet.
    const r=Math.max(2, Math.round(H*.009)), row=r*W;
    const bias=r/(zoom*view.distance), strength=.065/(bias*3);
    for (let y=r; y<H-r; y++) {
      const sky=1.055-.118*y/H;
      for (let k=y*W+r, end=k+W-2*r;k<end;k++) {
        if (!depth[k]) continue;
        const threshold=depth[k]+bias;
        const occluded=Math.max(0,depth[k-row]-threshold)+Math.max(0,depth[k-r]-threshold)
          +Math.max(0,depth[k+row]-threshold)+Math.max(0,depth[k+r]-threshold);
        const gain=sky-Math.min(.19,occluded*strength);
        const n=k*4;
        out[n]*=gain;out[n+1]*=gain;out[n+2]*=gain;
      }
    }
    ctx.putImageData(frame,0,0);
  };
}
