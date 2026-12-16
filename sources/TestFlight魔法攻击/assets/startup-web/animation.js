/* Local WebKit renderer. No downloads, account access or native calls per frame. */
(() => {
 const $=id=>document.getElementById(id), root=document.body, ns='http://www.w3.org/2000/svg';
 const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
 const nodes={};['paper','material','daylight','atmosphere','fiber','fold','surfaces','light','face','rim','ink','main-face','lower-face','main-shadow','lower-shadow','ribbon','hairline','wordmark','glyphs','readout','track','track-wave','track-rail','track-fill','meta','failure-message','retry','retry-face','retry-ripple'].forEach(id=>nodes[id]=$(id));
 let state,glyphs=[],began=0,raf=0,handoffAt=null,frozen=0,requesting=false,complete=false,progress=0,from=0,to=0,changedAt=0,initialized=false,pollTimer=0;
 const caption=window.createStartupCaption(nodes.meta),material=window.createStartupMaterial(nodes.fold);
 const reduceMotion=()=>state.reducedMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tell=type=>window.webkit.messageHandlers.startup.postMessage(type==='handoff'?{type,reducedMotion:reduceMotion()}:{type});
 let retryAt=null,retryPending=false;
 const failureText=()=>state.phase==='error'?'下载失败：'+(state.error||'未知错误'):'下载开发者镜像';
 // Compile immutable outlines to global design coordinates once. The same wave
 // bends every endpoint/control; letters do not bounce independently.
 const compile=glyph=>{
  const tokens=glyph.outline.match(/[MLHVQCZ]|-?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi)||[];
  const [tx,ty,sx,sy]=glyph.transform;let i=0,cmd='',x=0,y=0;const commands=[];
  const point=()=>[tx+3+Number(tokens[i++])*sx,ty+3+Number(tokens[i++])*sy];
  while(i<tokens.length){
   if(/^[a-z]$/i.test(tokens[i]))cmd=tokens[i++];
   if(cmd==='Z'){commands.push(['Z']);cmd='';continue}
   if(cmd==='M'||cmd==='L'){const p=point();x=p[0];y=p[1];commands.push([cmd,...p]);if(cmd==='M')cmd='L'}
   else if(cmd==='H'){x=tx+3+Number(tokens[i++])*sx;commands.push(['L',x,y])}
   else if(cmd==='V'){y=ty+3+Number(tokens[i++])*sy;commands.push(['L',x,y])}
   else if(cmd==='Q'){const c=point(),p=point();x=p[0];y=p[1];commands.push(['Q',...c,...p])}
   else if(cmd==='C'){const a=point(),b=point(),p=point();x=p[0];y=p[1];commands.push(['C',...a,...b,...p])}
   else throw Error('Unsupported outline '+cmd);
  }
  return commands;
 };
 // The ink reflection and deformation share one paper coordinate/phase.
 const wavelength=112, waveSkew=.32, waveRate=Math.PI*.48;
 const waveAt=(x,y,seconds,strength)=>4.2*Math.sin((x+y*waveSkew)/wavelength*Math.PI*2-seconds*waveRate)*strength;
 const pathFor=(commands,seconds,strength)=>commands.map(([cmd,...values])=>{
  for(let i=1;i<values.length;i+=2)values[i]+=waveAt(values[i-1],values[i],seconds,strength);
  return cmd+values.join(' ');
 }).join('');
 // Sample the same paper wave at the wordmark's midline. Download bytes
 // affect only the dash length; neither phase nor geometry depends on them.
 const readoutWave=(x,seconds,strength)=>{
  const scale=state.start.width/112,left=(state.width-state.readout.width)/2;
  return waveAt((left+x-state.start.x)/scale,40,seconds,strength)*Math.min(scale,state.readout.gap*.48/4.2);
 };
 const trackPath=(seconds,strength)=>{
  const points=[];
  for(let i=0;i<=32;i++){
   const x=state.readout.width*i/32;
   points.push((i?'L':'M')+x+','+readoutWave(x,seconds,strength));
  }
  return points.join(' ');
 };
 const curve=(lower,p,t=0)=>{
  const a=smooth(p),breath=Math.sin(p*Math.PI*2)*23*(1-t),w=state.width,h=state.height;
  const points=lower?[[-60,mix(738,680,a)],[mix(6,30,a),mix(704,660,a)],[mix(91,130,a)+breath*.7,mix(964,940,a)],[mix(198,230,a),1000]]:[[mix(432,402,a),mix(95,154,a)],[mix(391,383,a)+breath,mix(292,307,a)-breath*.5],[mix(269,313,a)-breath,mix(586,652,a)+breath],[mix(184,252,a),900]];
  const target=state.targets[lower?1:0],amount=smooth(t/(lower?.74:.70));
  const mapped=points.map(([x,y],i)=>[mix(x*w/393+Math.min(24,w*.04),mix(target.start.x,target.end.x,i/3),amount),mix(y*h/852,mix(target.start.y,target.end.y,i/3),amount)]);
  return mapped;
 };
 const feedback=()=>{
  const failed=state.phase==='error';
  nodes['failure-message'].style.display=failed?'block':'none';
  nodes['failure-message'].textContent=failed?failureText():'';
  nodes.readout.setAttribute('role',failed?'group':'progressbar');
  nodes.readout.setAttribute('aria-label',failed?failureText()+'，'+Math.floor(state.progress*100)+'%':'下载开发者镜像');
  nodes.retry.hidden=!failed;nodes.retry.disabled=false;retryAt=null;retryPending=false;
  nodes['retry-face'].style.opacity=1;nodes['retry-face'].style.transform='scale(1)';nodes['retry-ripple'].style.opacity=0;
 };
 nodes.retry.onclick=()=>{
  if(!initialized||state.phase!=='error'||retryPending)return;
  retryPending=true;retryAt=performance.now();nodes.retry.disabled=true;
 };
 const renderRetry=now=>{
  if(retryAt===null)return;
  const reduced=reduceMotion(),t=clamp((now-retryAt)/(reduced?120:430));
  nodes['retry-face'].style.opacity=1-smooth(t/.65);
  nodes['retry-face'].style.transform=`scale(${1-(reduced?0:.16)*smooth(t)})`;
  nodes['retry-ripple'].style.transform=`scale(${1+(reduced?0:1.6)*smooth(t)})`;
  nodes['retry-ripple'].style.opacity=reduced?0:Math.sin(t*Math.PI)*.35;
  if(t<1)return;
  retryAt=null;
  void tell('retry').then(next=>{
   if(!initialized)return;
   if(next&&typeof next==='object')window.startup.update(next);
   else feedback();
  }).catch(()=>{if(initialized)feedback()});
 };
 const configure=()=>{
  root.dataset.theme=state.dark?'dark':'light';root.style.opacity=1;
  root.style.width=state.width+'px';root.style.height=state.height+'px';
  for(const [key,value] of Object.entries({bg:state.paperColor,primary:state.textPrimary,secondary:state.textSecondary,accent:state.accent,border:state.border}))root.style.setProperty('--'+key,value);
  const inkAxis=wavelength/(1+waveSkew*waveSkew);nodes.ink.setAttribute('x2',inkAxis);nodes.ink.setAttribute('y2',inkAxis*waveSkew);
  material.configure({width:state.width,height:state.height});
  // Fixed start bounds; animate only the transform as the title lands at home.
  nodes.wordmark.style.width=state.start.width+'px';nodes.wordmark.style.height=state.start.height+'px';
  nodes.readout.style.cssText=`left:${(state.width-state.readout.width)/2}px;top:${state.readout.y}px;width:${state.readout.width}px;font-size:${state.readout.font}px`;
  nodes.track.style.height=state.readout.thickness+'px';nodes['track-wave'].setAttribute('viewBox',`0 -16 ${state.readout.width} 32`);nodes['track-rail'].setAttribute('stroke-width',state.readout.thickness);nodes['track-fill'].setAttribute('stroke-width',state.readout.thickness);caption.configure({...state.readout,secondary:state.textSecondary,accent:state.accent,amplitude:state.readout.gap*.48});

 };
 const beginHandoff=()=>{
  if(requesting||handoffAt!==null||complete||state.phase!=='handoff')return;
  requesting=true;
  // Native home reveal starts only when this document can animate.
  void tell('handoff').then(accepted=>{
   if(accepted&&state.phase==='handoff'){handoffAt=performance.now();frozen=(handoffAt-began)/1000}
  }).catch(()=>{}).finally(()=>{requesting=false});
 };
 const render=now=>{
  if(!initialized)return;
  const seconds=handoffAt===null?(now-began)/1000:frozen;
  const reduced=reduceMotion();
  const t=handoffAt===null?0:clamp((now-handoffAt)/(reduced?180:1320));
  const entrance=reduced?1:smooth((now-began)/280),visual=reduced?.5:.5-.5*Math.cos(seconds*.48),settle=smooth(t/.88);
  const w=state.width,h=state.height;
  material.draw([curve(false,visual,t),curve(true,visual,t)],t,visual,reduced?0:entrance);
  nodes.paper.style.opacity=1-smooth(t/.65);
  nodes.daylight.style.opacity=entrance*(1-smooth(t/.88));
  nodes.daylight.style.transform=`translate3d(${mix(-14,8,smooth(visual))*(1-smooth(t))}px,${mix(10,-8,smooth(visual))*(1-smooth(t))}px,0)`;
  nodes.atmosphere.style.opacity=entrance*(1-smooth(t/.49));
  nodes.atmosphere.style.transform=`translate3d(${(visual-.5)*w*.16}px,${Math.sin(visual*Math.PI)*h*.035}px,0) rotate(${(visual-.5)*5}deg)`;
  nodes.fiber.style.opacity=entrance*(1-smooth(t/.49));
  // A repeating shared gradient tracks the wave crest across the whole word,
  // rather than restarting the same gold patch inside each letter. Freeze its
  // position on handoff; the existing palette blend gently removes the gold.
  const inkTravel=reduced?0:(seconds*waveRate/(Math.PI*2)*wavelength)%wavelength;
  nodes.ink.setAttribute('gradientTransform',`translate(${inkTravel} 0)`);
  nodes.wordmark.style.setProperty('--ink-high',`color-mix(in srgb,${state.textPrimary} ${smooth((t-.4)/.5)*100}%,${state.dark?'#ebbe88':'#a16f46'})`);
  const pose={};for(const key of ['x','y','width','height'])pose[key]=mix(state.start[key],state.destination[key],reduced?t:settle);
  nodes.wordmark.style.transform=`translate3d(${pose.x}px,${pose.y}px,0) scale(${pose.width/state.start.width},${pose.height/state.start.height})`;
  nodes.wordmark.style.opacity=entrance;
  for(const glyph of glyphs){glyph.node.setAttribute('d',pathFor(glyph.commands,seconds,reduced?0:1-settle));glyph.node.setAttribute('fill',glyph.accent?'var(--accent)':t>=1?'var(--primary)':'url(#ink)')}
  const fillTime=clamp((now-changedAt)/120);progress=fillTime===1?to:mix(from,to,fillTime);
  const readoutOpacity=entrance*(1-smooth(t/.30));
  if(readoutOpacity>0){
   const strength=reduced?0:1-settle,path=trackPath(seconds,strength);
   nodes['track-rail'].setAttribute('d',path);nodes['track-fill'].setAttribute('d',path);nodes['track-fill'].setAttribute('stroke-dashoffset',1-progress);
   caption.draw(progress,x=>readoutWave(x,seconds,strength),failureText());
  }
  const percent=Math.floor(progress*100);
  nodes.readout.setAttribute('aria-valuenow',String(percent));nodes.readout.style.opacity=readoutOpacity;
  renderRetry(now);
  if(t>=1&&!complete){
   complete=true;
   // Keep the exact final wordmark on screen while native restores its paths.
   // Two frame callbacks ensure WebKit has had a paint opportunity first.
   raf=requestAnimationFrame(()=>{raf=requestAnimationFrame(()=>{void tell('complete').catch(()=>{})})});return;
  }
  raf=requestAnimationFrame(render);
 };
 const poll=async()=>{
  try{const next=await tell('state');if(initialized&&next)window.startup.update(next)}catch(_){}
  if(initialized&&!complete)pollTimer=setTimeout(poll,160);
 };
 window.startup={
  async initialize(config,artwork){
   if(initialized)return true;
   state=config;began=performance.now();changedAt=began;to=clamp(state.progress);configure();feedback();
   glyphs=artwork.map((glyph,i)=>{const node=document.createElementNS(ns,'path');nodes.glyphs.append(node);return {node,commands:compile(glyph),accent:i===5}});
   began=performance.now();changedAt=began;initialized=true;render(began);beginHandoff();pollTimer=setTimeout(poll,160);return true;
  },
  update(next){
   if(!initialized)return false;
   // Bridge dictionaries may arrive in any key order. Compare values, not
   // JSON strings: false geometry changes would invalidate the SVG blur cache.
   const differs=(a,b,keys)=>keys.some(key=>a[key]!==b[key]);
   const geometryChanged=differs(state,next,['width','height','dark','paperColor','border','textPrimary','textSecondary','accent'])
    ||differs(state.start,next.start,['x','y','width','height'])
    ||differs(state.readout,next.readout,['width','y','thickness','gap','font','percentFont']);
   const feedbackChanged=state.phase!==next.phase||state.error!==next.error;
   state=next;
   if(to!==clamp(state.progress)){from=progress;to=clamp(state.progress);changedAt=performance.now()}
   if(geometryChanged)configure();
   if(feedbackChanged)feedback();
   beginHandoff();return true;
  },
 };
 window.addEventListener('pagehide',()=>{initialized=false;cancelAnimationFrame(raf);clearTimeout(pollTimer);material.dispose()});
})();
