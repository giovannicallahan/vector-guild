/* Great-circle oracle in double precision. Derived from rotation geometry, not
   from game/genesis/core. Axes: +Y north, +Z longitude 0, +X 90 degrees east. */
'use strict';
const R=480,CIRCUMFERENCE=2*Math.PI*R,DEG=Math.PI/180;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>Math.hypot(a[0],a[1],a[2]);
const unit=a=>mul(a,1/norm(a));

/* Two unrelated angle formulas. acos(dot) is not used: it loses all precision near 0 and pi. */
const angle=(a,b)=>Math.atan2(norm(cross(a,b)),dot(a,b));
function haversine(a,b){
  const p=latLon(a),q=latLon(b),s=x=>Math.sin(x/2)**2;
  const k=s((q.lat-p.lat)*DEG)+Math.cos(p.lat*DEG)*Math.cos(q.lat*DEG)*s((q.lon-p.lon)*DEG);
  return 2*Math.atan2(Math.sqrt(k),Math.sqrt(Math.max(0,1-k)));
}
/* Latitude from atan2, so it stays accurate at a pole where asin does not. Longitude at an
   exact pole is a display convention and carries no information. */
function latLon(n){return {lat:Math.atan2(n[1],Math.hypot(n[0],n[2]))/DEG,lon:Math.atan2(n[0],n[2])/DEG}}
function fromLatLon(lat,lon){const a=lat*DEG,o=lon*DEG;return [Math.sin(o)*Math.cos(a),Math.sin(a),Math.cos(o)*Math.cos(a)]}
const east=n=>unit(cross([0,1,0],n));           // undefined at a pole
const north=n=>cross(n,east(n));
/* Compass bearing, clockwise from north, for test start points away from the poles. */
const headingFor=(n,bearing)=>add(mul(north(n),Math.cos(bearing*DEG)),mul(east(n),Math.sin(bearing*DEG)));

/* Closed form A: position and transported heading after arc length s. */
function along(start,s,radius=R){
  const a=s/radius,c=Math.cos(a),k=Math.sin(a);
  return {n:add(mul(start.n,c),mul(start.h,k)),h:add(mul(start.h,c),mul(start.n,-k))};
}
/* Closed form B: Rodrigues rotation about the fixed axis n x h. */
function rotate(v,axis,a){
  const c=Math.cos(a),s=Math.sin(a);
  return add(add(mul(v,c),mul(cross(axis,v),s)),mul(axis,dot(axis,v)*(1-c)));
}
function rotated(start,s,radius=R){
  const axis=unit(cross(start.n,start.h));
  return {n:rotate(start.n,axis,s/radius),h:rotate(start.h,axis,s/radius)};
}
/* Minimal rotation carrying a to b, applied to a tangent v. This is parallel transport along
   the connecting great circle. */
function transport(a,b,v){
  const axis=cross(a,b),s=norm(axis);
  return s<1e-15?v.slice():rotate(v,mul(axis,1/s),Math.atan2(s,dot(a,b)));
}
/* Signed turn about n. Positive is to the right (clockwise seen from above). */
const turned=(p,a)=>({n:p.n,h:rotate(p.h,p.n,-a)});

const routes={
  equatorial:{n:[0,0,1],h:[1,0,0],about:'from lat 0 lon 0 heading east; crosses the 180 degree seam at half a lap'},
  equatorialReverse:{n:[0,0,1],h:[-1,0,0],about:'same circle heading west'},
  polar:{n:[0,0,1],h:[0,1,0],about:'north over the exact north pole at 1/4 lap, down lon 180, exact south pole at 3/4 lap'},
  polarReverse:{n:[0,0,1],h:[0,-1,0],about:'south pole first'},
  inclined:{n:[0,0,1],h:unit([1,1,0]),about:'45 degree inclination, crosses every longitude'},
  poleStart:{n:[0,1,0],h:[1,0,0],about:'starts exactly on the north pole, heading toward 90 degrees east'},
  seamEast:{n:fromLatLon(19,179.95),h:headingFor(fromLatLon(19,179.95),90),about:'CX-01 anchor E, crosses +180 to -180 within a metre'},
  seamWest:{n:fromLatLon(19,-179.95),h:headingFor(fromLatLon(19,-179.95),270),about:'CX-01 anchor W, crosses -180 to +180'},
  greenwich:{n:fromLatLon(-23,.05),h:headingFor(fromLatLon(-23,.05),262),about:'crosses longitude 0 westward off any symmetry axis'},
  nearPole:{n:fromLatLon(12,33),h:headingFor(fromLatLon(12,33),.35),about:'passes close to both poles without touching them'}
};
/* Independent expectation at every eighth of a lap. */
function checkpoints(route,laps=1){
  return Array.from({length:8*laps+1},(_,i)=>{
    const s=i*CIRCUMFERENCE/8,p=along(route,s);
    return {eighth:i,s,n:p.n,h:p.h,...latLon(p.n)};
  });
}
module.exports={R,CIRCUMFERENCE,DEG,add,mul,dot,cross,norm,unit,angle,haversine,latLon,fromLatLon,east,north,headingFor,along,rotate,rotated,transport,turned,routes,checkpoints};
