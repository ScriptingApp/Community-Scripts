/* Geometry, light and handoff timings from prototypes/relay-startup/materials.js
   (E / 柔缎流光). Keep the original SVG material; do not move a flattened image. */
window.createStartupMaterial=svg=>{
 const node=id=>document.getElementById(id);
 const main=node('main-face'),lower=node('lower-face'),surfaces=node('surfaces'),light=node('light');
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 // Constant-color penumbrae have a Gaussian coverage profile across the
 // stroke. Nested vector strokes avoid two large offscreen blur surfaces.
 // Only their shared path changes per frame; the samples are built once.
 const normal=x=>{
  const sign=x<0?-1:1,a=Math.abs(x)/Math.SQRT2,k=1/(1+.3275911*a);
  const erf=1-(((((1.061405429*k-1.453152027)*k)+1.421413741)*k-.284496736)*k+.254829592)*k*Math.exp(-a*a);
  return (1+sign*erf)/2;
 };
 const penumbra=(id,width)=>{
  const group=node(id+'-penumbra'),sigma=7,radius=width/2+sigma*3,samples=32;
  let previous=0;
  for(let i=0;i<samples;i++){
   const r=radius*(1-i/samples),middle=Math.max(0,r-radius/samples/2);
   const coverage=normal((width/2-middle)/sigma)-normal((-width/2-middle)/sigma);
   const use=document.createElementNS('http://www.w3.org/2000/svg','use');
   use.setAttribute('href','#'+id+'-shadow');use.setAttribute('stroke-width',r*2);
   use.setAttribute('opacity',(coverage-previous)/(1-previous));group.append(use);previous=coverage;
  }
 };
 penumbra('main',42);penumbra('lower',26);
 let gpu=null;
 try{gpu=window.createStartupSoftLight?.(node('soft-light'))}catch(_){}
 const canvas=node('soft-light'),ribbon=node('ribbon');
 let width,height,accelerated;
 return {
  dispose(){gpu?.dispose()},
  configure(config){
   width=config.width;height=config.height;svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
   for(const id of ['light-vectors','edge-vectors'])node(id).setAttribute('viewBox',`0 0 ${width} ${height}`);
   if(gpu){const hex=getComputedStyle(document.body).getPropertyValue('--mat-high').trim();gpu.configure(width,height,hex.slice(1).match(/.{2}/g).map(n=>parseInt(n,16)/255))}
   const filter=node('soft');filter.setAttribute('x',-32);filter.setAttribute('y',-32);
   filter.setAttribute('width',width+64);filter.setAttribute('height',height+64);
  },
  draw(curves,t,travel,entrance){
   const paths=curves.map(p=>`M${p[0]} C${p[1]} ${p[2]} ${p[3]}`);
   main.setAttribute('d',`${paths[0]} L${width+70} ${height+120} L${width+70} -60 Z`);
   lower.setAttribute('d',`${paths[1]} L${width+70} ${height+120} L-60 ${height+120} Z`);
   node('main-shadow').setAttribute('d',paths[0]);node('lower-shadow').setAttribute('d',paths[1]);
   ribbon.setAttribute('d',paths[0]);node('hairline').setAttribute('d',paths[0]);
   const available=!!gpu?.available;
   if(accelerated!==available){
    accelerated=available;canvas.style.display=accelerated?'block':'none';ribbon.style.display=accelerated?'none':'';
    canvas.dataset.renderer=accelerated?'webgl':'svg';
   }
   if(accelerated&&entrance>0&&t<.49)gpu.draw(curves[0],travel);
   node('face').setAttribute('gradientTransform',`translate(${(travel-.5)*.4} 0) rotate(-14 .5 .5)`);
   node('rim').setAttribute('gradientTransform',`translate(0 ${(travel-.5)*.4})`);
   surfaces.style.opacity=entrance*(1-smooth(t/.46));light.style.opacity=entrance*(1-smooth(t/.49));
   for(let i=0;i<2;i++){
    const edge=node(i?'lower-edge':'main-edge');edge.setAttribute('d',paths[i]);
    edge.style.opacity=entrance*(t<.32?1-smooth(t/.32):smooth((t-(i?.56:.48))/(i?.36:.40)));
   }
  },
 };
};
