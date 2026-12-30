import { writeFileSync } from 'node:fs';

const add = (a,b) => a.map((v,i) => v+b[i]);
const sub = (a,b) => a.map((v,i) => v-b[i]);
const mul = (a,k) => a.map(v => v*k);
const dot = (a,b) => a.reduce((s,v,i) => s+v*b[i],0);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a => mul(a,1/Math.hypot(...a));
function rotate([x,y,z]) {
  let a=.62, b=-.35, c=-.23;
  [y,z]=[y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)];
  [x,z]=[x*Math.cos(b)+z*Math.sin(b),-x*Math.sin(b)+z*Math.cos(b)];
  return [x*Math.cos(c)-y*Math.sin(c),x*Math.sin(c)+y*Math.cos(c),z];
}
function center(t) {
  const r=1.12+.48*Math.cos(3*t);
  return [r*Math.cos(2*t),r*Math.sin(2*t),.58*Math.sin(3*t)];
}
function surface(t,v) {
  const c=center(t), tangent=unit(sub(center(t+.001),center(t-.001)));
  const n=unit(cross(tangent,[0,0,1])), b=unit(cross(tangent,n));
  const normal=add(mul(n,Math.cos(v)),mul(b,Math.sin(v)));
  return { p:rotate(add(c,mul(normal,.27))), n:rotate(normal) };
}
const N=420, M=80, tau=Math.PI*2;
const points=Array.from({length:N},(_,i)=>Array.from({length:M},(_,j)=>surface(i*tau/N,j*tau/M)));
const project = ([x,y,z]) => [x*7/(7-z),-y*7/(7-z)];
const projected=points.flat().map(o=>project(o.p));
const xs=projected.map(p=>p[0]), ys=projected.map(p=>p[1]);
const minX=Math.min(...xs), maxX=Math.max(...xs), minY=Math.min(...ys), maxY=Math.max(...ys);
const scale=Math.min(440/(maxX-minX),320/(maxY-minY));
const map=p=>{const [x,y]=project(p);return [260+(x-(minX+maxX)/2)*scale,185+(y-(minY+maxY)/2)*scale];};
const light=unit([-.65,.75,1]), half=unit(add(light,[0,0,1]));
const faces=[];
for(let i=0;i<N;i++) for(let j=0;j<M;j++) {
  const corners=[points[i][j],points[(i+1)%N][j],points[(i+1)%N][(j+1)%M],points[i][(j+1)%M]];
  const n=unit(corners.reduce((s,o)=>add(s,o.n),[0,0,0]));
  const diffuse=Math.max(0,dot(n,light)), spec=Math.pow(Math.max(0,dot(n,half)),22);
  const rim=Math.pow(1-Math.max(0,n[2]),3)*.15;
  const k=Math.min(1,.20+.61*diffuse+.44*spec+rim);
  const low=[57,27,112], high=[229,199,255];
  const rgb=low.map((v,c)=>Math.round(v+(high[c]-v)*k));
  const color='rgb('+rgb.join(',')+')';
  const poly=corners.map(o=>map(o.p).map(v=>v.toFixed(2)).join(',')).join(' ');
  faces.push({z:corners.reduce((s,o)=>s+o.p[2],0)/4, svg:'<polygon points="'+poly+'" fill="'+color+'" stroke="'+color+'" stroke-width=".5" stroke-linejoin="round"/>'});
}
faces.sort((a,b)=>a.z-b.z);
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 390"><defs><filter id="s" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="12"/></filter></defs><ellipse cx="265" cy="355" rx="145" ry="12" fill="#593294" opacity=".22" filter="url(#s)"/>'+faces.map(f=>f.svg).join('')+'</svg>';
if (process.argv.includes('--svg')) writeFileSync(new URL('../../public/forma-sculpture.svg',import.meta.url),svg);
