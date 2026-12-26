/* A star plate for each destination. All light, dust and stars are baked into
   a single opaque canvas. Keep it with the other scene textures between frames. */
(function (root) {
  'use strict';
  // Galactic core (frame fractions), tilt and the colors of the reflected
  // starlight, ionized gas and older stars around the core.
  const skies = [
    [.44,.30,-.64, [27, 87,153], [131, 43, 69], [147,170,194]],
    [.39,.72, .43, [77, 56,146], [204, 83,118], [224,171,108]],
    [.38,.29, .55, [37, 73,118], [233, 65, 40], [203,116, 80]],
    [.34,.75,-.43, [25,105,126], [ 74,105,164], [153,196,177]],
    [.45,.31,-.86, [60, 65,164], [173, 57,187], [137,175,223]],
    [.47,.37, .73, [77, 57,147], [226, 97, 34], [193,158,115]],
    [.54,.53,-.36, [16,119,154], [137, 47,155], [137,195,235]],
    [.29,.58, .58, [27,116,118], [168, 80, 42], [150,182,108]],
    [.52,.31,-.71, [71, 57,117], [203, 54, 82], [225,144,118]],
    [.68,.34,-.22, [75, 65,176], [235,116, 44], [135,173,224]],
    [.54,.55, .79, [39,131,168], [215, 43,124], [232,145,164]],
    [.56,.27, .46, [22,102,192], [ 97, 61,164], [130,189,239]],
    [.49,.58,-.85, [22,113, 88], [153, 99, 38], [181,182,108]],
    [.28,.34,-.69, [69, 61,155], [232,102, 32], [221,189,145]],
    [.42,.63, .63, [23,112,164], [143, 54,126], [146,213,218]]
  ];
  function random(seed) {
    return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }

  // A seamless turbulence field. Prepare the octaves once, then read the same
  // tile at different offsets and orientations to displace the gas and dust.
  let field;
  function makeField() {
    const next=random(17232), f=new Float32Array(256*256);
    for (let size=4,a=.85;size<=256;size*=2,a*=.67) {
      const cells=new Float32Array(size*size);
      for (let i=0;i<cells.length;i++) cells[i]=a*(next()*2-1);
      const freq=size/256,mask=size-1;
      for (let y=0,p=0;y<256;y++) {
        const row=y*freq|0, j=row*size,k=((row+1)&mask)*size;
        let v=y*freq-row;v*=v*(3-2*v);
        for (let x=0;x<256;x++) {
          const i=x*freq|0,h=(i+1)&mask;
          let u=x*freq-i;u*=u*(3-2*u);
          f[p++]+=(1-v)*((1-u)*cells[j+i]+u*cells[j+h])+v*((1-u)*cells[k+i]+u*cells[k+h]);
        }
      }
    }
    return f;
  }
  function cloud(x,y) {
    const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
    const u=i&255,v=(i+1)&255,r=(j&255)<<8,s=((j+1)&255)<<8;
    return (1-b)*(field[r+u]*(1-a)+field[r+v]*a)+b*(field[s+u]*(1-a)+field[s+v]*a);
  }
  const sq=x=>x*x;
  function gas(pixels,w,h,world) {
    const [cx,cy,theta,blue,red,gold]=skies[world], c=Math.cos(theta),s=Math.sin(theta);
    const offset=world*71;
    for (let y=0,p=0;y<h;y++) {
      const dy=(y+.5)/h-cy;
      for (let x=0;x<w;x++) {
        const dx=((x+.5)/w-cx)*1.82;
        const u=c*dx+s*dy, v=-s*dx+c*dy;
        const a=cloud(112*u+offset,133*v+127), b=cloud(169*v+38,151*u+offset+18);
        const tx=225*u+16*b+offset, ty=315*v+23*a;
        const f=cloud(tx,ty), g=cloud(ty*1.8+39,tx*1.7+19), wisps=cloud(tx*3+9*g,ty*3-13*f);
        const ripple=.062*b+.029*f+.014*g+.006*wisps;
        const z=v+.055*u*u+.075*a+ripple;
        const broad=1/(1+sq(2.6*z)+sq(.97*u));
        const disk=1/(1+sq(9*z)+sq(1.72*u));
        const bulge=1/(1+sq(15*(z+.022))+sq(5*u));
        // A branching cold dust lane separates the near and far stellar arms.
        const lane=z-.057*f+.012*g-.035*a;
        const shadow=(1-.91/(1+sq(38*lane)))*(1-.66/(1+sq(60*(lane+.064-.03*b))));
        const light=shadow*Math.max(.02,1+.79*f+.52*g+.35*wisps);
        const mist=.036*broad*(1.5+a)+(.14*broad+.36*disk)*light;
        let hydrogen=disk*Math.max(0,.12+.78*b-.51*g+.17*wisps)*(.35+.65*light);
        let core=(.71*bulge+.14*disk)*light;
        let shock=0;
        if (world===2 || world===4) {
          // A fragmentary shell seen edge-on shines most at the limb.
          const d=Math.sqrt(sq(u*1.12)+sq(v))+.4*ripple;
          shock=Math.max(0,.48+.76*g-.35*a+.50*wisps)/(1+sq(84*(d-.14)));
          hydrogen+=shock;
          core*=.4;
          if (world===4) {
            // Collimated polar outflow from the pulsar at the center.
            const axis=v+.36*u;
            const jet=u-.36*v+.8*axis*axis+.035*f*axis;
            core+=.78/(1+sq(axis*16)+sq(jet*230));
          }
        }
        // Roll off the highlights as a group to keep the gas colorful, even
        // around a bright core. Leave white for stars and foreground objects.
        const r=blue[0]*mist+red[0]*hydrogen+gold[0]*core;
        const g1=blue[1]*mist+red[1]*hydrogen+gold[1]*core+shock*47;
        const b1=blue[2]*mist+red[2]*hydrogen+gold[2]*core+shock*53;
        const gain=(200+52*shock)/(148+Math.max(r,g1,b1));
        pixels[p++]=3+r*gain;
        pixels[p++]=5+g1*gain;
        pixels[p++]=11+b1*gain;
        pixels[p++]=255;
      }
    }
  }

  // Sample the broad layers every other pixel, keeping film grain and
  // diffraction patterns at native resolution.
  function plate(pixels,w,h,world) {
    let grainSeed=0x9e3779b9;
    const gw=(w>>1)+1,gh=(h>>1)+1;
    const low=new Uint8ClampedArray(gw*gh*4);
    gas(low,gw,gh,world);
    for (let y=0,p=0;y<h;y++) {
      const row=(y>>1)*gw*4,below=(y&1)*gw*4;
      for (let x=0;x<w;x++) {
        const a=row+(x>>1)*4,b=a+(x&1)*4;
        grainSeed=Math.imul(grainSeed,1664525)+1013904223|0;
        const grain=((grainSeed>>>24)-((grainSeed>>16)&255))*(.008+low[a+2]*.0004);
        pixels[p++]=grain+.25*(low[a]+low[b]+low[a+below]+low[b+below]);
        pixels[p++]=grain+.25*(low[a+1]+low[b+1]+low[a+below+1]+low[b+below+1]);
        pixels[p++]=grain+.25*(low[a+2]+low[b+2]+low[a+below+2]+low[b+below+2]);
        pixels[p++]=255;
      }
    }
  }

  const stars=[[.65,.82,1],[.77,.89,1],[.87,.94,1],[1,.97,.88],[1,.83,.62],[1,.66,.44]];
  function starlight(data,w,h,world,rand) {
    const [cx,cy,theta]=skies[world],c=Math.cos(theta),s=Math.sin(theta);
    const scale=Math.sqrt(w*h/352000);
    function star(x,y,flux,tint,flare=0) {
      const reach=Math.ceil(flare*scale);
      const radius=reach||Math.max(1,Math.ceil(.94*scale));
      const spread=1/(.22+.19*scale*scale+.026*reach);
      const x0=Math.max(0,Math.floor(x)-radius),x1=Math.min(w-1,Math.ceil(x)+radius);
      const y0=Math.max(0,Math.floor(y)-radius),y1=Math.min(h-1,Math.ceil(y)+radius);
      for (let j=y0;j<=y1;j++) {
        for (let i=x0;i<=x1;i++) {
          const dx=i-x,dy=j-y,d2=dx*dx+dy*dy;
          let value=flux*Math.exp(-d2*spread);
          if (reach) {
            const t=Math.max(0,1-d2/(reach*reach));
            const halo=1/(1+25*d2/(reach*reach));
            const spike=Math.max(0,1-Math.min(Math.abs(dx),Math.abs(dy))/(.5+.42*scale));
            value+=flux*t*t*(.16*halo+.28*spike*spike*Math.sqrt(halo));
          }
          const p=4*(j*w+i);
          data[p]+=value*tint[0];
          data[p+1]+=value*tint[1];
          data[p+2]+=value*tint[2];
        }
      }
    }
    // Unresolved stars are denser in the galactic plane. Dark dust absorbs
    // the faintest ones. A few foreground stars still shine through the gaps.
    const n=9400*Math.max(.55,scale);
    for (let i=0;i<n;i++) {
      let x=rand(),y=rand();
      if (i>n*.27) {
        const a=(rand()-.5)*2.6,b=(rand()+rand()+rand()-1.5)*.22;
        x=cx+(c*a-s*b)/1.82;y=cy+s*a+c*b;
        if (x<0||x>=1||y<0||y>=1) continue;
      }
      x*=w;y*=h;
      const glow=data[4*((y|0)*w+(x|0))+2];
      const brightness=i>n*.27?Math.min(1,glow/90):1;
      const r=rand(),flux=brightness*(15+60*r*r+160*sq(sq(r*r)));
      const tint=stars[Math.floor(rand()*rand()*stars.length)];
      star(x,y,flux,tint,r>.978?3+3*rand():0);
    }
    for (let j=0;j<9;j++) {
      star(rand()*w,rand()*h,365+rand()*320,stars[Math.floor(rand()*4)],9+rand()*9);
    }
    if (world===4) star(cx*w,cy*h,1190,stars[0],34);
  }
  function build(index,width,height) {
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d',{alpha:false});
    if (!ctx||!canvas.width||!canvas.height) return canvas;
    if (!field) field=makeField();
    const world=Number.isInteger(index)&&skies[index]?index:0,rand=random(1578+world);
    const w=canvas.width,h=canvas.height,image=ctx.createImageData(w,h);
    plate(image.data,w,h,world);
    starlight(image.data,w,h,world,rand);
    ctx.putImageData(image,0,0);
    return canvas;
  }
  root.MCDeepSpace={build};
})(window);
