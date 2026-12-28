/* The Statistics atlas. Synthetic geography, never an encoding of measured data.
   Rendering is demand-driven. Navigation and player evidence belong to the host. */
(function (w) {
  'use strict';

  const rad = Math.PI / 180, tau = 2 * Math.PI;
  const {sin, cos, sqrt, abs, min, max, floor} = Math;
  const clamp = (x, a, b) => min(b, max(a, x));
  const wrap = x => x - 360 * floor((x + 180) / 360);
  const unit = (lon, lat) => [sin(lon * rad) * cos(lat * rad), sin(lat * rad), cos(lon * rad) * cos(lat * rad)];
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const basis = (lon, lat) => [unit(lon + 90, 0), unit(lon, lat + 90), unit(lon, lat)];
  const pad = i => String(i).padStart(2, '0');
  // Longitude, latitude, vegetation tint, and extent of each research district.
  const places = [
    [0,3,48,161,126,.49], [-41,50,111,172,111,.47], [32,52,197,132,85,.44],
    [104,49,96,151,177,.46], [75,0,159,165,91,.50], [146,-3,87,157,116,.49],
    [175,51,139,144,153,.48], [-114,51,129,151,100,.46], [-145,1,200,150,74,.43],
    [-73,-4,131,118,174,.49], [-43,-50,83,143,136,.47], [-117,-48,193,132,105,.49],
    [172,-53,136,154,100,.45], [97,-50,95,128,155,.51], [37,-47,157,127,174,.45]
  ].map(([lon, lat, r, g, b, extent], i) => ({
    lon, lat, tint:[r,g,b], extent, axis:unit(lon,lat), id:pad(i+1)
  }));

  // The geometry and base textures depend only on the geography above. Build
  // them once off the UI thread. Only the progress tint varies between visits.
  const W=1024, H=W/2;
  let terrain, terrainJob;

  // Keep this kernel self-contained. The local Android asset page cannot
  // import another file as a worker, so it also runs this function as a Blob.
  async function buildTerrain(places, W, H, pause) {
    const {sin, cos, sqrt, abs, min, max, floor} = Math;
    const rad=Math.PI/180, tau=2*Math.PI, clamp=(x,a,b)=>min(b,max(a,x));
    let tick=performance.now();
    const due=()=>{
      if (performance.now()-tick<6) return false;
      tick=performance.now(); return true;
    };
    // Periodic octave noise is sampled in longitude so the atlas has no cut at 180°.
    function noiseField() {
      let seed = 39118;
      const values = new Float32Array(256*256);
      for (let i=0; i<values.length; i++) {
        seed = Math.imul(1664525, seed) + 1013904223 | 0;
        values[i] = seed / 2147483648;
      }
      return function noise(x, y, cells) {
        x *= cells; y *= cells;
        const a = floor(x), b = floor(y), mask = cells-1;
        const x0 = a & mask & 255, x1 = (a+1) & mask & 255;
        const y0 = (b & mask & 255) << 8, y1 = ((b+1) & mask & 255) << 8;
        x -= a; y -= b;
        x *= x * (3 - 2*x); y *= y * (3 - 2*y);
        return (1-y) * (values[y0+x0]*(1-x) + values[y0+x1]*x)
             + y * (values[y1+x0]*(1-x) + values[y1+x1]*x);
      };
    }

    const noise = noiseField(), height = new Float32Array(W*H);
    const axes=new Float64Array(places.flatMap(place=>place.axis));
    const paint = new Uint8ClampedArray(W*H*4), country = new Uint8Array(W*H);
    for (let j=0; j<H; ++j) {
      if (pause && j%4===0 && due() && !await pause()) return null;
      const v = (j+.5)/W, lat = (.25-v)*tau, y = sin(lat), k = cos(lat);
      for (let i=0; i<W; ++i) {
        const p = i + W*j, u = (i+.5)/W, lon = (u-.5)*tau;
        const a = noise(u, v, 8), b = noise(u, v+.74, 16);
        const s = u + .021*b, t = v + .013*a;
        const c = noise(s,t,32), d = noise(s,t,64), e = noise(s,t,128);
        const f = noise(s,t,256), g = noise(s,t,512), grit = e*.48 + f*.32 + g*.2;
        // Warp borders in the tangent directions before partitioning the sphere.
        const phi = lat + (.059*c + .034*d + .026*grit)*k;
        const theta = lon + .086*b + .054*d + .024*grit;
        const cosPhi=cos(phi),xx=sin(theta)*cosPhi,yy=sin(phi),zz=cos(theta)*cosPhi;
        let near = -2, region = 0;
        for (let n=0,offset=0;n<places.length;n++,offset+=3) {
          const value=xx*axes[offset]+yy*axes[offset+1]+zz*axes[offset+2];
          if (value > near) { near = value; region = n; }
        }
        const place = places[region];
        const dist = sqrt(max(0, 2-2*near));
        const rough = a*.128 + b*.157 + c*.125 + d*.068 + grit*.09;
        const coast = place.extent - dist + rough*clamp((dist-.25)*5,0,1)*min(1,k*5);
        const polar = clamp((abs(y)-.90)*10,0,1);
        const ridge = max(0,1-abs(a*.39+b*.84+c*.45+d*.29+grit*.42)*2.1);
        const peak = ridge*ridge*clamp((coast-.024)*7,0,1);
        let r, green, blue;
        if (coast < 0) {
          const shelf = 1/(1-coast*24), light = 1 + .07*g + .04*f + .16*b + .12*d;
          r = (6 + 18*shelf*shelf)*light;
          green = (31 + 159*shelf)*light;
          blue = (69 + 146*shelf)*light;
        } else {
          country[p] = region+1;
          const level = clamp(coast*5,0,1);
          height[p] = (.004 + .0035*grit + .003*c + .002*d)*level + .020*peak;
          const rr=place.tint[0],gg=place.tint[1],bb=place.tint[2];
          const sun = .78 + .1*b + .18*c + .07*d + .38*grit + peak*.24;
          const sand = clamp(1-coast*29,0,1);
          const snow = clamp((peak-.58 + polar*.64 + .27*grit)*3,0,1);
          const stone = clamp((peak-.25)*2,0,1);
          r = rr*sun*(1-stone) + 156*stone;
          green = gg*sun*(1-stone) + 143*stone;
          blue = bb*sun*(1-stone) + 122*stone;
          r = (r*(1-sand) + 229*sand)*(1-snow) + 244*snow;
          green = (green*(1-sand) + 201*sand)*(1-snow) + 246*snow;
          blue = (blue*(1-sand) + 139*sand)*(1-snow) + 252*snow;
        }
        // The pole itself is a single vertex of sea ice.
        const ice = clamp((abs(y)-.962 + rough*k*.18)*58,0,1);
        paint[4*p] = r*(1-ice) + 181*ice;
        paint[4*p+1] = green*(1-ice) + 222*ice;
        paint[4*p+2] = blue*(1-ice) + 237*ice;
        paint[4*p+3] = coast < 0 ? 255 : 0;
      }
    }
    // Hillshade at texture resolution preserves the smaller drainage features.
    for (let j=1; j<H-1; ++j) {
      if (pause && j%16===0 && due() && !await pause()) return null;
      for (let i=0, p=j*W; i<W; ++i, ++p) {
        if (!country[p]) continue;
        const left = i ? p-1 : p+W-1, right = i===W-1 ? p-W+1 : p+1;
        const slope = height[right]-height[left]+height[p+W]-height[p-W];
        const shade = clamp(1+slope*36, .49, 1.32);
        const boundary = (country[left] && country[left] !== country[p]) ||
                         (country[p-W] && country[p-W] !== country[p]);
        for (let c=0; c<3; ++c) {
          paint[p*4+c] = boundary ? (c===2 ? 180 : 246) : paint[p*4+c]*shade;
        }
      }
    }

    // Fine ground texture repeated below the coarser height map's resolution.
    // Periodic noise avoids a visible longitude seam at the back of the world.
    const details=new Uint8Array(256*256*4);
    for (let j=0; j<256; ++j) {
      if (pause && j%16===0 && due() && !await pause()) return null;
      for (let i=0; i<256; ++i) {
        const x=i/256,y=j/256,k=4*(i+256*j);
        details[k] = 128+noise(x,y,16)*126;
        details[k+1] = 128+noise(x,y,64)*126;
        details[k+2] = 128+noise(x,y,256)*126;
        details[k+3] = 255;
      }
    }

    // Indexed angular mesh with one triangle per longitude at the poles.
    // Store only the sampled relief, never the full height field, on return.
    const nx=256, ny=128, stride=nx+1, vertices=stride*(ny+1);
    const position=new Float32Array(3*vertices), normal=new Float32Array(3*vertices);
    const uv=new Float32Array(2*vertices), index=new Uint16Array(nx*(ny-1)*6);
    let cursor=0;
    for (let j=0; j<=ny; ++j) {
      if (pause && j%8===0 && due() && !await pause()) return null;
      const ty=clamp(j*4,1,H-1), lat=(90-j/ny*180)*rad;
      for (let i=0; i<=nx; ++i) {
        const tx=i*4%W, p=tx+ty*W, left=tx ? p-1 : p+W-1;
        const radius=1+(height[p]+height[left]+height[p-W]+height[left-W])*.25;
        const lon=(i/nx*360-180)*rad, k=j*stride+i;
        position[k*3]=sin(lon)*cos(lat)*radius;
        position[k*3+1]=sin(lat)*radius;
        position[k*3+2]=cos(lon)*cos(lat)*radius;
        uv[k*2]=i/nx; uv[k*2+1]=j/ny;
        if (i===nx || j===ny) continue;
        if (j>0) { index[cursor++]=k; index[cursor++]=k+stride; index[cursor++]=k+1; }
        if (j<ny-1) { index[cursor++]=k+1; index[cursor++]=k+stride; index[cursor++]=k+stride+1; }
      }
    }
    // Area-weighted face normals. Float32 accumulation and face ordering
    // match the previous Three.js geometry, including the duplicated seam.
    for (let i=0; i<index.length; i+=3) {
      if (pause && i%12288===0 && due() && !await pause()) return null;
      const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;
      const x=position[c]-position[b], y=position[c+1]-position[b+1], z=position[c+2]-position[b+2];
      const u=position[a]-position[b], v=position[a+1]-position[b+1], t=position[a+2]-position[b+2];
      const dx=y*t-z*v, dy=z*u-x*t, dz=x*v-y*u;
      normal[a]+=dx; normal[a+1]+=dy; normal[a+2]+=dz;
      normal[b]+=dx; normal[b+1]+=dy; normal[b+2]+=dz;
      normal[c]+=dx; normal[c+1]+=dy; normal[c+2]+=dz;
    }
    for (let j=0; j<=ny; ++j) {
      if (pause && j%16===0 && due() && !await pause()) return null;
      const first=j*stride*3, last=first+nx*3;
      for (let p=first; p<=last; p+=3) {
        if (j===0 || j===ny) {
          normal[p]=normal[p+2]=0; normal[p+1]=j===0?1:-1;
        } else {
          const x=normal[p],y=normal[p+1],z=normal[p+2], scale=1/(sqrt(x*x+y*y+z*z)||1);
          normal[p]=x*scale; normal[p+1]=y*scale; normal[p+2]=z*scale;
        }
      }
      if (j===0 || j===ny) continue;
      const x=normal[first]+normal[last], y=normal[first+1]+normal[last+1], z=normal[first+2]+normal[last+2];
      const scale=1/(sqrt(x*x+y*y+z*z)||1);
      normal[first]=normal[last]=x*scale;
      normal[first+1]=normal[last+1]=y*scale;
      normal[first+2]=normal[last+2]=z*scale;
    }
    return {paint,country,details,position,normal,uv,index};
  }

  function workerMain(scope,build) {
    scope.onmessage=async ({data})=>{
      const assets=await build(...data);
      scope.postMessage(assets,Object.values(assets).map(v=>v.buffer));
    };
  }
  if (typeof WorkerGlobalScope!=='undefined' && w instanceof WorkerGlobalScope) {
    workerMain(w,buildTerrain); return;
  }
  const script=w.document?.currentScript?.src;
  const yieldUI=()=>w.scheduler?.yield?w.scheduler.yield():new Promise(r=>w.setTimeout(r,0));
  function generate(job) {
    return new Promise(resolve=>{
      let worker, url, timer;
      function finish(assets) {
        if (!job.cancel) return;
        job.cancel=null;
        if (worker) {
          worker.onmessage=worker.onerror=worker.onmessageerror=null;
          worker.terminate();
        }
        if (url) w.URL.revokeObjectURL(url);
        w.clearTimeout(timer);
        resolve(assets);
      }
      job.cancel=()=>finish(null);
      try {
        if (!w.Worker || !script) { finish(null); return; }
        // Use the already cached same-origin script on the web. On file:
        // only our own two functions are included, without user data or URLs.
        if (w.location.protocol==='file:') {
          const blob=new w.Blob(['('+workerMain+')(self,'+buildTerrain+');'],{type:'text/javascript'});
          url=w.URL.createObjectURL(blob);
        }
        worker=new w.Worker(url||script);
        worker.onmessage=event=>finish(event.data);
        worker.onerror=event=>{event.preventDefault();finish(null)};
        worker.onmessageerror=()=>finish(null);
        timer=w.setTimeout(()=>finish(null),5000);
        worker.postMessage([places,W,H]);
      } catch { finish(null); }
    }).then(assets=>{
      if (assets || job.cancelled) return assets;
      // Worker unavailable or disallowed. Keep input responsive and abort
      // cooperatively on the first available slice after leaving the atlas.
      return buildTerrain(places,W,H,async()=>{await yieldUI();return !job.cancelled});
    });
  }
  function acquireTerrain() {
    if (!terrainJob) {
      const job=terrainJob={users:0};
      job.promise=generate(job).then(result=>{
        if (terrainJob===job) { terrain=result; terrainJob=null; }
      });
    }
    terrainJob.users++;
    return terrainJob;
  }
  function releaseTerrain(job) {
    if(job&&--job.users===0&&terrainJob===job){
      terrainJob=null;job.cancelled=true;job.cancel?.();
    }
  }
  // A direct atlas link can start the worker while the remaining shell
  // scripts load. Other routes never pay this cost. Cancel an abandoned
  // request on route change, page exit or a shell that never finishes.
  let warm;
  function finishWarmup(){
    if(!warm)return;
    w.clearTimeout(warm.timeout);
    w.removeEventListener('pagehide',finishWarmup);
    w.removeEventListener('hashchange',finishWarmup);
    if(warm.context&&!warm.context.isContextLost())warm.context.getExtension('WEBGL_lose_context')?.loseContext();
    releaseTerrain(warm.job);
    warm=null;
  }
  function mapColors(countries) {
    const base=terrain.paint;
    const completed=new Uint8Array(places.length+1);
    for (const c of countries) if (c.completed) completed[+c.id]=1;
    if (!completed.includes(1)) return new Uint8Array(base.buffer);
    const data=new Uint8Array(base);
    for (let p=0; p<W*H; ++p) {
      if (!completed[terrain.country[p]]) continue;
      const i=p*4;
      data[i]=min(255,base[i]*1.1+24);
      data[i+1]=min(255,base[i+1]*1.13+23);
      data[i+2]=min(255,base[i+2]+10);
    }
    return data;
  }
  function relief(T) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(terrain.position,3));
    g.setAttribute('normal',new T.BufferAttribute(terrain.normal,3));
    g.setAttribute('uv',new T.BufferAttribute(terrain.uv,2));
    g.setIndex(new T.BufferAttribute(terrain.index,1));
    return g;
  }

  // Resizing a live WebGL surface synchronizes with the mobile compositor.
  // With the atlas's 1280 px cap, its 63% stage and 0.427 radius, the
  // overview's visible diameter including terrain is below 720 px on both
  // axes. Keep a transparent guard band. A zoom can need the full viewport.
  const mobileSide=736;
  function createContext(canvas,mobile){
    if(mobile)canvas.width=canvas.height=mobileSide;
    const settings={alpha:true,antialias:true,powerPreference:'low-power'};
    return canvas.getContext('webgl2',settings)||canvas.getContext('webgl',settings);
  }
  function viewport(x,y,radius,bw,bh) {
    const diameter=Math.ceil(radius*2.08)+4;
    if(min(x,diameter)>bw)bw=max(x,1280);
    if(min(y,diameter)>bh)bh=max(y,808);
    return {bw,bh,left:floor((bw-x)/2),top:floor((bh-y)/2)};
  }
  function webGL(T, canvas, renderer, data, mobile) {
    const context=renderer.getContext();
    const scene = new T.Scene(), eye = new T.OrthographicCamera(-1,1,1,-1,.1,8);
    const map = new T.DataTexture(data,W,H);
    map.wrapS = T.RepeatWrapping;
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.generateMipmaps = true; map.needsUpdate = true;
    const grain = new T.DataTexture(terrain.details,256,256);
    grain.wrapS=grain.wrapT=T.RepeatWrapping;
    grain.magFilter=T.LinearFilter; grain.minFilter=T.LinearMipmapLinearFilter;
    grain.generateMipmaps=true; grain.needsUpdate=true;
    const material = new T.ShaderMaterial({
      uniforms:{atlas:{value:map},grain:{value:grain}},
      vertexShader:[
        'varying vec3 outward, facet; varying vec2 coord;',
        'void main(){',
        'outward = normalMatrix*normalize(position); facet = normalMatrix*normal;',
        'coord = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);',
        '}'
      ].join('\n'),
      fragmentShader:[
        'uniform sampler2D atlas, grain; varying vec3 outward, facet; varying vec2 coord;',
        'void main(){',
        'vec4 land = texture2D(atlas,coord); vec3 n = normalize(outward);',
        'vec3 hill = normalize(mix(n,facet,.58));',
        'vec3 light = normalize(vec3(-.54,.64,.77));',
        'float elevation = dot(hill,light);',
        'float gleam = pow(max(0.,dot(n,normalize(vec3(-.29,.31,1.)))),36.)*land.a;',
        'float edge = pow(max(0.,1.-max(0.,n.z)),2.4);',
        'vec3 v = texture2D(grain,coord*vec2(24.,12.)).rgb-.5;',
        'float detail = dot(v,vec3(.13,.21,.30))*(1.-.68*land.a);',
        'vec3 color = land.rgb*(.49+.69*max(0.,elevation)+detail) + gleam*vec3(.06,.14,.18);',
        'color += vec3(.18,.55,.98)*edge + vec3(.017,.047,.11)*(1.-n.z);',
        'gl_FragColor = vec4(color,1.);',
        '}'
      ].join('\n')
    });
    const geometry = relief(T);
    scene.add(new T.Mesh(geometry,material));
    let lastX=0,lastY=0;
    return {
      context,data,
      draw({width,height,ratio,radius,axes:[,up,center]}) {
        const x = Math.round(width*ratio), y = Math.round(height*ratio);
        if(mobile){
          const {bw,bh,left,top}=viewport(x,y,radius*ratio,canvas.width,canvas.height);
          const grow=bw!==canvas.width||bh!==canvas.height;
          if(grow)renderer.setSize(bw,bh,false);
          if(grow||lastX!==x||lastY!==y){
            // Only transparent margins are outside the canvas or stage.
            // Use the original integer viewport to keep the same sampling.
            renderer.setViewport(left,bh-y-top,x,y);
            canvas.style.width=(100*bw/x)+'%';canvas.style.height=(100*bh/y)+'%';
            canvas.style.left=(-100*left/x)+'%';canvas.style.top=(-100*top/y)+'%';
            lastX=x;lastY=y;
          }
        }else if (canvas.width!==x || canvas.height!==y) renderer.setSize(x,y,false);
        eye.right = width/(2*radius); eye.left = -eye.right;
        eye.top = height/(2*radius); eye.bottom = -eye.top;
        eye.position.set(...center).multiplyScalar(4); eye.up.set(...up); eye.lookAt(0,0,0);
        eye.updateProjectionMatrix(); renderer.render(scene,eye);
      },
      dispose() {
        map.dispose(); grain.dispose(); geometry.dispose(); material.dispose(); renderer.dispose();
        if (!context.isContextLost()) renderer.forceContextLoss();
      }
    };
  }

  // Adjacent atlas and country routes mount synchronously. Pass a single
  // detached GPU surface to the next mount only within the same turn. A
  // lesson, closing the page or changed progress releases it immediately
  // after that turn. No old navigation handlers travel with the surface.
  let transfer;
  function offer(canvas,engine,key){
    canvas.remove();
    const current=transfer={canvas,engine,key};
    Promise.resolve().then(()=>{
      if(!current.taken)engine.dispose();
      if(transfer===current)transfer=null;
    });
  }
  function take(key){
    if(!transfer||transfer.key!==key||transfer.engine.context.isContextLost())return;
    const current=transfer;
    transfer=null;current.taken=true;
    return current;
  }

  // Inverse orthographic projection for WebViews without WebGL and context loss.
  // It samples the same chart as the mesh, including borders, texture and lighting.
  function software(canvas, data) {
    const g = canvas.getContext('2d');
    return {
      draw({width,height,ratio,radius,axes:[a,b,c]}, fast) {
        const scale = min(ratio, (fast?245:610)/height);
        const x = Math.round(width*scale), y = Math.round(height*scale), r = radius*scale;
        if (canvas.width!==x || canvas.height!==y) { canvas.width=x; canvas.height=y; }
        const next = g.createImageData(x,y), dest = next.data;
        for (let j=max(0,floor(y/2-r)); j<min(y,y/2+r); ++j) {
          const v = (y/2-j-.5)/r;
          for (let i=max(0,floor(x/2-r)); i<min(x,x/2+r); ++i) {
            const u = (i+.5-x/2)/r, zz = 1-u*u-v*v;
            if (zz<=0) continue;
            const z = sqrt(zz), lon = Math.atan2(u*a[0]+v*b[0]+z*c[0],u*a[2]+v*b[2]+z*c[2]);
            const lat = Math.asin(clamp(u*a[1]+v*b[1]+z*c[1],-1,1));
            const tx=(.5+lon/tau)*W-.5, ty=clamp((.25-lat/tau)*W-.5,0,H-1);
            const ix=floor(tx)&(W-1), iy=floor(ty), p=(ix+iy*W)*4;
            const q = (i+j*x)*4, light = .47+.68*max(0,-u*.54+v*.64+z*.77);
            const rim = (1-z)*(1-z);
            const right=ix===W-1?p+4-W*4:p+4, nextRow=iy===H-1?0:W*4;
            const sx=tx-floor(tx), sy=ty-iy;
            for (let channel=0; channel<3; ++channel) {
              const base=fast ? data[p+channel] :
                (1-sy)*((1-sx)*data[p+channel]+sx*data[right+channel]) +
                sy*((1-sx)*data[p+nextRow+channel]+sx*data[right+nextRow+channel]);
              dest[q+channel]=base*light+rim*(channel===0?46:channel===1?139:247);
            }
            dest[q+3] = 255;
          }
        }
        g.putImageData(next,0,0);
      },
      dispose() {}
    };
  }


  function prerequisites(c) {
    if (Array.isArray(c.prerequisites)) return c.prerequisites;
    const n=+c.id;
    if (n===15) return places.slice(0,14).map(p=>p.id);
    if (n===14) return ['10','12','13'];
    if (n===12) return ['10'];
    return n===1 ? [] : [pad(n-1)];
  }
  const state = c => c.completed ? 'Complete' : c.open ? 'Open' : 'Locked';
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className=cls;
    if (text) node.textContent=text;
    return node;
  };
  const action = (cls,text,label) => {
    const b = el('button',cls,text);
    b.type='button'; b.title=label; b.setAttribute('aria-label',label);
    return b;
  };
  // Put each country's cities in its local east/north plane, including near the poles.
  function location(place, i, count) {
    const [a,b,c] = basis(place.lon,place.lat);
    const theta = .16 + i*tau/count, r = .247 + .025*sin(2.73*i+Number(place.id));
    return c.map((v,k) => v*cos(r)+sin(r)*(a[k]*sin(theta)+b[k]*cos(theta)));
  }
  function framing(input,home) {
    if (![input?.lon,input?.lat,input?.zoom].every(Number.isFinite))
      return {lon:home.lon,lat:home.lat,zoom:1};
    return {lon:wrap(clamp(input.lon,-360,360)),lat:clamp(input.lat,-90,90),zoom:clamp(input.zoom,1,5)};
  }
  function view(width,height,camera) {
    const axes = basis(camera.lon,camera.lat);
    const radius = min(width,height)*.427*camera.zoom;
    const ratio = min(w.devicePixelRatio||1,2,1280/width);
    const project = v => [width/2 + radius*dot(v,axes[0]), height/2 - radius*dot(v,axes[1]), dot(v,axes[2])];
    return {width,height,ratio,radius,axes,project};
  }
  // Interpolate the short great-circle arc. Never join the two limbs across the far side.
  function arc(g,project,from,to,color,width,dash=[]) {
    const angle = Math.acos(clamp(dot(from,to),-1,1)), length=sin(angle);
    if (abs(length)<.0001) return;
    g.beginPath(); g.setLineDash(dash);
    let drawing=false;
    for (let j=0; j<=40; ++j) {
      const u=sin(angle*(1-j/40))/length, v=sin(angle*j/40)/length;
      const [x,y,z] = project(from.map((a,k) => a*u+to[k]*v));
      if (z<.04) { drawing=false; continue; }
      if (drawing) g.lineTo(x,y); else g.moveTo(x,y);
      drawing=true;
    }
    g.lineWidth=width; g.strokeStyle=color; g.stroke(); g.setLineDash([]);
  }

  function sky(g,{width,height,radius,project}) {
    for (let i=1; i<width*height/1350; ++i) {
      const u=(sin(i*1834.888)+1)/2, v=(sin(i*390.088)+1)/2;
      if ((u-.5)**2*width**2 + (v-.5)**2*height**2 < (radius+1)**2) continue;
      const r = i%6===0 ? 1.6 : .83;
      g.fillStyle = ['#ffd798d9','#a9dbff9f','#dcf4ff88','#b0f6ff7a'][i%4];
      g.fillRect(u*width,v*height,r,r);
    }
    g.beginPath();
    for (let lon=0; lon<360; lon+=30) {
      let draw=false;
      for (let lat=-75; lat<=75; lat+=3) {
        const [x,y,z]=project(unit(lon,lat));
        if (z<.09) { draw=false; continue; }
        if (draw) g.lineTo(x,y); else g.moveTo(x,y);
        draw=true;
      }
    }
    for (let lat=-60; lat<=60; lat+=30) {
      let draw=false;
      for (let lon=0; lon<=360; lon+=3) {
        const [x,y,z]=project(unit(lon,lat));
        if (z<.09) { draw=false; continue; }
        if (draw) g.lineTo(x,y); else g.moveTo(x,y);
        draw=true;
      }
    }
    g.strokeStyle='#ccedff34'; g.lineWidth=.68; g.stroke();
  }

  function mount(container,options) {
    const entries = options.countries.filter(c=>places[Number(c.id)-1]);
    if (!entries.length) return () => {};
    const countries = new Map(entries.map(c=>[c.id,c]));
    const region = c => places[Number(c.id)-1];
    const home = countries.get(options.selected) || entries[0];
    let chosen=home, camera=framing(options.camera,region(home));
    const root=el('div','sg-atlas'), stage=el('div','sg-stage'), skyLayer=el('canvas','sg-chart');
    const tint=entries.reduce((mask,c)=>c.completed?mask|(1<<Number(c.id)):mask,0);
    const mobile=w.matchMedia('(pointer: coarse)').matches;
    const shared=take(tint);
    let planet=shared?.canvas||warm?.canvas||el('canvas','sg-world'), engine=shared?.engine, ended=false, painting=0, flight=0;
    const reduce = w.matchMedia('(prefers-reduced-motion: reduce)');
    const disposeHooks=[];
    function listen(node,type,fn,opts) {
      node.addEventListener(type,fn,opts);
      disposeHooks.push(()=>node.removeEventListener(type,fn,opts));
    }
    stage.tabIndex=0; stage.setAttribute('role','group');
    stage.setAttribute('aria-label','Statistics globe. Arrow keys rotate, plus and minus zoom, Home restores the overview. Choose a chapter below to visit its lessons.');
    planet.setAttribute('aria-hidden','true'); skyLayer.setAttribute('aria-hidden','true');
    const g=skyLayer.getContext('2d'), controls=el('div','sg-controls');
    const select=el('select','sg-select');
    select.setAttribute('aria-label','Fly to a chapter and show its lessons');
    for (const item of entries) {
      const opt=el('option','',item.id+' · '+item.name);
      opt.value=item.id; select.append(opt);
    }
    const open=action('sg-open','Open','Chapter overview');
    const minus=action('sg-zoom','−','Zoom out');
    const plus=action('sg-zoom','+','Zoom in');
    const fit=action('sg-fit','◎','Restore globe overview');
    const legend=el('div','sg-legend'), status=el('span','sg-status');
    const hint=el('span','sg-hint');
    const key=el('details','sg-key'), summary=el('summary','','City key and direct links');
    const links=el('div','sg-links');
    key.append(summary,links);
    listen(links,'click',event=>{
      const site=event.target.closest('button');
      if (site) activate(chosen,site.dataset.stop);
    });
    status.setAttribute('aria-live','polite');
    const compass=el('span','sg-north','N'), zoomReadout=el('span','sg-scale');
    compass.setAttribute('aria-hidden','true'); zoomReadout.setAttribute('aria-hidden','true');
    stage.append(planet,skyLayer,compass,zoomReadout);
    controls.append(select,open,minus,fit,plus);
    legend.append(status,hint);
    root.append(stage,controls,legend,key);
    container.append(root);
    const pins=[];
    function addPin(c,city,point) {
      const capital=city?.id==='capital';
      const label = (capital ? 'Chapter test · ' : '') + (city || c).name;
      const badge = state(city||c);
      const pin = action('sg-pin',null,c.id+' · '+label+' · '+badge);
      const icon = el('span','sg-icon',city ? capital ? '★' : String(c.cities.indexOf(city)+1) : c.id);
      const name = el('span','sg-label',label);
      pin.hidden=true;
      pin.dataset.country=c.id;
      pin.dataset.state=badge;
      if (city) pin.dataset.city=city.id;
      pin.append(icon,name); stage.append(pin);
      pins.push({pin,point,c,city,name,label});
      listen(pin,'click',()=>activate(c,city?.id||null));
    }
    for (const c of entries) {
      const p=region(c);
      addPin(c,null,p.axis);
      const cap = typeof c.capital==='string' ? {name:c.capital} : c.capital;
      const unlocked=c.capitalOpen ?? (c.open && c.cities.every(city=>city.completed));
      if (cap) addPin(c,{completed:c.completed,open:unlocked,...cap,id:'capital'},p.axis);
      c.cities.forEach((city,i)=>addPin(c,city,location(p,i,c.cities.length)));
    }
    const routes=[];
    for (const c of entries) for (const id of prerequisites(c)) {
      if (countries.has(id)) routes.push([countries.get(id),c]);
    }
    const focus = () => {
      const n = unit(camera.lon,camera.lat);
      return entries.reduce((prev,c)=>dot(n,region(prev).axis)>=dot(n,region(c).axis)?prev:c);
    };
    const closeUp = () => camera.zoom>=2.1;
    function describe() {
      select.value=chosen.id;
      open.textContent = chosen.open||chosen.completed ? 'Open' : 'Preview';
      open.title='Chapter '+chosen.id+' · '+chosen.name+' · '+state(chosen);
      open.setAttribute('aria-label',open.textContent+' '+open.title);
      const need=prerequisites(chosen);
      const progress = chosen.cities.filter(c=>c.completed).length+'/'+chosen.cities.length+' lessons';
      const prefix=chosen.open||chosen.completed?'From ':'Needs ';
      let route = chosen.id==='15' ? prefix+'01–14' : need.length ? prefix+need.join(', ') : 'Start here';
      if (chosen.id==='13' && !need.includes('12')) route+=' · 12 for MCMC';
      const summary = state(chosen)+' · '+progress+' · '+route;
      if (status.textContent!==summary) status.textContent=summary;
      const help = closeUp() ? '★ Chapter test   1–'+chosen.cities.length+' Lessons' : 'Drag or use arrows · Zoom for lessons';
      if (hint.textContent!==help) hint.textContent=help;
      key.hidden=!closeUp();
      if (!key.hidden && key.dataset.region!==chosen.id) {
        key.dataset.region=chosen.id;
        const list=pins.filter(p=>p.c===chosen && p.city).map(({city,label})=>{
          const text=(city.id==='capital' ? '★ ' : (chosen.cities.indexOf(city)+1)+' · ')+label+' · '+state(city);
          const link=action('sg-stop',text,text);
          link.dataset.stop=city.id;
          return link;
        });
        links.replaceChildren(...list);
      }
    }

    // Each label has a fixed tap target. Lose the text before losing a point,
    // and retain the nearest country's label when other items would cover it.
    function markers(frame) {
      const {width,height,project}=frame, zoomed=closeUp(), visible=[];
      const occupied=[];
      for (const pin of pins) {
        const [x,y,z] = project(pin.point);
        const show = z>.14 && x>=23 && y>=23 && x<=width-23 && y<=height-23 &&
          (pin.city ? zoomed && pin.c===chosen : !zoomed || pin.c!==chosen);
        if (show) {
          const grade = (pin.c===chosen ? 6 : 0) + (pin.city?.id==='capital'?3:0) +
                         ((pin.city||pin.c).open?1:0) + z;
          visible.push({pin,x,y,grade});
        } else if (!pin.pin.hidden) {
          if (document.activeElement===pin.pin) stage.focus({preventScroll:true});
          pin.pin.hidden=true;
        }
      }
      visible.sort((a,b)=>b.grade-a.grade);
      const used = (x,y,w,h) => occupied.some(([a,b,c,d])=>abs(a-x)<(w+c)/2 && abs(b-y)<(h+d)/2);
      for (const item of visible) {
        const {pin:{pin,c,city},x,y}=item;
        if (used(x,y,43,43)) {
          if (document.activeElement===pin) stage.focus({preventScroll:true});
          pin.hidden=true; continue;
        }
        occupied.push([x,y,43,43]);
        pin.hidden=false; pin.classList.toggle('sg-chosen',c===chosen&&!city);
        pin.style.transform='translate('+Math.round(x-22)+'px,'+Math.round(y-22)+'px)';
      }
      g.font='650 12px "Instrument Sans", sans-serif';
      for (const {pin:{pin,label,name,c},x,y} of visible) {
        if (pin.hidden) continue;
        const tw=Math.ceil(g.measureText(label).width)+24;
        let side='';
        const gap=24;
        const widths = [
          ['below',x,y+gap+11],['above',x,y-gap-11],
          ['right',x+gap+tw/2,y],['left',x-gap-tw/2,y]
        ];
        if (c===chosen || width>555) for (const [key,a,b] of widths) {
          if (a<tw/2+6 || b<16 || a>width-tw/2-6 || b>height-16 || used(a,b,tw,24)) continue;
          side=key; occupied.push([a,b,tw,24]); break;
        }
        name.hidden=!side; name.dataset.side=side;
      }
    }

    function overlays(frame) {
      const {width,height,ratio,project}=frame;
      const x=Math.round(width*ratio), y=Math.round(height*ratio);
      if (skyLayer.width!==x || skyLayer.height!==y) { skyLayer.width=x; skyLayer.height=y; }
      g.setTransform(ratio,0,0,ratio,0,0); g.clearRect(0,0,width,height);
      sky(g,frame);
      if (closeUp()) {
        const local = pins.filter(p=>p.c===chosen&&p.city&&p.city.id!=='capital');
        for (const p of local) {
          arc(g,project,region(chosen).axis,p.point,p.city.completed?'#ffecc1':'#f6f8ffb8',1.3,p.city.completed?[]:[3,4]);
        }
      } else {
        for (const [a,b] of routes) {
          if (b.id==='15' && b!==chosen) continue;
          const featured = a===chosen || b===chosen;
          const start=region(a).axis, end=region(b).axis;
          if (dot(start,frame.axes[2])<.06 && dot(end,frame.axes[2])<.06) continue;
          if (featured) arc(g,project,start,end,'#071536a6',4.4);
          arc(g,project,start,end,featured ? '#ffecad' : '#d9ebffe3',
              featured ? 2.1 : 1.3,a.completed ? [] : [4,5]);
        }
      }
      // Completed local sites add a lit skyline and a bloom to the field.
      for (const p of pins) {
        if (!(p.city||p.c).completed || (p.city ? !closeUp() || p.c!==chosen : closeUp())) continue;
        const [x,y,z]=project(p.point);
        if (z<.14) continue;
        const light=g.createRadialGradient(x,y,0,x,y,39);
        light.addColorStop(0,'#ffe8a0fe'); light.addColorStop(.52,'#ffcd6c7e'); light.addColorStop(1,'#ffb85b00');
        g.fillStyle=light; g.fillRect(x-39,y-39,78,78);
        g.fillStyle='#ffedbe';
        for (let i=0; i<13; ++i) {
          const t=i*2.4, r=19+(i*7%13);
          g.fillRect(x+r*cos(t),y+r*sin(t),1.7,1.7);
        }
        if (p.city) for (let i=0; i<5; ++i) {
          const h=7+[4,9,15,7,4][i], left=x-9+i*4;
          g.fillStyle='#513835'; g.fillRect(left,y-h,4,h);
          g.fillStyle='#ffe1a1'; g.fillRect(left,y-h,3,h-2);
        }
      }
      markers(frame);
    }


    const pointers=new Map();
    let pinch=0, pending=false, suppressTap=false;
    function draw() {
      painting=0;
      if (ended || !engine || !stage.clientWidth || !stage.clientHeight) return;
      const frame=view(stage.clientWidth,stage.clientHeight,camera);
      const label=camera.zoom.toFixed(1)+'×';
      if (zoomReadout.textContent!==label) zoomReadout.textContent=label;
      stage.style.setProperty('--sg-radius',frame.radius+'px');
      minus.disabled=camera.zoom<=1;
      plus.disabled=camera.zoom>=5;
      engine.draw(frame,flight!==0 || pointers.size>0); overlays(frame);
    }
    function paint() {
      if (!ended && !painting) painting=w.requestAnimationFrame(draw);
    }
    function stopFlight() {
      if (flight) w.cancelAnimationFrame(flight);
      flight=0;
    }
    function save() {
      if (!ended) options.onCamera?.({...camera});
    }
    function settle() {
      chosen=focus(); describe(); save(); paint();
    }
    function fly(c,zoom) {
      const p=region(c), start=camera, end={lon:p.lon,lat:p.lat,zoom};
      stopFlight();
      chosen=c; describe();
      if (reduce.matches) { camera=end; settle(); return; }
      const begin=w.performance.now(), dl=wrap(end.lon-start.lon);
      function step(t) {
        if (ended) return;
        const u=clamp((t-begin)/440,0,1), f=u*u*(3-2*u);
        if (u===1 || reduce.matches) { flight=0; camera=end; settle(); return; }
        camera={lon:wrap(start.lon+f*dl),lat:start.lat+(end.lat-start.lat)*f,
          zoom:start.zoom+(end.zoom-start.zoom)*f};
        flight=w.requestAnimationFrame(step); paint();
      }
      flight=w.requestAnimationFrame(step);
    }
    function activate(c,cityId) {
      if (ended || pending) return;
      stopFlight(); save();
      options.onSelect?.(c.id,cityId);
    }
    const zoomBy = by => { stopFlight(); camera.zoom=clamp(camera.zoom+by,1,5); settle(); };
    listen(open,'click',()=>activate(chosen,null));
    listen(select,'change',()=>fly(countries.get(select.value),3.35));
    listen(plus,'click',()=>zoomBy(.75));
    listen(minus,'click',()=>zoomBy(-.75));
    listen(fit,'click',()=>fly(chosen,1));
    listen(stage,'keydown',ev=>{
      if (ev.metaKey||ev.ctrlKey||ev.altKey) return;
      const step=14/camera.zoom;
      switch (ev.key) {
        case 'ArrowLeft': camera.lon=wrap(camera.lon-step); break;
        case 'ArrowRight': camera.lon=wrap(camera.lon+step); break;
        case 'ArrowUp': camera.lat=min(90,camera.lat+step); break;
        case 'ArrowDown': camera.lat=max(-90,camera.lat-step); break;
        case '=': case '+': ev.preventDefault(); zoomBy(.75); return;
        case '-': ev.preventDefault(); zoomBy(-.75); return;
        case 'Home': ev.preventDefault(); fly(home,1); return;
        default: return;
      }
      ev.preventDefault(); stopFlight(); settle();
    });
    listen(stage,'wheel', ev=>{
      if (ev.ctrlKey||ev.metaKey || !stage.contains(document.activeElement)) return;
      const newZoom=clamp(camera.zoom-(ev.deltaMode===0 ? .004 : .16)*ev.deltaY,1,5);
      if (newZoom===camera.zoom) return;
      ev.preventDefault(); zoomBy(newZoom-camera.zoom);
    },{passive:false});

    const gap=()=>{
      const [a,b]=Array.from(pointers.values());
      return Math.hypot(a.x-b.x,a.y-b.y);
    };
    listen(stage,'pointerdown',ev=>{
      if (ev.button!==0 || pointers.size===2) return;
      if (!pointers.size) { pending=false; suppressTap=false; }
      stopFlight();
      pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
      if (pointers.size===2) { pending=true; pinch=gap(); }
      const pin=ev.target.closest('button');
      if (!pin) stage.focus({preventScroll:true});
      (pin||stage).setPointerCapture?.(ev.pointerId);
    });
    listen(stage,'pointermove',ev=>{
      const prev=pointers.get(ev.pointerId);
      if (!prev) return;
      const dx=ev.clientX-prev.x, dy=ev.clientY-prev.y;
      if (!pending && dx*dx+dy*dy<25) return;
      pending=true; prev.x=ev.clientX; prev.y=ev.clientY;
      if (pointers.size===2) {
        const distance=gap();
        if (pinch>0) camera.zoom=clamp(camera.zoom*distance/pinch,1,5);
        pinch=distance;
      } else {
        const scale=133/(max(1,min(stage.clientWidth,stage.clientHeight))*camera.zoom);
        camera.lon=wrap(camera.lon-dx*scale); camera.lat=clamp(camera.lat+dy*scale,-90,90);
      }
      chosen=focus(); paint();
    });
    function release(ev) {
      if (!pointers.delete(ev.pointerId) || pointers.size) return;
      // Click synthesis follows pointerup. Ignore the synthesized click after a drag.
      suppressTap=pending;
      if (pending) settle();
      pending=false;
    }
    listen(stage,'click',ev=>{
      if (suppressTap && ev.detail>0) {
        ev.preventDefault(); ev.stopPropagation(); suppressTap=false;
      }
    },true);
    for (const event of ['pointercancel','lostpointercapture','pointerup']) listen(stage,event,release);

    const resize = w.ResizeObserver && new ResizeObserver(paint);
    if (resize) resize.observe(stage); else listen(w,'resize',paint);
    let loading,preparing;
    if(!shared&&warm?.context){preparing={context:warm.context};warm.context=null}
    function releasePreparation(){
      if(!preparing)return;
      const {renderer,context}=preparing;
      preparing=null;
      renderer?.dispose();
      if(!context.isContextLost())context.getExtension('WEBGL_lose_context')?.loseContext();
    }
    const fallback=() => {
      if (ended) return;
      planet.removeEventListener('webglcontextlost',lost);
      const replacement=el('canvas','sg-world');
      replacement.setAttribute('aria-hidden','true');
      planet.replaceWith(replacement); planet=replacement;
      const data=engine?.data||mapColors(entries);
      engine?.dispose(); engine=software(planet,data);
      root.dataset.renderer='canvas'; paint();
    };
    function lost(event){event.preventDefault();fallback()}
    function show(){
      planet.addEventListener('webglcontextlost',lost);
      root.dataset.renderer='webgl'; paint();
    }
    const dataReady = async () => {
      if (ended) return;
      const three=w.THREE ? Promise.resolve(w.THREE) : w.MCModels?.needThree?.();
      three?.catch(()=>{});
      if(!terrain)loading=acquireTerrain();
      finishWarmup();
      if(loading){
        await loading.promise;
        loading=null;
        if(ended)return;
      }
      try{
        const T=await three;
        if(ended)return;
        const context=T&&(preparing?.context||createContext(planet,mobile));
        if(!context||context.isContextLost()){releasePreparation();fallback();return}
        preparing={context};
        preparing.renderer=new T.WebGLRenderer({canvas:planet,context,alpha:true,antialias:true});
        engine=webGL(T,planet,preparing.renderer,mapColors(entries),mobile);
        preparing=null;show();
      }catch{releasePreparation();fallback()}
    };
    chosen=focus(); describe();
    if(shared)show();
    else dataReady();
    return function dispose() {
      if (ended) return;
      ended=true; stopFlight();
      if (painting) w.cancelAnimationFrame(painting);
      releaseTerrain(loading);
      releasePreparation();
      resize?.disconnect(); pointers.clear();
      planet.removeEventListener('webglcontextlost',lost);
      disposeHooks.forEach(fn=>fn());
      if(engine?.context&&!document.hidden&&!engine.context.isContextLost())offer(planet,engine,tint);
      else engine?.dispose();
      engine=null;
      root.remove();
    };
  }
  if(w.document?.readyState==='loading'&&/^#(statistics$|country\/\d\d$)/.test(w.location.hash)){
    warm={job:acquireTerrain(),timeout:w.setTimeout(finishWarmup,5000)};
    w.addEventListener('pagehide',finishWarmup);
    w.addEventListener('hashchange',finishWarmup);
    w.MCModels?.needThree?.()?.catch(()=>{});
    if(w.location.protocol==='file:'&&w.matchMedia('(pointer: coarse)').matches){
      warm.canvas=el('canvas','sg-world');
      try{warm.context=createContext(warm.canvas,true)}catch{}
    }
  }
  w.StatisticsGlobe={mount};
})(typeof window==='undefined'?self:window);

