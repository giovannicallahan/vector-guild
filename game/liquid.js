/* A liquid change from one still picture to the next. The old galaxies swirl
   and thin out while the new ones flow into shape in the same places.
   One small WebGL canvas is shared by every change. */
(function(w){
'use strict';
const vertex='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const fragment=`precision highp float;
varying vec2 v;
uniform sampler2D before,after;
uniform float k,seed;
uniform vec2 size;
uniform vec3 spots[5];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21)+seed);p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
vec2 swirl(vec2 p,float turn){
  vec2 q=p;
  for(int i=0;i<5;i++){
    vec2 d=p-spots[i].xy;
    float a=turn*exp(-dot(d,d)*3.4/(spots[i].z*spots[i].z));
    float s=sin(a),c=cos(a);
    q+=vec2(c*d.x-s*d.y,s*d.x+c*d.y)-d;
  }
  return q;
}
vec3 look(sampler2D t,vec2 p){
  vec2 u=p/size;
  vec2 e=step(vec2(0.),u)*step(u,vec2(1.));
  return texture2D(t,u).rgb*e.x*e.y; // The first row of a canvas is its top.
}
void main(){
  vec2 p=vec2(v.x,1.-v.y)*size;
  float unit=min(size.x,size.y),lively=sin(3.14159*k);
  vec2 q=p/unit*3.1;
  float a=noise(q+vec2(0.,k*1.3)),b=noise(q*1.7+vec2(5.2-k,1.3));
  // Neighbouring points flow together, so shapes stretch before they part.
  vec2 flow=(vec2(noise(q+vec2(a,b)*2.2+3.1),noise(q+vec2(b,a)*2.2+9.4))-.5)*unit*.30;
  vec3 old=look(before,swirl(p+flow*k*k,2.1*k*k));
  float r=1.-k;
  vec3 next=look(after,swirl(p-flow*r*r,-2.1*r*r));
  float m=smoothstep(-.24,.24,k*1.5-.25-(a*.62+b*.38));
  vec3 c=mix(old,next,m);
  // The two pictures overlap where the front passes, as a wet edge would.
  c+=max(old,next)*m*(1.-m)*1.5*lively;
  gl_FragColor=vec4(c,1.);
}`;
let tool=null,tries=0;
function build(){
  const canvas=w.document.createElement('canvas');
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
  if(!gl)return null;
  // Without fine fractions the picture turns blocky. The plain stand-in is better.
  const fail=()=>{gl.getExtension('WEBGL_lose_context')?.loseContext();tries=3;return null};
  if(!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision)return fail();
  const program=gl.createProgram();
  for(const [type,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);gl.attachShader(program,s);
  }
  gl.bindAttribLocation(program,0,'p');
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return fail();
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const at=name=>gl.getUniformLocation(program,name);
  const maps=[0,1].map(i=>{
    const map=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,map);
    for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    return map;
  });
  gl.uniform1i(at('before'),0);gl.uniform1i(at('after'),1);
  const uniforms={k:at('k'),seed:at('seed'),size:at('size'),spots:at('spots')};
  const black=new Uint8Array([0,0,0,255]);
  function picture(i,source){
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,maps[i]);
    if(source)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,source);
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,black);
  }
  return {canvas,gl,
    start(before,after,width,height,spots){
      canvas.width=after.width;canvas.height=after.height;gl.viewport(0,0,canvas.width,canvas.height);
      picture(0,before);picture(1,after);
      gl.uniform2f(uniforms.size,width,height);gl.uniform1f(uniforms.seed,Math.random());
      gl.uniform3fv(uniforms.spots,spots.flatMap(s=>[s.x,s.y,s.d*.62]));
    },
    after(source){picture(1,source)},
    draw(k){gl.uniform1f(uniforms.k,k);gl.drawArrays(gl.TRIANGLES,0,3)},
    rest(){picture(0);picture(1);canvas.width=canvas.height=1;canvas.remove()}
  };
}
function get(){
  if(tool?.gl.isContextLost())tool=null;
  // A busy device can refuse once and agree later.
  if(!tool&&tries<3)try{tool=build();if(!tool)tries++}catch(e){tries++}
  return tool;
}
// Free the graphics context while nobody is looking at the map.
function drop(){tool?.gl.getExtension('WEBGL_lose_context')?.loseContext();tool=null}
w.MCLiquid={get,drop,ready:()=>!!tool&&!tool.gl.isContextLost()};
})(window);
